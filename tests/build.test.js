/* Copyright (c) 2026 Blaine Bouvier. SPDX-License-Identifier: CPAL-1.0 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { request as httpRequest } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import { build } from '../scripts/build.mjs';
import { createAppServer, requestFile, serverOptions } from '../scripts/serve.mjs';

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'in-build-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'src'));
  await mkdir(join(root, 'assets'));
  await mkdir(join(root, 'docs'));
  for (const [path, contents] of Object.entries({
    'index.html': '<!doctype html><html lang="en"><body>in<script type="module" src="./src/app.js"></script></body></html>',
    'styles.css': 'body { color: teal; }',
    'manifest.webmanifest': '{"name":"in","start_url":"./"}',
    LICENSE: 'CPAL-1.0 fixture license', NOTICE: 'in by Blaine Bouvier',
    'src/app.js': 'export const name = "in";',
    'assets/icon.svg': '<svg xmlns="http://www.w3.org/2000/svg"></svg>',
    'docs/internal.md': 'Build must not publish documentation automatically.',
    'package.json': '{"private":true}',
    '.secret': 'Synthetic fixture: never public.',
  })) await writeFile(join(root, path), contents);
  return root;
}

test('build produces a clean, deterministic runtime-only shell and preserves source HTML', async t => {
  const root = await fixture(t);
  const first = await build({ root });
  assert.deepEqual(first.files, ['LICENSE', 'NOTICE', 'assets/icon.svg', 'index.html', 'manifest.webmanifest', 'src/app.js', 'styles.css', 'sw.js']);
  assert.match(await readFile(join(root, 'dist/index.html'), 'utf8'), /<html lang="en" data-build="production">/);
  assert.doesNotMatch(await readFile(join(root, 'index.html'), 'utf8'), /data-build/);
  await writeFile(join(root, 'dist/stale.txt'), 'stale');
  const second = await build({ root });
  assert.equal(first.version, second.version);
  const rootFiles = await readdir(join(root, 'dist'));
  for (const absent of ['stale.txt', 'package.json', 'docs', '.secret']) assert.ok(!rootFiles.includes(absent));
  assert.equal(await readFile(join(root, 'dist/LICENSE'), 'utf8'), 'CPAL-1.0 fixture license');
});

test('changing a module or asset changes the offline shell version', async t => {
  const root = await fixture(t);
  const first = await build({ root });
  await writeFile(join(root, 'src/app.js'), 'export const name = "changed";');
  const second = await build({ root });
  await writeFile(join(root, 'assets/icon.svg'), '<svg>changed</svg>');
  const third = await build({ root });
  assert.notEqual(first.version, second.version);
  assert.notEqual(second.version, third.version);
});

test('unsafe asset symlinks fail a build without erasing the previous output', async t => {
  const root = await fixture(t);
  await build({ root });
  await symlink(join(root, '.secret'), join(root, 'assets/secret.txt'));
  await assert.rejects(build({ root }), /symbolic links/);
  assert.match(await readFile(join(root, 'dist/index.html'), 'utf8'), /data-build="production"/);
  await assert.rejects(build({ root, outDir: root }), /child directory/);
});

function workerHarness(script, scope = 'https://example.com/in/') {
  const listeners = new Map();
  const stores = new Map();
  const networkCalls = [];
  let fetcher = request => Promise.resolve(new Response(`network:${typeof request === 'string' ? request : request.url}`));
  const key = request => typeof request === 'string' ? request : request.url;
  const caches = {
    async open(name) {
      if (!stores.has(name)) {
        const entries = new Map();
        stores.set(name, {
          entries,
          async put(request, response) { entries.set(key(request), response.clone()); },
          async match(request) { return entries.get(key(request))?.clone(); },
        });
      }
      return stores.get(name);
    },
    async keys() { return [...stores.keys()]; },
    async delete(name) { return stores.delete(name); },
  };
  const context = vm.createContext({
    URL, Request, Response, console, caches,
    fetch(request) { networkCalls.push(key(request)); return fetcher(request); },
    self: {
      registration: { scope },
      addEventListener(name, handler) { listeners.set(name, handler); },
      async skipWaiting() {}, clients: { async claim() {} },
    },
  });
  vm.runInContext(script, context);
  const constants = vm.runInContext('({ CACHE_NAME, CACHE_PREFIX, urls: [...ASSET_URLS], INDEX_URL })', context);
  return {
    stores, networkCalls, constants, caches,
    setFetch(next) { fetcher = next; },
    async dispatch(name, request) {
      const pending = [];
      let response;
      listeners.get(name)({ request, waitUntil(value) { pending.push(value); }, respondWith(value) { response = value; } });
      await Promise.all(pending);
      return response;
    },
  };
}

async function builtWorker(t, scope) {
  const root = await fixture(t);
  await build({ root });
  return workerHarness(await readFile(join(root, 'dist/sw.js'), 'utf8'), scope);
}

test('offline installation caches modules and assets at a deployment subpath', async t => {
  const worker = await builtWorker(t);
  await worker.dispatch('install');
  const cache = worker.stores.get(worker.constants.CACHE_NAME);
  assert.equal(cache.entries.size, worker.constants.urls.length);
  assert.ok(cache.entries.has('https://example.com/in/src/app.js'));
  assert.ok(cache.entries.has('https://example.com/in/assets/icon.svg'));
  assert.ok(worker.networkCalls.every(url => url.startsWith('https://example.com/in/')));
});

test('offline activation removes only older caches belonging to its own scope', async t => {
  const worker = await builtWorker(t);
  const ownOld = `${worker.constants.CACHE_PREFIX}old`;
  const otherApp = `in-app-${encodeURIComponent('https://example.com/other/')}-old`;
  const nestedApp = `in-app-${encodeURIComponent('https://example.com/in/-nested/')}::old`;
  await worker.caches.open(ownOld);
  await worker.caches.open(otherApp);
  await worker.caches.open(nestedApp);
  await worker.caches.open('unrelated-cache');
  await worker.dispatch('install');
  await worker.dispatch('activate');
  assert.equal(worker.stores.has(ownOld), false);
  assert.equal(worker.stores.has(otherApp), true);
  assert.equal(worker.stores.has(nestedApp), true);
  assert.equal(worker.stores.has('unrelated-cache'), true);
  assert.equal(worker.stores.has(worker.constants.CACHE_NAME), true);
});

test('navigation is network-first with a cached shell fallback when disconnected', async t => {
  const worker = await builtWorker(t);
  await worker.dispatch('install');
  const navigation = { method: 'GET', mode: 'navigate', url: 'https://example.com/in/' };
  let response = await worker.dispatch('fetch', navigation);
  assert.equal(await response.text(), 'network:https://example.com/in/');
  worker.setFetch(() => Promise.reject(new Error('offline')));
  response = await worker.dispatch('fetch', navigation);
  assert.equal(await response.text(), 'network:https://example.com/in/index.html');
  response = await worker.dispatch('fetch', new Request('https://example.com/in/src/app.js'));
  assert.equal(await response.text(), 'network:https://example.com/in/src/app.js');
});

test('the worker does not intercept external, unbundled, query, or write requests', async t => {
  const worker = await builtWorker(t);
  await worker.dispatch('install');
  const count = worker.networkCalls.length;
  for (const request of [
    new Request('https://outside.example/in/src/app.js'),
    new Request('https://example.com/other/src/app.js'),
    new Request('https://example.com/in/collection.json'),
    new Request('https://example.com/in/src/app.js?private=1'),
    new Request('https://example.com/in/src/app.js', { method: 'POST', body: 'private note' }),
  ]) assert.equal(await worker.dispatch('fetch', request), undefined);
  assert.equal(worker.networkCalls.length, count);
});

test('an unsafe redirected shell response rejects installation and removes its partial cache', async t => {
  const worker = await builtWorker(t);
  worker.setFetch(() => {
    const response = new Response('external');
    Object.defineProperty(response, 'url', { value: 'https://outside.example/app' });
    Object.defineProperty(response, 'redirected', { value: true });
    return Promise.resolve(response);
  });
  await assert.rejects(worker.dispatch('install'), /could not be cached/);
  assert.equal(worker.stores.has(worker.constants.CACHE_NAME), false);
});

test('dev URL parsing rejects traversal, malformed encoding, hidden files, and non-runtime source', () => {
  for (const path of ['/../package.json', '/assets/%2e%2e/package.json', '/assets/..%2f.secret', '/%E0%A4%A', '/src\\..\\package.json', '/.git/config', '/.openai/hosting.json', '/docs/PRIVACY.md', '/scripts/build.mjs', '/tests/build.test.js', '/node_modules/example/index.js', '/package.json', '/assets/.secret', '/assets/%00.svg']) {
    assert.equal(requestFile(path), null, path);
  }
  assert.equal(requestFile('/'), 'index.html');
  assert.equal(requestFile('/src/app.js?v=1'), 'src/app.js');
  assert.equal(requestFile('/assets/icon.svg'), 'assets/icon.svg');
  assert.equal(requestFile('/LICENSE'), 'LICENSE');
});

function get(port, path, method = 'GET') {
  return new Promise((resolve, reject) => {
    const request = httpRequest({ host: '127.0.0.1', port, path, method }, response => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', part => { body += part; });
      response.on('end', () => resolve({ status: response.statusCode, headers: response.headers, body }));
    });
    request.on('error', reject);
    request.end();
  });
}

test('the real HTTP server serves runtime files and denies checkout data and asset symlinks', async t => {
  const root = await fixture(t);
  await symlink(join(root, '.secret'), join(root, 'assets/alias.txt'));
  const server = createAppServer({ root });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  t.after(() => new Promise(resolve => server.close(resolve)));
  const port = server.address().port;
  const home = await get(port, '/');
  assert.equal(home.status, 200);
  assert.match(home.body, /<!doctype html>/);
  assert.match(home.headers['cache-control'], /no-store/);
  assert.equal(home.headers['x-content-type-options'], 'nosniff');
  assert.match((await get(port, '/src/app.js')).headers['content-type'], /javascript/);
  assert.equal((await get(port, '/LICENSE', 'HEAD')).body, '');
  assert.equal((await get(port, '/', 'POST')).status, 405);
  for (const path of ['/package.json', '/.secret', '/assets/alias.txt', '/docs/internal.md', '/assets/%2e%2e/.secret']) assert.equal((await get(port, path)).status, 404, path);
});

test('dev options accept Sites preview flags, PORT, and a custom host without silently changing ports', () => {
  const options = serverOptions(['--host', '127.0.0.1', '--port', '3000', '--strictPort'], {});
  assert.equal(options.host, '127.0.0.1');
  assert.equal(options.port, 3000);
  assert.equal(serverOptions([], { PORT: '4567', HOST: '0.0.0.0' }).port, 4567);
  assert.equal(serverOptions([], { SITES_MANAGED_LINUX_CONTAINER: '1' }).host, '0.0.0.0');
  assert.equal(serverOptions(['--port=6123', '--host=0.0.0.0'], {}).port, 6123);
  assert.throws(() => serverOptions(['--port', '0'], {}), /Port must/);
  assert.throws(() => serverOptions(['--port', '70000'], {}), /Port must/);
  assert.throws(() => serverOptions(['--port'], {}), /required/);
});
