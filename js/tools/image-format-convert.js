// 工具：图片格式批量互转（Canvas；GIF 仅支持转出为其他格式）

import { readImageFile, canvasToBlob, replaceExtension, IMAGE_MIME } from '../utils/image-resize.js';
import { downloadAsZip } from '../utils/zip-download.js';
import { formatBytes } from '../utils/format.js';

/** @type {import('./base-tool.js').ToolDefinition} */
export default {
  id: 'image-format-convert',
  title: '图片格式转换',
  description: 'JPG / PNG / WebP 批量互转；GIF 可转为静图，浏览器无法原生生成 GIF。',
  renderHtml: `
    <div class="field row">
      <label class="label">目标格式</label>
      <select data-ref="target" class="input-text narrow">
        <option value="jpeg">JPG</option>
        <option value="png">PNG</option>
        <option value="webp">WebP</option>
      </select>
      <label class="label">品质</label>
      <input type="range" data-ref="quality" min="50" max="100" value="85">
    </div>
    <div class="field">
      <label class="label">图片（多选，含 GIF）</label>
      <input type="file" class="input-file" data-ref="multi" accept="image/*" multiple>
    </div>
    <button type="button" class="btn primary" data-ref="zipBtn">转换并 ZIP 下载</button>
    <div class="info-box" data-ref="log"></div>
    <p class="hint">说明：GIF 动画仅导出第一帧；导出为 GIF 需专用编码库，当前未纳入。</p>
  `,
  bind(root) {
    const target = root.querySelector('[data-ref="target"]');
    const quality = root.querySelector('[data-ref="quality"]');
    const multi = root.querySelector('[data-ref="multi"]');
    const zipBtn = root.querySelector('[data-ref="zipBtn"]');
    const log = root.querySelector('[data-ref="log"]');

    zipBtn?.addEventListener('click', async () => {
      const files = Array.from(multi?.files || []);
      if (files.length === 0) {
        alert('请选择图片');
        return;
      }
      const fmt = target?.value || 'jpeg';
      const spec = IMAGE_MIME[fmt];
      if (!spec) {
        alert('不支持的目标格式');
        return;
      }
      const q = Number(quality?.value || 85) / 100;
      const entries = [];

      for (const file of files) {
        try {
          const img = await readImageFile(file);
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            throw new Error('无法创建画布');
          }
          if (fmt === 'jpeg') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0);
          const blob = await canvasToBlob(canvas, spec.mime, q);
          if (blob) {
            entries.push({
              name: replaceExtension(file.name, spec.ext),
              blob,
            });
          }
        } catch (err) {
          if (log) {
            log.textContent += `\n跳过 ${file.name}：${err.message}`;
          }
        }
      }

      if (entries.length === 0) {
        alert('没有成功转换的文件');
        return;
      }
      await downloadAsZip(entries, `convert_${fmt}.zip`);
      if (log) {
        const sizes = entries.map((e) => formatBytes(e.blob.size)).join(', ');
        log.textContent = `成功 ${entries.length} 个。体积：${sizes}`;
      }
    });
  },
};
