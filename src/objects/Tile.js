import { DIR, TILE_SIZE, TILE_TYPE } from '../constants.js';
import { rotateCW } from '../utils/Direction.js';

/**
 * 瓦片基类
 */
export default class Tile {
  /**
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {number} row - 行号
   * @param {number} col - 列号
   * @param {string} type - 瓦片类型 (TILE_TYPE)
   * @param {number} direction - 方向 (DIR)
   * @param {object} config - 配置对象
   */
  constructor(scene, row, col, type, direction = DIR.RIGHT, config = {}) {
    this.scene = scene;
    this.row = row;
    this.col = col;
    this.type = type;
    this.direction = direction;
    this.movable = config.movable || false;       // 是否可被交换位置
    this.rotatable = config.rotatable || false;   // 是否可旋转
    this.configurable = config.configurable || false; // 是否可配置规则
    this.fixed = config.fixed || false;           // 完全不可操作
    this.sprite = null;   // Phaser Sprite
    this.highlight = null; // 高亮 sprite
    this.item = null;     // 当前格子上的物品
  }

  /**
   * 创建 Phaser sprite，位置根据 Grid 偏移计算
   * @param {number} offsetX - 网格X偏移
   * @param {number} offsetY - 网格Y偏移
   */
  createSprite(offsetX, offsetY) {
    const x = offsetX + this.col * TILE_SIZE + TILE_SIZE / 2;
    const y = offsetY + this.row * TILE_SIZE + TILE_SIZE / 2;

    // 使用瓦片类型作为纹理 key
    this.sprite = this.scene.add.sprite(x, y, this.type);
    this.sprite.setOrigin(0.5, 0.5);

    // 根据方向旋转 sprite (基础纹理指向右，需要 -1 偏移)
    this.sprite.setAngle((this.direction - 1) * 90);

    // 设置交互
    this.sprite.setInteractive();
    this.sprite.tileRef = this; // 存储对 Tile 的引用

    return this.sprite;
  }

  /**
   * 旋转方向（顺时针90度），更新 sprite 角度
   */
  rotate() {
    if (!this.rotatable || this.fixed) {
      return;
    }
    this.direction = rotateCW(this.direction);
    if (this.sprite) {
      this.scene.tweens.add({
        targets: this.sprite,
        angle: (this.direction - 1) * 90,
        duration: 150,
        ease: 'Power2'
      });
    }
  }

  /**
   * 设置高亮（选中状态）
   * @param {boolean} on - 是否高亮
   */
  setHighlight(on) {
    if (on) {
      if (!this.highlight && this.sprite) {
        this.highlight = this.scene.add.sprite(this.sprite.x, this.sprite.y, 'highlight');
        this.highlight.setOrigin(0.5, 0.5);
        this.highlight.setDepth(10);
      }
    } else {
      if (this.highlight) {
        this.highlight.destroy();
        this.highlight = null;
      }
    }
  }

  /**
   * 获取此瓦片的输出方向（物品从此瓦片出去的方向）
   * @returns {number[]} 输出方向数组
   */
  getOutputDirections() {
    return [this.direction];
  }

  /**
   * 此瓦片是否接受来自 fromDir 方向的输入
   * @param {number} fromDir - 物品来自的方向
   * @returns {boolean}
   */
  canAcceptFrom(fromDir) {
    return true;
  }

  /**
   * 处理物品进入此瓦片（返回处理后的物品或 null）
   * @param {Item} item - 进入的物品
   * @returns {Item|null}
   */
  processItem(item) {
    return item;
  }

  /**
   * 更新位置（用于交换后）
   * @param {number} row - 新行号
   * @param {number} col - 新列号
   * @param {number} offsetX - 网格X偏移
   * @param {number} offsetY - 网格Y偏移
   */
  updatePosition(row, col, offsetX, offsetY) {
    this.row = row;
    this.col = col;
    if (this.sprite) {
      const x = offsetX + this.col * TILE_SIZE + TILE_SIZE / 2;
      const y = offsetY + this.row * TILE_SIZE + TILE_SIZE / 2;
      this.scene.tweens.add({
        targets: this.sprite,
        x: x,
        y: y,
        duration: 200,
        ease: 'Power2'
      });
      if (this.highlight) {
        this.highlight.setPosition(x, y);
      }
    }
  }

  /**
   * 销毁 sprite
   */
  destroy() {
    if (this.sprite) {
      this.sprite.destroy();
      this.sprite = null;
    }
    if (this.highlight) {
      this.highlight.destroy();
      this.highlight = null;
    }
    if (this.item) {
      this.item.destroy();
      this.item = null;
    }
  }

  /**
   * 序列化为关卡数据格式
   * @returns {object}
   */
  toData() {
    return {
      type: this.type,
      row: this.row,
      col: this.col,
      direction: this.direction,
      movable: this.movable,
      rotatable: this.rotatable,
      configurable: this.configurable,
      fixed: this.fixed
    };
  }
}
