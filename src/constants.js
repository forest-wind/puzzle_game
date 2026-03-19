// 网格相关
export const TILE_SIZE = 64;
export const GRID_OFFSET_X = 80;
export const GRID_OFFSET_Y = 80;

// 方向枚举
export const DIR = { UP: 0, RIGHT: 1, DOWN: 2, LEFT: 3 };

// 瓦片类型枚举
export const TILE_TYPE = {
  EMPTY: 'empty',
  CONVEYOR: 'conveyor',
  SOURCE: 'source',
  TARGET: 'target',
  SPLITTER: 'splitter',
  MERGER: 'merger',
  PROCESSOR: 'processor',
  FILTER: 'filter',
  BUFFER: 'buffer',
  WALL: 'wall'
};

// 物品类型
export const ITEM_TYPE = {
  RAW_RED: 'raw_red',       // 红色原料
  RAW_BLUE: 'raw_blue',     // 蓝色原料
  RAW_GREEN: 'raw_green',   // 绿色原料
  PROC_RED: 'proc_red',     // 红色成品
  PROC_BLUE: 'proc_blue',   // 蓝色成品
  PROC_GREEN: 'proc_green'  // 绿色成品
};

// 颜色定义
export const COLORS = {
  BG: 0x1a1a2e,
  GRID_LINE: 0x2a2a4e,
  TILE_BG: 0x16213e,
  CONVEYOR: 0x0f3460,
  CONVEYOR_ARROW: 0x53d8fb,
  SOURCE: 0x2ecc71,
  TARGET: 0xe74c3c,
  SPLITTER: 0xf39c12,
  MERGER: 0x9b59b6,
  PROCESSOR: 0xe67e22,
  FILTER: 0x1abc9c,
  BUFFER: 0x3498db,
  WALL: 0x555555,
  EMPTY: 0x0a0a1e,
  ITEM_RAW_RED: 0xff6b6b,
  ITEM_RAW_BLUE: 0x6b9fff,
  ITEM_RAW_GREEN: 0x6bff6b,
  ITEM_PROC_RED: 0xff0000,
  ITEM_PROC_BLUE: 0x0066ff,
  ITEM_PROC_GREEN: 0x00cc00,
  UI_PRIMARY: 0x53d8fb,
  UI_SECONDARY: 0xf39c12,
  UI_TEXT: 0xffffff,
  UI_DARK: 0x0a0a1e,
  HIGHLIGHT: 0xffff00,
  SUCCESS: 0x2ecc71,
  FAILURE: 0xe74c3c
};

// 模拟相关
export const SIM_TICK_INTERVAL = 500; // 毫秒
export const MAX_SIM_TICKS = 100;     // 最大模拟步数

// 游戏模式
export const MODE = { EDIT: 'edit', RUN: 'run' };
