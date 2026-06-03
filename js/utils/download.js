// 浏览器端触发文件下载的通用方法

/**
 * 用 Blob / File 在本地触发一次下载
 * @param {Blob} blob - 要下载的二进制内容
 * @param {string} filename - 保存时使用的文件名
 */
export function triggerDownload(blob, filename) {
  // 为 Blob 创建临时 object URL
  const url = URL.createObjectURL(blob);
  // 创建隐藏的 <a> 元素
  const anchor = document.createElement('a');
  // 指向 Blob URL
  anchor.href = url;
  // 指定下载文件名
  anchor.download = filename;
  // 挂到 DOM 以兼容部分浏览器
  document.body.appendChild(anchor);
  // 程序化点击触发下载
  anchor.click();
  // 从 DOM 移除临时节点
  document.body.removeChild(anchor);
  // 释放 object URL，避免内存泄漏
  URL.revokeObjectURL(url);
}
