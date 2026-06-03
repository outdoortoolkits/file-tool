// 工具：电商平台规格图一键生成

import { ECOMMERCE_TEMPLATES, renderByTemplate } from '../data/ecommerce-templates.js';
import { readImageFile, IMAGE_MIME } from '../utils/image-resize.js';
import { downloadAsZip } from '../utils/zip-download.js';
import { triggerDownload } from '../utils/download.js';
import { formatBytes } from '../utils/format.js';

/** @type {import('./base-tool.js').ToolDefinition} */
export default {
  id: 'ecommerce-img',
  title: '电商规格图',
  description: '淘宝/拼多多/抖店/亚马逊/1688 等尺寸模板，批量出图并 ZIP 打包，自动压控体积。',
  renderHtml: `
    <div class="field">
      <label class="label">平台模板</label>
      <select data-ref="templateSelect" class="input-text"></select>
    </div>
    <div class="field row">
      <label class="label">输出格式</label>
      <select data-ref="formatSelect" class="input-text narrow">
        <option value="jpeg">JPG</option>
        <option value="png">PNG</option>
        <option value="webp">WebP</option>
      </select>
      <label class="label">品质</label>
      <input type="range" data-ref="quality" min="60" max="100" value="88">
    </div>
    <div class="field">
      <label class="label">选择图片（可多选）</label>
      <input type="file" class="input-file" data-ref="multiInput" accept="image/*" multiple>
    </div>
    <button type="button" class="btn primary" data-ref="zipBtn">批量生成并 ZIP 下载</button>
    <button type="button" class="btn secondary" data-ref="singleBtn">仅处理第一张并下载</button>
    <div class="info-box" data-ref="log">选择模板与图片后开始</div>
  `,
  bind(root) {
    const templateSelect = root.querySelector('[data-ref="templateSelect"]');
    const formatSelect = root.querySelector('[data-ref="formatSelect"]');
    const quality = root.querySelector('[data-ref="quality"]');
    const multiInput = root.querySelector('[data-ref="multiInput"]');
    const zipBtn = root.querySelector('[data-ref="zipBtn"]');
    const singleBtn = root.querySelector('[data-ref="singleBtn"]');
    const log = root.querySelector('[data-ref="log"]');

    ECOMMERCE_TEMPLATES.forEach((tpl) => {
      const opt = document.createElement('option');
      opt.value = tpl.id;
      opt.textContent = `[${tpl.platform}] ${tpl.name}`;
      templateSelect?.appendChild(opt);
    });

    async function processFiles(singleOnly) {
      const tplId = templateSelect?.value;
      const tpl = ECOMMERCE_TEMPLATES.find((t) => t.id === tplId);
      const files = Array.from(multiInput?.files || []);
      if (!tpl || files.length === 0) {
        alert('请选择模板和图片');
        return;
      }
      const fmtKey = formatSelect?.value || 'jpeg';
      const spec = IMAGE_MIME[fmtKey] || IMAGE_MIME.jpeg;
      const q = Number(quality?.value || 88) / 100;
      const targets = singleOnly ? files.slice(0, 1) : files;

      if (log) {
        log.textContent = `处理中 0 / ${targets.length}…`;
      }

      const entries = [];
      for (let i = 0; i < targets.length; i++) {
        const file = targets[i];
        const img = await readImageFile(file);
        const blob = await renderByTemplate(img, tpl, spec.mime, q);
        if (!blob) {
          continue;
        }
        const base = file.name.replace(/\.[^.]+$/, '');
        const outName = `${base}_${tpl.id}${spec.ext}`;
        entries.push({ name: outName, blob });
        if (log) {
          log.textContent = `已处理 ${i + 1} / ${targets.length}：${outName}（${formatBytes(blob.size)}）`;
        }
      }

      if (entries.length === 0) {
        alert('没有生成任何文件');
        return;
      }
      if (singleOnly) {
        triggerDownload(entries[0].blob, entries[0].name);
      } else {
        await downloadAsZip(entries, `ecommerce_${tpl.id}.zip`);
        if (log) {
          log.textContent += `\n已打包 ${entries.length} 个文件。`;
        }
      }
    }

    zipBtn?.addEventListener('click', () => processFiles(false));
    singleBtn?.addEventListener('click', () => processFiles(true));
  },
};
