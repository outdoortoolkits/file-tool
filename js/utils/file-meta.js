// 文件元信息解析：文件名、扩展名、MIME 等

/**
 * 从完整文件名中拆出「主名」与「扩展名」
 * @param {string} filename - 例如 "photo.test.jpg"
 * @returns {{ base: string, ext: string }} base 为主名，ext 含前导点
 */
export function splitFilename(filename) {
  // 按点分割成各段
  const parts = filename.split('.');
  // 无扩展名：整段即主名
  if (parts.length <= 1) {
    return { base: filename, ext: '' };
  }
  // 最后一段为扩展名
  const ext = parts.pop();
  // 其余段用点拼回主名（支持多段主名）
  const base = parts.join('.');
  // 扩展名统一带前导点
  return { base, ext: ext ? `.${ext}` : '' };
}

/**
 * 根据扩展名猜测常见 MIME（仅作展示，最终以 file.type 为准）
 * @param {string} ext - 带点扩展名，如 ".png"
 * @returns {string} 猜测的 MIME 或 "application/octet-stream"
 */
export function guessMimeFromExt(ext) {
  // 常见扩展名到 MIME 的映射表
  const map = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf',
    '.txt': 'text/plain',
    '.json': 'application/json',
    '.zip': 'application/zip',
  };
  // 转小写后查表，未知则二进制流
  return map[ext.toLowerCase()] || 'application/octet-stream';
}
