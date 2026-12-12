/* Copyright (c) 2026 Blaine Bouvier. SPDX-License-Identifier: CPAL-1.0 */
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { build, PROJECT_ROOT } from './build.mjs';

async function javascriptFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await javascriptFiles(path));
    else if (entry.isFile() && /\.(m?js)$/.test(entry.name)) files.push(path);
  }
  return files.sort();
}

function run(args) {
  const result = spawnSync(process.execPath, args, { cwd: PROJECT_ROOT, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Check failed: node ${args.join(' ')}`);
}

try {
  const source = [...await javascriptFiles(join(PROJECT_ROOT, 'src')), ...await javascriptFiles(join(PROJECT_ROOT, 'scripts'))];
  for (const path of source) run(['--check', path]);
  console.log(`Syntax checked ${source.length} JavaScript files.`);
  const tests = (await javascriptFiles(join(PROJECT_ROOT, 'tests'))).filter(path => path.endsWith('.test.js'));
  if (!tests.length) throw new Error('No tests found.');
  run(['--test', ...tests]);
  const result = await build();
  console.log(`Production build passed: ${result.files.length} files, ${(result.bytes / 1024).toFixed(1)} KiB, shell ${result.version}.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
