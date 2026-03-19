import { TILE_SIZE, TILE_TYPE, DIR, COLORS } from '../constants.js';
import { getDirOffset } from '../utils/Direction.js';
import Tile from './Tile.js';
import Conveyor from './Conveyor.js';
import Source from './Source.js';
import Target from './Target.js';
import Splitter from './Splitter.js';
import Merger from './Merger.js';
import Processor from './Processor.js';
import Filter from './Filter.js';
import Buffer from './Buffer.js';

/**
 * 网格管理类 - 管理所有瓦片
 */
export default class Grid {
  /**
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {number} rows - 行数
   * @param {number} cols - 列数
   * @param {number} offsetX - 网格X偏移
   * @param {number} offsetY - 网格Y偏移
   */
  constructor(scene, rows, cols, offsetX, offsetY) {
    this.scene = scene;
    this.rows = rows;
    this.cols = cols;
    this.offsetX = offsetX;
    this.offsetY = offsetY;
    this.tiles = []; // 2D 数组 [row][col]
    this.gridLines = null; // 网格线 Graphics 对象

    // 初始化空的二维数组
    for (let r = 0; r < rows; r++) {
      this.tiles[r] = [];
      for (let c = 0; c < cols; c++) {
        this.tiles[r][c] = null;
      }
    }
  }

  /**
   * 从关卡数据初始化网格
   * @param {object} levelData - 关卡数据
   */
  initFromLevelData(levelData) {
    // 清除现有瓦片
    this.destroy();

    // 重置网格大小
    this.rows = levelData.rows;
    this.cols = levelData.cols;

    // 重新初始化空的二维数组
    this.tiles = [];
    for (let r = 0; r < this.rows; r++) {
      this.tiles[r] = [];
      for (let c = 0; c < this.cols; c++) {
        this.tiles[r][c] = null;
      }
    }

    // 绘制网格背景线
    this.drawGridLines();

    // 首先填充所有位置为空瓦片
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const emptyTile = new Tile(this.scene, r, c, TILE_TYPE.EMPTY, DIR.RIGHT, {});
        emptyTile.createSprite(this.offsetX, this.offsetY);
        this.tiles[r][c] = emptyTile;
      }
    }

    // 遍历 levelData.tiles，创建对应的 Tile 子类实例
    if (levelData.tiles) {
      for (const tileData of levelData.tiles) {
        const tile = this.createTileFromData(tileData);
        if (tile) {
          // 销毁该位置原来的空瓦片
          const oldTile = this.tiles[tileData.row][tileData.col];
          if (oldTile) {
            oldTile.destroy();
          }
          // 设置新瓦片
          this.tiles[tileData.row][tileData.col] = tile;
          tile.createSprite(this.offsetX, this.offsetY);
        }
      }
    }
  }

  /**
   * 根据瓦片数据创建对应的 Tile 实例
   * @param {object} tileData - 瓦片数据
   * @returns {Tile|null}
   */
  createTileFromData(tileData) {
    const { type, row, col, direction = DIR.RIGHT, ...config } = tileData;

    // 将字符串方向转换为数字（如果需要）
    const dir = typeof direction === 'number' ? direction : this.parseDirection(direction);

    switch (type) {
      case 'conveyor':
      case TILE_TYPE.CONVEYOR:
        return new Conveyor(this.scene, row, col, dir, config);

      case 'source':
      case TILE_TYPE.SOURCE:
        return new Source(this.scene, row, col, dir, config);

      case 'target':
      case TILE_TYPE.TARGET:
        return new Target(this.scene, row, col, dir, config);

      case 'splitter':
      case TILE_TYPE.SPLITTER:
        return new Splitter(this.scene, row, col, dir, config);

      case 'merger':
      case TILE_TYPE.MERGER:
        return new Merger(this.scene, row, col, dir, config);

      case 'processor':
      case TILE_TYPE.PROCESSOR:
        return new Processor(this.scene, row, col, dir, config);

      case 'filter':
      case TILE_TYPE.FILTER:
        return new Filter(this.scene, row, col, dir, config);

      case 'buffer':
      case TILE_TYPE.BUFFER:
        return new Buffer(this.scene, row, col, dir, config);

      case 'wall':
      case TILE_TYPE.WALL:
        return new Tile(this.scene, row, col, TILE_TYPE.WALL, dir, { ...config, fixed: true });

      case 'empty':
      case TILE_TYPE.EMPTY:
      default:
        return new Tile(this.scene, row, col, TILE_TYPE.EMPTY, dir, config);
    }
  }

  /**
   * 解析字符串方向为数字
   * @param {string} dirStr - 方向字符串
   * @returns {number}
   */
  parseDirection(dirStr) {
    const dirMap = {
      'up': DIR.UP,
      'right': DIR.RIGHT,
      'down': DIR.DOWN,
      'left': DIR.LEFT,
      '0': DIR.UP,
      '1': DIR.RIGHT,
      '2': DIR.DOWN,
      '3': DIR.LEFT
    };
    return dirMap[String(dirStr).toLowerCase()] ?? DIR.RIGHT;
  }

  /**
   * 获取指定位置的瓦片
   * @param {number} row - 行号
   * @param {number} col - 列号
   * @returns {Tile|null}
   */
  getTile(row, col) {
    if (!this.isInBounds(row, col)) {
      return null;
    }
    return this.tiles[row][col];
  }

  /**
   * 设置指定位置的瓦片
   * @param {number} row - 行号
   * @param {number} col - 列号
   * @param {Tile} tile - 瓦片实例
   */
  setTile(row, col, tile) {
    if (!this.isInBounds(row, col)) {
      return;
    }
    // 销毁原来的瓦片
    const oldTile = this.tiles[row][col];
    if (oldTile) {
      oldTile.destroy();
    }
    this.tiles[row][col] = tile;
    if (tile) {
      tile.row = row;
      tile.col = col;
    }
  }

  /**
   * 交换两个位置的瓦片
   * @param {number} r1 - 第一个瓦片行号
   * @param {number} c1 - 第一个瓦片列号
   * @param {number} r2 - 第二个瓦片行号
   * @param {number} c2 - 第二个瓦片列号
   */
  swapTiles(r1, c1, r2, c2) {
    if (!this.isInBounds(r1, c1) || !this.isInBounds(r2, c2)) {
      return;
    }

    const tile1 = this.tiles[r1][c1];
    const tile2 = this.tiles[r2][c2];

    // 检查是否可以交换（非 fixed 瓦片）
    if (tile1 && tile1.fixed) return;
    if (tile2 && tile2.fixed) return;

    // 交换数组中的位置
    this.tiles[r1][c1] = tile2;
    this.tiles[r2][c2] = tile1;

    // 更新瓦片的位置
    if (tile1) {
      tile1.updatePosition(r2, c2, this.offsetX, this.offsetY);
    }
    if (tile2) {
      tile2.updatePosition(r1, c1, this.offsetX, this.offsetY);
    }
  }

  /**
   * 将像素坐标转换为网格行列
   * @param {number} x - 像素X坐标
   * @param {number} y - 像素Y坐标
   * @returns {{ row: number, col: number }|null}
   */
  pixelToGrid(x, y) {
    const col = Math.floor((x - this.offsetX) / TILE_SIZE);
    const row = Math.floor((y - this.offsetY) / TILE_SIZE);

    if (this.isInBounds(row, col)) {
      return { row, col };
    }
    return null;
  }

  /**
   * 将网格行列转换为像素坐标（中心点）
   * @param {number} row - 行号
   * @param {number} col - 列号
   * @returns {{ x: number, y: number }}
   */
  gridToPixel(row, col) {
    return {
      x: this.offsetX + col * TILE_SIZE + TILE_SIZE / 2,
      y: this.offsetY + row * TILE_SIZE + TILE_SIZE / 2
    };
  }

  /**
   * 检查行列是否在网格范围内
   * @param {number} row - 行号
   * @param {number} col - 列号
   * @returns {boolean}
   */
  isInBounds(row, col) {
    return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
  }

  /**
   * 获取某个方向上的相邻瓦片
   * @param {number} row - 当前行号
   * @param {number} col - 当前列号
   * @param {number} direction - 方向 (DIR)
   * @returns {Tile|null}
   */
  getNeighbor(row, col, direction) {
    const offset = getDirOffset(direction);
    const newRow = row + offset.dr;
    const newCol = col + offset.dc;
    return this.getTile(newRow, newCol);
  }

  /**
   * 绘制网格背景线
   */
  drawGridLines() {
    // 销毁旧的网格线
    if (this.gridLines) {
      this.gridLines.destroy();
    }

    this.gridLines = this.scene.add.graphics();
    this.gridLines.lineStyle(1, COLORS.GRID_LINE, 0.5);

    // 绘制垂直线
    for (let c = 0; c <= this.cols; c++) {
      const x = this.offsetX + c * TILE_SIZE;
      this.gridLines.lineBetween(
        x,
        this.offsetY,
        x,
        this.offsetY + this.rows * TILE_SIZE
      );
    }

    // 绘制水平线
    for (let r = 0; r <= this.rows; r++) {
      const y = this.offsetY + r * TILE_SIZE;
      this.gridLines.lineBetween(
        this.offsetX,
        y,
        this.offsetX + this.cols * TILE_SIZE,
        y
      );
    }

    // 设置深度，确保在瓦片下方
    this.gridLines.setDepth(-1);
  }

  /**
   * 获取所有 Source 瓦片
   * @returns {Source[]}
   */
  getSources() {
    const sources = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const tile = this.tiles[r][c];
        if (tile && tile.type === TILE_TYPE.SOURCE) {
          sources.push(tile);
        }
      }
    }
    return sources;
  }

  /**
   * 获取所有 Target 瓦片
   * @returns {Target[]}
   */
  getTargets() {
    const targets = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const tile = this.tiles[r][c];
        if (tile && tile.type === TILE_TYPE.TARGET) {
          targets.push(tile);
        }
      }
    }
    return targets;
  }

  /**
   * 获取所有 Processor 瓦片
   * @returns {Processor[]}
   */
  getProcessors() {
    const processors = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const tile = this.tiles[r][c];
        if (tile && tile.type === TILE_TYPE.PROCESSOR) {
          processors.push(tile);
        }
      }
    }
    return processors;
  }

  /**
   * 获取所有 Buffer 瓦片
   * @returns {Buffer[]}
   */
  getBuffers() {
    const buffers = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const tile = this.tiles[r][c];
        if (tile && tile.type === TILE_TYPE.BUFFER) {
          buffers.push(tile);
        }
      }
    }
    return buffers;
  }

  /**
   * 获取所有非空瓦片
   * @returns {Tile[]}
   */
  getAllTiles() {
    const allTiles = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const tile = this.tiles[r][c];
        if (tile && tile.type !== TILE_TYPE.EMPTY) {
          allTiles.push(tile);
        }
      }
    }
    return allTiles;
  }

  /**
   * 重置所有瓦片状态（用于重玩）
   */
  reset() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const tile = this.tiles[r][c];
        if (tile) {
          // 销毁瓦片上的物品
          if (tile.item) {
            tile.item.destroy();
            tile.item = null;
          }
          // 调用瓦片自己的 reset（如果有）
          if (typeof tile.reset === 'function') {
            tile.reset();
          }
        }
      }
    }
  }

  /**
   * 检查所有目标是否都已满足
   * @returns {boolean}
   */
  checkAllTargetsSatisfied() {
    const targets = this.getTargets();
    return targets.length > 0 && targets.every(target => target.isSatisfied());
  }

  /**
   * 销毁所有瓦片和 sprite
   */
  destroy() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const tile = this.tiles[r][c];
        if (tile) {
          tile.destroy();
          this.tiles[r][c] = null;
        }
      }
    }

    if (this.gridLines) {
      this.gridLines.destroy();
      this.gridLines = null;
    }
  }

  /**
   * 序列化为关卡数据格式
   * @returns {object}
   */
  toData() {
    const tiles = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const tile = this.tiles[r][c];
        if (tile && tile.type !== TILE_TYPE.EMPTY) {
          tiles.push(tile.toData());
        }
      }
    }
    return {
      rows: this.rows,
      cols: this.cols,
      tiles
    };
  }
}
