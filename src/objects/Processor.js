import Tile from './Tile.js';
import Item from './Item.js';
import { TILE_TYPE, DIR, ITEM_TYPE } from '../constants.js';

/**
 * 加工机 - 将原料加工成成品
 */
export default class Processor extends Tile {
  /**
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {number} row - 行号
   * @param {number} col - 列号
   * @param {number} direction - 方向 (DIR)
   * @param {object} config - 配置对象
   */
  constructor(scene, row, col, direction = DIR.RIGHT, config = {}) {
    super(scene, row, col, TILE_TYPE.PROCESSOR, direction, config);

    // 加工配方
    this.recipe = config.recipe || {
      input: ITEM_TYPE.RAW_RED,
      output: ITEM_TYPE.PROC_RED
    };
    this.processTime = config.processTime || 2; // 加工时间（tick 数）
    this.processingItem = null;                  // 当前正在加工的物品
    this.processTimer = 0;                       // 加工计时器
    this.outputReady = false;                    // 输出物品是否准备好
  }

  /**
   * 获取输出方向
   * @returns {number[]} 输出方向数组
   */
  getOutputDirections() {
    return [this.direction];
  }

  /**
   * 加工机接受所有方向的输入（前提是不在加工中）
   * @param {number} fromDir - 物品来自的方向
   * @returns {boolean}
   */
  canAcceptFrom(fromDir) {
    // 如果正在加工或有待输出物品，不接受新物品
    return !this.isProcessing() && !this.outputReady;
  }

  /**
   * 处理物品 - 如果类型匹配则开始加工
   * @param {Item} item - 进入的物品
   * @returns {null} 物品被保留用于加工
   */
  processItem(item) {
    if (item.itemType === this.recipe.input) {
      // 开始加工
      this.processingItem = item;
      this.processTimer = 0;
      // 隐藏正在加工的物品
      if (item.sprite) {
        item.sprite.setVisible(false);
      }
      return null; // 物品被保留
    }
    // 类型不匹配，直接传递
    return item;
  }

  /**
   * 检查是否正在加工
   * @returns {boolean}
   */
  isProcessing() {
    return this.processingItem !== null && !this.outputReady;
  }

  /**
   * 每 tick 调用，处理加工计时
   * @returns {Item|null} 如果加工完成返回新物品，否则返回 null
   */
  tick() {
    if (this.processingItem && !this.outputReady) {
      this.processTimer++;
      if (this.processTimer >= this.processTime) {
        // 加工完成，转换物品类型
        this.processingItem.itemType = this.recipe.output;
        // 更新物品 sprite 纹理
        if (this.processingItem.sprite) {
          this.processingItem.sprite.setTexture(this.recipe.output);
          this.processingItem.sprite.setVisible(true);
        }
        this.outputReady = true;
        return this.processingItem;
      }
    }
    return null;
  }

  /**
   * 获取待输出的物品（用于模拟引擎获取）
   * @returns {Item|null}
   */
  getOutputItem() {
    if (this.outputReady) {
      const item = this.processingItem;
      this.processingItem = null;
      this.outputReady = false;
      this.processTimer = 0;
      return item;
    }
    return null;
  }

  /**
   * 检查是否有待输出物品
   * @returns {boolean}
   */
  hasOutput() {
    return this.outputReady;
  }

  /**
   * 重置状态
   */
  reset() {
    if (this.processingItem) {
      this.processingItem.destroy();
      this.processingItem = null;
    }
    this.processTimer = 0;
    this.outputReady = false;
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
      type: 'processor',
      recipe: this.recipe,
      processTime: this.processTime
    };
  }
}
