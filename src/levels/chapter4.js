/**
 * 第4章：分类过滤
 * 引入过滤器(Filter)
 * 过滤器：匹配filterType的物品走主方向，不匹配的走顺时针90度方向
 */

// 方向常量：UP=0, RIGHT=1, DOWN=2, LEFT=3

const chapter4 = [
  // ===== 关卡 10: 智能分拣 =====
  {
    id: 10,
    name: '智能分拣',
    chapter: 4,
    rows: 6,
    cols: 8,
    stars: { three: 2, two: 3 },
    tutorial: '过滤器根据物品类型自动分流！匹配的走直线，不匹配的拐弯。',
    tiles: [
      // 源头：交替产出红/蓝物品（用两个源头模拟）
      { type: 'source', row: 2, col: 0, direction: 1, itemType: 'raw_red', interval: 4 },
      { type: 'source', row: 3, col: 0, direction: 1, itemType: 'raw_blue', interval: 4 },
      
      // 汇合路径
      { type: 'conveyor', row: 2, col: 1, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 3, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 3, col: 2, direction: 1 },  // → 正确
      
      // 过滤器：direction=1(→)时，红色走→，其他走↓
      { type: 'filter', row: 3, col: 3, direction: 0, rotatable: true, filterType: 'raw_red' },  // ↑ 错误！需要→
      
      // 红色路径（主方向→）
      { type: 'conveyor', row: 3, col: 4, direction: 1 },  // → 正确
      { type: 'conveyor', row: 3, col: 5, direction: 1 },  // → 正确
      { type: 'conveyor', row: 3, col: 6, direction: 1 },  // → 正确
      { type: 'target', row: 3, col: 7, direction: 3, requiredType: 'raw_red', requiredCount: 3 },
      
      // 蓝色路径（顺时针90度↓方向）
      { type: 'conveyor', row: 4, col: 3, direction: 2, rotatable: true },  // ↓ 错误！需要→
      { type: 'conveyor', row: 4, col: 4, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 5, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 6, direction: 1 },  // → 正确
      { type: 'target', row: 4, col: 7, direction: 3, requiredType: 'raw_blue', requiredCount: 3 }
    ],
    inventory: []
  },

  // ===== 关卡 11: 三色分拣 =====
  {
    id: 11,
    name: '三色分拣',
    chapter: 4,
    rows: 7,
    cols: 9,
    stars: { three: 3, two: 5 },
    tutorial: '用两个过滤器将三种颜色分开！',
    tiles: [
      // 三个源头：红/蓝/绿
      { type: 'source', row: 1, col: 0, direction: 1, itemType: 'raw_red', interval: 6 },
      { type: 'source', row: 2, col: 0, direction: 1, itemType: 'raw_blue', interval: 6 },
      { type: 'source', row: 3, col: 0, direction: 1, itemType: 'raw_green', interval: 6 },
      
      // 汇合路径
      { type: 'conveyor', row: 1, col: 1, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 2, col: 1, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 3, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 3, col: 2, direction: 1 },  // → 正确
      
      // 第一个过滤器：过滤红色
      { type: 'filter', row: 3, col: 3, direction: 0, rotatable: true, filterType: 'raw_red' },  // ↑ 错误！需要→
      
      // 红色路径（第一个过滤器主方向→）
      { type: 'conveyor', row: 3, col: 4, direction: 1 },  // → 正确
      { type: 'conveyor', row: 3, col: 5, direction: 1 },  // → 正确
      { type: 'conveyor', row: 3, col: 6, direction: 1 },  // → 正确
      { type: 'conveyor', row: 3, col: 7, direction: 1 },  // → 正确
      { type: 'target', row: 3, col: 8, direction: 3, requiredType: 'raw_red', requiredCount: 2 },
      
      // 蓝/绿路径（第一个过滤器↓方向）
      { type: 'conveyor', row: 4, col: 3, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 5, col: 3, direction: 1, rotatable: true },  // → 错误！需要→
      { type: 'conveyor', row: 5, col: 4, direction: 1 },  // → 正确
      
      // 第二个过滤器：过滤蓝色
      { type: 'filter', row: 5, col: 5, direction: 1, filterType: 'raw_blue' },  // → 正确
      
      // 蓝色路径（第二个过滤器主方向→）
      { type: 'conveyor', row: 5, col: 6, direction: 1 },  // → 正确
      { type: 'conveyor', row: 5, col: 7, direction: 1 },  // → 正确
      { type: 'target', row: 5, col: 8, direction: 3, requiredType: 'raw_blue', requiredCount: 2 },
      
      // 绿色路径（第二个过滤器↓方向）
      { type: 'conveyor', row: 6, col: 5, direction: 2, rotatable: true },  // ↓ 错误！需要→
      { type: 'conveyor', row: 6, col: 6, direction: 1 },  // → 正确
      { type: 'conveyor', row: 6, col: 7, direction: 1 },  // → 正确
      { type: 'target', row: 6, col: 8, direction: 3, requiredType: 'raw_green', requiredCount: 2 }
    ],
    inventory: []
  },

  // ===== 关卡 12: 分拣加工线 =====
  {
    id: 12,
    name: '分拣加工线',
    chapter: 4,
    rows: 8,
    cols: 10,
    stars: { three: 4, two: 7 },
    tutorial: '先过滤分类，再分别加工！',
    tiles: [
      // 两个源头：红/蓝
      { type: 'source', row: 2, col: 0, direction: 1, itemType: 'raw_red', interval: 4 },
      { type: 'source', row: 4, col: 0, direction: 1, itemType: 'raw_blue', interval: 4 },
      
      // 汇合路径
      { type: 'conveyor', row: 2, col: 1, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 3, col: 1, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 4, col: 1, direction: 1 },  // → 正确
      
      // 过滤器：过滤红色
      { type: 'filter', row: 4, col: 2, direction: 0, rotatable: true, filterType: 'raw_red' },  // ↑ 错误！需要→
      
      // 红色路径（过滤器主方向→）
      { type: 'conveyor', row: 4, col: 3, direction: 0, rotatable: true },  // ↑ 错误！需要→
      { type: 'conveyor', row: 4, col: 4, direction: 1 },  // → 正确
      // 红色加工机
      { type: 'processor', row: 4, col: 5, direction: 1, recipe: { input: 'raw_red', output: 'proc_red' }, processTime: 2 },
      { type: 'conveyor', row: 4, col: 6, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 7, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 8, direction: 1 },  // → 正确
      { type: 'target', row: 4, col: 9, direction: 3, requiredType: 'proc_red', requiredCount: 3 },
      
      // 蓝色路径（过滤器↓方向）
      { type: 'conveyor', row: 5, col: 2, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 6, col: 2, direction: 1, rotatable: true },  // → 错误！需要→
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
  }
];

export default chapter4;
