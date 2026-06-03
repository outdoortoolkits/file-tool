// 工具：批量重命名预览与逐个下载

import { splitFilename } from '../utils/file-meta.js';
import { triggerDownload } from '../utils/download.js';

/** @type {import('./base-tool.js').ToolDefinition} */
export default {
  id: 'batch-rename',
  title: '批量重命名预览',
  description: '多选文件，用 {name} {ext} {index} 模板生成新文件名并预览，可逐个下载。',
  renderHtml: `
    <div class="field">
      <label class="label">选择多个文件</label>
      <input type="file" class="input-file" data-ref="multiInput" multiple>
    </div>
    <div class="field">
      <label class="label">命名模板</label>
      <input type="text" class="input-text" data-ref="templateInput" value="{index}_{name}{ext}">
      <p class="hint">占位符：{name} 主名、{ext} 扩展名（含点）、{index} 从 1 开始的序号</p>
    </div>
    <button type="button" class="btn secondary" data-ref="previewBtn">刷新预览</button>
    <ul class="rename-list" data-ref="previewList"></ul>
  `,
  bind(root) {
    const multiInput = root.querySelector('[data-ref="multiInput"]');
    const templateInput = root.querySelector('[data-ref="templateInput"]');
    const previewBtn = root.querySelector('[data-ref="previewBtn"]');
    const previewList = root.querySelector('[data-ref="previewList"]');
    if (!multiInput || !templateInput || !previewBtn || !previewList) {
      return;
    }

    /** 根据模板生成新文件名 */
    function applyTemplate(file, index, template) {
      const { base, ext } = splitFilename(file.name);
      return template
        .replaceAll('{name}', base)
        .replaceAll('{ext}', ext)
        .replaceAll('{index}', String(index));
    }

    function renderPreview() {
      const files = Array.from(multiInput.files || []);
      previewList.innerHTML = '';
      if (files.length === 0) {
        previewList.innerHTML = '<li class="hint">请先选择文件</li>';
        return;
      }
      const template = templateInput.value.trim() || '{name}{ext}';

      files.forEach((file, i) => {
        const newName = applyTemplate(file, i + 1, template);
        const li = document.createElement('li');
        li.className = 'rename-item';
        li.innerHTML = `
          <span>${file.name} → <strong>${newName}</strong></span>
          <button type="button" class="btn small">下载</button>
        `;
        const btn = li.querySelector('button');
        btn?.addEventListener('click', () => triggerDownload(file, newName));
        previewList.appendChild(li);
      });
    }

    multiInput.addEventListener('change', renderPreview);
    previewBtn.addEventListener('click', renderPreview);
    templateInput.addEventListener('input', renderPreview);
  },
};
