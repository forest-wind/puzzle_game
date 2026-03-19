import Tile from './Tile.js';
import Item from './Item.js';
import { TILE_TYPE, DIR, ITEM_TYPE } from '../constants.js';

/**
 * 物品源头 - 定期产出物品
 */
export default class Source extends Tile {
  /**
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {number} row - 行号
   * @param {number} col - 列号
   * @param {number} direction - 方向 (DIR)
   * @param {object} config - 配置对象
   */
  constructor(scene, row, col, direction = DIR.RIGHT, config = {}) {
    super(scene, row, col, TILE_TYPE.SOURCE, direction, {
      ...config,
      fixed: true // 源头不可操作
    });

    this.itemType = config.itemType || ITEM_TYPE.RAW_RED; // 产出的物品类型
    this.interval = config.interval || 3;                  // 产出间隔（tick 数）
    this.tickCounter = 0;                                  // 内部计数器
  }

  /**
   * 获取输出方向
   * @returns {number[]} 输出方向数组
   */
  getOutputDirections() {
    return [this.direction];
  }

  /**
   * 源头不接受任何输入
   * @param {number} fromDir - 物品来自的方向
   * @returns {boolean}
   */
  canAcceptFrom(fromDir) {
    return false;
  }

  /**
   * 创建并返回一个新的 Item 实例
   * @param {number} offsetX - 网格X偏移
   * @param {number} offsetY - 网格Y偏移
   * @returns {Item}
   */
  spawnItem(offsetX, offsetY) {
    const item = new Item(this.scene, this.itemType, this.row, this.col);
    item.createSprite(offsetX, offsetY);
    return item;
  }

  /**
   * 每 tick 调用，处理产出计时
   * @returns {boolean} 是否应该产出物品
   */
  tick() {
    this.tickCounter++;
    if (this.tickCounter >= this.interval) {
      this.tickCounter = 0;
      return true;
    }
    return false;
  }

  /**
   * 检查是否应该产出（不增加计数器）
   * @returns {boolean}
   */
  shouldSpawn() {
    return this.tickCounter + 1 >= this.interval;
  }

  /**
   * 重置状态
   */
  reset() {
    this.tickCounter = 0;
  }

  /**
   * 序列化为关卡数据格式
   * @returns {object}
   */
  toData() {
    return {
      ...super.toData(),
      type: 'source',
      itemType: this.itemType,
      interval: this.interval
    };
  }
}
