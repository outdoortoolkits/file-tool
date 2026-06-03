// 工具模块约定：每个工具文件默认导出一个 ToolDefinition

/**
 * @typedef {Object} ToolDefinition
 * @property {string} id - 唯一标识，用于面板 id 与路由
 * @property {string} title - 侧栏显示名称
 * @property {string} description - 工具简短说明
 * @property {string} renderHtml - 面板内静态 HTML 片段
 * @property {(root: HTMLElement) => (() => void)|void} bind - 绑定事件，可返回卸载函数
 */

/**
 * 生成标准工具面板的包裹 HTML
 * @param {ToolDefinition} tool - 工具定义
 * @returns {string}
 */
export function wrapPanelHtml(tool) {
  // 每个工具一块 panel，id 与路由约定一致
  return `
    <section id="panel-${tool.id}" class="tool-panel" data-tool="${tool.id}">
      <header class="tool-header">
        <h2 class="tool-title">${tool.title}</h2>
        <p class="tool-desc">${tool.description}</p>
      </header>
      <div class="tool-body">
        ${tool.renderHtml}
      </div>
    </section>
  `;
}
