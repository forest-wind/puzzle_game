import Tile from './Tile.js';
import { TILE_TYPE, DIR } from '../constants.js';
import { oppositeDir, rotateCW } from '../utils/Direction.js';

/**
 * 合流器 - 将两个方向的输入合并到一个输出方向
 */
export default class Merger extends Tile {
  /**
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {number} row - 行号
   * @param {number} col - 列号
   * @param {number} direction - 输出方向 (DIR)
   * @param {object} config - 配置对象
   */
  constructor(scene, row, col, direction = DIR.RIGHT, config = {}) {
    super(scene, row, col, TILE_TYPE.MERGER, direction, config);
  }

  /**
   * 获取输出方向
   * @returns {number[]} 只有一个输出方向
   */
  getOutputDirections() {
    return [this.direction];
  }

  /**
   * 获取两个输入方向
   * @returns {number[]} 输入方向数组
   */
  getInputDirections() {
    // direction 的反方向 和 顺时针90度的反方向（用于渲染显示两个主要输入方向）
    const input1 = oppositeDir(this.direction);
    const input2 = oppositeDir(rotateCW(this.direction));
    return [input1, input2];
  }

  /**
   * 检查是否接受来自指定方向的输入
   * @param {number} fromDir - 物品来自的方向
   * @returns {boolean}
   */
  canAcceptFrom(fromDir) {
    // 接受除输出方向外的所有方向
    return fromDir !== this.direction;
  }

  /**
   * 处理物品 - 直接传递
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
      type: 'merger'
    };
  }
}
