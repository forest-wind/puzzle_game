import Tile from './Tile.js';
import { TILE_TYPE, DIR } from '../constants.js';
import { rotateCW } from '../utils/Direction.js';

/**
 * 分流器 - 交替将物品分配到两个输出方向
 */
export default class Splitter extends Tile {
  /**
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {number} row - 行号
   * @param {number} col - 列号
   * @param {number} direction - 主方向 (DIR)
   * @param {object} config - 配置对象
   */
  constructor(scene, row, col, direction = DIR.RIGHT, config = {}) {
    super(scene, row, col, TILE_TYPE.SPLITTER, direction, config);
    this.toggleState = 0; // 0 或 1，交替分配物品
  }

  /**
   * 获取当前输出方向（根据 toggleState）
   * @returns {number[]} 当前输出方向数组（单个）
   */
  getOutputDirections() {
    if (this.toggleState === 0) {
      return [this.direction];
    } else {
      return [rotateCW(this.direction)];
    }
  }

  /**
   * 获取所有可能的输出方向（用于渲染）
   * @returns {number[]} 两个输出方向
   */
  getAllOutputDirections() {
    return [this.direction, rotateCW(this.direction)];
  }

  /**
   * 分流器接受所有方向的输入
   * @param {number} fromDir - 物品来自的方向
   * @returns {boolean}
   */
  canAcceptFrom(fromDir) {
    return true;
  }

  /**
   * 处理物品 - 切换 toggleState
   * @param {Item} item - 进入的物品
   * @returns {Item}
   */
  processItem(item) {
    // 处理后切换状态
    this.toggleState = (this.toggleState + 1) % 2;
    return item;
  }

  /**
   * 重置状态
   */
  reset() {
    this.toggleState = 0;
  }

  /**
   * 序列化为关卡数据格式
   * @returns {object}
   */
  toData() {
    return {
      ...super.toData(),
      type: 'splitter'
    };
  }
}
