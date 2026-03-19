/**
 * 评分系统 - 记录玩家操作并计算星级
 */
export default class ScoreSystem {
  constructor() {
    this.moves = 0;         // 玩家操作步数
    this.levelData = null;  // 当前关卡数据（含星级阈值）
    this.history = [];      // 操作历史（用于撤销）
  }

  /**
   * 初始化评分系统
   * @param {object} levelData - 关卡数据
   */
  init(levelData) {
    this.moves = 0;
    this.levelData = levelData;
    this.history = [];
  }

  /**
   * 记录一次操作
   * @param {object} action - 操作详情（可选，用于撤销）
   */
  addMove(action = null) {
    this.moves++;
    if (action) {
      this.history.push(action);
    }
  }

  /**
   * 获取当前步数
   * @returns {number}
   */
  getMoves() {
    return this.moves;
  }

  /**
   * 计算星级（基于步数）
   * levelData.stars = { three: 最少步数, two: 合理步数 }
   * 步数 <= three -> 3星
   * 步数 <= two -> 2星
   * 否则 -> 1星
   * @returns {number} 星级（1-3）
   */
  calculateStars() {
    if (!this.levelData?.stars) {
      return 1;
    }

    const { three, two } = this.levelData.stars;

    // 处理阈值未定义的情况
    if (three === undefined && two === undefined) {
      return 1;
    }

    if (three !== undefined && this.moves <= three) {
      return 3;
    }

    if (two !== undefined && this.moves <= two) {
      return 2;
    }

    return 1;
  }

  /**
   * 获取各星级所需步数阈值
   * @returns {{ three: number|null, two: number|null }}
   */
  getStarThresholds() {
    if (!this.levelData?.stars) {
      return { three: null, two: null };
    }
    return {
      three: this.levelData.stars.three ?? null,
      two: this.levelData.stars.two ?? null
    };
  }

  /**
   * 获取距离下一星级还需减少的步数
   * @returns {number|null} 需要减少的步数，null 表示已是最高星级
   */
  getMovesToNextStar() {
    const currentStars = this.calculateStars();
    const thresholds = this.getStarThresholds();

    if (currentStars === 3) {
      return null; // 已是最高
    }

    if (currentStars === 2 && thresholds.three !== null) {
      return this.moves - thresholds.three;
    }

    if (currentStars === 1 && thresholds.two !== null) {
      return this.moves - thresholds.two;
    }

    return null;
  }

  /**
   * 重置步数
   */
  reset() {
    this.moves = 0;
    this.history = [];
  }

  /**
   * 撤销一步
   * @returns {object|null} 被撤销的操作，如果无法撤销返回 null
   */
  undoMove() {
    if (this.moves > 0) {
      this.moves--;
      if (this.history.length > 0) {
        return this.history.pop();
      }
    }
    return null;
  }

  /**
   * 检查是否可以撤销
   * @returns {boolean}
   */
  canUndo() {
    return this.moves > 0;
  }

  /**
   * 获取操作历史
   * @returns {Array}
   */
  getHistory() {
    return [...this.history];
  }

  /**
   * 获取评分摘要
   * @returns {object}
   */
  getSummary() {
    return {
      moves: this.moves,
      stars: this.calculateStars(),
      thresholds: this.getStarThresholds(),
      movesToNextStar: this.getMovesToNextStar()
    };
  }

  /**
   * 基于 tick 数计算额外时间奖励星级（可选用于高级评分）
   * @param {number} tickCount - 模拟所用的 tick 数
   * @param {number} maxTicks - 最大期望 tick 数
   * @returns {number} 时间奖励（0-1之间的乘数）
   */
  calculateTimeBonus(tickCount, maxTicks = 50) {
    if (tickCount <= 0) return 1;
    const ratio = tickCount / maxTicks;
    if (ratio <= 0.5) return 1.0;  // 快速完成
    if (ratio <= 0.75) return 0.9;
    if (ratio <= 1.0) return 0.8;
    return 0.7; // 超时但完成
  }

  /**
   * 序列化当前状态（用于保存）
   * @returns {object}
   */
  toData() {
    return {
      moves: this.moves,
      stars: this.calculateStars()
    };
  }

  /**
   * 从数据恢复状态
   * @param {object} data - 保存的数据
   */
  fromData(data) {
    if (data) {
      this.moves = data.moves || 0;
    }
  }
}
