// DOM 辅助：创建带 class 的元素、查询子节点

/**
 * 创建元素并可选设置 class、文本、HTML
 * @param {string} tag - 标签名
 * @param {Object} [options] - 可选配置
 * @returns {HTMLElement}
 */
export function createEl(tag, options = {}) {
  // 创建指定标签节点
  const el = document.createElement(tag);
  // 若传入 className 则写入 class 列表
  if (options.className) {
    el.className = options.className;
  }
  // 纯文本内容优先于 innerHTML
  if (options.text !== undefined) {
    el.textContent = options.text;
  } else if (options.html !== undefined) {
    el.innerHTML = options.html;
  }
  // 返回构建好的元素
  return el;
}

/**
 * 在容器内查找单个元素，找不到则抛错便于调试
 * @param {ParentNode} root - 父节点
 * @param {string} selector - CSS 选择器
 * @returns {HTMLElement}
 */
export function requireEl(root, selector) {
  // querySelector 可能为 null
  const found = root.querySelector(selector);
  // 工具初始化时缺少节点说明模板写错
  if (!found) {
    throw new Error(`缺少元素: ${selector}`);
  }
  // 断言为 HTMLElement 返回
  return /** @type {HTMLElement} */ (found);
}
