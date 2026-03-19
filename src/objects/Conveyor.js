import Tile from './Tile.js';
import { TILE_TYPE, DIR } from '../constants.js';

/**
 * 传送带 - 将物品沿指定方向传送
 */
export default class Conveyor extends Tile {
  /**
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {number} row - 行号
   * @param {number} col - 列号
   * @param {number} direction - 方向 (DIR)
   * @param {object} config - 配置对象
   */
  constructor(scene, row, col, direction = DIR.RIGHT, config = {}) {
    super(scene, row, col, TILE_TYPE.CONVEYOR, direction, config);
  }

  /**
   * 获取输出方向
   * @returns {number[]} 输出方向数组
   */
  getOutputDirections() {
    return [this.direction];
  }

  /**
   * 传送带接受所有方向的输入
   * @param {number} fromDir - 物品来自的方向
   * @returns {boolean}
   */
  canAcceptFrom(fromDir) {
    return true;
  }

  /**
   * 处理物品 - 直接传递，不改变物品
   * @param {Item} item - 进入的物品
   * @returns {Item}
   */
  processItem(item) {
    return item;
  }

  /**
   * 序列化为关卡数据格式
   * @returns {object}
   */
  toData() {
    return {
      ...super.toData(),
      type: 'conveyor'
    };
  }
}
