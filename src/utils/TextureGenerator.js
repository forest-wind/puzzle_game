import { TILE_SIZE, COLORS, TILE_TYPE, ITEM_TYPE } from '../constants.js';

/**
 * 纹理生成器 - 极简工业风格
 * 使用2倍分辨率绘制以获得更清晰的效果
 */

// 缩放因子
const SCALE = 2;
const SIZE = TILE_SIZE * SCALE; // 128

/**
 * 生成所有游戏纹理
 * @param {Phaser.Scene} scene - Phaser 场景实例
 */
export function generateAllTextures(scene) {
  const itemSize = 24 * SCALE;

  // 生成空地纹理
  generateEmptyTexture(scene);

  // 生成传送带纹理
  generateConveyorTexture(scene);

  // 生成源点纹理
  generateSourceTexture(scene);

  // 生成目标点纹理
  generateTargetTexture(scene);

  // 生成分流器纹理
  generateSplitterTexture(scene);

  // 生成合流器纹理
  generateMergerTexture(scene);

  // 生成加工器纹理
  generateProcessorTexture(scene);

  // 生成过滤器纹理
  generateFilterTexture(scene);

  // 生成缓冲区纹理
  generateBufferTexture(scene);

  // 生成墙壁纹理
  generateWallTexture(scene);

  // 生成高亮纹理
  generateHighlightTexture(scene);

  // 生成物品纹理
  generateItemTextures(scene, itemSize);
}

/**
 * 绘制工业风格的圆角矩形底板
 * @param {Phaser.GameObjects.Graphics} g - Graphics对象
 * @param {number} x - 起始X
 * @param {number} y - 起始Y
 * @param {number} width - 宽度
 * @param {number} height - 高度
 * @param {number} radius - 圆角半径
 * @param {number} fillColor - 填充颜色
 * @param {number} borderColor - 边框颜色（可选）
 */
function drawIndustrialPanel(g, x, y, width, height, radius, fillColor, borderColor = null) {
  // 主填充
  g.fillStyle(fillColor, 1);
  g.fillRoundedRect(x, y, width, height, radius);
  
  // 内凹效果 - 顶部高光线
  const highlightColor = lightenColor(fillColor, 20);
  g.lineStyle(2, highlightColor, 0.4);
  g.beginPath();
  g.moveTo(x + radius, y + 2);
  g.lineTo(x + width - radius, y + 2);
  g.strokePath();
  
  // 内凹效果 - 底部阴影线
  const shadowColor = darkenColor(fillColor, 30);
  g.lineStyle(2, shadowColor, 0.5);
  g.beginPath();
  g.moveTo(x + radius, y + height - 2);
  g.lineTo(x + width - radius, y + height - 2);
  g.strokePath();
  
  // 边框
  if (borderColor) {
    g.lineStyle(3, borderColor, 0.6);
    g.strokeRoundedRect(x, y, width, height, radius);
  }
}

/**
 * 使颜色变亮
 */
function lightenColor(color, percent) {
  const r = Math.min(255, ((color >> 16) & 0xFF) + percent);
  const g = Math.min(255, ((color >> 8) & 0xFF) + percent);
  const b = Math.min(255, (color & 0xFF) + percent);
  return (r << 16) | (g << 8) | b;
}

/**
 * 使颜色变暗
 */
function darkenColor(color, percent) {
  const r = Math.max(0, ((color >> 16) & 0xFF) - percent);
  const g = Math.max(0, ((color >> 8) & 0xFF) - percent);
  const b = Math.max(0, (color & 0xFF) - percent);
  return (r << 16) | (g << 8) | b;
}

/**
 * 生成空地纹理
 */
function generateEmptyTexture(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  
  // 深色背景
  g.fillStyle(COLORS.EMPTY, 1);
  g.fillRect(0, 0, SIZE, SIZE);
  
  // 微妙的虚线边框
  g.lineStyle(2, COLORS.GRID_LINE, 0.3);
  const dashLen = 8;
  const gap = 8;
  
  // 上边
  for (let x = 0; x < SIZE; x += dashLen + gap) {
    g.lineBetween(x, 0, Math.min(x + dashLen, SIZE), 0);
  }
  // 下边
  for (let x = 0; x < SIZE; x += dashLen + gap) {
    g.lineBetween(x, SIZE - 1, Math.min(x + dashLen, SIZE), SIZE - 1);
  }
  // 左边
  for (let y = 0; y < SIZE; y += dashLen + gap) {
    g.lineBetween(0, y, 0, Math.min(y + dashLen, SIZE));
  }
  // 右边
  for (let y = 0; y < SIZE; y += dashLen + gap) {
    g.lineBetween(SIZE - 1, y, SIZE - 1, Math.min(y + dashLen, SIZE));
  }
  
  g.generateTexture(TILE_TYPE.EMPTY, SIZE, SIZE);
  g.destroy();
}

/**
 * 生成传送带纹理（箭头指向右方）
 */
function generateConveyorTexture(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const padding = 6;
  const radius = 12;
  
  // 工业风格底板
  drawIndustrialPanel(g, padding, padding, SIZE - padding * 2, SIZE - padding * 2, radius, COLORS.CONVEYOR, COLORS.GRID_LINE);
  
  // 传送带轨道效果
  const trackY = SIZE / 2;
  const trackWidth = SIZE * 0.7;
  const trackHeight = 20;
  g.fillStyle(darkenColor(COLORS.CONVEYOR, 20), 1);
  g.fillRoundedRect((SIZE - trackWidth) / 2, trackY - trackHeight / 2, trackWidth, trackHeight, 6);
  
  // 亮银灰箭头
  g.fillStyle(COLORS.CONVEYOR_ARROW, 1);
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  const arrowLen = SIZE * 0.45;
  const arrowWidth = SIZE * 0.22;
  
  // 箭头主体（三角形）
  g.beginPath();
  g.moveTo(cx + arrowLen / 2, cy);
  g.lineTo(cx - arrowLen / 6, cy - arrowWidth);
  g.lineTo(cx - arrowLen / 6, cy + arrowWidth);
  g.closePath();
  g.fillPath();
  
  // 箭头尾部（矩形）
  const tailWidth = arrowLen / 2.5;
  const tailHeight = arrowWidth * 0.8;
  g.fillRoundedRect(cx - arrowLen / 2, cy - tailHeight / 2, tailWidth, tailHeight, 4);
  
  g.generateTexture(TILE_TYPE.CONVEYOR, SIZE, SIZE);
  g.destroy();
}

/**
 * 生成源点纹理
 */
function generateSourceTexture(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const padding = 6;
  const radius = 16;
  
  // 工业风格底板
  drawIndustrialPanel(g, padding, padding, SIZE - padding * 2, SIZE - padding * 2, radius, COLORS.SOURCE, darkenColor(COLORS.SOURCE, 30));
  
  // 内部圆形装饰
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  
  g.lineStyle(4, 0xe8e8e8, 0.8);
  g.strokeCircle(cx, cy, 28);
  
  // S 形状（更粗的线条）
  g.lineStyle(8, 0xe8e8e8, 1);
  
  // 上半圆弧
  g.beginPath();
  g.arc(cx, cy - 12, 16, Math.PI * 1.5, Math.PI * 0.5, true);
  g.strokePath();
  
  // 下半圆弧
  g.beginPath();
  g.arc(cx, cy + 12, 16, Math.PI * 0.5, Math.PI * 1.5, true);
  g.strokePath();
  
  // 出口指示箭头
  g.fillStyle(0xe8e8e8, 0.7);
  g.beginPath();
  g.moveTo(SIZE - 20, cy);
  g.lineTo(SIZE - 32, cy - 8);
  g.lineTo(SIZE - 32, cy + 8);
  g.closePath();
  g.fillPath();
  
  g.generateTexture(TILE_TYPE.SOURCE, SIZE, SIZE);
  g.destroy();
}

/**
 * 生成目标点纹理
 */
function generateTargetTexture(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const padding = 6;
  const radius = 16;
  
  // 工业风格底板
  drawIndustrialPanel(g, padding, padding, SIZE - padding * 2, SIZE - padding * 2, radius, COLORS.TARGET, darkenColor(COLORS.TARGET, 30));
  
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  
  // 同心圆目标图案
  g.lineStyle(5, 0xe8e8e8, 0.9);
  g.strokeCircle(cx, cy, 32);
  g.lineStyle(4, 0xe8e8e8, 0.7);
  g.strokeCircle(cx, cy, 20);
  
  // 中心实心圆
  g.fillStyle(0xe8e8e8, 0.9);
  g.fillCircle(cx, cy, 10);
  
  // 入口指示箭头
  g.fillStyle(0xe8e8e8, 0.7);
  g.beginPath();
  g.moveTo(20, cy);
  g.lineTo(32, cy - 8);
  g.lineTo(32, cy + 8);
  g.closePath();
  g.fillPath();
  
  g.generateTexture(TILE_TYPE.TARGET, SIZE, SIZE);
  g.destroy();
}

/**
 * 生成分流器纹理
 */
function generateSplitterTexture(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const padding = 6;
  const radius = 12;
  
  // 工业风格底板
  drawIndustrialPanel(g, padding, padding, SIZE - padding * 2, SIZE - padding * 2, radius, COLORS.SPLITTER, darkenColor(COLORS.SPLITTER, 30));
  
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  
  // Y形分叉图案（更粗线条）
  g.lineStyle(8, 0xe8e8e8, 1);
  
  // 主干（从左到中心）
  g.lineBetween(cx - 36, cy, cx - 4, cy);
  
  // 上分支
  g.lineBetween(cx, cy, cx + 32, cy - 24);
  
  // 下分支
  g.lineBetween(cx, cy, cx + 32, cy + 24);
  
  // 分支端点箭头
  g.fillStyle(0xe8e8e8, 1);
  // 上箭头
  g.beginPath();
  g.moveTo(cx + 40, cy - 28);
  g.lineTo(cx + 28, cy - 22);
  g.lineTo(cx + 32, cy - 34);
  g.closePath();
  g.fillPath();
  // 下箭头
  g.beginPath();
  g.moveTo(cx + 40, cy + 28);
  g.lineTo(cx + 28, cy + 22);
  g.lineTo(cx + 32, cy + 34);
  g.closePath();
  g.fillPath();
  
  g.generateTexture(TILE_TYPE.SPLITTER, SIZE, SIZE);
  g.destroy();
}

/**
 * 生成合流器纹理
 */
function generateMergerTexture(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const padding = 6;
  const radius = 12;
  
  // 工业风格底板
  drawIndustrialPanel(g, padding, padding, SIZE - padding * 2, SIZE - padding * 2, radius, COLORS.MERGER, darkenColor(COLORS.MERGER, 30));
  
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  
  // 倒Y合流图案（更粗线条）
  g.lineStyle(8, 0xe8e8e8, 1);
  
  // 上输入
  g.lineBetween(cx - 32, cy - 24, cx, cy);
  
  // 下输入
  g.lineBetween(cx - 32, cy + 24, cx, cy);
  
  // 输出（从中心到右）
  g.lineBetween(cx + 4, cy, cx + 36, cy);
  
  // 输出端点箭头
  g.fillStyle(0xe8e8e8, 1);
  g.beginPath();
  g.moveTo(cx + 44, cy);
  g.lineTo(cx + 32, cy - 10);
  g.lineTo(cx + 32, cy + 10);
  g.closePath();
  g.fillPath();
  
  g.generateTexture(TILE_TYPE.MERGER, SIZE, SIZE);
  g.destroy();
}

/**
 * 生成加工器纹理
 */
function generateProcessorTexture(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const padding = 6;
  const radius = 12;
  
  // 工业风格底板
  drawIndustrialPanel(g, padding, padding, SIZE - padding * 2, SIZE - padding * 2, radius, COLORS.PROCESSOR, darkenColor(COLORS.PROCESSOR, 30));
  
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  const gearRadius = 28;
  const teethCount = 8;
  const toothLen = 10;
  
  // 齿轮外圈
  g.lineStyle(6, 0xe8e8e8, 0.9);
  g.strokeCircle(cx, cy, gearRadius);
  
  // 齿轮齿
  for (let i = 0; i < teethCount; i++) {
    const angle = (i / teethCount) * Math.PI * 2;
    const x1 = cx + Math.cos(angle) * gearRadius;
    const y1 = cy + Math.sin(angle) * gearRadius;
    const x2 = cx + Math.cos(angle) * (gearRadius + toothLen);
    const y2 = cy + Math.sin(angle) * (gearRadius + toothLen);
    
    g.lineStyle(8, 0xe8e8e8, 1);
    g.lineBetween(x1, y1, x2, y2);
  }
  
  // 中心装饰
  g.fillStyle(0xe8e8e8, 0.9);
  g.fillCircle(cx, cy, 14);
  g.fillStyle(COLORS.PROCESSOR, 1);
  g.fillCircle(cx, cy, 8);
  
  g.generateTexture(TILE_TYPE.PROCESSOR, SIZE, SIZE);
  g.destroy();
}

/**
 * 生成过滤器纹理
 */
function generateFilterTexture(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const padding = 6;
  const radius = 12;
  
  // 工业风格底板
  drawIndustrialPanel(g, padding, padding, SIZE - padding * 2, SIZE - padding * 2, radius, COLORS.FILTER, darkenColor(COLORS.FILTER, 30));
  
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  
  // 漏斗图案
  g.fillStyle(0xe8e8e8, 0.95);
  
  // 漏斗上部（梯形）
  g.beginPath();
  g.moveTo(cx - 36, cy - 28);
  g.lineTo(cx + 36, cy - 28);
  g.lineTo(cx + 14, cy + 6);
  g.lineTo(cx - 14, cy + 6);
  g.closePath();
  g.fillPath();
  
  // 漏斗下部（矩形）
  g.fillRoundedRect(cx - 8, cy + 6, 16, 28, 4);
  
  // 滤网线条
  g.lineStyle(3, COLORS.FILTER, 0.8);
  g.lineBetween(cx - 24, cy - 16, cx + 24, cy - 16);
  g.lineBetween(cx - 18, cy - 8, cx + 18, cy - 8);
  g.lineBetween(cx - 12, cy, cx + 12, cy);
  
  g.generateTexture(TILE_TYPE.FILTER, SIZE, SIZE);
  g.destroy();
}

/**
 * 生成缓冲区纹理
 */
function generateBufferTexture(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  const padding = 6;
  const radius = 12;
  
  // 工业风格底板
  drawIndustrialPanel(g, padding, padding, SIZE - padding * 2, SIZE - padding * 2, radius, COLORS.BUFFER, darkenColor(COLORS.BUFFER, 30));
  
  const cx = SIZE / 2;
  
  // 堆叠层效果（模拟缓冲槽）
  const startY = SIZE * 0.22;
  const lineHeight = 12;
  const lineGap = 14;
  
  for (let i = 0; i < 4; i++) {
    const y = startY + i * lineGap;
    const width = 56 - i * 8;
    
    // 层背景
    g.fillStyle(0xe8e8e8, 0.9 - i * 0.1);
    g.fillRoundedRect(cx - width / 2, y, width, lineHeight, 4);
    
    // 层阴影
    g.fillStyle(darkenColor(COLORS.BUFFER, 40), 0.5);
    g.fillRoundedRect(cx - width / 2, y + lineHeight - 3, width, 3, 2);
  }
  
  // 底部支架
  g.fillStyle(0xe8e8e8, 0.6);
  g.fillRoundedRect(cx - 8, SIZE * 0.75, 16, 16, 3);
  
  g.generateTexture(TILE_TYPE.BUFFER, SIZE, SIZE);
  g.destroy();
}

/**
 * 生成墙壁纹理
 */
function generateWallTexture(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  
  // 灰色填充方块
  g.fillStyle(COLORS.WALL, 1);
  g.fillRect(0, 0, SIZE, SIZE);
  
  // 内凹效果
  g.lineStyle(3, lightenColor(COLORS.WALL, 15), 0.5);
  g.lineBetween(4, 4, SIZE - 4, 4);
  g.lineBetween(4, 4, 4, SIZE - 4);
  
  g.lineStyle(3, darkenColor(COLORS.WALL, 20), 0.5);
  g.lineBetween(SIZE - 4, 4, SIZE - 4, SIZE - 4);
  g.lineBetween(4, SIZE - 4, SIZE - 4, SIZE - 4);
  
  // X图案
  g.lineStyle(8, darkenColor(COLORS.WALL, 30), 0.7);
  g.lineBetween(20, 20, SIZE - 20, SIZE - 20);
  g.lineBetween(SIZE - 20, 20, 20, SIZE - 20);
  
  g.generateTexture(TILE_TYPE.WALL, SIZE, SIZE);
  g.destroy();
}

/**
 * 生成高亮纹理
 */
function generateHighlightTexture(scene) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  
  // 琥珀色边框（主强调色）
  g.lineStyle(6, COLORS.HIGHLIGHT, 0.8);
  g.strokeRoundedRect(4, 4, SIZE - 8, SIZE - 8, 12);
  
  // 角落强调
  const cornerLen = 20;
  g.lineStyle(8, COLORS.HIGHLIGHT, 1);
  
  // 左上角
  g.lineBetween(0, 0, cornerLen, 0);
  g.lineBetween(0, 0, 0, cornerLen);
  
  // 右上角
  g.lineBetween(SIZE, 0, SIZE - cornerLen, 0);
  g.lineBetween(SIZE, 0, SIZE, cornerLen);
  
  // 左下角
  g.lineBetween(0, SIZE, cornerLen, SIZE);
  g.lineBetween(0, SIZE, 0, SIZE - cornerLen);
  
  // 右下角
  g.lineBetween(SIZE, SIZE, SIZE - cornerLen, SIZE);
  g.lineBetween(SIZE, SIZE, SIZE, SIZE - cornerLen);
  
  g.generateTexture('highlight', SIZE, SIZE);
  g.destroy();
}

/**
 * 生成物品纹理
 */
function generateItemTextures(scene, itemSize) {
  const radius = itemSize / 2 - 4;
  
  // 原料颜色映射
  const rawColors = {
    [ITEM_TYPE.RAW_RED]: COLORS.ITEM_RAW_RED,
    [ITEM_TYPE.RAW_BLUE]: COLORS.ITEM_RAW_BLUE,
    [ITEM_TYPE.RAW_GREEN]: COLORS.ITEM_RAW_GREEN
  };
  
  // 成品颜色映射
  const procColors = {
    [ITEM_TYPE.PROC_RED]: COLORS.ITEM_PROC_RED,
    [ITEM_TYPE.PROC_BLUE]: COLORS.ITEM_PROC_BLUE,
    [ITEM_TYPE.PROC_GREEN]: COLORS.ITEM_PROC_GREEN
  };
  
  // 生成原料纹理（空心圆圈）
  for (const [type, color] of Object.entries(rawColors)) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    
    // 外圈
    g.lineStyle(6, color, 1);
    g.strokeCircle(itemSize / 2, itemSize / 2, radius);
    
    // 内部微弱高光
    g.fillStyle(color, 0.2);
    g.fillCircle(itemSize / 2, itemSize / 2, radius - 4);
    
    g.generateTexture(type, itemSize, itemSize);
    g.destroy();
  }
  
  // 生成成品纹理（实心圆）
  for (const [type, color] of Object.entries(procColors)) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    
    // 实心圆
    g.fillStyle(color, 1);
    g.fillCircle(itemSize / 2, itemSize / 2, radius);
    
    // 高光效果
    g.fillStyle(0xffffff, 0.3);
    g.fillCircle(itemSize / 2 - 6, itemSize / 2 - 6, radius / 3);
    
    // 边缘
    g.lineStyle(3, darkenColor(color, 30), 0.5);
    g.strokeCircle(itemSize / 2, itemSize / 2, radius);
    
    g.generateTexture(type, itemSize, itemSize);
    g.destroy();
  }
}
