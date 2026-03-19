import { TILE_SIZE } from '../constants.js';

/**
 * 物品类 - 流水线上流动的物品
 */
export default class Item {
  /**
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {string} itemType - 物品类型 (ITEM_TYPE)
   * @param {number} row - 行号
   * @param {number} col - 列号
   */
  constructor(scene, itemType, row, col) {
    this.scene = scene;
    this.itemType = itemType;
    this.row = row;
    this.col = col;
    this.sprite = null;
    this.moving = false;
  }

  /**
   * 创建 Phaser sprite
   * @param {number} offsetX - 网格X偏移
   * @param {number} offsetY - 网格Y偏移
   */
  createSprite(offsetX, offsetY) {
    const x = offsetX + this.col * TILE_SIZE + TILE_SIZE / 2;
    const y = offsetY + this.row * TILE_SIZE + TILE_SIZE / 2;

    // 纹理 key 直接使用 ITEM_TYPE 的值（如 'raw_red', 'proc_blue'）
    this.sprite = this.scene.add.sprite(x, y, this.itemType);
    this.sprite.setOrigin(0.5, 0.5);
    this.sprite.setDepth(20); // 确保物品显示在瓦片上方

    return this.sprite;
  }

  /**
   * 移动到新的行列位置（带 tween 动画）
   * @param {number} row - 目标行
   * @param {number} col - 目标列
   * @param {number} offsetX - 网格X偏移
   * @param {number} offsetY - 网格Y偏移
   * @param {number} duration - 动画时长（毫秒）
   * @returns {Promise} 动画完成的 Promise
   */
  moveTo(row, col, offsetX, offsetY, duration = 400) {
    return new Promise((resolve) => {
      this.row = row;
      this.col = col;
      this.moving = true;

      if (this.sprite) {
        const x = offsetX + this.col * TILE_SIZE + TILE_SIZE / 2;
        const y = offsetY + this.row * TILE_SIZE + TILE_SIZE / 2;

        this.scene.tweens.add({
          targets: this.sprite,
          x: x,
          y: y,
          duration: duration,
          ease: 'Power2',
          onComplete: () => {
            this.moving = false;
            resolve();
          }
        });
      } else {
        this.moving = false;
        resolve();
      }
    });
  }

  /**
   * 立即设置位置（无动画）
   * @param {number} row - 目标行
   * @param {number} col - 目标列
   * @param {number} offsetX - 网格X偏移
   * @param {number} offsetY - 网格Y偏移
   */
  setPosition(row, col, offsetX, offsetY) {
    this.row = row;
    this.col = col;

    if (this.sprite) {
      const x = offsetX + this.col * TILE_SIZE + TILE_SIZE / 2;
      const y = offsetY + this.row * TILE_SIZE + TILE_SIZE / 2;
      this.sprite.setPosition(x, y);
    }
  }

  /**
   * 检查物品是否正在移动
   * @returns {boolean}
   */
  isMoving() {
    return this.moving;
  }

  /**
   * 设置可见性
   * @param {boolean} visible
   */
  setVisible(visible) {
    if (this.sprite) {
      this.sprite.setVisible(visible);
    }
  }

  /**
   * 销毁
   */
  destroy() {
    if (this.sprite) {
      this.sprite.destroy();
      this.sprite = null;
    }
  }

  /**
   * 克隆物品
   * @returns {Item}
   */
  clone() {
    return new Item(this.scene, this.itemType, this.row, this.col);
  }
}
