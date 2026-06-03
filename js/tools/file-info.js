// 工具：文件信息查看（名称、大小、类型、修改时间等）

import { formatBytes, formatDate } from '../utils/format.js';
import { splitFilename, guessMimeFromExt } from '../utils/file-meta.js';

/** @type {import('./base-tool.js').ToolDefinition} */
export default {
  id: 'file-info',
  title: '文件信息查看',
  description: '查看单个文件的名称、扩展名、大小、MIME 与最后修改时间。',
  renderHtml: `
    <div class="field">
      <label class="label">选择文件</label>
      <input type="file" class="input-file" data-ref="fileInput">
    </div>
    <div class="info-box" data-ref="infoBox">请选择文件</div>
  `,
  bind(root) {
    // 文件选择 input
    const input = root.querySelector('[data-ref="fileInput"]');
    // 信息展示容器
    const box = root.querySelector('[data-ref="infoBox"]');
    // 模板节点缺失则不再绑定
    if (!input || !box) {
      return;
    }

    // 监听用户选文件
    input.addEventListener('change', (event) => {
      // 取第一个选中文件
      const file = event.target.files?.[0];
      // 未选择则结束
      if (!file) {
        return;
      }
      // 拆分主名与扩展名
      const { base, ext } = splitFilename(file.name);
      // 由扩展名猜测 MIME
      const guessedMime = guessMimeFromExt(ext);
      // 优先用浏览器提供的 type，否则用猜测值
      const mime = file.type || guessedMime;

      // 将元信息渲染到 info-box
      box.innerHTML = `
        <strong>文件名</strong>：${file.name}<br>
        <strong>主名</strong>：${base}<br>
        <strong>扩展名</strong>：${ext || '（无）'}<br>
        <strong>大小</strong>：${formatBytes(file.size)}（${file.size.toLocaleString('zh-CN')} 字节）<br>
        <strong>MIME</strong>：${mime}<br>
        <strong>猜测 MIME</strong>：${guessedMime}<br>
        <strong>最后修改</strong>：${formatDate(file.lastModified)}<br>
        <strong>webkitRelativePath</strong>：${file.webkitRelativePath || '—'}
      `;
    });
  },
};
