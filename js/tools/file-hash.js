// 工具：文件哈希计算（MD5 + SHA-256）

import { computeMd5, computeSha256 } from '../utils/hash.js';

/** @type {import('./base-tool.js').ToolDefinition} */
export default {
  id: 'file-hash',
  title: '文件哈希计算',
  description: '计算文件的 MD5 与 SHA-256，可复制用于校验与对账。',
  renderHtml: `
    <div class="field">
      <label class="label">选择文件</label>
      <input type="file" class="input-file" data-ref="fileInput">
    </div>
    <div class="info-box" data-ref="hashBox">请选择文件后开始计算</div>
    <button type="button" class="btn secondary" data-ref="copyBtn" disabled>复制全部哈希</button>
  `,
  bind(root) {
    const input = root.querySelector('[data-ref="fileInput"]');
    const box = root.querySelector('[data-ref="hashBox"]');
    const copyBtn = root.querySelector('[data-ref="copyBtn"]');
    if (!input || !box || !copyBtn) {
      return;
    }

    let lastText = '';

    input.addEventListener('change', async (event) => {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }
      box.textContent = '计算中，大文件请稍候…';
      copyBtn.disabled = true;

      try {
        const [md5, sha256] = await Promise.all([
          computeMd5(file),
          computeSha256(file),
        ]);
        lastText = `MD5: ${md5}\nSHA-256: ${sha256}`;
        box.innerHTML = `
          <strong>MD5</strong><br><code class="mono">${md5}</code><br><br>
          <strong>SHA-256</strong><br><code class="mono">${sha256}</code>
        `;
        copyBtn.disabled = false;
      } catch (err) {
        box.textContent = `计算失败：${err.message}`;
      }
    });

    copyBtn.addEventListener('click', async () => {
      if (!lastText) {
        return;
      }
      try {
        await navigator.clipboard.writeText(lastText);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = lastText;
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      copyBtn.textContent = '已复制';
      setTimeout(() => {
        copyBtn.textContent = '复制全部哈希';
      }, 1500);
    });
  },
};
