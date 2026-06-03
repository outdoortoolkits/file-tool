// 工具：双文件一致性对比（按 MD5 / SHA-256）

import { computeMd5, computeSha256 } from '../utils/hash.js';

/** @type {import('./base-tool.js').ToolDefinition} */
export default {
  id: 'file-compare',
  title: '文件一致性对比',
  description: '选择两个文件，对比 MD5 与 SHA-256 是否相同，判断内容是否一致。',
  renderHtml: `
    <div class="field">
      <label class="label">文件 A</label>
      <input type="file" class="input-file" data-ref="fileA">
    </div>
    <div class="field">
      <label class="label">文件 B</label>
      <input type="file" class="input-file" data-ref="fileB">
    </div>
    <button type="button" class="btn primary" data-ref="compareBtn">开始对比</button>
    <div class="info-box" data-ref="resultBox">选择两个文件后点击对比</div>
  `,
  bind(root) {
    const fileA = root.querySelector('[data-ref="fileA"]');
    const fileB = root.querySelector('[data-ref="fileB"]');
    const compareBtn = root.querySelector('[data-ref="compareBtn"]');
    const resultBox = root.querySelector('[data-ref="resultBox"]');
    if (!fileA || !fileB || !compareBtn || !resultBox) {
      return;
    }

    compareBtn.addEventListener('click', async () => {
      const a = fileA.files?.[0];
      const b = fileB.files?.[0];
      if (!a || !b) {
        alert('请同时选择两个文件');
        return;
      }
      resultBox.textContent = '对比中…';

      const [md5A, md5B, shaA, shaB] = await Promise.all([
        computeMd5(a),
        computeMd5(b),
        computeSha256(a),
        computeSha256(b),
      ]);

      const md5Same = md5A === md5B;
      const shaSame = shaA === shaB;
      const sizeSame = a.size === b.size;
      const nameSame = a.name === b.name;

      resultBox.innerHTML = `
        <p class="${md5Same && shaSame ? 'ok' : 'warn'}">
          <strong>内容是否一致</strong>：${md5Same && shaSame ? '是（哈希相同）' : '否（哈希不同）'}
        </p>
        <strong>文件 A</strong>：${a.name}（${a.size} 字节）<br>
        MD5: <code class="mono">${md5A}</code><br>
        SHA-256: <code class="mono">${shaA}</code><br><br>
        <strong>文件 B</strong>：${b.name}（${b.size} 字节）<br>
        MD5: <code class="mono">${md5B}</code><br>
        SHA-256: <code class="mono">${shaB}</code><br><br>
        <strong>大小相同</strong>：${sizeSame ? '是' : '否'}<br>
        <strong>文件名相同</strong>：${nameSame ? '是' : '否'}
      `;
    });
  },
};
