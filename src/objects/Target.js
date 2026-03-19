import Tile from './Tile.js';
import { TILE_TYPE, DIR } from '../constants.js';

/**
 * 目标接收 - 接收物品的终点
 */
export default class Target extends Tile {
  /**
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {number} row - 行号
   * @param {number} col - 列号
   * @param {number} direction - 方向 (DIR)
   * @param {object} config - 配置对象
   */
  constructor(scene, row, col, direction = DIR.RIGHT, config = {}) {
    super(scene, row, col, TILE_TYPE.TARGET, direction, {
      ...config,
      fixed: true // 目标不可操作
    });

    this.requiredType = config.requiredType || null; // 需要的物品类型，null = 任意类型
    this.requiredCount = config.requiredCount || 1;   // 需要的数量
    this.receivedCount = 0;                           // 已接收数量
  }

  /**
   * 目标不输出物品
   * @returns {number[]} 空数组
   */
  getOutputDirections() {
    return [];
  }

  /**
   * 目标接受所有方向的输入（简化设计）
   * @param {number} fromDir - 物品来自的方向
   * @returns {boolean}
   */
  canAcceptFrom(fromDir) {
    return true;
  }

  /**
   * 处理物品 - 终点消耗物品
   * @param {Item} item - 进入的物品
   * @returns {null}
   */
  processItem(item) {
    this.receiveItem(item);
    return null; // 终点消耗物品
  }

  /**
   * 接收物品
   * @param {Item} item - 接收的物品
   * @returns {boolean} 是否成功接收
   */
  receiveItem(item) {
    // 检查类型是否匹配
    if (this.requiredType !== null && item.itemType !== this.requiredType) {
      return false;
    }
    this.receivedCount++;
    return true;
  }

  /**
   * 检查是否已满足条件
   * @returns {boolean}
   */
  isSatisfied() {
    return this.receivedCount >= this.requiredCount;
  }

  /**
   * 获取进度信息
   * @returns {{ received: number, required: number }}
   */
  getProgress() {
    return {
      received: this.receivedCount,
      required: this.requiredCount
    };
  }

  /**
   * 重置状态
   */
  reset() {
    this.receivedCount = 0;
  }

  /**
   * 序列化为关卡数据格式
   * @returns {object}
   */
  toData() {
    return {
      ...super.toData(),
      type: 'target',
      requiredType: this.requiredType,
      requiredCount: this.requiredCount
    };
  }
}
