# File Tool 开发指南

本文档说明项目架构、功能清单、迭代方式与代码规范。所有处理均在浏览器本地完成，不上传服务器。

---

## 1. 架构思路

### 1.1 设计原则


| 原则          | 说明                                                   |
| ----------- | ---------------------------------------------------- |
| **纯前端、零构建** | 使用原生 ES Module + 静态 HTML/CSS，无需 Webpack/Vite 即可开发与部署 |
| **工具插件化**   | 每个功能一个独立模块，在 `js/tools/index.js` 注册即可出现在侧栏           |
| **共享能力下沉**  | 哈希、下载、格式化等放在 `js/utils/`，避免工具间复制代码                   |
| **本地隐私**    | 依赖 `<input type="file">` 与 File API，数据不离开用户机器        |


### 1.2 目录结构

```
file-tool/
├── index.html              # 应用入口（请用这个打开）
├── fileTool.html           # 旧入口，仅做跳转到 index.html
├── DEVELOPMENT.md          # 本开发指南
├── assets/
│   └── styles/
│       ├── base.css        # 重置、字体、全局色
│       ├── layout.css      # 顶栏、侧栏、主内容布局
│       └── components.css  # 按钮、表单、信息框等组件
└── js/
    ├── main.js             # DOMContentLoaded → bootstrapApp
    ├── core/
    │   ├── app.js          # 渲染导航与面板、挂载工具
    │   ├── router.js       # 侧栏切换显示哪个 tool-panel
    │   └── dom.js          # 创建元素等 DOM 小工具
    ├── utils/
    │   ├── format.js       # 字节、日期格式化
    │   ├── file-meta.js    # 文件名拆分、MIME 猜测
    │   ├── download.js     # 触发浏览器下载
    │   ├── hash.js         # MD5（SparkMD5）、SHA-256（Web Crypto）
    │   ├── image-resize.js # 图片缩放、Canvas 导出、按 KB 压控
    │   ├── cdn-loader.js   # Cropper / JSZip / exif-js 按需加载
    │   └── zip-download.js # 多文件 ZIP 下载
    ├── data/
    │   └── ecommerce-templates.js  # 电商平台出图尺寸模板
    └── tools/
        ├── base-tool.js    # ToolDefinition 类型约定与面板 HTML 包裹
        ├── index.js        # 工具注册表（新增工具必改此文件）
        ├── image-pixels.js
        ├── file-info.js
        ├── file-hash.js
        ├── rename-by-hash.js
        ├── file-compare.js
        ├── batch-rename.js
        ├── hex-preview.js
        ├── base64-snippet.js
        ├── image-crop.js
        ├── ecommerce-img.js
        ├── image-watermark.js
        ├── image-format-convert.js
        └── image-exif.js
```

### 1.3 运行时流程

```mermaid
flowchart LR
  A[index.html] --> B[main.js]
  B --> C[app.bootstrapApp]
  C --> D[tools/index.js 注册表]
  D --> E[渲染 nav + panels]
  E --> F[各 tool.bind 绑定事件]
  C --> G[router.initRouter]
  G --> H[切换 .tool-panel.show]
```



1. `index.html` 加载样式、SparkMD5 CDN、`js/main.js`（`type="module"`）。
2. `main.js` 在 `DOMContentLoaded` 后调用 `bootstrapApp()`。
3. `app.js` 遍历 `toolRegistry`，生成侧栏按钮与 `#panel-{id}` 面板，并调用每个工具的 `bind(root)`。
4. `router.js` 监听 `.nav-btn` 点击，切换 `.tool-panel.show`。

### 1.4 为何必须用本地 HTTP 服务

浏览器对 **ES Module** 有安全限制：直接双击 `index.html`（`file://`）时，多数环境会拦截 `import`。请用下面任一方式启动：

```bash
cd /Users/stone/Developer/file-tool
python3 -m http.server 8080
# 浏览器访问 http://localhost:8080/index.html
```

或使用 `npx serve .`、VS Code Live Server 等静态服务。

---

## 2. 功能清单


| ID               | 名称        | 说明                             | 主要依赖                            |
| ---------------- | --------- | ------------------------------ | ------------------------------- |
| `image-pixels`   | 图片像素识别    | 宽、高、总像素、MP                     | File API、Image                  |
| `file-info`      | 文件信息查看    | 名称、大小、MIME、修改时间                | `format.js`、`file-meta.js`      |
| `file-hash`      | 文件哈希计算    | MD5 + SHA-256，可复制              | `hash.js`、SparkMD5、SubtleCrypto |
| `rename-by-hash` | 按哈希重命名下载  | 原名哈希.扩展名，内容不变                  | `hash.js`、`download.js`         |
| `file-compare`   | 文件一致性对比   | 双文件 MD5/SHA-256 对比             | `hash.js`                       |
| `batch-rename`   | 批量重命名预览   | `{name}{ext}{index}` 模板，逐个下载   | `file-meta.js`、`download.js`    |
| `hex-preview`    | 十六进制预览    | 前 N 字节 Hex + ASCII             | `File.slice`、`ArrayBuffer`      |
| `base64-snippet` | Base64 编码 | 小文件转 Base64 / Data URL（≤512KB） | FileReader                      |

### 2.2 商用图片工具（已实现）

| ID | 名称 | 说明 | 依赖 |
| --- | --- | --- | --- |
| `image-crop` | 图片裁切 | 自由/预设比例、旋转镜像、自定义像素导出 | Cropper.js（按需 CDN） |
| `ecommerce-img` | 电商规格图 | 多平台尺寸模板、批量 ZIP、KB 压控 | `ecommerce-templates.js`、`image-resize.js`、JSZip |
| `image-watermark` | 批量文字水印 | 角落/平铺、批量 ZIP | Canvas、`image-resize.js`、JSZip |
| `image-format-convert` | 图片格式转换 | JPG/PNG/WebP 互转；GIF 仅转入 | Canvas、JSZip |
| `image-exif` | EXIF 提取 | 常见字段清单 + TXT 导出 | exif-js（按需 CDN） |

### 2.3 商用能力合理性评估（迭代前结论）

| Tool-ID | 合理性 | 结论与实现策略 |
| --- | --- | --- |
| `image-crop` | **高** | 商用必备；Cropper.js 成熟、MIT，与零构建架构兼容。采用 **按需加载 CDN**，避免拖累首屏。旋转/镜像/比例/导出均已接入。 |
| `ecommerce-img` | **高** | 与「本地隐私」一致，适合运营自助出图。平台尺寸会变更，模板集中在 `js/data/ecommerce-templates.js` 便于维护。体积上限为 **启发式压控**（二分 quality），非平台官方算法，文档中需说明。 |
| `image-watermark` | **高** | Canvas 文字水印无额外依赖，批量 ZIP 符合商用交付。平铺模式大图可能较慢，属浏览器算力边界。 |
| `image-format-convert` | **中高** | JPG/PNG/WebP 用 Canvas 合理。**GIF 生成**浏览器无原生 API，当前仅支持 **GIF→静图**，不承诺 GIF 导出（避免引入沉重编码库）。 |
| `image-exif` | **中高** | 商品溯源有价值；电商图常 **剥离 EXIF**，需提示「可能读不到」。exif-js 按需加载；GPS 等敏感字段仅本地展示、不上传。 |

**架构复用（已落地）**

- 新增 `js/utils/image-resize.js`：读图、cover/contain、按宽缩放、导出、按 KB 压控。
- 新增 `js/utils/cdn-loader.js`：Cropper / JSZip / exif-js 懒加载。
- 新增 `js/utils/zip-download.js`：批量打包下载。
- 新增 `js/data/ecommerce-templates.js`：平台模板数据与渲染入口。

**已知限制（接受或后续迭代）**

1. 超大图（如 8000×8000）可能内存占用高，建议单张 &lt; 20MB。
2. 平台 KB 上限为经验值，上线前请用目标平台实测。
3. 离线环境：裁切/EXIF/ZIP 依赖 CDN 的工具不可用。
4. WebP 导出在极旧浏览器可能失败。

### 2.1 与原单页 HTML 的对应关系

- 原「图片像素识别」→ `image-pixels.js`
- 原「文件 MD5 修改下载」→ `rename-by-hash.js`（逻辑保持一致，并拆出通用哈希与下载）

---

## 3. 如何迭代（新增一个工具）

按以下步骤操作，**无需改** `app.js` / `router.js`（除非要改全局行为）。

### 步骤 1：新建工具文件

在 `js/tools/` 下创建 `my-tool.js`，默认导出一个对象：

```javascript
/** @type {import('./base-tool.js').ToolDefinition} */
export default {
  id: 'my-tool',           // 英文 kebab-case，全局唯一
  title: '我的新工具',      // 侧栏显示名
  description: '一句话说明',
  renderHtml: `...`,       // 面板内 HTML，建议 data-ref 标记需绑定的节点
  bind(root) {
    // 在此 querySelector + addEventListener
    // 可选：return () => { /* 卸载 */ };
  },
};
```

### 步骤 2：注册到注册表

编辑 `js/tools/index.js`：

```javascript
import myTool from './my-tool.js';

export const toolRegistry = [
  // ...existing
  myTool,  // 顺序即侧栏顺序
];
```

### 步骤 3：自测

1. 启动本地 HTTP 服务。
2. 刷新页面，侧栏应出现新工具。
3. 验证文件选择与边界情况（未选文件、大文件、取消选择）。

### 步骤 4：更新文档

在本文件 **功能清单** 表中增加一行，便于团队同步。

### 可复用的扩展方向（未实现，供 roadmap）

- 图片智能抠图 / 去背景（需 ONNX 或后端）
- GIF 动画编码导出（需 gif.js 或后端）
- 文本文件编码检测与转换
- 拖拽上传统一入口
- 深色模式（CSS 变量）
- 电商模板配置可视化编辑（JSON 导入导出）

---

## 4. 代码规范

### 4.1 通用

- **语言**：界面文案中文；代码标识符英文（`camelCase` / `kebab-case`）。
- **模块**：一律 ES Module（`import` / `export`），单文件一个主要职责。
- **注释**：**每个文件顶部**用一行说明文件职责；**关键逻辑行**旁用 `//` 中文注释（与当前仓库风格一致）。不必为显而易见的 `return` 重复注释。
- **勿提交密钥**：本项目无后端，但仍勿把 token 写进 JS。

### 4.2 工具模块（`js/tools/*.js`）


| 项      | 规范                                     |
| ------ | -------------------------------------- |
| `id`   | 全小写 kebab-case，与面板 `panel-{id}` 一致     |
| DOM 查询 | 优先 `data-ref="xxx"`，避免依赖易变的 CSS class  |
| 状态     | 尽量闭包在 `bind` 内，少用全局变量                  |
| 卸载     | 若注册了定时器 / 全局监听，`bind` 应 `return` 清理函数  |
| 用户反馈   | 大文件计算显示「计算中…」；错误用 `info-box` 或 `alert` |


### 4.3 工具函数（`js/utils/*.js`）

- 导出纯函数，不直接操作 DOM。
- 接受 `File` / `Blob` / `ArrayBuffer`，返回 `Promise` 或原始值。
- 新算法（如新哈希）放 `hash.js`，不要散落在各 tool 里。

### 4.4 样式（`assets/styles/`）

- `base.css`：变量级、标签级。
- `layout.css`：`.app-*` 布局。
- `components.css`：可复用 `.btn`、`.info-box` 等。
- 工具特有样式：若仅一处使用，可写在 `components.css` 末尾并注释工具名；若多处复用再考虑拆文件。

### 4.5 HTML

- 入口仅 `index.html` 组装壳子；**工具 UI 片段写在各 tool 的 `renderHtml`**，避免再回到单文件巨型 HTML。

### 4.6 外部依赖

| 库 | 用途 | 加载方式 |
| --- | --- | --- |
| SparkMD5 | MD5 | `index.html` 全局 |
| Cropper.js 1.6 | 图片裁切 | `cdn-loader.ensureCropper()` |
| JSZip 3.10 | 批量 ZIP | `cdn-loader.ensureJSZip()` |
| exif-js | EXIF 读取 | `cdn-loader.ensureExif()` |

- 新增 CDN 须在本文档登记，并优先 **按需加载**。
- 能用 Web Crypto / Canvas 实现的，不引入新库。

---

## 5. 本地启动速查

```bash
cd /Users/stone/Developer/file-tool
python3 -m http.server 8080
open http://localhost:8080/index.html
```

旧书签 `fileTool.html` 会自动跳转到 `index.html`。

---

## 6. 版本与变更记录（建议自行维护）


| 日期         | 变更                               |
| ---------- | -------------------------------- |
| 2026-06-03 | 拆分为模块化结构；8 个工具；新增 DEVELOPMENT.md |
| 2026-06-03 | 商用图片工具 5 项；image-resize / cdn-loader / zip / 电商模板 |
| 2026-06-03 | 测试修复：裁切二次选图、EXIF 超时与错误处理、格式转换 ctx、exif CDN 路径 |

### 测试

```bash
python3 -m http.server 8080
node scripts/smoke-test.mjs
```


---

如有问题，优先阅读 `js/tools/base-tool.js` 中的 `ToolDefinition` 约定与 `js/tools/image-pixels.js` 作为最小示例。