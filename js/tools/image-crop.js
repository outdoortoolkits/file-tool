// 工具：可视化图片裁切（Cropper.js）

import { ensureCropper } from '../utils/cdn-loader.js';
import { canvasToBlob, replaceExtension, IMAGE_MIME } from '../utils/image-resize.js';
import { triggerDownload } from '../utils/download.js';

/** @type {import('./base-tool.js').ToolDefinition} */
export default {
  id: 'image-crop',
  title: '图片裁切',
  description: '自由框选、旋转、镜像；预设比例与自定义像素导出 JPG/PNG。',
  renderHtml: `
    <div class="field">
      <label class="label">选择图片</label>
      <input type="file" class="input-file" data-ref="fileInput" accept="image/*">
    </div>
    <div class="crop-stage" data-ref="stage" hidden>
      <img data-ref="cropImg" alt="裁切预览" class="crop-img">
    </div>
    <div class="toolbar" data-ref="toolbar" hidden>
      <div class="field row">
        <label class="label">比例</label>
        <select data-ref="ratioSelect" class="input-text narrow">
          <option value="free">自由</option>
          <option value="1">1:1</option>
          <option value="0.75">3:4</option>
          <option value="1.333333">4:3</option>
          <option value="1.777778">16:9</option>
          <option value="2.35">2.35:1</option>
        </select>
        <label class="label"><input type="checkbox" data-ref="lockRatio" checked> 锁定宽高比</label>
      </div>
      <div class="field row">
        <input type="number" class="input-text narrow" data-ref="outW" placeholder="导出宽 px" min="1">
        <input type="number" class="input-text narrow" data-ref="outH" placeholder="导出高 px" min="1">
      </div>
      <div class="btn-row">
        <button type="button" class="btn secondary" data-action="rotate-l">左转 90°</button>
        <button type="button" class="btn secondary" data-action="rotate-r">右转 90°</button>
        <button type="button" class="btn secondary" data-action="flip-x">水平镜像</button>
        <button type="button" class="btn secondary" data-action="flip-y">垂直镜像</button>
      </div>
      <div class="field row">
        <label class="label">格式</label>
        <select data-ref="formatSelect" class="input-text narrow">
          <option value="jpeg">JPG</option>
          <option value="png">PNG</option>
        </select>
        <label class="label">品质 <span data-ref="qualityVal">92</span>%</label>
        <input type="range" data-ref="qualityRange" min="50" max="100" value="92">
      </div>
      <button type="button" class="btn primary" data-ref="exportBtn">导出下载</button>
    </div>
    <p class="hint" data-ref="hint">首次使用将加载 Cropper.js（需联网）</p>
  `,
  bind(root) {
    const fileInput = root.querySelector('[data-ref="fileInput"]');
    const stage = root.querySelector('[data-ref="stage"]');
    const cropImg = root.querySelector('[data-ref="cropImg"]');
    const toolbar = root.querySelector('[data-ref="toolbar"]');
    const ratioSelect = root.querySelector('[data-ref="ratioSelect"]');
    const lockRatio = root.querySelector('[data-ref="lockRatio"]');
    const outW = root.querySelector('[data-ref="outW"]');
    const outH = root.querySelector('[data-ref="outH"]');
    const formatSelect = root.querySelector('[data-ref="formatSelect"]');
    const qualityRange = root.querySelector('[data-ref="qualityRange"]');
    const qualityVal = root.querySelector('[data-ref="qualityVal"]');
    const exportBtn = root.querySelector('[data-ref="exportBtn"]');
    const hint = root.querySelector('[data-ref="hint"]');

    if (!fileInput || !stage) {
      return;
    }

    /** @type {import('cropperjs').default|null} */
    let cropper = null;
    let sourceFile = null;
    let objectUrl = null;
    /** @type {HTMLImageElement|null} */
    let cropImgEl = root.querySelector('[data-ref="cropImg"]');

    function destroyCropper() {
      if (cropper) {
        cropper.destroy();
        cropper = null;
      }
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        objectUrl = null;
      }
    }

    /** Cropper.destroy 后需新建 img，否则二次选图无法初始化 */
    function recreateCropImage() {
      destroyCropper();
      stage.querySelectorAll('img').forEach((node) => node.remove());
      const img = document.createElement('img');
      img.className = 'crop-img';
      img.alt = '裁切预览';
      stage.appendChild(img);
      cropImgEl = img;
      return img;
    }

    ratioSelect?.addEventListener('change', () => {
      if (!cropper) {
        return;
      }
      const val = ratioSelect.value;
      if (val === 'free') {
        cropper.setAspectRatio(NaN);
      } else {
        cropper.setAspectRatio(Number(val));
      }
    });

    lockRatio?.addEventListener('change', () => {
      if (!cropper) {
        return;
      }
      cropper.setAspectRatio(lockRatio.checked && ratioSelect?.value !== 'free'
        ? Number(ratioSelect.value) || NaN
        : NaN);
    });

    qualityRange?.addEventListener('input', () => {
      if (qualityVal) {
        qualityVal.textContent = qualityRange.value;
      }
    });

    root.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!cropper) {
          return;
        }
        const action = btn.getAttribute('data-action');
        if (action === 'rotate-l') {
          cropper.rotate(-90);
        } else if (action === 'rotate-r') {
          cropper.rotate(90);
        } else if (action === 'flip-x') {
          const d = cropper.getData();
          cropper.scaleX(d.scaleX ? -d.scaleX : -1);
        } else if (action === 'flip-y') {
          const d = cropper.getData();
          cropper.scaleY(d.scaleY ? -d.scaleY : -1);
        }
      });
    });

    fileInput.addEventListener('change', async (event) => {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }
      sourceFile = file;
      if (hint) {
        hint.textContent = '正在加载裁切组件…';
      }
      try {
        const Cropper = await ensureCropper();
        const img = recreateCropImage();
        stage.removeAttribute('hidden');
        toolbar?.removeAttribute('hidden');
        objectUrl = URL.createObjectURL(file);
        await new Promise((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject(new Error('图片加载失败'));
          img.src = objectUrl;
        });
        cropper = new Cropper(img, {
          viewMode: 1,
          dragMode: 'move',
          autoCropArea: 0.9,
          responsive: true,
          background: false,
        });
        if (hint) {
          hint.textContent = '拖拽调整裁切框，完成后点击导出';
        }
      } catch (err) {
        if (hint) {
          hint.textContent = `加载失败：${err.message}`;
        }
      }
    });

    exportBtn?.addEventListener('click', async () => {
      if (!cropper || !sourceFile) {
        alert('请先选择图片');
        return;
      }
      const fmt = formatSelect?.value || 'jpeg';
      const spec = IMAGE_MIME[fmt] || IMAGE_MIME.jpeg;
      const quality = Number(qualityRange?.value || 92) / 100;
      const w = Number(outW?.value) || undefined;
      const h = Number(outH?.value) || undefined;

      const canvas = cropper.getCroppedCanvas({
        width: w,
        height: h,
        imageSmoothingEnabled: true,
        imageSmoothingQuality: 'high',
      });
      if (!canvas) {
        alert('无法生成裁切结果');
        return;
      }
      const blob = await canvasToBlob(canvas, spec.mime, quality);
      if (!blob) {
        alert('导出失败');
        return;
      }
      const name = replaceExtension(sourceFile.name, spec.ext);
      triggerDownload(blob, name);
    });

    return () => destroyCropper();
  },
};
