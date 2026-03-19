import Tile from './Tile.js';
import { TILE_TYPE, DIR } from '../constants.js';
import { rotateCW } from '../utils/Direction.js';

/**
 * 过滤器 - 根据物品类型分流
 */
export default class Filter extends Tile {
  /**
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {number} row - 行号
   * @param {number} col - 列号
   * @param {number} direction - 主方向（匹配物品走的方向）(DIR)
   * @param {object} config - 配置对象
   */
  constructor(scene, row, col, direction = DIR.RIGHT, config = {}) {
    super(scene, row, col, TILE_TYPE.FILTER, direction, config);
    this.filterType = config.filterType || null; // 过滤的物品类型
    this.lastItemDirection = null;               // 上一个处理物品的输出方向
  }

  /**
   * 获取当前输出方向（根据最后处理的物品决定）
   * @returns {number[]} 输出方向数组
   */
  getOutputDirections() {
    if (this.lastItemDirection !== null) {
      return [this.lastItemDirection];
    }
    return [this.direction];
  }

  /**
   * 获取指定物品应该走的方向
   * @param {Item} item - 物品
   * @returns {number} 输出方向
   */
  getOutputForItem(item) {
    if (this.filterType !== null && item.itemType === this.filterType) {
      // 匹配的物品走主方向
      return this.direction;
    } else {
      // 不匹配的物品走顺时针90度方向
      return rotateCW(this.direction);
    }
  }

  /**
   * 获取所有可能的输出方向（用于渲染）
   * @returns {number[]} 两个方向
   */
  getAllOutputDirections() {
    return [this.direction, rotateCW(this.direction)];
  }

  /**
   * 过滤器接受所有方向的输入
   * @param {number} fromDir - 物品来自的方向
   * @returns {boolean}
   */
  canAcceptFrom(fromDir) {
    return true;
  }

  /**
   * 处理物品 - 记录输出方向
   * @param {Item} item - 进入的物品
   * @returns {Item}
   */
  processItem(item) {
    this.lastItemDirection = this.getOutputForItem(item);
    return item;
  }

  /**
   * 重置状态
   */
  reset() {
    this.lastItemDirection = null;
  }

  /**
   * 序列化为关卡数据格式
   * @returns {object}
   */
  toData() {
    return {
      ...super.toData(),
      type: 'filter',
      filterType: this.filterType
    };
  }
}
