import { TILE_TYPE, SIM_TICK_INTERVAL, MAX_SIM_TICKS } from '../constants.js';
import { getDirOffset, oppositeDir } from '../utils/Direction.js';

/**
 * 流水线模拟引擎 - 驱动物品在流水线上流动
 */
export default class SimulationSystem {
  /**
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {Grid} grid - 网格管理实例
   */
  constructor(scene, grid) {
    this.scene = scene;
    this.grid = grid;
    this.items = [];          // 当前流水线上所有活跃的 Item
    this.tickCount = 0;
    this.running = false;
    this.paused = false;
    this.completed = false;   // 是否已完成（所有目标满足）
    this.failed = false;      // 是否已失败
    this.failReason = '';
    this.tickTimer = null;    // Phaser 定时器事件

    // 回调函数
    this.onTick = null;       // tick 回调（供 GameScene 更新 UI）
    this.onComplete = null;   // 完成回调
    this.onFail = null;       // 失败回调
    this.onItemSpawn = null;  // 物品产出回调（用于动画）
    this.onItemMove = null;   // 物品移动回调
    this.onItemDestroy = null;// 物品销毁回调
    this.onItemDeliver = null;// 物品送达回调
  }

  /**
   * 开始模拟
   */
  start() {
    if (this.running) return;

    this.running = true;
    this.paused = false;
    this.tickCount = 0;
    this.completed = false;
    this.failed = false;
    this.failReason = '';
    this.items = [];

    // 重置所有瓦片状态
    this.grid.reset();

    // 使用 Phaser 的 time.addEvent 创建定时器
    this.tickTimer = this.scene.time.addEvent({
      delay: SIM_TICK_INTERVAL,
      callback: this.tick,
      callbackScope: this,
      loop: true
    });
  }

  /**
   * 暂停模拟
   */
  pause() {
    if (!this.running || this.paused) return;
    this.paused = true;
    if (this.tickTimer) {
      this.tickTimer.paused = true;
    }
  }

  /**
   * 恢复模拟
   */
  resume() {
    if (!this.running || !this.paused) return;
    this.paused = false;
    if (this.tickTimer) {
      this.tickTimer.paused = false;
    }
  }

  /**
   * 停止模拟并清理
   */
  stop() {
    this.running = false;
    this.paused = false;

    if (this.tickTimer) {
      this.tickTimer.remove();
      this.tickTimer = null;
    }

    // 销毁所有物品的 sprite
    this.items.forEach(item => {
      if (item && item.destroy) {
        item.destroy();
      }
    });
    this.items = [];
  }

  /**
   * 核心 tick 逻辑 - 每个模拟步骤
   */
  tick() {
    if (!this.running || this.paused) return;
    this.tickCount++;

    // 检查是否超时
    if (this.tickCount > MAX_SIM_TICKS) {
      this.fail('模拟超时！流水线可能存在死循环。');
      return;
    }

    // === 阶段 1: 源头产出物品 ===
    this.spawnItems();

    // === 阶段 2: 处理特殊组件的 tick（加工机、缓冲区） ===
    this.tickSpecialTiles();

    // === 阶段 3: 移动物品 ===
    this.moveItems();

    // === 阶段 4: 检查完成条件 ===
    this.checkCompletion();

    // 触发 tick 回调
    if (this.onTick) {
      this.onTick(this.tickCount);
    }
  }

  /**
   * 源头产出物品
   */
  spawnItems() {
    const sources = this.grid.getSources();

    for (const source of sources) {
      // 调用 source 的 tick 方法，返回是否应该产出
      const shouldSpawn = source.tick();

      if (shouldSpawn) {
        // 检查源头位置是否已有物品（避免堆叠）
        const hasItemAtSource = this.items.some(
          item => item.row === source.row && item.col === source.col && !item.moving
        );

        if (!hasItemAtSource) {
          // 创建新物品
          const item = source.spawnItem(this.grid.offsetX, this.grid.offsetY);

          if (item) {
            this.items.push(item);

            // 触发物品产出回调
            if (this.onItemSpawn) {
              this.onItemSpawn(item, source);
            }
          }
        }
        // 如果位置有物品，产出被阻塞，物品丢失（或可选：重置计数器让下次再试）
      }
    }
  }

  /**
   * 处理加工机和缓冲区的 tick
   */
  tickSpecialTiles() {
    // 处理所有加工机
    const processors = this.grid.getProcessors();
    for (const processor of processors) {
      if (processor.isProcessing()) {
        // 调用 tick 处理加工计时
        const finishedItem = processor.tick();

        // tick 返回的是加工完成后的物品（已更新类型）
        // 但物品还在 processor 内部，需要通过 getOutputItem 取出
      }

      // 如果有待输出物品，将其添加到 items 列表
      if (processor.hasOutput()) {
        // 检查输出位置是否被占用
        const outputDir = processor.getOutputDirections()[0];
        if (outputDir !== undefined) {
          // 检查加工机当前位置是否有其他物品（不包括正在处理的）
          const hasItemAtProcessor = this.items.some(
            item => item.row === processor.row && item.col === processor.col && !item.moving
          );

          if (!hasItemAtProcessor) {
            const outputItem = processor.getOutputItem();
            if (outputItem) {
              // 确保物品位置正确
              outputItem.row = processor.row;
              outputItem.col = processor.col;
              // 确保 sprite 可见
              if (outputItem.sprite) {
                outputItem.sprite.setVisible(true);
              }
              this.items.push(outputItem);
            }
          }
        }
      }
    }

    // 处理所有缓冲区
    const buffers = this.grid.getBuffers();
    for (const buffer of buffers) {
      // 调用 tick，如果到达释放时间会返回物品
      const releasedItem = buffer.tick();

      if (releasedItem) {
        // 检查缓冲区当前位置是否已有其他活跃物品
        const hasItemAtBuffer = this.items.some(
          item => item.row === buffer.row && item.col === buffer.col && !item.moving
        );

        if (!hasItemAtBuffer) {
          // 确保物品位置正确
          releasedItem.row = buffer.row;
          releasedItem.col = buffer.col;
          // sprite 已在 buffer.releaseItem 中设为可见
          this.items.push(releasedItem);
        } else {
          // 位置被占用，重新放回队列（简化处理：物品丢失或可选重新入队）
          // 这里选择让物品等待下一个 tick
          // 注意：buffer.tick() 已经把物品从队列移除了，需要重新入队
          // 但 Buffer 没有提供重新入队的方法，这里简化处理
        }
      }
    }
  }

  /**
   * 移动所有物品 - 核心移动逻辑
   */
  moveItems() {
    // 创建移动计划（避免冲突）
    const moves = [];
    const toRemove = [];

    // 记录每个目标位置被多少物品想要移动过去（用于碰撞检测）
    const targetPositions = new Map();

    for (const item of this.items) {
      // 跳过正在移动中的物品
      if (item.moving) continue;

      const tile = this.grid.getTile(item.row, item.col);

      // 如果物品在空位置上（不应该发生），销毁它
      if (!tile) {
        toRemove.push(item);
        continue;
      }

      // 获取物品应该移动到的方向
      let outputDir = this.getItemOutputDirection(item, tile);

      // 如果没有输出方向（例如在目标上），跳过
      if (outputDir === undefined || outputDir === null) {
        continue;
      }

      // 计算目标位置
      const offset = getDirOffset(outputDir);
      const newRow = item.row + offset.dr;
      const newCol = item.col + offset.dc;

      // 检查边界
      if (!this.grid.isInBounds(newRow, newCol)) {
        // 物品掉出边界 - 销毁
        toRemove.push(item);
        if (this.onItemDestroy) {
          this.onItemDestroy(item, 'out_of_bounds');
        }
        continue;
      }

      const targetTile = this.grid.getTile(newRow, newCol);

      // 检查目标瓦片是否存在且可通行
      if (!targetTile) {
        // 物品掉入空位 - 销毁
        toRemove.push(item);
        if (this.onItemDestroy) {
          this.onItemDestroy(item, 'null_tile');
        }
        continue;
      }

      if (targetTile.type === TILE_TYPE.EMPTY) {
        // 物品掉入空位 - 销毁
        toRemove.push(item);
        if (this.onItemDestroy) {
          this.onItemDestroy(item, 'empty_tile');
        }
        continue;
      }

      if (targetTile.type === TILE_TYPE.WALL) {
        // 物品撞墙 - 原地等待（堵塞）
        continue;
      }

      // 检查目标瓦片是否接受来自该方向的输入
      const enterDir = oppositeDir(outputDir); // 物品进入目标瓦片时的来源方向
      if (!targetTile.canAcceptFrom(enterDir)) {
        // 被拒绝，原地等待
        continue;
      }

      // 处理各种目标瓦片类型
      const moveResult = this.planMove(item, targetTile, newRow, newCol, outputDir);

      if (moveResult) {
        // 检查目标位置碰撞
        const posKey = `${newRow},${newCol}`;
        if (!targetPositions.has(posKey)) {
          targetPositions.set(posKey, []);
        }
        targetPositions.get(posKey).push(moveResult);
      }
    }

    // 处理碰撞：如果多个物品想移动到同一位置，只让第一个移动
    for (const [posKey, moveList] of targetPositions) {
      if (moveList.length > 0) {
        // 只取第一个移动
        moves.push(moveList[0]);
        // 其他物品保持原位（不做任何处理，它们会在下一个 tick 再尝试）
      }
    }

    // 检查移动目标位置是否已有静止的物品
    const validMoves = moves.filter(move => {
      // 对于 deliver 和 consume 类型，目标位置会消耗物品，不需要检查
      if (move.deliver || move.consume) {
        return true;
      }
      // 检查目标位置是否已有静止物品
      const hasStaticItem = this.items.some(
        i => i !== move.item && i.row === move.newRow && i.col === move.newCol && !i.moving
      );
      return !hasStaticItem;
    });

    // 执行移动
    for (const move of validMoves) {
      this.executeMove(move, toRemove);
    }

    // 移除已销毁的物品
    this.items = this.items.filter(item => !toRemove.includes(item));
  }

  /**
   * 获取物品在当前瓦片上的输出方向
   * @param {Item} item - 物品
   * @param {Tile} tile - 当前瓦片
   * @returns {number|undefined} 输出方向
   */
  getItemOutputDirection(item, tile) {
    if (!tile) return undefined;

    // 过滤器：根据物品类型决定方向
    if (tile.type === TILE_TYPE.FILTER) {
      return tile.getOutputForItem(item);
    }

    // 其他瓦片：使用默认输出方向
    const dirs = tile.getOutputDirections();
    return dirs && dirs.length > 0 ? dirs[0] : undefined;
  }

  /**
   * 规划物品移动
   * @param {Item} item - 物品
   * @param {Tile} targetTile - 目标瓦片
   * @param {number} newRow - 目标行
   * @param {number} newCol - 目标列
   * @param {number} outputDir - 输出方向
   * @returns {object|null} 移动计划
   */
  planMove(item, targetTile, newRow, newCol, outputDir) {
    // 目标瓦片
    if (targetTile.type === TILE_TYPE.TARGET) {
      // 检查目标是否接受此类型物品
      if (targetTile.requiredType !== null && item.itemType !== targetTile.requiredType) {
        // 类型不匹配，物品被拒绝，销毁
        return { item, newRow, newCol, reject: true };
      }
      return { item, newRow, newCol, deliver: true };
    }

    // 加工机
    if (targetTile.type === TILE_TYPE.PROCESSOR) {
      // 检查加工机是否正在加工或有待输出
      if (!targetTile.isProcessing() && !targetTile.hasOutput()) {
        return { item, newRow, newCol, consume: true, processor: true };
      }
      // 加工机忙碌，物品等待
      return null;
    }

    // 缓冲区
    if (targetTile.type === TILE_TYPE.BUFFER) {
      // 检查缓冲区是否已满
      if (!targetTile.isFull()) {
        return { item, newRow, newCol, consume: true, buffer: true };
      }
      // 缓冲区已满，物品等待
      return null;
    }

    // 源头不接受输入
    if (targetTile.type === TILE_TYPE.SOURCE) {
      return null;
    }

    // 普通移动（传送带、分流器、合流器、过滤器等）
    return { item, newRow, newCol };
  }

  /**
   * 执行移动
   * @param {object} move - 移动计划
   * @param {Item[]} toRemove - 待移除列表
   */
  executeMove(move, toRemove) {
    const { item, newRow, newCol } = move;
    const currentTile = this.grid.getTile(item.row, item.col);
    const targetTile = this.grid.getTile(newRow, newCol);
    const moveDuration = SIM_TICK_INTERVAL * 0.8;

    // 处理分流器：在物品离开前切换状态
    if (currentTile && currentTile.type === TILE_TYPE.SPLITTER) {
      currentTile.processItem(item);
    }

    if (move.reject) {
      // 物品被拒绝（类型不匹配），销毁
      toRemove.push(item);
      item.destroy();
      if (this.onItemDestroy) {
        this.onItemDestroy(item, 'rejected');
      }
      return;
    }

    if (move.deliver) {
      // 物品送达目标
      item.moveTo(newRow, newCol, this.grid.offsetX, this.grid.offsetY, moveDuration);

      // 目标接收物品
      if (targetTile) {
        targetTile.receiveItem(item);
      }

      // 移动完成后销毁 sprite
      this.scene.time.delayedCall(moveDuration, () => {
        item.destroy();
      });

      toRemove.push(item);

      if (this.onItemDeliver) {
        this.onItemDeliver(item, targetTile);
      }
      return;
    }

    if (move.consume) {
      // 物品被消耗（进入加工机或缓冲区）
      item.moveTo(newRow, newCol, this.grid.offsetX, this.grid.offsetY, moveDuration);

      // 移动完成后处理
      this.scene.time.delayedCall(moveDuration, () => {
        if (targetTile) {
          if (move.processor || move.buffer) {
            // 加工机或缓冲区会处理物品
            targetTile.processItem(item);
          }
        }
      });

      // 物品从活跃列表移除（已进入加工机/缓冲区内部）
      toRemove.push(item);
      return;
    }

    // 普通移动
    item.moveTo(newRow, newCol, this.grid.offsetX, this.grid.offsetY, moveDuration);

    if (this.onItemMove) {
      this.onItemMove(item, newRow, newCol);
    }
  }

  /**
   * 检查完成条件
   */
  checkCompletion() {
    const targets = this.grid.getTargets();

    if (targets.length === 0) {
      return;
    }

    const allSatisfied = targets.every(t => t.isSatisfied());

    if (allSatisfied) {
      this.complete();
    }
  }

  /**
   * 模拟完成
   */
  complete() {
    this.running = false;
    this.completed = true;

    if (this.tickTimer) {
      this.tickTimer.remove();
      this.tickTimer = null;
    }

    if (this.onComplete) {
      this.onComplete(this.tickCount);
    }
  }

  /**
   * 模拟失败
   * @param {string} reason - 失败原因
   */
  fail(reason) {
    this.running = false;
    this.failed = true;
    this.failReason = reason;

    if (this.tickTimer) {
      this.tickTimer.remove();
      this.tickTimer = null;
    }

    if (this.onFail) {
      this.onFail(reason);
    }
  }

  /**
   * 重置模拟状态
   */
  reset() {
    this.stop();
    this.tickCount = 0;
    this.completed = false;
    this.failed = false;
    this.failReason = '';

    // 重置网格上所有瓦片的状态
    this.grid.reset();
  }

  /**
   * 获取当前状态信息
   * @returns {object}
   */
  getStatus() {
    return {
      running: this.running,
      paused: this.paused,
      tickCount: this.tickCount,
      completed: this.completed,
      failed: this.failed,
      failReason: this.failReason,
      itemCount: this.items.length
    };
  }

  /**
   * 获取所有活跃物品
   * @returns {Item[]}
   */
  getItems() {
    return this.items;
  }

  /**
   * 手动添加物品（用于测试）
   * @param {Item} item - 物品
   */
  addItem(item) {
    if (item) {
      this.items.push(item);
    }
  }

  /**
   * 设置回调函数
   * @param {object} callbacks - 回调函数对象
   */
  setCallbacks(callbacks) {
    if (callbacks.onTick) this.onTick = callbacks.onTick;
    if (callbacks.onComplete) this.onComplete = callbacks.onComplete;
    if (callbacks.onFail) this.onFail = callbacks.onFail;
    if (callbacks.onItemSpawn) this.onItemSpawn = callbacks.onItemSpawn;
    if (callbacks.onItemMove) this.onItemMove = callbacks.onItemMove;
    if (callbacks.onItemDestroy) this.onItemDestroy = callbacks.onItemDestroy;
    if (callbacks.onItemDeliver) this.onItemDeliver = callbacks.onItemDeliver;
  }
}
