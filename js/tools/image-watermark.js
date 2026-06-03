// 工具：批量图片文字水印

import { readImageFile, canvasToBlob, IMAGE_MIME } from '../utils/image-resize.js';
import { splitFilename } from '../utils/file-meta.js';
import { downloadAsZip } from '../utils/zip-download.js';

/** @type {import('./base-tool.js').ToolDefinition} */
export default {
  id: 'image-watermark',
  title: '批量文字水印',
  description: '自定义文字、样式与位置，批量图片加水印后 ZIP 打包下载。',
  renderHtml: `
    <div class="field">
      <label class="label">水印文字</label>
      <input type="text" class="input-text" data-ref="text" value="样品 SHOP">
    </div>
    <div class="field row">
      <label class="label">字号</label>
      <input type="number" class="input-text narrow" data-ref="fontSize" value="28" min="8" max="200">
      <label class="label">颜色</label>
      <input type="color" data-ref="color" value="#ffffff">
      <label class="label">透明度</label>
      <input type="range" data-ref="opacity" min="10" max="100" value="55">
    </div>
    <div class="field">
      <label class="label">位置</label>
      <select data-ref="position" class="input-text narrow">
        <option value="br">右下角</option>
        <option value="bl">左下角</option>
        <option value="tr">右上角</option>
        <option value="tl">左上角</option>
        <option value="center">居中</option>
        <option value="tile">平铺全屏</option>
      </select>
    </div>
    <div class="field">
      <label class="label">图片（多选）</label>
      <input type="file" class="input-file" data-ref="multi" accept="image/*" multiple>
    </div>
    <div class="field row">
      <label class="label">输出</label>
      <select data-ref="format" class="input-text narrow">
        <option value="jpeg">JPG</option>
        <option value="png">PNG</option>
      </select>
    </div>
    <button type="button" class="btn primary" data-ref="runBtn">生成并 ZIP 下载</button>
    <div class="info-box" data-ref="log">等待操作</div>
  `,
  bind(root) {
    const textInput = root.querySelector('[data-ref="text"]');
    const fontSizeInput = root.querySelector('[data-ref="fontSize"]');
    const colorInput = root.querySelector('[data-ref="color"]');
    const opacityInput = root.querySelector('[data-ref="opacity"]');
    const positionSelect = root.querySelector('[data-ref="position"]');
    const multi = root.querySelector('[data-ref="multi"]');
    const formatSelect = root.querySelector('[data-ref="format"]');
    const runBtn = root.querySelector('[data-ref="runBtn"]');
    const log = root.querySelector('[data-ref="log"]');

    /**
     * 在 canvas 上绘制水印
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} w
     * @param {number} h
     */
    function drawWatermark(ctx, w, h) {
      const text = textInput?.value?.trim() || 'WATERMARK';
      const size = Number(fontSizeInput?.value || 28);
      const color = colorInput?.value || '#ffffff';
      const alpha = Number(opacityInput?.value || 55) / 100;
      const pos = positionSelect?.value || 'br';

      ctx.save();
      ctx.font = `bold ${size}px system-ui, sans-serif`;
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;

      const metrics = ctx.measureText(text);
      const tw = metrics.width;
      const th = size;

      if (pos === 'tile') {
        const stepX = tw + 80;
        const stepY = th + 60;
        ctx.translate(w / 2, h / 2);
        ctx.rotate((-24 * Math.PI) / 180);
        for (let y = -h; y < h * 2; y += stepY) {
          for (let x = -w; x < w * 2; x += stepX) {
            ctx.fillText(text, x - w, y - h);
          }
        }
      } else {
        const pad = 16;
        let x = pad;
        let y = pad + th;
        if (pos.includes('r')) {
          x = w - tw - pad;
        }
        if (pos.includes('b')) {
          y = h - pad;
        }
        if (pos === 'center') {
          x = (w - tw) / 2;
          y = (h + th) / 2;
        }
        if (pos === 'tr' || pos === 'tl') {
          y = pad + th;
        }
        ctx.fillText(text, x, y);
      }
      ctx.restore();
    }

    runBtn?.addEventListener('click', async () => {
      const files = Array.from(multi?.files || []);
      if (files.length === 0) {
        alert('请选择图片');
        return;
      }
      const fmt = formatSelect?.value || 'jpeg';
      const spec = IMAGE_MIME[fmt] || IMAGE_MIME.jpeg;

      if (log) {
        log.textContent = '处理中…';
      }

      const entries = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const img = await readImageFile(file);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          continue;
        }
        ctx.drawImage(img, 0, 0);
        drawWatermark(ctx, canvas.width, canvas.height);
        const blob = await canvasToBlob(canvas, spec.mime, 0.9);
        if (blob) {
          const { base } = splitFilename(file.name);
          entries.push({
            name: `${base}_wm${spec.ext}`,
            blob,
          });
        }
      }

      if (entries.length === 0) {
        alert('生成失败');
        return;
      }
      await downloadAsZip(entries, 'watermarked_images.zip');
      if (log) {
        log.textContent = `已完成 ${entries.length} 张，已打包下载。`;
      }
    });
  },
};
