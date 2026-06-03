// 文件哈希：MD5（SparkMD5）与 SHA-256（Web Crypto）

/**
 * 读取 File 为 ArrayBuffer
 * @param {File} file - 用户选择的文件
 * @returns {Promise<ArrayBuffer>}
 */
function readFileAsArrayBuffer(file) {
  // 返回 Promise 包装 FileReader
  return new Promise((resolve, reject) => {
    // 创建文件读取器
    const reader = new FileReader();
    // 读取完成时 resolve 结果
    reader.onload = (event) => resolve(event.target.result);
    // 读取出错时 reject
    reader.onerror = () => reject(reader.error);
    // 以二进制缓冲区方式读取
    reader.readAsArrayBuffer(file);
  });
}

/**
 * 计算文件的 MD5 十六进制字符串（依赖全局 SparkMD5）
 * @param {File} file - 待计算文件
 * @returns {Promise<string>}
 */
export async function computeMd5(file) {
  // 先读入完整内容为 ArrayBuffer
  const buffer = await readFileAsArrayBuffer(file);
  // 使用 SparkMD5 增量计算器
  const spark = new SparkMD5.ArrayBuffer();
  // 追加缓冲区数据
  spark.append(buffer);
  // 返回 32 位十六进制 MD5
  return spark.end();
}

/**
 * 将 ArrayBuffer 转为小写十六进制字符串
 * @param {ArrayBuffer} buffer - 原始字节
 * @returns {string}
 */
function bufferToHex(buffer) {
  // 转成 Uint8Array 便于逐字节访问
  const bytes = new Uint8Array(buffer);
  // 每字节格式化为两位 hex 再拼接
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * 计算文件的 SHA-256 十六进制字符串
 * @param {File} file - 待计算文件
 * @returns {Promise<string>}
 */
export async function computeSha256(file) {
  // 读入文件二进制
  const buffer = await readFileAsArrayBuffer(file);
  // 使用 SubtleCrypto 做 SHA-256
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  // 摘要转 hex 返回
  return bufferToHex(digest);
}
