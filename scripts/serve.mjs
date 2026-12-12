/* Copyright (c) 2026 Blaine Bouvier. SPDX-License-Identifier: CPAL-1.0 */
import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROJECT_ROOT } from './build.mjs';

const ROOT_FILES = new Set(['index.html', 'styles.css', 'manifest.webmanifest', 'LICENSE', 'NOTICE', 'sw.js']);
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.avif': 'image/avif', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
};

export function requestFile(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.startsWith('/') || rawUrl.startsWith('//')) return null;
  let pathname;
  try { pathname = decodeURIComponent(rawUrl.split('?')[0]); } catch { return null; }
  if (/[\u0000-\u001f\u007f\\]/.test(pathname)) return null;
  if (pathname === '/') return 'index.html';
  const path = pathname.slice(1);
  const segments = path.split('/');
  if (segments.some(segment => !segment || segment.startsWith('.'))) return null;
  if (ROOT_FILES.has(path)) return path;
  if (segments[0] === 'src' && path.endsWith('.js')) return path;
  if (segments[0] === 'assets' && segments.length > 1) return path;
  return null;
}

export function createAppServer({ root = PROJECT_ROOT } = {}) {
  const rootPath = resolve(root);
  const rootReal = realpath(rootPath).catch(() => null);
  return createServer(async (request, response) => {
    response.setHeader('Cache-Control', 'no-store, max-age=0');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'no-referrer');
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Method not allowed.');
      return;
    }
    const file = requestFile(request.url);
    if (!file) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Not found.');
      return;
    }
    try {
      const canonicalRoot = await rootReal;
      if (!canonicalRoot) throw new Error('Unavailable directory');
      const filename = join(canonicalRoot, file);
      const actual = await realpath(filename);
      // Do not let an allowed asset alias arbitrary checkout or system files.
      if (!actual.startsWith(`${canonicalRoot}${sep}`) || actual !== filename) throw new Error('Unavailable file');
      const metadata = await stat(actual);
      if (!metadata.isFile()) throw new Error('Unavailable file');
      response.writeHead(200, {
        'Content-Type': MIME[extname(file).toLowerCase()] || (file === 'LICENSE' || file === 'NOTICE' ? 'text/plain; charset=utf-8' : 'application/octet-stream'),
        'Content-Length': metadata.size,
      });
      if (request.method === 'HEAD') response.end();
      else createReadStream(actual).on('error', () => response.destroy()).pipe(response);
    } catch {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Not found.');
    }
  });
}

export function serverOptions(args = process.argv.slice(2), env = process.env) {
  const options = {
    host: env.HOST || env.SITES_PREVIEW_HOST || (env.SITES_MANAGED_LINUX_CONTAINER === '1' ? '0.0.0.0' : '127.0.0.1'),
    port: env.PORT || env.SITES_PREVIEW_PORT || '5173',
    root: PROJECT_ROOT,
  };
  for (let i = 0; i < args.length; i++) {
    const argument = args[i];
    // Sites uses Vite-compatible launch flags. Node's HTTP server already
    // fails on an occupied port instead of silently choosing another one.
    if (argument === '--strictPort') continue;
    const [flag, inline] = argument.split('=', 2);
    if (!['--host', '--port', '--dir'].includes(flag)) throw new Error(`Unknown option: ${argument}`);
    const value = inline ?? args[++i];
    if (!value || value.startsWith('--')) throw new Error(`A value is required for ${flag}.`);
    if (flag === '--host') options.host = value;
    if (flag === '--port') options.port = value;
    if (flag === '--dir') options.root = resolve(PROJECT_ROOT, value);
  }
  if (!/^\d+$/.test(String(options.port)) || Number(options.port) < 1 || Number(options.port) > 65535) throw new Error('Port must be an integer from 1 to 65535.');
  options.port = Number(options.port);
  return options;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const options = serverOptions();
    const server = createAppServer(options);
    server.on('error', error => { console.error(`Server failed: ${error.message}`); process.exitCode = 1; });
    server.listen(options.port, options.host, () => {
      const displayHost = options.host === '0.0.0.0' ? 'localhost' : options.host.includes(':') ? `[${options.host}]` : options.host;
      console.log(`in is ready at http://${displayHost}:${options.port}`);
      console.log('Serving application files only. Press Ctrl+C to stop.');
    });
    for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => process.exit(0)));
  } catch (error) {
    console.error(`Server failed: ${error.message}`);
    process.exitCode = 1;
  }
}
