// 侧栏 / Tab 路由：切换当前显示的工具面板

/**
 * 绑定导航按钮与面板容器的显隐切换
 * @param {HTMLElement} navRoot - 放置 .nav-btn 的容器
 * @param {HTMLElement} panelsRoot - 放置 .tool-panel 的容器
 */
export function initRouter(navRoot, panelsRoot) {
  // 收集所有导航按钮
  const navButtons = navRoot.querySelectorAll('.nav-btn');
  // 收集所有工具面板
  const panels = panelsRoot.querySelectorAll('.tool-panel');

  // 为每个导航按钮绑定点击
  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      // 目标工具 id 存在 data-tool-id 上
      const toolId = btn.getAttribute('data-tool-id');
      // 无 id 则忽略
      if (!toolId) {
        return;
      }
      // 清除所有按钮的激活样式
      navButtons.forEach((b) => b.classList.remove('active'));
      // 隐藏所有面板
      panels.forEach((p) => p.classList.remove('show'));
      // 激活当前按钮
      btn.classList.add('active');
      // 显示对应 id 的面板
      const panel = panelsRoot.querySelector(`#panel-${toolId}`);
      // 找到面板则加上 show
      if (panel) {
        panel.classList.add('show');
      }
    });
  });
}
