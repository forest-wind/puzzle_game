import chapter1 from './chapter1.js';
import chapter2 from './chapter2.js';
import chapter3 from './chapter3.js';
import chapter4 from './chapter4.js';
import chapter5 from './chapter5.js';
import chapter6 from './chapter6.js';

/**
 * 关卡管理器 - 单例模式
 * 管理所有关卡数据、进度和解锁状态
 */
class LevelManager {
  constructor() {
    this.levels = [];
    this.currentLevelIndex = 0;
    this.progress = {};
  }

  /**
   * 初始化关卡管理器
   * 加载所有关卡数据和进度
   */
  init() {
    // 章节名称映射
    const chapterNames = [
      '传送带基础',
      '分流与合并',
      '加工处理',
      '分类过滤',
      '时序控制',
      '综合挑战'
    ];

    // 清空并注册所有章节的关卡
    this.levels = [];
    this.registerLevels(chapter1);
    this.registerLevels(chapter2);
    this.registerLevels(chapter3);
    this.registerLevels(chapter4);
    this.registerLevels(chapter5);
    this.registerLevels(chapter6);

    // 为每个关卡添加章节名称和补充缺失的 parMoves
    this.levels.forEach(level => {
      level.chapterName = chapterNames[level.chapter - 1];
      if (!level.parMoves) {
        level.parMoves = level.stars?.two || 10;
      }
    });

    this.loadProgress();
  }

  /**
   * 注册关卡数据（供章节文件调用）
   * @param {Array} levels - 关卡数据数组
   */
  registerLevels(levels) {
    this.levels.push(...levels);
  }

  /**
   * 获取所有关卡
   * @returns {Array} 所有关卡数据
   */
  getAllLevels() {
    return this.levels;
  }

  /**
   * 获取指定关卡
   * @param {number} index - 关卡索引
   * @returns {Object} 关卡数据
   */
  getLevel(index) {
    return this.levels[index];
  }

  /**
   * 获取当前关卡
   * @returns {Object} 当前关卡数据
   */
  getCurrentLevel() {
    return this.levels[this.currentLevelIndex];
  }

  /**
   * 设置当前关卡
   * @param {number} index - 关卡索引
   */
  setCurrentLevel(index) {
    this.currentLevelIndex = index;
  }

  /**
   * 获取关卡总数
   * @returns {number} 关卡总数
   */
  getLevelCount() {
    return this.levels.length;
  }

  /**
   * 检查关卡是否解锁
   * 第一关始终解锁，后续关卡需前一关完成
   * @param {number} index - 关卡索引
   * @returns {boolean} 是否解锁
   */
  isLevelUnlocked(index) {
    if (index === 0) return true;
    const prevLevel = this.levels[index - 1];
    if (!prevLevel) return false;
    const prevProgress = this.progress[prevLevel.id];
    return prevProgress?.completed || false;
  }

  /**
   * 保存关卡完成状态
   * @param {number} levelId - 关卡ID
   * @param {number} stars - 获得的星数(1-3)
   */
  completeLevel(levelId, stars) {
    const existing = this.progress[levelId];
    if (!existing || stars > existing.stars) {
      this.progress[levelId] = { completed: true, stars };
    }
    this.saveProgress();
  }

  /**
   * 获取关卡进度
   * @param {number} levelId - 关卡ID
   * @returns {Object} 进度数据 { completed, stars }
   */
  getLevelProgress(levelId) {
    return this.progress[levelId] || { completed: false, stars: 0 };
  }

  /**
   * 获取总星数
   * @returns {number} 所有关卡获得的总星数
   */
  getTotalStars() {
    return Object.values(this.progress).reduce((sum, p) => sum + (p.stars || 0), 0);
  }

  /**
   * 保存进度到 localStorage
   */
  saveProgress() {
    localStorage.setItem('fixline_progress', JSON.stringify(this.progress));
  }

  /**
   * 从 localStorage 加载进度
   */
  loadProgress() {
    const data = localStorage.getItem('fixline_progress');
    if (data) {
      try {
        this.progress = JSON.parse(data);
      } catch (e) {
        this.progress = {};
      }
    }
  }

  /**
   * 重置所有进度
   */
  resetProgress() {
    this.progress = {};
    this.saveProgress();
  }

  /**
   * 是否有下一关
   * @returns {boolean}
   */
  hasNextLevel() {
    return this.currentLevelIndex < this.levels.length - 1;
  }

  /**
   * 进入下一关
   * @returns {boolean} 是否成功切换
   */
  nextLevel() {
    if (this.hasNextLevel()) {
      this.currentLevelIndex++;
      return true;
    }
    return false;
  }
}

export default new LevelManager();
