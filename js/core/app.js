// 应用启动：渲染侧栏与面板、挂载各工具、初始化路由

// 从注册表导入所有工具定义
import { toolRegistry } from '../tools/index.js';
// 面板 HTML 包裹函数
import { wrapPanelHtml } from '../tools/base-tool.js';
// 侧栏路由初始化
import { initRouter } from './router.js';

/**
 * 启动 File Tool 应用
 * @returns {() => void} 卸载函数，供将来扩展热重载
 */
export function bootstrapApp() {
  // 查询侧栏导航挂载点
  const navEl = document.getElementById('app-nav');
  // 查询工具面板挂载点
  const panelsEl = document.getElementById('app-panels');
  // 任一挂载点缺失则抛错，便于开发期发现
  if (!navEl || !panelsEl) {
    throw new Error('缺少 #app-nav 或 #app-panels');
  }

  // 清空侧栏旧内容（热重载场景）
  navEl.innerHTML = '';
  // 清空主区旧面板
  panelsEl.innerHTML = '';

  // 收集各工具 bind 返回的清理函数
  const unmountFns = [];

  // 按注册表顺序渲染每个工具
  toolRegistry.forEach((tool, index) => {
    // 创建侧栏导航按钮元素
    const btn = document.createElement('button');
    // 按钮类型为 button，避免在 form 内误提交
    btn.type = 'button';
    // 第一个工具默认带 active 样式
    btn.className = `nav-btn${index === 0 ? ' active' : ''}`;
    // 写入路由用的工具 id
    btn.setAttribute('data-tool-id', tool.id);
    // 按钮文案为工具标题
    btn.textContent = tool.title;
    // 按钮插入侧栏
    navEl.appendChild(btn);

    // 临时 div 用于解析 HTML 字符串
    const wrapper = document.createElement('div');
    // 将工具面板 HTML 写入临时容器
    wrapper.innerHTML = wrapPanelHtml(tool).trim();
    // 取出解析后的 section 根节点
    const panel = wrapper.firstElementChild;
    // 解析失败则跳过该工具
    if (!panel) {
      return;
    }
    // 仅首个工具面板默认可见
    if (index === 0) {
      panel.classList.add('show');
    }
    // 面板插入主内容区
    panelsEl.appendChild(panel);

    // 在当前面板根节点上绑定事件与逻辑
    const cleanup = tool.bind(/** @type {HTMLElement} */ (panel));
    // 若工具提供了卸载函数则登记
    if (typeof cleanup === 'function') {
      unmountFns.push(cleanup);
    }
  });

  // 绑定侧栏点击与面板显隐
  initRouter(navEl, panelsEl);

  // 向调用方返回统一卸载入口
  return () => {
    // 依次执行各工具清理
    unmountFns.forEach((fn) => fn());
  };
}
