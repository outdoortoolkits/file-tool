// 电商平台出图尺寸模板（宽×高、裁切模式、建议体积上限）

import {
  canvasToBlob,
  compressBlobToMaxKB,
  renderImageToCanvas,
  renderImageToWidth,
} from '../utils/image-resize.js';

/**
 * @typedef {Object} EcommerceTemplate
 * @property {string} id
 * @property {string} platform
 * @property {string} name
 * @property {number|null} width - null 表示仅限制宽度
 * @property {number|null} height
 * @property {'cover'|'contain'|'width-only'} mode
 * @property {number} maxKB - 平台常见体积上限（启发式，可再压控）
 * @property {string} [background] - 铺底色，亚马逊白底等
 */

/** @type {EcommerceTemplate[]} */
export const ECOMMERCE_TEMPLATES = [
  {
    id: 'taobao-main',
    platform: '淘宝 / 天猫',
    name: '主图 1440×1440',
    width: 1440,
    height: 1440,
    mode: 'cover',
    maxKB: 500,
  },
  {
    id: 'taobao-detail',
    platform: '淘宝 / 天猫',
    name: '详情宽图 790px',
    width: 790,
    height: null,
    mode: 'width-only',
    maxKB: 500,
  },
  {
    id: 'pdd-main',
    platform: '拼多多',
    name: '主图 800×800',
    width: 800,
    height: 800,
    mode: 'cover',
    maxKB: 400,
  },
  {
    id: 'douyin-main',
    platform: '抖店 / 小红书',
    name: '竖图 1080×1440 (3:4)',
    width: 1080,
    height: 1440,
    mode: 'cover',
    maxKB: 500,
  },
  {
    id: 'amazon-main',
    platform: '亚马逊',
    name: '主图 1600×1600 白底',
    width: 1600,
    height: 1600,
    mode: 'contain',
    maxKB: 500,
    background: '#ffffff',
  },
  {
    id: 'amazon-min',
    platform: '亚马逊',
    name: '长边≥1000（等比 contain）',
    width: 1000,
    height: 1000,
    mode: 'contain',
    maxKB: 500,
    background: '#ffffff',
  },
  {
    id: '1688-main',
    platform: '1688',
    name: '主图 750×750',
    width: 750,
    height: 750,
    mode: 'cover',
    maxKB: 400,
  },
  {
    id: '1688-detail',
    platform: '1688',
    name: '详情 790px 宽',
    width: 790,
    height: null,
    mode: 'width-only',
    maxKB: 400,
  },
];

/**
 * 按模板将图片渲染为 Blob
 * @param {HTMLImageElement} img
 * @param {EcommerceTemplate} tpl
 * @param {string} mime
 * @param {number} quality
 */
export async function renderByTemplate(img, tpl, mime, quality) {

  let canvas;
  const bg = tpl.background || '#ffffff';

  if (tpl.mode === 'width-only' && tpl.width) {
    canvas = renderImageToWidth(img, tpl.width);
  } else if (tpl.width && tpl.height) {
    const mode = tpl.mode === 'contain' ? 'contain' : 'cover';
    canvas = renderImageToCanvas(img, tpl.width, tpl.height, mode, bg);
  } else {
    throw new Error('模板尺寸配置无效');
  }

  let blob = await canvasToBlob(canvas, mime, quality);
  if (blob && tpl.maxKB) {
    blob = await compressBlobToMaxKB(blob, tpl.maxKB, mime);
  }
  return blob;
}
