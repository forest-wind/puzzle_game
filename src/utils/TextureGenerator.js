import { TILE_SIZE, COLORS, TILE_TYPE, ITEM_TYPE } from '../constants.js';

/**
 * 生成所有游戏纹理
 * @param {Phaser.Scene} scene - Phaser 场景实例
 */
export function generateAllTextures(scene) {
  const size = TILE_SIZE;
  const itemSize = 24;

  // 生成空地纹理
  generateEmptyTexture(scene, size);

  // 生成传送带纹理
  generateConveyorTexture(scene, size);

  // 生成源点纹理
  generateSourceTexture(scene, size);

  // 生成目标点纹理
  generateTargetTexture(scene, size);

  // 生成分流器纹理
  generateSplitterTexture(scene, size);

  // 生成合流器纹理
  generateMergerTexture(scene, size);

  // 生成加工器纹理
  generateProcessorTexture(scene, size);

  // 生成过滤器纹理
  generateFilterTexture(scene, size);

  // 生成缓冲区纹理
  generateBufferTexture(scene, size);

  // 生成墙壁纹理
  generateWallTexture(scene, size);

  // 生成高亮纹理
  generateHighlightTexture(scene, size);

  // 生成物品纹理
  generateItemTextures(scene, itemSize);
}

/**
 * 生成空地纹理
 */
function generateEmptyTexture(scene, size) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  
  // 深色背景
  g.fillStyle(COLORS.EMPTY, 1);
  g.fillRect(0, 0, size, size);
  
  // 虚线边框
  g.lineStyle(1, COLORS.GRID_LINE, 0.5);
  const dashLen = 4;
  const gap = 4;
  
  // 上边
  for (let x = 0; x < size; x += dashLen + gap) {
    g.lineBetween(x, 0, Math.min(x + dashLen, size), 0);
  }
  // 下边
  for (let x = 0; x < size; x += dashLen + gap) {
    g.lineBetween(x, size - 1, Math.min(x + dashLen, size), size - 1);
  }
  // 左边
  for (let y = 0; y < size; y += dashLen + gap) {
    g.lineBetween(0, y, 0, Math.min(y + dashLen, size));
  }
  // 右边
  for (let y = 0; y < size; y += dashLen + gap) {
    g.lineBetween(size - 1, y, size - 1, Math.min(y + dashLen, size));
  }
  
  g.generateTexture(TILE_TYPE.EMPTY, size, size);
  g.destroy();
}

/**
 * 生成传送带纹理（箭头指向右方）
 */
function generateConveyorTexture(scene, size) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  
  // 深蓝底色
  g.fillStyle(COLORS.CONVEYOR, 1);
  g.fillRoundedRect(2, 2, size - 4, size - 4, 4);
  
  // 浅蓝箭头指向右方
  g.fillStyle(COLORS.CONVEYOR_ARROW, 1);
  const cx = size / 2;
  const cy = size / 2;
  const arrowLen = size * 0.5;
  const arrowWidth = size * 0.25;
  
  // 箭头主体（三角形）
  g.beginPath();
  g.moveTo(cx + arrowLen / 2, cy);           // 箭头尖端
  g.lineTo(cx - arrowLen / 4, cy - arrowWidth);  // 左上
  g.lineTo(cx - arrowLen / 4, cy + arrowWidth);  // 左下
  g.closePath();
  g.fillPath();
  
  // 箭头尾部（矩形）
  g.fillRect(cx - arrowLen / 2, cy - arrowWidth / 2, arrowLen / 3, arrowWidth);
  
  g.generateTexture(TILE_TYPE.CONVEYOR, size, size);
  g.destroy();
}

/**
 * 生成源点纹理
 */
function generateSourceTexture(scene, size) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  
  // 绿色圆角方块
  g.fillStyle(COLORS.SOURCE, 1);
  g.fillRoundedRect(2, 2, size - 4, size - 4, 8);
  
  // "S" 标记
  g.fillStyle(0xffffff, 1);
  const textSize = size * 0.4;
  
  // 手动绘制 S 形状
  g.lineStyle(4, 0xffffff, 1);
  const cx = size / 2;
  const cy = size / 2;
  
  // 上半圆弧（向左弯）
  g.beginPath();
  g.arc(cx, cy - 8, 10, Math.PI * 1.5, Math.PI * 0.5, true);
  g.strokePath();
  
  // 下半圆弧（向右弯）
  g.beginPath();
  g.arc(cx, cy + 8, 10, Math.PI * 0.5, Math.PI * 1.5, true);
  g.strokePath();
  
  g.generateTexture(TILE_TYPE.SOURCE, size, size);
  g.destroy();
}

/**
 * 生成目标点纹理
 */
function generateTargetTexture(scene, size) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  
  // 红色圆角方块
  g.fillStyle(COLORS.TARGET, 1);
  g.fillRoundedRect(2, 2, size - 4, size - 4, 8);
  
  // 空心圆圈
  g.lineStyle(3, 0xffffff, 1);
  g.strokeCircle(size / 2, size / 2, size * 0.25);
  
  // "T" 标记
  g.lineStyle(4, 0xffffff, 1);
  const cx = size / 2;
  const cy = size / 2;
  
  // T 的横线
  g.lineBetween(cx - 10, cy - 12, cx + 10, cy - 12);
  // T 的竖线
  g.lineBetween(cx, cy - 12, cx, cy + 12);
  
  g.generateTexture(TILE_TYPE.TARGET, size, size);
  g.destroy();
}

/**
 * 生成分流器纹理
 */
function generateSplitterTexture(scene, size) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  
  // 橙色方块
  g.fillStyle(COLORS.SPLITTER, 1);
  g.fillRoundedRect(2, 2, size - 4, size - 4, 4);
  
  // Y形分叉图案
  g.lineStyle(4, 0xffffff, 1);
  const cx = size / 2;
  const cy = size / 2;
  
  // 主干（从左到中心）
  g.lineBetween(cx - 20, cy, cx, cy);
  
  // 上分支
  g.lineBetween(cx, cy, cx + 18, cy - 14);
  
  // 下分支
  g.lineBetween(cx, cy, cx + 18, cy + 14);
  
  g.generateTexture(TILE_TYPE.SPLITTER, size, size);
  g.destroy();
}

/**
 * 生成合流器纹理
 */
function generateMergerTexture(scene, size) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  
  // 紫色方块
  g.fillStyle(COLORS.MERGER, 1);
  g.fillRoundedRect(2, 2, size - 4, size - 4, 4);
  
  // 倒Y合流图案
  g.lineStyle(4, 0xffffff, 1);
  const cx = size / 2;
  const cy = size / 2;
  
  // 上输入
  g.lineBetween(cx - 18, cy - 14, cx, cy);
  
  // 下输入
  g.lineBetween(cx - 18, cy + 14, cx, cy);
  
  // 输出（从中心到右）
  g.lineBetween(cx, cy, cx + 20, cy);
  
  g.generateTexture(TILE_TYPE.MERGER, size, size);
  g.destroy();
}

/**
 * 生成加工器纹理
 */
function generateProcessorTexture(scene, size) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  
  // 橙色方块
  g.fillStyle(COLORS.PROCESSOR, 1);
  g.fillRoundedRect(2, 2, size - 4, size - 4, 4);
  
  // 齿轮图案
  const cx = size / 2;
  const cy = size / 2;
  const radius = 16;
  const teethCount = 8;
  const toothLen = 6;
  
  // 中心圆
  g.fillStyle(0xffffff, 1);
  g.fillCircle(cx, cy, radius - 4);
  
  // 齿轮齿
  g.fillStyle(0xffffff, 1);
  for (let i = 0; i < teethCount; i++) {
    const angle = (i / teethCount) * Math.PI * 2;
    const x1 = cx + Math.cos(angle) * (radius - 2);
    const y1 = cy + Math.sin(angle) * (radius - 2);
    const x2 = cx + Math.cos(angle) * (radius + toothLen);
    const y2 = cy + Math.sin(angle) * (radius + toothLen);
    
    g.lineStyle(4, 0xffffff, 1);
    g.lineBetween(x1, y1, x2, y2);
  }
  
  // 中心深色圆
  g.fillStyle(COLORS.PROCESSOR, 1);
  g.fillCircle(cx, cy, 6);
  
  g.generateTexture(TILE_TYPE.PROCESSOR, size, size);
  g.destroy();
}

/**
 * 生成过滤器纹理
 */
function generateFilterTexture(scene, size) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  
  // 青色方块
  g.fillStyle(COLORS.FILTER, 1);
  g.fillRoundedRect(2, 2, size - 4, size - 4, 4);
  
  // 漏斗图案
  g.fillStyle(0xffffff, 1);
  const cx = size / 2;
  const cy = size / 2;
  
  // 漏斗上部（梯形）
  g.beginPath();
  g.moveTo(cx - 20, cy - 16);
  g.lineTo(cx + 20, cy - 16);
  g.lineTo(cx + 8, cy + 4);
  g.lineTo(cx - 8, cy + 4);
  g.closePath();
  g.fillPath();
  
  // 漏斗下部（矩形）
  g.fillRect(cx - 4, cy + 4, 8, 16);
  
  g.generateTexture(TILE_TYPE.FILTER, size, size);
  g.destroy();
}

/**
 * 生成缓冲区纹理
 */
function generateBufferTexture(scene, size) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  
  // 蓝色方块
  g.fillStyle(COLORS.BUFFER, 1);
  g.fillRoundedRect(2, 2, size - 4, size - 4, 4);
  
  // 堆叠横线图案
  g.fillStyle(0xffffff, 1);
  const cx = size / 2;
  const startY = size * 0.25;
  const lineHeight = 6;
  const lineGap = 8;
  
  for (let i = 0; i < 4; i++) {
    const y = startY + i * lineGap;
    const width = 30 - i * 4;
    g.fillRoundedRect(cx - width / 2, y, width, lineHeight, 2);
  }
  
  g.generateTexture(TILE_TYPE.BUFFER, size, size);
  g.destroy();
}

/**
 * 生成墙壁纹理
 */
function generateWallTexture(scene, size) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  
  // 灰色填充方块
  g.fillStyle(COLORS.WALL, 1);
  g.fillRect(0, 0, size, size);
  
  // X图案
  g.lineStyle(4, 0x333333, 1);
  g.lineBetween(8, 8, size - 8, size - 8);
  g.lineBetween(size - 8, 8, 8, size - 8);
  
  g.generateTexture(TILE_TYPE.WALL, size, size);
  g.destroy();
}

/**
 * 生成高亮纹理
 */
function generateHighlightTexture(scene, size) {
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  
  // 黄色半透明方形边框
  g.lineStyle(3, COLORS.HIGHLIGHT, 0.8);
  g.strokeRect(2, 2, size - 4, size - 4);
  
  // 角落强调
  const cornerLen = 10;
  g.lineStyle(4, COLORS.HIGHLIGHT, 1);
  
  // 左上角
  g.lineBetween(0, 0, cornerLen, 0);
  g.lineBetween(0, 0, 0, cornerLen);
  
  // 右上角
  g.lineBetween(size, 0, size - cornerLen, 0);
  g.lineBetween(size, 0, size, cornerLen);
  
  // 左下角
  g.lineBetween(0, size, cornerLen, size);
  g.lineBetween(0, size, 0, size - cornerLen);
  
  // 右下角
  g.lineBetween(size, size, size - cornerLen, size);
  g.lineBetween(size, size, size, size - cornerLen);
  
  g.generateTexture('highlight', size, size);
  g.destroy();
}

/**
 * 生成物品纹理
 */
function generateItemTextures(scene, itemSize) {
  const radius = itemSize / 2 - 2;
  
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
    g.lineStyle(3, color, 1);
    g.strokeCircle(itemSize / 2, itemSize / 2, radius);
    g.generateTexture(type, itemSize, itemSize);
    g.destroy();
  }
  
  // 生成成品纹理（实心圆）
  for (const [type, color] of Object.entries(procColors)) {
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    g.fillStyle(color, 1);
    g.fillCircle(itemSize / 2, itemSize / 2, radius);
    // 添加高光效果
    g.fillStyle(0xffffff, 0.3);
    g.fillCircle(itemSize / 2 - 3, itemSize / 2 - 3, radius / 3);
    g.generateTexture(type, itemSize, itemSize);
    g.destroy();
  }
}
