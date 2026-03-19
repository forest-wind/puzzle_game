/**
 * 第3章：加工处理
 * 引入加工机(Processor)
 * 加工机：将原料(raw_*)加工成成品(proc_*)
 */

// 方向常量：UP=0, RIGHT=1, DOWN=2, LEFT=3

const chapter3 = [
  // ===== 关卡 7: 原料加工 =====
  {
    id: 7,
    name: '原料加工',
    chapter: 3,
    rows: 6,
    cols: 8,
    stars: { three: 1, two: 3 },
    tutorial: '加工机将原料转化为成品！调整加工机方向让物品正确输出。',
    tiles: [
      // 源头：产出红色原料
      { type: 'source', row: 2, col: 0, direction: 1, itemType: 'raw_red', interval: 4 },
      
      // 传送带到加工机
      { type: 'conveyor', row: 2, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 2, col: 2, direction: 1 },  // → 正确
      
      // 加工机：方向错误，需要旋转
      { type: 'processor', row: 2, col: 3, direction: 0, rotatable: true, recipe: { input: 'raw_red', output: 'proc_red' }, processTime: 2 },  // ↑ 错误！需要→
      
      // 加工后的传送带
      { type: 'conveyor', row: 2, col: 4, direction: 1 },  // → 正确
      { type: 'conveyor', row: 2, col: 5, direction: 1 },  // → 正确
      { type: 'conveyor', row: 2, col: 6, direction: 1 },  // → 正确
      
      // 目标：需要红色成品
      { type: 'target', row: 2, col: 7, direction: 3, requiredType: 'proc_red', requiredCount: 3 }
    ],
    inventory: []
  },

  // ===== 关卡 8: 双色加工 =====
  {
    id: 8,
    name: '双色加工',
    chapter: 3,
    rows: 7,
    cols: 9,
    stars: { three: 3, two: 5 },
    tutorial: '两种颜色的原料需要分别加工！',
    tiles: [
      // 上方源头：红色原料
      { type: 'source', row: 1, col: 0, direction: 1, itemType: 'raw_red', interval: 4 },
      // 上方路径
      { type: 'conveyor', row: 1, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 1, col: 2, direction: 0, rotatable: true },  // ↑ 错误！需要→
      { type: 'conveyor', row: 1, col: 3, direction: 1 },  // → 正确
      // 红色加工机
      { type: 'processor', row: 1, col: 4, direction: 1, recipe: { input: 'raw_red', output: 'proc_red' }, processTime: 2 },
      // 加工后到目标
      { type: 'conveyor', row: 1, col: 5, direction: 1 },  // → 正确
      { type: 'conveyor', row: 1, col: 6, direction: 1 },  // → 正确
      { type: 'conveyor', row: 1, col: 7, direction: 1 },  // → 正确
      { type: 'target', row: 1, col: 8, direction: 3, requiredType: 'proc_red', requiredCount: 3 },
      
      // 下方源头：蓝色原料
      { type: 'source', row: 5, col: 0, direction: 1, itemType: 'raw_blue', interval: 4 },
      // 下方路径
      { type: 'conveyor', row: 5, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 5, col: 2, direction: 1 },  // → 正确
      { type: 'conveyor', row: 5, col: 3, direction: 0, rotatable: true },  // ↑ 错误！需要→
      // 蓝色加工机
      { type: 'processor', row: 5, col: 4, direction: 0, rotatable: true, recipe: { input: 'raw_blue', output: 'proc_blue' }, processTime: 2 },  // ↑ 错误！需要→
      // 加工后到目标
      { type: 'conveyor', row: 5, col: 5, direction: 1 },  // → 正确
      { type: 'conveyor', row: 5, col: 6, direction: 1 },  // → 正确
      { type: 'conveyor', row: 5, col: 7, direction: 1 },  // → 正确
      { type: 'target', row: 5, col: 8, direction: 3, requiredType: 'proc_blue', requiredCount: 3 }
    ],
    inventory: []
  },

  // ===== 关卡 9: 加工流水线 =====
  {
    id: 9,
    name: '加工流水线',
    chapter: 3,
    rows: 7,
    cols: 9,
    stars: { three: 4, two: 6 },
    tutorial: '分流后分别加工，送到不同目标！',
    tiles: [
      // 源头
      { type: 'source', row: 3, col: 0, direction: 1, itemType: 'raw_red', interval: 2 },
      
      // 到分流器的路径
      { type: 'conveyor', row: 3, col: 1, direction: 1 },  // → 正确
      
      // 分流器
      { type: 'splitter', row: 3, col: 2, direction: 1 },  // → 分到→和↓
      
      // 上方路径（主方向→）
      { type: 'conveyor', row: 3, col: 3, direction: 0, rotatable: true },  // ↑ 错误！需要→
      { type: 'conveyor', row: 3, col: 4, direction: 0, rotatable: true },  // ↑ 错误！需要↑
      { type: 'conveyor', row: 2, col: 4, direction: 0 },  // ↑ 正确
      { type: 'conveyor', row: 1, col: 4, direction: 1 },  // → 正确
      // 红色加工机
      { type: 'processor', row: 1, col: 5, direction: 1, recipe: { input: 'raw_red', output: 'proc_red' }, processTime: 2 },
      { type: 'conveyor', row: 1, col: 6, direction: 1 },  // → 正确
      { type: 'conveyor', row: 1, col: 7, direction: 1 },  // → 正确
      { type: 'target', row: 1, col: 8, direction: 3, requiredType: 'proc_red', requiredCount: 3 },
      
      // 下方路径（分流器↓方向）
      { type: 'conveyor', row: 4, col: 2, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 5, col: 2, direction: 1, rotatable: true },  // → 错误！需要→
      { type: 'conveyor', row: 5, col: 3, direction: 1 },  // → 正确
      { type: 'conveyor', row: 5, col: 4, direction: 1 },  // → 正确
      // 绿色加工机（也处理红色原料）
      { type: 'processor', row: 5, col: 5, direction: 1, recipe: { input: 'raw_red', output: 'proc_red' }, processTime: 2 },
      { type: 'conveyor', row: 5, col: 6, direction: 1 },  // → 正确
      { type: 'conveyor', row: 5, col: 7, direction: 1 },  // → 正确
      { type: 'target', row: 5, col: 8, direction: 3, requiredType: 'proc_red', requiredCount: 3 }
    ],
    inventory: []
  }
];

export default chapter3;
