// 图片 Canvas 处理：加载、缩放、铺底、导出、按 KB 压控

/**
 * 从 File 读取为 HTMLImageElement
 * @param {File|Blob} file
 * @returns {Promise<HTMLImageElement>}
 */
export function readImageFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('图片解码失败'));
    };
    img.src = url;
  });
}

/**
 * Canvas 导出为 Blob
 * @param {HTMLCanvasElement} canvas
 * @param {string} mime - image/jpeg | image/png | image/webp
 * @param {number} [quality=0.92] - 仅 JPEG/WebP 有效
 */
export function canvasToBlob(canvas, mime, quality = 0.92) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality);
  });
}

/**
 * 按模式将图片绘制到指定尺寸画布
 * @param {HTMLImageElement} img
 * @param {number} width
 * @param {number} height
 * @param {'cover'|'contain'|'stretch'} mode
 * @param {string} [background='#ffffff'] - contain 时留白填充色
 */
export function renderImageToCanvas(img, width, height, mode, background = '#ffffff') {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('无法创建 Canvas 上下文');
  }
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  const sw = img.naturalWidth;
  const sh = img.naturalHeight;
  let dw = width;
  let dh = height;
  let dx = 0;
  let dy = 0;

  if (mode === 'stretch') {
    ctx.drawImage(img, 0, 0, width, height);
    return canvas;
  }

  const targetRatio = width / height;
  const sourceRatio = sw / sh;

  if (mode === 'cover') {
    if (sourceRatio > targetRatio) {
      dh = height;
      dw = (sw / sh) * height;
    } else {
      dw = width;
      dh = (sh / sw) * width;
    }
    dx = (width - dw) / 2;
    dy = (height - dh) / 2;
  } else {
    // contain
    if (sourceRatio > targetRatio) {
      dw = width;
      dh = (sh / sw) * width;
    } else {
      dh = height;
      dw = (sw / sh) * height;
    }
    dx = (width - dw) / 2;
    dy = (height - dh) / 2;
  }

  ctx.drawImage(img, dx, dy, dw, dh);
  return canvas;
}

/**
 * 仅按目标宽度等比缩放（详情图长图场景）
 * @param {HTMLImageElement} img
 * @param {number} targetWidth
 */
export function renderImageToWidth(img, targetWidth) {
  const ratio = img.naturalHeight / img.naturalWidth;
  const height = Math.round(targetWidth * ratio);
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx?.drawImage(img, 0, 0, targetWidth, height);
  return canvas;
}

/**
 * 将 Blob 压到不超过 maxKB（二分 quality，仅 JPEG/WebP）
 * @param {Blob} blob
 * @param {number} maxKB
 * @param {string} mime
 */
export async function compressBlobToMaxKB(blob, maxKB, mime) {
  const maxBytes = maxKB * 1024;
  if (blob.size <= maxBytes) {
    return blob;
  }
  if (mime !== 'image/jpeg' && mime !== 'image/webp') {
    return blob;
  }

  const img = await readImageFile(blob);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  ctx?.drawImage(img, 0, 0);

  let low = 0.35;
  let high = 0.95;
  let best = blob;

  for (let i = 0; i < 8; i++) {
    const q = (low + high) / 2;
    const trial = await canvasToBlob(canvas, mime, q);
    if (!trial) {
      break;
    }
    if (trial.size <= maxBytes) {
      best = trial;
      low = q;
    } else {
      high = q;
    }
  }
  return best;
}

/**
 * 替换文件名扩展名
 * @param {string} filename
 * @param {string} ext - 如 ".jpg"
 */
export function replaceExtension(filename, ext) {
  const dot = filename.lastIndexOf('.');
  const base = dot > 0 ? filename.slice(0, dot) : filename;
  const normalized = ext.startsWith('.') ? ext : `.${ext}`;
  return base + normalized;
}

/** MIME 与扩展名映射 */
export const IMAGE_MIME = {
  jpeg: { mime: 'image/jpeg', ext: '.jpg' },
  png: { mime: 'image/png', ext: '.png' },
  webp: { mime: 'image/webp', ext: '.webp' },
};
