// 工具注册表：新增工具时在此 import 并加入数组即可

import imagePixels from './image-pixels.js';
import imageCrop from './image-crop.js';
import ecommerceImg from './ecommerce-img.js';
import imageWatermark from './image-watermark.js';
import imageFormatConvert from './image-format-convert.js';
import imageExif from './image-exif.js';
import fileInfo from './file-info.js';
import fileHash from './file-hash.js';
import renameByHash from './rename-by-hash.js';
import fileCompare from './file-compare.js';
import batchRename from './batch-rename.js';
import hexPreview from './hex-preview.js';
import base64Snippet from './base64-snippet.js';

/**
 * 所有已注册工具，顺序即侧栏顺序
 * @type {import('./base-tool.js').ToolDefinition[]}
 */
export const toolRegistry = [
  imagePixels,
  imageCrop,
  ecommerceImg,
  imageWatermark,
  imageFormatConvert,
  imageExif,
  fileInfo,
  fileHash,
  renameByHash,
  fileCompare,
  batchRename,
  hexPreview,
  base64Snippet,
];
