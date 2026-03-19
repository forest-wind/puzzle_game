/**
 * 第6章：综合挑战
 * 组合所有机制：传送带、分流器、合流器、加工机、过滤器、缓冲区
 * 最终挑战关卡
 */

// 方向常量：UP=0, RIGHT=1, DOWN=2, LEFT=3

const chapter6 = [
  // ===== 关卡 16: 工厂重启 =====
  {
    id: 16,
    name: '工厂重启',
    chapter: 6,
    rows: 8,
    cols: 10,
    stars: { three: 5, two: 8 },
    tutorial: null,
    tiles: [
      // 源头
      { type: 'source', row: 1, col: 0, direction: 1, itemType: 'raw_red', interval: 3 },
      
      // 到分流器
      { type: 'conveyor', row: 1, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 1, col: 2, direction: 1 },  // → 正确
      
      // 分流器
      { type: 'splitter', row: 1, col: 3, direction: 0, rotatable: true },  // ↑ 错误！需要→
      
      // 上方路径（直接到目标）
      { type: 'conveyor', row: 1, col: 4, direction: 0, rotatable: true },  // ↑ 错误！需要→
      { type: 'conveyor', row: 1, col: 5, direction: 1 },  // → 正确
      { type: 'conveyor', row: 1, col: 6, direction: 1 },  // → 正确
      { type: 'conveyor', row: 1, col: 7, direction: 1 },  // → 正确
      { type: 'conveyor', row: 1, col: 8, direction: 1 },  // → 正确
      { type: 'target', row: 1, col: 9, direction: 3, requiredType: 'raw_red', requiredCount: 3 },
      
      // 下方路径（经过加工机）
      { type: 'conveyor', row: 2, col: 3, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 3, col: 3, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 4, col: 3, direction: 1, rotatable: true },  // → 错误！需要→
      { type: 'conveyor', row: 4, col: 4, direction: 1 },  // → 正确
      
      // 加工机
      { type: 'processor', row: 4, col: 5, direction: 0, rotatable: true, recipe: { input: 'raw_red', output: 'proc_red' }, processTime: 2 },  // ↑ 错误！需要→
      
      { type: 'conveyor', row: 4, col: 6, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 7, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 8, direction: 1 },  // → 正确
      { type: 'target', row: 4, col: 9, direction: 3, requiredType: 'proc_red', requiredCount: 3 },
      
      // 第二个源头
      { type: 'source', row: 6, col: 0, direction: 1, itemType: 'raw_blue', interval: 3 },
      { type: 'conveyor', row: 6, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 6, col: 2, direction: 0, rotatable: true },  // ↑ 错误！需要→
      { type: 'conveyor', row: 6, col: 3, direction: 1 },  // → 正确
      { type: 'conveyor', row: 6, col: 4, direction: 1 },  // → 正确
      // 蓝色加工机
      { type: 'processor', row: 6, col: 5, direction: 1, recipe: { input: 'raw_blue', output: 'proc_blue' }, processTime: 2 },
      { type: 'conveyor', row: 6, col: 6, direction: 1 },  // → 正确
      { type: 'conveyor', row: 6, col: 7, direction: 1 },  // → 正确
      { type: 'conveyor', row: 6, col: 8, direction: 1 },  // → 正确
      { type: 'target', row: 6, col: 9, direction: 3, requiredType: 'proc_blue', requiredCount: 3 }
    ],
    inventory: []
  },

  // ===== 关卡 17: 智能工厂 =====
  {
    id: 17,
    name: '智能工厂',
    chapter: 6,
    rows: 9,
    cols: 11,
    stars: { three: 6, two: 9 },
    tutorial: null,
    tiles: [
      // 混合源头
      { type: 'source', row: 1, col: 0, direction: 1, itemType: 'raw_red', interval: 4 },
      { type: 'source', row: 3, col: 0, direction: 1, itemType: 'raw_blue', interval: 4 },
      
      // 汇合路径
      { type: 'conveyor', row: 1, col: 1, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 2, col: 1, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 3, col: 1, direction: 1 },  // → 正确
      
      // 过滤器：过滤红色
      { type: 'filter', row: 3, col: 2, direction: 0, rotatable: true, filterType: 'raw_red' },  // ↑ 错误！需要→
      
      // 红色路径
      { type: 'conveyor', row: 3, col: 3, direction: 0, rotatable: true },  // ↑ 错误！需要↑
      { type: 'conveyor', row: 2, col: 3, direction: 0 },  // ↑ 正确
      { type: 'conveyor', row: 1, col: 3, direction: 1 },  // → 正确
      { type: 'buffer', row: 1, col: 4, direction: 1, capacity: 3, releaseInterval: 2 },  // → 正确
      { type: 'conveyor', row: 1, col: 5, direction: 1 },  // → 正确
      { type: 'processor', row: 1, col: 6, direction: 0, rotatable: true, recipe: { input: 'raw_red', output: 'proc_red' }, processTime: 2 },  // ↑ 错误！需要→
      { type: 'conveyor', row: 1, col: 7, direction: 1 },  // → 正确
      { type: 'conveyor', row: 1, col: 8, direction: 1 },  // → 正确
      { type: 'conveyor', row: 1, col: 9, direction: 1 },  // → 正确
      { type: 'target', row: 1, col: 10, direction: 3, requiredType: 'proc_red', requiredCount: 3 },
      
      // 蓝色路径（过滤器↓方向）
      { type: 'conveyor', row: 4, col: 2, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 5, col: 2, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 6, col: 2, direction: 1, rotatable: true },  // → 错误！需要→
      { type: 'conveyor', row: 6, col: 3, direction: 1 },  // → 正确
      { type: 'conveyor', row: 6, col: 4, direction: 1 },  // → 正确
      { type: 'buffer', row: 6, col: 5, direction: 1, capacity: 3, releaseInterval: 2 },  // → 正确
      { type: 'processor', row: 6, col: 6, direction: 1, recipe: { input: 'raw_blue', output: 'proc_blue' }, processTime: 2 },
      { type: 'conveyor', row: 6, col: 7, direction: 1 },  // → 正确
      { type: 'conveyor', row: 6, col: 8, direction: 1 },  // → 正确
      { type: 'conveyor', row: 6, col: 9, direction: 1 },  // → 正确
      { type: 'target', row: 6, col: 10, direction: 3, requiredType: 'proc_blue', requiredCount: 3 },
      
      // 墙壁
      { type: 'wall', row: 4, col: 4 },
      { type: 'wall', row: 4, col: 5 },
      { type: 'wall', row: 5, col: 4 },
      { type: 'wall', row: 5, col: 5 }
    ],
    inventory: []
  },

  // ===== 关卡 18: 完美流水线 =====
  {
    id: 18,
    name: '完美流水线',
    chapter: 6,
    rows: 9,
    cols: 11,
    stars: { three: 7, two: 10 },
    tutorial: null,
    tiles: [
      // 三个源头
      { type: 'source', row: 0, col: 0, direction: 1, itemType: 'raw_red', interval: 4 },
      { type: 'source', row: 4, col: 0, direction: 1, itemType: 'raw_blue', interval: 4 },
      { type: 'source', row: 8, col: 0, direction: 1, itemType: 'raw_green', interval: 4 },
      
      // 红色路径
      { type: 'conveyor', row: 0, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 0, col: 2, direction: 0, rotatable: true },  // ↑ 错误！需要→
      { type: 'conveyor', row: 0, col: 3, direction: 1 },  // → 正确
      { type: 'processor', row: 0, col: 4, direction: 1, recipe: { input: 'raw_red', output: 'proc_red' }, processTime: 2 },
      { type: 'conveyor', row: 0, col: 5, direction: 1 },  // → 正确
      // 分流器
      { type: 'splitter', row: 0, col: 6, direction: 0, rotatable: true },  // ↑ 错误！需要→
      { type: 'conveyor', row: 0, col: 7, direction: 1 },  // → 正确
      { type: 'conveyor', row: 0, col: 8, direction: 1 },  // → 正确
      { type: 'conveyor', row: 0, col: 9, direction: 1 },  // → 正确
      { type: 'target', row: 0, col: 10, direction: 3, requiredType: 'proc_red', requiredCount: 2 },
      // 分流到合流器
      { type: 'conveyor', row: 1, col: 6, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 2, col: 6, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 3, col: 6, direction: 2 },  // ↓ 正确
      
      // 蓝色路径
      { type: 'conveyor', row: 4, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 2, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 3, direction: 0, rotatable: true },  // ↑ 错误！需要→
      { type: 'processor', row: 4, col: 4, direction: 0, rotatable: true, recipe: { input: 'raw_blue', output: 'proc_blue' }, processTime: 2 },  // ↑ 错误！需要→
      { type: 'conveyor', row: 4, col: 5, direction: 1 },  // → 正确
      // 合流器
      { type: 'merger', row: 4, col: 6, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 7, direction: 1 },  // → 正确
      { type: 'buffer', row: 4, col: 8, direction: 0, rotatable: true, capacity: 5, releaseInterval: 2 },  // ↑ 错误！需要→
      { type: 'conveyor', row: 4, col: 9, direction: 1 },  // → 正确
      { type: 'target', row: 4, col: 10, direction: 3, requiredType: null, requiredCount: 4 },
      // 从下方到合流器
      { type: 'conveyor', row: 5, col: 6, direction: 0 },  // ↑ 正确
      
      // 绿色路径
      { type: 'conveyor', row: 8, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 8, col: 2, direction: 1 },  // → 正确
      { type: 'conveyor', row: 8, col: 3, direction: 1 },  // → 正确
      { type: 'processor', row: 8, col: 4, direction: 1, recipe: { input: 'raw_green', output: 'proc_green' }, processTime: 2 },
      { type: 'conveyor', row: 8, col: 5, direction: 1 },  // → 正确
      { type: 'conveyor', row: 8, col: 6, direction: 0, rotatable: true },  // ↑ 错误！需要→
      // 分流器向上分流后转向
      { type: 'conveyor', row: 7, col: 7, direction: 3 },  // ← 正确，从splitter向上分流后转左
      { type: 'conveyor', row: 7, col: 6, direction: 0 },  // ↑ 正确
      { type: 'conveyor', row: 6, col: 6, direction: 0 },  // ↑ 正确
      // 分流器
      { type: 'splitter', row: 8, col: 7, direction: 1 },  // → 正确，向右和向上分流
      { type: 'conveyor', row: 8, col: 8, direction: 1 },  // → 正确
      { type: 'conveyor', row: 8, col: 9, direction: 1 },  // → 正确
      { type: 'target', row: 8, col: 10, direction: 3, requiredType: 'proc_green', requiredCount: 2 }
    ],
    inventory: []
  }
];

export default chapter6;
