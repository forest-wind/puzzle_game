/**
 * 第2章：分流与合并
 * 引入分流器(Splitter)和合流器(Merger)
 * 分流器：交替将物品分配到主方向和顺时针90度方向
 * 合流器：从多个方向接收物品，统一输出到主方向
 */

// 方向常量：UP=0, RIGHT=1, DOWN=2, LEFT=3

const chapter2 = [
  // ===== 关卡 4: 一分为二 =====
  {
    id: 4,
    name: '一分为二',
    chapter: 2,
    rows: 6,
    cols: 8,
    stars: { three: 2, two: 4 },
    tutorial: '分流器将物品交替分配到两个方向！点击旋转调整方向。',
    tiles: [
      // 源头：左侧
      { type: 'source', row: 2, col: 0, direction: 1, itemType: 'raw_red', interval: 2 },
      // 传送带到分流器
      { type: 'conveyor', row: 2, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 2, col: 2, direction: 1 },  // → 正确
      // 分流器：方向错误，需要旋转
      // 当 direction=1(→) 时，分流到 →(主) 和 ↓(顺时针90度)
      { type: 'splitter', row: 2, col: 3, direction: 0, rotatable: true },  // ↑ 错误！需要旋转成 →
      
      // 上方路径（分流器主方向→的目标）
      { type: 'conveyor', row: 2, col: 4, direction: 1 },  // → 正确
      { type: 'conveyor', row: 2, col: 5, direction: 1 },  // → 正确
      { type: 'conveyor', row: 2, col: 6, direction: 1 },  // → 正确
      { type: 'target', row: 2, col: 7, direction: 3, requiredType: 'raw_red', requiredCount: 3 },
      
      // 下方路径（分流器顺时针90度方向↓的目标）
      { type: 'conveyor', row: 3, col: 3, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 4, col: 3, direction: 2, rotatable: true },  // ↓ 错误！需要旋转成 →
      { type: 'conveyor', row: 4, col: 4, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 5, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 6, direction: 1 },  // → 正确
      { type: 'target', row: 4, col: 7, direction: 3, requiredType: 'raw_red', requiredCount: 3 }
    ],
    inventory: []
  },

  // ===== 关卡 5: 合二为一 =====
  {
    id: 5,
    name: '合二为一',
    chapter: 2,
    rows: 6,
    cols: 8,
    stars: { three: 2, two: 4 },
    tutorial: '合流器将多条路径的物品合并到一个方向！',
    tiles: [
      // 上方源头
      { type: 'source', row: 1, col: 0, direction: 1, itemType: 'raw_red', interval: 4 },
      // 上方路径
      { type: 'conveyor', row: 1, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 1, col: 2, direction: 0, rotatable: true },  // ↑ 错误！需要→
      { type: 'conveyor', row: 1, col: 3, direction: 2 },  // ↓ 向下到合流器
      
      // 下方源头
      { type: 'source', row: 4, col: 0, direction: 1, itemType: 'raw_blue', interval: 4 },
      // 下方路径
      { type: 'conveyor', row: 4, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 2, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 3, direction: 0, rotatable: true },  // ↑ 错误！需要旋转成 ↑ 向上到合流器
      
      // 合流器：接收上下两条路径，向右输出
      { type: 'merger', row: 2, col: 3, direction: 1 },  // → 正确
      
      // 合流后的路径
      { type: 'conveyor', row: 2, col: 4, direction: 1 },  // → 正确
      { type: 'conveyor', row: 2, col: 5, direction: 1 },  // → 正确
      { type: 'conveyor', row: 2, col: 6, direction: 1 },  // → 正确
      
      // 目标
      { type: 'target', row: 2, col: 7, direction: 3, requiredType: null, requiredCount: 6 }
    ],
    inventory: []
  },

  // ===== 关卡 6: 分而治之 =====
  {
    id: 6,
    name: '分而治之',
    chapter: 2,
    rows: 7,
    cols: 9,
    stars: { three: 4, two: 6 },
    tutorial: '使用两个分流器将物品分配到三个目标！',
    tiles: [
      // 源头：左侧
      { type: 'source', row: 3, col: 0, direction: 1, itemType: 'raw_green', interval: 2 },
      
      // 到第一个分流器的路径
      { type: 'conveyor', row: 3, col: 1, direction: 1 },  // → 正确
      
      // 第一个分流器：分到→和↓
      { type: 'splitter', row: 3, col: 2, direction: 1 },  // → 正确
      
      // 上方路径（第一个分流器主方向→）
      { type: 'conveyor', row: 3, col: 3, direction: 0, rotatable: true },  // ↑ 错误！需要→
      { type: 'conveyor', row: 3, col: 4, direction: 1 },  // → 正确
      
      // 第二个分流器：再次分流
      { type: 'splitter', row: 3, col: 5, direction: 0, rotatable: true },  // ↑ 错误！需要旋转成 →
      
      // 路径到目标1（第二个分流器主方向）
      { type: 'conveyor', row: 3, col: 6, direction: 1 },  // → 正确
      { type: 'conveyor', row: 3, col: 7, direction: 1 },  // → 正确
      { type: 'target', row: 3, col: 8, direction: 3, requiredType: 'raw_green', requiredCount: 2 },
      
      // 路径到目标2（第二个分流器↓方向）
      { type: 'conveyor', row: 4, col: 5, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 5, col: 5, direction: 2, rotatable: true },  // ↓ 错误！需要→
      { type: 'conveyor', row: 5, col: 6, direction: 1 },  // → 正确
      { type: 'conveyor', row: 5, col: 7, direction: 1 },  // → 正确
      { type: 'target', row: 5, col: 8, direction: 3, requiredType: 'raw_green', requiredCount: 2 },
      
      // 路径到目标3（第一个分流器↓方向）
      { type: 'conveyor', row: 4, col: 2, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 5, col: 2, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 6, col: 2, direction: 1, rotatable: true },  // → 错误！需要旋转成 →
      { type: 'conveyor', row: 6, col: 3, direction: 1 },  // → 正确
      { type: 'conveyor', row: 6, col: 4, direction: 1 },  // → 正确
      { type: 'target', row: 6, col: 5, direction: 3, requiredType: 'raw_green', requiredCount: 2 },
      
      // 墙壁障碍
      { type: 'wall', row: 1, col: 3 },
      { type: 'wall', row: 1, col: 4 },
      { type: 'wall', row: 2, col: 3 }
    ],
    inventory: []
  }
];

export default chapter2;
