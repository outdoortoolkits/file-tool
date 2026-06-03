// 工具：小文件 Base64 编码片段（适合配置、内联预览）

/** @type {import('./base-tool.js').ToolDefinition} */
export default {
  id: 'base64-snippet',
  title: 'Base64 编码',
  description: '将文件（建议小于 512KB）转为 Base64 或 Data URL，便于复制到配置中。',
  renderHtml: `
    <div class="field">
      <label class="label">选择文件（建议 &lt; 512KB）</label>
      <input type="file" class="input-file" data-ref="fileInput">
    </div>
    <div class="field row">
      <label class="label">
        <input type="checkbox" data-ref="dataUrlCheck" checked> 输出 Data URL（含 MIME 前缀）
      </label>
    </div>
    <button type="button" class="btn secondary" data-ref="copyBtn" disabled>复制结果</button>
    <textarea class="code-area" data-ref="output" readonly placeholder="编码结果将显示在这里"></textarea>
  `,
  bind(root) {
    const input = root.querySelector('[data-ref="fileInput"]');
    const dataUrlCheck = root.querySelector('[data-ref="dataUrlCheck"]');
    const copyBtn = root.querySelector('[data-ref="copyBtn"]');
    const output = root.querySelector('[data-ref="output"]');
    if (!input || !dataUrlCheck || !copyBtn || !output) {
      return;
    }

    const MAX_SIZE = 512 * 1024;

    input.addEventListener('change', (event) => {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }
      if (file.size > MAX_SIZE) {
        output.value = `文件过大（${file.size} 字节），请使用小于 512KB 的文件。`;
        copyBtn.disabled = true;
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result);
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        const mime = file.type || 'application/octet-stream';
        output.value = dataUrlCheck.checked
          ? `data:${mime};base64,${base64}`
          : base64;
        copyBtn.disabled = false;
      };
      reader.readAsDataURL(file);
    });

    copyBtn.addEventListener('click', async () => {
      if (!output.value) {
        return;
      }
      await navigator.clipboard.writeText(output.value);
      copyBtn.textContent = '已复制';
      setTimeout(() => {
        copyBtn.textContent = '复制结果';
      }, 1500);
    });
  },
};
