// 按需加载 CDN 脚本与样式，避免首屏加载全部商用库

// 已加载或加载中的 Promise 缓存，key 为 URL
const loadCache = new Map();

/**
 * 动态插入 script 标签
 * @param {string} src - 脚本 URL
 * @returns {Promise<void>}
 */
export function loadScript(src) {
  // 若已在加载或已完成，直接复用 Promise
  if (loadCache.has(src)) {
    return loadCache.get(src);
  }
  const promise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`脚本加载失败: ${src}`));
    document.head.appendChild(script);
  });
  loadCache.set(src, promise);
  return promise;
}

/**
 * 动态插入 link 样式表
 * @param {string} href - CSS URL
 * @returns {Promise<void>}
 */
export function loadStylesheet(href) {
  if (loadCache.has(href)) {
    return loadCache.get(href);
  }
  const promise = new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.onload = () => resolve();
    link.onerror = () => reject(new Error(`样式加载失败: ${href}`));
    document.head.appendChild(link);
  });
  loadCache.set(href, promise);
  return promise;
}

/** Cropper.js 1.6.x（裁切、旋转） */
export async function ensureCropper() {
  await Promise.all([
    loadStylesheet('https://cdn.jsdelivr.net/npm/cropperjs@1.6.2/dist/cropper.min.css'),
    loadScript('https://cdn.jsdelivr.net/npm/cropperjs@1.6.2/dist/cropper.min.js'),
  ]);
  if (!window.Cropper) {
    throw new Error('Cropper 未就绪');
  }
  return window.Cropper;
}

/** JSZip 3.x（批量打包下载） */
export async function ensureJSZip() {
  await loadScript('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js');
  if (!window.JSZip) {
    throw new Error('JSZip 未就绪');
  }
  return window.JSZip;
}

/** exif-js（读取 EXIF） */
export async function ensureExif() {
  await loadScript('https://cdn.jsdelivr.net/npm/exif-js/exif.js');
  if (!window.EXIF) {
    throw new Error('EXIF 库未就绪');
  }
  return window.EXIF;
}
