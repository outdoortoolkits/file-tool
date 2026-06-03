// 工具：按自定义哈希重命名后下载（保留原文件内容）

import { computeMd5 } from '../utils/hash.js';
import { splitFilename } from '../utils/file-meta.js';
import { triggerDownload } from '../utils/download.js';

/** @type {import('./base-tool.js').ToolDefinition} */
export default {
  id: 'rename-by-hash',
  title: '按哈希重命名下载',
  description: '计算 MD5 后可将文件名改为「原名_哈希.扩展名」再下载，内容不变。',
  renderHtml: `
    <div class="field">
      <label class="label">选择文件</label>
      <input type="file" class="input-file" data-ref="fileInput">
    </div>
    <div class="info-box">当前 MD5：<span data-ref="md5Span">暂无</span></div>
    <div class="field">
      <label class="label">下载时使用的哈希片段（可改）</label>
      <input type="text" class="input-text" data-ref="hashInput" placeholder="自动填入 MD5">
    </div>
    <button type="button" class="btn primary" data-ref="downloadBtn">按新名称下载</button>
  `,
  bind(root) {
    const input = root.querySelector('[data-ref="fileInput"]');
    const md5Span = root.querySelector('[data-ref="md5Span"]');
    const hashInput = root.querySelector('[data-ref="hashInput"]');
    const downloadBtn = root.querySelector('[data-ref="downloadBtn"]');
    if (!input || !md5Span || !hashInput || !downloadBtn) {
      return;
    }

    let originFile = null;

    input.addEventListener('change', async (event) => {
      originFile = event.target.files?.[0] ?? null;
      if (!originFile) {
        return;
      }
      md5Span.textContent = '计算中…';
      const md5 = await computeMd5(originFile);
      md5Span.textContent = md5;
      hashInput.value = md5;
    });

    downloadBtn.addEventListener('click', () => {
      if (!originFile) {
        alert('请先上传文件');
        return;
      }
      const customHash = hashInput.value.trim();
      if (!customHash) {
        alert('哈希不能为空');
        return;
      }
      const { base, ext } = splitFilename(originFile.name);
      const newName = `${base}_${customHash}${ext}`;
      triggerDownload(originFile, newName);
    });
  },
};
