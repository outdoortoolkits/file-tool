// 工具：图片像素识别（宽、高、总像素、百万像素）

/** @type {import('./base-tool.js').ToolDefinition} */
export default {
  // 路由与面板使用的唯一 id
  id: 'image-pixels',
  // 侧栏标题
  title: '图片像素识别',
  // 功能说明
  description: '上传图片后自动读取宽高与像素总量，适合素材规格核对。',
  // 面板内静态结构
  renderHtml: `
    <div class="field">
      <label class="label">选择图片</label>
      <input type="file" class="input-file" data-ref="imgInput" accept="image/*">
    </div>
    <div class="info-box" data-ref="imgInfo">上传图片后显示像素信息</div>
  `,
  /**
   * 绑定文件选择与图片解码逻辑
   * @param {HTMLElement} root - 本工具面板根节点
   */
  bind(root) {
    // 文件输入框
    const input = root.querySelector('[data-ref="imgInput"]');
    // 结果展示区域
    const info = root.querySelector('[data-ref="imgInfo"]');
    // 缺少节点则不继续（模板错误）
    if (!input || !info) {
      return;
    }

    // 选择文件后触发
    input.addEventListener('change', (event) => {
      // 取第一个文件
      const file = event.target.files?.[0];
      // 未选文件则返回
      if (!file) {
        return;
      }
      // 创建 Image 用于读取自然尺寸
      const img = new Image();
      // 用 object URL 加载本地文件
      img.src = URL.createObjectURL(file);
      // 解码完成后读取宽高
      img.onload = () => {
        // 图片宽度（像素）
        const w = img.width;
        // 图片高度（像素）
        const h = img.height;
        // 总像素数
        const total = w * h;
        // 百万像素（MP）
        const mp = (total / 1_000_000).toFixed(2);
        // 渲染结果 HTML
        info.innerHTML = `
          图片宽：${w} px<br>
          图片高：${h} px<br>
          总像素：${total.toLocaleString('zh-CN')}<br>
          百万像素：${mp} MP<br>
          文件大小：${(file.size / 1024).toFixed(2)} KB
        `;
        // 释放 object URL
        URL.revokeObjectURL(img.src);
      };
    });
  },
};
