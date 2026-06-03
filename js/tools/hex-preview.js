// 工具：文件十六进制预览（文件头 / 前 N 字节）

/** @type {import('./base-tool.js').ToolDefinition} */
export default {
  id: 'hex-preview',
  title: '十六进制预览',
  description: '查看文件前若干字节的 Hex 与 ASCII，便于识别格式与文件头魔数。',
  renderHtml: `
    <div class="field">
      <label class="label">选择文件</label>
      <input type="file" class="input-file" data-ref="fileInput">
    </div>
    <div class="field row">
      <label class="label">读取字节数</label>
      <input type="number" class="input-text narrow" data-ref="byteCount" value="256" min="16" max="4096" step="16">
    </div>
    <pre class="hex-dump" data-ref="hexBox">请选择文件</pre>
  `,
  bind(root) {
    const input = root.querySelector('[data-ref="fileInput"]');
    const byteCount = root.querySelector('[data-ref="byteCount"]');
    const hexBox = root.querySelector('[data-ref="hexBox"]');
    if (!input || !byteCount || !hexBox) {
      return;
    }

    /** 将 Uint8Array 格式化为经典 hex dump 文本 */
    function formatHexDump(bytes) {
      const lines = [];
      for (let offset = 0; offset < bytes.length; offset += 16) {
        const chunk = bytes.slice(offset, offset + 16);
        const hex = Array.from(chunk)
          .map((b) => b.toString(16).padStart(2, '0'))
          .join(' ');
        const ascii = Array.from(chunk)
          .map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : '.'))
          .join('');
        const addr = offset.toString(16).padStart(8, '0');
        lines.push(`${addr}  ${hex.padEnd(16 * 3, ' ')}  |${ascii}|`);
      }
      return lines.join('\n');
    }

    async function loadPreview(file) {
      const limit = Math.min(4096, Math.max(16, Number(byteCount.value) || 256));
      const slice = file.slice(0, limit);
      const buffer = await slice.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      hexBox.textContent = formatHexDump(bytes);
    }

    input.addEventListener('change', (event) => {
      const file = event.target.files?.[0];
      if (file) {
        loadPreview(file);
      }
    });
    byteCount.addEventListener('change', () => {
      const file = input.files?.[0];
      if (file) {
        loadPreview(file);
      }
    });
  },
};
