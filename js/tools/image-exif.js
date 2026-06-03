// 工具：商品图 EXIF 提取与 TXT 导出

import { ensureExif } from '../utils/cdn-loader.js';
import { triggerDownload } from '../utils/download.js';
import { splitFilename } from '../utils/file-meta.js';

/** @type {import('./base-tool.js').ToolDefinition} */
export default {
  id: 'image-exif',
  title: 'EXIF 信息提取',
  description: '读取相机、拍摄时间、GPS、光圈等 EXIF，清单展示并导出 TXT 便于溯源。',
  renderHtml: `
    <div class="field">
      <label class="label">选择图片（可多选）</label>
      <input type="file" class="input-file" data-ref="multi" accept="image/*" multiple>
    </div>
    <button type="button" class="btn primary" data-ref="readBtn">读取 EXIF</button>
    <button type="button" class="btn secondary" data-ref="exportBtn" disabled>导出 TXT 清单</button>
    <pre class="exif-log" data-ref="log">选择 JPEG 等含 EXIF 的图片（需联网加载 exif-js）</pre>
  `,
  bind(root) {
    const multi = root.querySelector('[data-ref="multi"]');
    const readBtn = root.querySelector('[data-ref="readBtn"]');
    const exportBtn = root.querySelector('[data-ref="exportBtn"]');
    const log = root.querySelector('[data-ref="log"]');

    /** @type {string[]} */
    let reportLines = [];

    const EXIF_KEYS = [
      'Make',
      'Model',
      'DateTime',
      'DateTimeOriginal',
      'ExposureTime',
      'FNumber',
      'ISOSpeedRatings',
      'FocalLength',
      'LensModel',
      'GPSLatitude',
      'GPSLongitude',
      'GPSAltitude',
      'ImageWidth',
      'ImageHeight',
      'Orientation',
      'Software',
    ];

    function formatTags(allMeta, fileName) {
      const lines = [`======== ${fileName} ========`];
      EXIF_KEYS.forEach((key) => {
        const val = allMeta[key];
        if (val !== undefined && val !== '') {
          lines.push(`${key}: ${val}`);
        }
      });
      if (lines.length === 1) {
        lines.push('（未读取到常见 EXIF 字段，可能已被平台剥离）');
      }
      return lines;
    }

    readBtn?.addEventListener('click', async () => {
      const files = Array.from(multi?.files || []);
      if (files.length === 0) {
        alert('请选择图片');
        return;
      }
      if (log) {
        log.textContent = '加载 EXIF 库并解析…';
      }

      try {
        const EXIF = await ensureExif();
        reportLines = [];

        for (const file of files) {
          const url = URL.createObjectURL(file);
          try {
            const img = new Image();
            await new Promise((resolve, reject) => {
              img.onload = resolve;
              img.onerror = () => reject(new Error('图片加载失败'));
              img.src = url;
            });

            const meta = await Promise.race([
              new Promise((resolve) => {
                EXIF.getData(img, function () {
                  const tags = EXIF.getAllTags(this);
                  resolve(tags || {});
                });
              }),
              new Promise((_, reject) => {
                setTimeout(() => reject(new Error('EXIF 解析超时')), 15000);
              }),
            ]);
            reportLines.push(...formatTags(meta, file.name), '');
          } catch (fileErr) {
            reportLines.push(
              `======== ${file.name} ========`,
              `读取失败：${fileErr.message}`,
              '',
            );
          } finally {
            URL.revokeObjectURL(url);
          }
        }

        if (log) {
          log.textContent = reportLines.join('\n');
        }
        exportBtn?.removeAttribute('disabled');
      } catch (err) {
        if (log) {
          log.textContent = `失败：${err.message}`;
        }
      }
    });

    exportBtn?.addEventListener('click', () => {
      if (reportLines.length === 0) {
        return;
      }
      const blob = new Blob([reportLines.join('\n')], { type: 'text/plain;charset=utf-8' });
      const { base } = splitFilename('exif-report.txt');
      triggerDownload(blob, `${base}_${Date.now()}.txt`);
    });
  },
};
