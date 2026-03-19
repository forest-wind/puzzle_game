import Tile from './Tile.js';
import { TILE_TYPE, DIR } from '../constants.js';

/**
 * 缓冲区 - 暂存物品并按间隔释放
 */
export default class Buffer extends Tile {
  /**
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {number} row - 行号
   * @param {number} col - 列号
   * @param {number} direction - 方向 (DIR)
   * @param {object} config - 配置对象
   */
  constructor(scene, row, col, direction = DIR.RIGHT, config = {}) {
    super(scene, row, col, TILE_TYPE.BUFFER, direction, config);

    this.capacity = config.capacity || 3;              // 容量
    this.releaseInterval = config.releaseInterval || 2; // 释放间隔（tick 数）
    this.queue = [];                                    // 物品队列
    this.releaseTimer = 0;                              // 释放计时器
  }

  /**
   * 获取输出方向
   * @returns {number[]} 输出方向数组
   */
  getOutputDirections() {
    return [this.direction];
  }

  /**
   * 缓冲区接受所有方向的输入（前提是未满）
   * @param {number} fromDir - 物品来自的方向
   * @returns {boolean}
   */
  canAcceptFrom(fromDir) {
    return this.queue.length < this.capacity;
  }

  /**
   * 处理物品 - 入队
   * @param {Item} item - 进入的物品
   * @returns {null} 物品被保留在队列中
   */
  processItem(item) {
    if (this.queue.length < this.capacity) {
      this.queue.push(item);
      // 隐藏队列中的物品（可选：或显示在缓冲区内）
      if (item.sprite) {
        item.sprite.setVisible(false);
      }
    }
    return null; // 物品被保留
  }

  /**
   * 每 tick 调用，处理释放计时
   * @returns {Item|null} 如果到达释放时间返回队首物品，否则返回 null
   */
  tick() {
    if (this.queue.length === 0) {
      return null;
    }

    this.releaseTimer++;
    if (this.releaseTimer >= this.releaseInterval) {
      this.releaseTimer = 0;
      return this.releaseItem();
    }
    return null;
  }

  /**
   * 释放队首物品
   * @returns {Item|null}
   */
  releaseItem() {
    if (this.queue.length > 0) {
      const item = this.queue.shift();
      if (item.sprite) {
        item.sprite.setVisible(true);
      }
      return item;
    }
    return null;
  }

  /**
   * 获取即将释放的物品（不移除）
   * @returns {Item|null}
   */
  getNextRelease() {
    return this.queue.length > 0 ? this.queue[0] : null;
  }

  /**
   * 检查是否有待输出物品
   * @returns {boolean}
   */
  hasOutput() {
    return this.queue.length > 0 && this.releaseTimer + 1 >= this.releaseInterval;
  }

  /**
   * 获取当前队列长度
   * @returns {number}
   */
  getQueueLength() {
    return this.queue.length;
  }

  /**
   * 检查是否已满
   * @returns {boolean}
   */
  isFull() {
    return this.queue.length >= this.capacity;
  }

  /**
   * 重置状态
   */
  reset() {
    this.queue.forEach(item => item.destroy());
    this.queue = [];
    this.releaseTimer = 0;
  }

  /**
   * 销毁
   */
  destroy() {
    this.reset();
    super.destroy();
  }

  /**
   * 序列化为关卡数据格式
   * @returns {object}
   */
  toData() {
    return {
      ...super.toData(),
      type: 'buffer',
      capacity: this.capacity,
      releaseInterval: this.releaseInterval
    };
  }
}
