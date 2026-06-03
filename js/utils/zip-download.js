// 多文件打包 ZIP 并触发下载

import { ensureJSZip } from './cdn-loader.js';
import { triggerDownload } from './download.js';

/**
 * @typedef {{ name: string, blob: Blob }} ZipEntry
 */

/**
 * 将多个文件打成 zip 下载
 * @param {ZipEntry[]} entries
 * @param {string} zipFilename
 */
export async function downloadAsZip(entries, zipFilename) {
  const JSZip = await ensureJSZip();
  const zip = new JSZip();
  entries.forEach(({ name, blob }) => {
    zip.file(name, blob);
  });
  const content = await zip.generateAsync({ type: 'blob' });
  triggerDownload(content, zipFilename);
}
