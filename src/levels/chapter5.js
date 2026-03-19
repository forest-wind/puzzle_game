/**
 * 第5章：时序控制
 * 引入缓冲区(Buffer)
 * 缓冲区：暂存物品，按固定间隔释放，用于控制物品流速和同步
 */

// 方向常量：UP=0, RIGHT=1, DOWN=2, LEFT=3

const chapter5 = [
  // ===== 关卡 13: 排队等候 =====
  {
    id: 13,
    name: '排队等候',
    chapter: 5,
    rows: 6,
    cols: 8,
    stars: { three: 2, two: 3 },
    tutorial: '缓冲区可以暂存物品，按固定间隔释放！调整方向让物品正确输出。',
    tiles: [
      // 源头：快速产出物品
      { type: 'source', row: 2, col: 0, direction: 1, itemType: 'raw_red', interval: 1 },
      
      // 传送带到缓冲区
      { type: 'conveyor', row: 2, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 2, col: 2, direction: 1 },  // → 正确
      
      // 缓冲区：方向错误，需要旋转
      { type: 'buffer', row: 2, col: 3, direction: 0, rotatable: true, capacity: 5, releaseInterval: 3 },  // ↑ 错误！需要→
      
      // 缓冲区后的传送带
      { type: 'conveyor', row: 2, col: 4, direction: 0, rotatable: true },  // ↑ 错误！需要→
      { type: 'conveyor', row: 2, col: 5, direction: 1 },  // → 正确
      { type: 'conveyor', row: 2, col: 6, direction: 1 },  // → 正确
      
      // 目标
      { type: 'target', row: 2, col: 7, direction: 3, requiredType: 'raw_red', requiredCount: 5 }
    ],
    inventory: []
  },

  // ===== 关卡 14: 节拍同步 =====
  {
    id: 14,
    name: '节拍同步',
    chapter: 5,
    rows: 7,
    cols: 9,
    stars: { three: 3, two: 5 },
    tutorial: '使用缓冲区让两条路径的物品同步到达合流器！',
    tiles: [
      // 上方源头：快速产出
      { type: 'source', row: 1, col: 0, direction: 1, itemType: 'raw_red', interval: 2 },
      // 上方路径（较短，需要缓冲）
      { type: 'conveyor', row: 1, col: 1, direction: 1 },  // → 正确
      // 缓冲区：延迟上方路径
      { type: 'buffer', row: 1, col: 2, direction: 0, rotatable: true, capacity: 3, releaseInterval: 3 },  // ↑ 错误！需要→
      { type: 'conveyor', row: 1, col: 3, direction: 0, rotatable: true },  // ↑ 错误！需要↓
      { type: 'conveyor', row: 2, col: 3, direction: 2 },  // ↓ 正确
      
      // 下方源头
      { type: 'source', row: 5, col: 0, direction: 1, itemType: 'raw_blue', interval: 2 },
      // 下方路径（较长）
      { type: 'conveyor', row: 5, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 5, col: 2, direction: 1 },  // → 正确
      { type: 'conveyor', row: 5, col: 3, direction: 0, rotatable: true },  // ↑ 错误！需要↑
      { type: 'conveyor', row: 4, col: 3, direction: 0 },  // ↑ 正确
      
      // 合流器
      { type: 'merger', row: 3, col: 3, direction: 1 },  // → 正确
      
      // 合流后的路径
      { type: 'conveyor', row: 3, col: 4, direction: 1 },  // → 正确
      { type: 'conveyor', row: 3, col: 5, direction: 1 },  // → 正确
      { type: 'conveyor', row: 3, col: 6, direction: 1 },  // → 正确
      { type: 'conveyor', row: 3, col: 7, direction: 1 },  // → 正确
      
      // 目标
      { type: 'target', row: 3, col: 8, direction: 3, requiredType: null, requiredCount: 6 }
    ],
    inventory: []
  },

  // ===== 关卡 15: 精确控制 =====
  {
    id: 15,
    name: '精确控制',
    chapter: 5,
    rows: 8,
    cols: 10,
    stars: { three: 4, two: 6 },
    tutorial: '多个缓冲区配合加工机的加工时间，实现精确的时序控制！',
    tiles: [
      // 源头
      { type: 'source', row: 3, col: 0, direction: 1, itemType: 'raw_red', interval: 2 },
      
      // 到分流器
      { type: 'conveyor', row: 3, col: 1, direction: 1 },  // → 正确
      
      // 分流器
      { type: 'splitter', row: 3, col: 2, direction: 1 },  // → 分到→和↓
      
      // 上方路径（带缓冲区）
      { type: 'conveyor', row: 3, col: 3, direction: 0, rotatable: true },  // ↑ 错误！需要↑
      { type: 'conveyor', row: 2, col: 3, direction: 0 },  // ↑ 正确
      { type: 'conveyor', row: 1, col: 3, direction: 1 },  // → 正确
      // 缓冲区
      { type: 'buffer', row: 1, col: 4, direction: 0, rotatable: true, capacity: 3, releaseInterval: 2 },  // ↑ 错误！需要→
      { type: 'conveyor', row: 1, col: 5, direction: 1 },  // → 正确
      // 加工机
      { type: 'processor', row: 1, col: 6, direction: 1, recipe: { input: 'raw_red', output: 'proc_red' }, processTime: 2 },
      { type: 'conveyor', row: 1, col: 7, direction: 1 },  // → 正确
      { type: 'conveyor', row: 1, col: 8, direction: 1 },  // → 正确
      { type: 'target', row: 1, col: 9, direction: 3, requiredType: 'proc_red', requiredCount: 3 },
      
      // 下方路径（带缓冲区）
      { type: 'conveyor', row: 4, col: 2, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 5, col: 2, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 6, col: 2, direction: 1, rotatable: true },  // → 错误！需要→
      { type: 'conveyor', row: 6, col: 3, direction: 1 },  // → 正确
      // 缓冲区
      { type: 'buffer', row: 6, col: 4, direction: 1, capacity: 3, releaseInterval: 3 },  // → 正确
      { type: 'conveyor', row: 6, col: 5, direction: 1 },  // → 正确
      // 加工机
      { type: 'processor', row: 6, col: 6, direction: 0, rotatable: true, recipe: { input: 'raw_red', output: 'proc_red' }, processTime: 3 },  // ↑ 错误！需要→
      { type: 'conveyor', row: 6, col: 7, direction: 1 },  // → 正确
      { type: 'conveyor', row: 6, col: 8, direction: 1 },  // → 正确
      { type: 'target', row: 6, col: 9, direction: 3, requiredType: 'proc_red', requiredCount: 3 }
    ],
    inventory: []
  }
];

export default chapter5;
