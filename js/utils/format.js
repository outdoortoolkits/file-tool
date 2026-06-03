// 格式化工具：把字节数等原始数值转成人类可读字符串

/**
 * 将字节数格式化为带单位的可读字符串（B / KB / MB / GB）
 * @param {number} bytes - 文件字节数
 * @returns {string} 例如 "1.25 MB"
 */
export function formatBytes(bytes) {
  // 无文件或非法值时直接返回占位
  if (bytes === 0 || Number.isNaN(bytes)) {
    return '0 B';
  }
  // 以 1024 为底的单位阶梯
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  // 当前落在第几个单位（对数下标）
  const index = Math.floor(Math.log(bytes) / Math.log(1024));
  // 换算到对应单位并保留两位小数
  const value = bytes / Math.pow(1024, index);
  // 拼接数值与单位后返回
  return `${value.toFixed(2)} ${units[index]}`;
}

/**
 * 将时间戳格式化为本地日期时间字符串
 * @param {number} timestamp - Unix 毫秒时间戳
 * @returns {string} 本地化日期时间
 */
export function formatDate(timestamp) {
  // 用浏览器本地化规则渲染日期时间
  return new Date(timestamp).toLocaleString('zh-CN');
}
