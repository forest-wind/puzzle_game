/**
 * 第1章：传送带基础
 * 只使用传送带、源头、目标
 * 玩家学习旋转传送带方向
 */

// 方向常量：UP=0, RIGHT=1, DOWN=2, LEFT=3

const chapter1 = [
  // ===== 关卡 1: 初识传送带 =====
  {
    id: 1,
    name: '初识传送带',
    chapter: 1,
    rows: 5,
    cols: 7,
    stars: { three: 1, two: 2 },
    tutorial: '点击传送带旋转方向，让物品到达目标！',
    tiles: [
      // 源头：左侧中间，向右输出红色原料
      { type: 'source', row: 2, col: 0, direction: 1, itemType: 'raw_red', interval: 3 },
      // 传送带路径
      { type: 'conveyor', row: 2, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 2, col: 2, direction: 1 },  // → 正确
      { type: 'conveyor', row: 2, col: 3, direction: 0, rotatable: true },  // ↑ 错误！需要旋转成 →
      { type: 'conveyor', row: 2, col: 4, direction: 1 },  // → 正确
      { type: 'conveyor', row: 2, col: 5, direction: 1 },  // → 正确
      // 目标：右侧中间
      { type: 'target', row: 2, col: 6, direction: 3, requiredType: 'raw_red', requiredCount: 3 }
    ],
    inventory: []
  },

  // ===== 关卡 2: 转弯的艺术 =====
  {
    id: 2,
    name: '转弯的艺术',
    chapter: 1,
    rows: 5,
    cols: 7,
    stars: { three: 2, two: 4 },
    tutorial: '物品需要拐弯才能到达目标！',
    tiles: [
      // 源头：左上角，向右输出
      { type: 'source', row: 0, col: 0, direction: 1, itemType: 'raw_red', interval: 3 },
      // 上方水平路径
      { type: 'conveyor', row: 0, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 0, col: 2, direction: 1 },  // → 正确
      { type: 'conveyor', row: 0, col: 3, direction: 1, rotatable: true },  // → 错误！需要旋转成 ↓
      // 垂直路径
      { type: 'conveyor', row: 1, col: 3, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 2, col: 3, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 3, col: 3, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 4, col: 3, direction: 0, rotatable: true },  // ↑ 错误！需要旋转成 →
      // 下方水平路径
      { type: 'conveyor', row: 4, col: 4, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 5, direction: 1 },  // → 正确
      // 目标：右下角
      { type: 'target', row: 4, col: 6, direction: 3, requiredType: 'raw_red', requiredCount: 3 }
    ],
    inventory: []
  },

  // ===== 关卡 3: 双路汇合 =====
  {
    id: 3,
    name: '双路汇合',
    chapter: 1,
    rows: 6,
    cols: 8,
    stars: { three: 3, two: 5 },
    tutorial: '两条路径都需要修复！',
    tiles: [
      // 上方源头
      { type: 'source', row: 1, col: 0, direction: 1, itemType: 'raw_red', interval: 4 },
      // 上方路径
      { type: 'conveyor', row: 1, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 1, col: 2, direction: 0, rotatable: true },  // ↑ 错误！需要→
      { type: 'conveyor', row: 1, col: 3, direction: 1 },  // → 正确
      { type: 'conveyor', row: 1, col: 4, direction: 2, rotatable: true },  // ↓ 需要保持↓，让物品往下走
      { type: 'conveyor', row: 2, col: 4, direction: 2 },  // ↓ 正确
      { type: 'conveyor', row: 3, col: 4, direction: 1 },  // → 汇合点，向右
      
      // 下方源头
      { type: 'source', row: 4, col: 0, direction: 1, itemType: 'raw_red', interval: 4 },
      // 下方路径
      { type: 'conveyor', row: 4, col: 1, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 2, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 3, direction: 1 },  // → 正确
      { type: 'conveyor', row: 4, col: 4, direction: 0, rotatable: true },  // ↑ 需要旋转成 ↑ 向上汇合
      
      // 汇合后的路径
      { type: 'conveyor', row: 3, col: 5, direction: 1 },  // → 正确
      { type: 'conveyor', row: 3, col: 6, direction: 1 },  // → 正确
      
      // 目标：右侧
      { type: 'target', row: 3, col: 7, direction: 3, requiredType: 'raw_red', requiredCount: 6 }
    ],
    inventory: []
  }
];

export default chapter1;
