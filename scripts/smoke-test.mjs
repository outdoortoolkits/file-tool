#!/usr/bin/env node
// 简易冒烟测试：HTTP 可访问性 + 关键 JS 语法（需先 python3 -m http.server）

import { spawn } from 'child_process';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { setTimeout as sleep } from 'timers/promises';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const PORT = process.env.PORT || '8899';
const BASE = `http://127.0.0.1:${PORT}`;

const PATHS = [
  '/index.html',
  '/js/main.js',
  '/js/tools/index.js',
  '/js/data/ecommerce-templates.js',
  '/js/utils/image-resize.js',
  '/js/utils/cdn-loader.js',
];

async function fetchStatus(url) {
  const res = await fetch(url);
  const text = res.status === 200 ? await res.text() : '';
  return { url, status: res.status, ok: res.ok, len: text.length, snippet: text.slice(0, 80) };
}

async function main() {
  let server;
  try {
    server = spawn('python3', ['-m', 'http.server', PORT], {
      cwd: ROOT,
      stdio: 'ignore',
    });
    await sleep(800);

    const results = [];
    for (const p of PATHS) {
      results.push(await fetchStatus(BASE + p));
    }

    const failed = results.filter((r) => !r.ok);
    if (failed.length) {
      console.error('FAIL', failed);
      process.exit(1);
    }

    const index = await (await fetch(BASE + '/index.html')).text();
    if (!index.includes('js/main.js')) {
      console.error('FAIL index.html missing main.js');
      process.exit(1);
    }

    const tools = await (await fetch(BASE + '/js/tools/index.js')).text();
    if (!tools.includes('image-crop')) {
      console.error('FAIL tools registry missing image-crop');
      process.exit(1);
    }

    const ecommerce = await (await fetch(BASE + '/js/data/ecommerce-templates.js')).text();
    if (ecommerce.includes('import {') && ecommerce.indexOf('import {') > 100) {
      console.error('FAIL ecommerce-templates.js: import not at top');
      process.exit(1);
    }

    console.log('OK smoke-test', results.map((r) => r.status + ' ' + r.url).join(', '));
  } finally {
    server?.kill();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
