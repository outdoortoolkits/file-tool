// 入口：DOM 就绪后启动应用

import { bootstrapApp } from './core/app.js';

// 文档加载完成后执行
document.addEventListener('DOMContentLoaded', () => {
  // 启动主应用逻辑
  bootstrapApp();
});
