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

// 颜色定义 - 极简工业风配色方案
export const COLORS = {
  // 基础色（背景/网格/空地）
  BG: 0x1c1c1c,              // 深炭灰（温暖的深灰）
  GRID_LINE: 0x2e2e2e,       // 微妙的灰线
  TILE_BG: 0x242424,         // 略浅于背景的灰
  EMPTY: 0x1a1a1a,           // 接近背景但稍深
  HIGHLIGHT: 0xd4915e,       // 温暖的琥珀/铜色（主强调色）
  
  // 功能组件色
  CONVEYOR: 0x3a3a3a,        // 钢灰色
  CONVEYOR_ARROW: 0xc8c8c8,  // 亮银灰色
  SOURCE: 0x5b8c5a,          // 柔和橄榄绿
  TARGET: 0xc45c4c,          // 柔和砖红
  SPLITTER: 0xc49a5c,        // 柔和琥珀色
  MERGER: 0x7a6b8a,          // 柔和灰紫
  PROCESSOR: 0x8a7a5a,       // 暖棕灰色
  FILTER: 0x5a7a7a,          // 柔和蓝灰色
  BUFFER: 0x5a6a8a,          // 柔和钢蓝色
  WALL: 0x4a4a4a,            // 中灰色
  
  // 物品颜色
  ITEM_RAW_RED: 0xd48a7a,    // 柔和珊瑚色
  ITEM_RAW_BLUE: 0x7a9ab8,   // 柔和钢蓝
  ITEM_RAW_GREEN: 0x8ab87a,  // 柔和草绿
  ITEM_PROC_RED: 0xb84a3a,   // 深砖红
  ITEM_PROC_BLUE: 0x3a6ab8,  // 深钢蓝
  ITEM_PROC_GREEN: 0x3a8a3a, // 深森绿
  
  // UI颜色
  UI_PRIMARY: 0xd4915e,      // 琥珀/铜色（主强调色）
  UI_SECONDARY: 0xa0a0a0,    // 中灰色（次要信息）
  UI_TEXT: 0xe8e8e8,         // 暖白色
  UI_DARK: 0x1a1a1a,         // 面板深色背景
  SUCCESS: 0x5b8c5a,         // 与源头同色系
  FAILURE: 0xc45c4c          // 与目标同色系
};

// 模拟相关
export const SIM_TICK_INTERVAL = 500; // 毫秒
export const MAX_SIM_TICKS = 100;     // 最大模拟步数

// 游戏模式
export const MODE = { EDIT: 'edit', RUN: 'run' };
