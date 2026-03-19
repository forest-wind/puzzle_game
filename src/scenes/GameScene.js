import Phaser from 'phaser';
import { COLORS, TILE_SIZE, MODE, TILE_TYPE } from '../constants.js';
import Grid from '../objects/Grid.js';
import SimulationSystem from '../systems/SimulationSystem.js';
import ScoreSystem from '../systems/ScoreSystem.js';
import LevelManager from '../levels/LevelManager.js';
import HUD from '../ui/HUD.js';
import Toolbar from '../ui/Toolbar.js';
import TutorialOverlay from '../ui/TutorialOverlay.js';

/**
 * 游戏主场景 - 核心玩法
 */
export class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    const { width, height } = this.cameras.main;

    // 获取当前关卡数据
    this.levelData = LevelManager.getCurrentLevel();
    this.levelIndex = LevelManager.currentLevelIndex;

    // 如果关卡数据不完整，使用默认测试数据
    if (!this.levelData || !this.levelData.rows) {
      this.levelData = this.getDefaultLevelData();
    }

    // 当前模式
    this.currentMode = MODE.EDIT;

    // 选中的瓦片（用于交换）
    this.selectedTile = null;

    // 计算网格偏移（使网格在游戏区域居中）
    // 游戏区域: y = 60 ~ 535, 高度 = 475
    // 宽度 = 800
    const gameAreaTop = 60;
    const gameAreaBottom = 535;
    const gameAreaHeight = gameAreaBottom - gameAreaTop;
    
    const gridRows = this.levelData?.rows || 6;
    const gridCols = this.levelData?.cols || 8;
    const gridWidth = gridCols * TILE_SIZE;
    const gridHeight = gridRows * TILE_SIZE;

    this.gridOffsetX = Math.floor((width - gridWidth) / 2);
    this.gridOffsetY = gameAreaTop + Math.floor((gameAreaHeight - gridHeight) / 2);

    // 创建网格
    this.grid = new Grid(this, gridRows, gridCols, this.gridOffsetX, this.gridOffsetY);

    // 初始化关卡数据
    if (this.levelData) {
      this.grid.initFromLevelData(this.levelData);
    }

    // 创建模拟系统
    this.simulationSystem = new SimulationSystem(this, this.grid);
    this.setupSimulationCallbacks();

    // 创建评分系统
    this.scoreSystem = new ScoreSystem();
    this.scoreSystem.init(this.levelData);

    // 创建 HUD
    this.hud = new HUD(this, this.levelData);
    this.hud.onBack(() => {
      this.cleanupAndExit();
    });

    // 创建 Toolbar
    const inventory = this.levelData?.inventory || [];
    this.toolbar = new Toolbar(this, inventory);
    this.toolbar.onRun(() => this.handleRunButton());
    this.toolbar.onReset(() => this.handleReset());

    // 设置瓦片交互
    this.setupTileInteraction();

    // 显示教学提示（如果有）
    if (this.levelData?.tutorial) {
      this.showTutorial(this.levelData.tutorial);
    }

    // 更新 HUD 初始状态
    this.hud.updateMoves(this.scoreSystem.getMoves());
  }

  /**
   * 设置模拟系统回调
   */
  setupSimulationCallbacks() {
    this.simulationSystem.setCallbacks({
      onTick: (tickCount) => {
        // 可以在这里更新 UI 显示 tick 数
      },
      onComplete: (tickCount) => {
        this.handleLevelComplete();
      },
      onFail: (reason) => {
        this.handleLevelFail(reason);
      }
    });
  }

  /**
   * 设置瓦片交互
   */
  setupTileInteraction() {
    // 遍历所有瓦片，设置交互事件
    this.input.on('gameobjectdown', (pointer, gameObject) => {
      if (this.currentMode !== MODE.EDIT) return;

      const tile = gameObject.tileRef;
      if (!tile) return;

      this.handleTileClick(tile);
    });

    // 悬停效果
    this.input.on('gameobjectover', (pointer, gameObject) => {
      if (this.currentMode !== MODE.EDIT) return;

      const tile = gameObject.tileRef;
      if (!tile || tile.fixed) return;

      // 如果不是选中的瓦片，显示悬停效果
      if (tile !== this.selectedTile && (tile.rotatable || tile.movable)) {
        if (tile.sprite) {
          tile.sprite.setTint(0xaaaaaa);
        }
      }
    });

    this.input.on('gameobjectout', (pointer, gameObject) => {
      const tile = gameObject.tileRef;
      if (!tile) return;

      // 移除悬停效果（除非是选中的瓦片）
      if (tile !== this.selectedTile && tile.sprite) {
        tile.sprite.clearTint();
      }
    });
  }

  /**
   * 处理瓦片点击
   * @param {Tile} tile - 被点击的瓦片
   */
  handleTileClick(tile) {
    // 检查是否有选中的零件库物品
    const inventoryItem = this.toolbar.getSelectedInventoryItem();

    if (inventoryItem) {
      // 尝试放置零件
      this.handlePlaceInventoryItem(tile, inventoryItem);
      return;
    }

    // 如果瓦片是 fixed，忽略
    if (tile.fixed) {
      this.clearSelection();
      return;
    }

    // 如果是空瓦片且没有选中零件，忽略
    if (tile.type === TILE_TYPE.EMPTY) {
      this.clearSelection();
      return;
    }

    // 如果瓦片只可旋转（不可移动），直接旋转
    if (tile.rotatable && !tile.movable) {
      tile.rotate();
      this.scoreSystem.addMove({ type: 'rotate', row: tile.row, col: tile.col });
      this.hud.updateMoves(this.scoreSystem.getMoves());
      this.clearSelection();
      return;
    }

    // 如果瓦片可移动
    if (tile.movable) {
      // 如果没有选中的瓦片，选中当前瓦片
      if (!this.selectedTile) {
        // 如果同时可旋转，需要区分：
        // 方案：短按旋转，长按/双击选中用于交换
        // 简化实现：单击可旋转的瓦片执行旋转；只有纯 movable 的瓦片才选中
        if (tile.rotatable) {
          tile.rotate();
          this.scoreSystem.addMove({ type: 'rotate', row: tile.row, col: tile.col });
          this.hud.updateMoves(this.scoreSystem.getMoves());
        } else {
          this.selectTile(tile);
        }
      } else {
        // 已有选中的瓦片
        if (tile === this.selectedTile) {
          // 点击同一个瓦片：如果可旋转则旋转，否则取消选中
          if (tile.rotatable) {
            tile.rotate();
            this.scoreSystem.addMove({ type: 'rotate', row: tile.row, col: tile.col });
            this.hud.updateMoves(this.scoreSystem.getMoves());
          }
          this.clearSelection();
        } else if (tile.movable) {
          // 点击另一个可移动的瓦片，交换
          this.swapTiles(this.selectedTile, tile);
          this.clearSelection();
        } else {
          // 点击不可移动的瓦片，取消选中
          this.clearSelection();
        }
      }
    } else if (tile.rotatable) {
      // 只可旋转
      tile.rotate();
      this.scoreSystem.addMove({ type: 'rotate', row: tile.row, col: tile.col });
      this.hud.updateMoves(this.scoreSystem.getMoves());
    }
  }

  /**
   * 处理放置零件库物品
   * @param {Tile} tile - 目标瓦片
   * @param {object} inventoryItem - 零件库物品
   */
  handlePlaceInventoryItem(tile, inventoryItem) {
    // 只能放置到空瓦片上
    if (tile.type !== TILE_TYPE.EMPTY) {
      return;
    }

    // 创建新瓦片
    const newTileData = {
      type: inventoryItem.type || inventoryItem,
      row: tile.row,
      col: tile.col,
      direction: inventoryItem.direction || 1, // 默认向右
      movable: true,
      rotatable: true
    };

    const newTile = this.grid.createTileFromData(newTileData);
    if (newTile) {
      this.grid.setTile(tile.row, tile.col, newTile);
      newTile.createSprite(this.gridOffsetX, this.gridOffsetY);

      // 设置新瓦片的交互
      if (newTile.sprite) {
        newTile.sprite.setInteractive();
        newTile.sprite.tileRef = newTile;
      }

      // 记录步数
      this.scoreSystem.addMove({ type: 'place', row: tile.row, col: tile.col });
      this.hud.updateMoves(this.scoreSystem.getMoves());

      // 从零件库移除
      const selectedIndex = this.toolbar.selectedInventoryIndex;
      this.toolbar.removeInventoryItem(selectedIndex);
    }
  }

  /**
   * 选中瓦片
   * @param {Tile} tile - 要选中的瓦片
   */
  selectTile(tile) {
    this.clearSelection();
    this.selectedTile = tile;
    tile.setHighlight(true);
  }

  /**
   * 清除选中状态
   */
  clearSelection() {
    if (this.selectedTile) {
      this.selectedTile.setHighlight(false);
      if (this.selectedTile.sprite) {
        this.selectedTile.sprite.clearTint();
      }
      this.selectedTile = null;
    }
    this.toolbar.clearSelection();
  }

  /**
   * 交换两个瓦片
   * @param {Tile} tile1 - 第一个瓦片
   * @param {Tile} tile2 - 第二个瓦片
   */
  swapTiles(tile1, tile2) {
    const r1 = tile1.row;
    const c1 = tile1.col;
    const r2 = tile2.row;
    const c2 = tile2.col;

    this.grid.swapTiles(r1, c1, r2, c2);

    // 记录步数
    this.scoreSystem.addMove({ 
      type: 'swap', 
      from: { row: r1, col: c1 }, 
      to: { row: r2, col: c2 } 
    });
    this.hud.updateMoves(this.scoreSystem.getMoves());
  }

  /**
   * 处理运行按钮点击
   */
  handleRunButton() {
    if (this.currentMode === MODE.EDIT) {
      this.startSimulation();
    } else {
      this.stopSimulation();
    }
  }

  /**
   * 开始模拟
   */
  startSimulation() {
    this.currentMode = MODE.RUN;
    this.clearSelection();
    this.toolbar.setMode(MODE.RUN);
    this.hud.updateStatus('运行中');

    // 禁用瓦片交互
    this.disableTileInteraction();

    // 开始模拟
    this.simulationSystem.start();
  }

  /**
   * 停止模拟
   */
  stopSimulation() {
    this.currentMode = MODE.EDIT;
    this.toolbar.setMode(MODE.EDIT);
    this.hud.updateStatus('');

    // 停止模拟
    this.simulationSystem.stop();

    // 启用瓦片交互
    this.enableTileInteraction();
  }

  /**
   * 处理重置
   */
  handleReset() {
    // 停止模拟
    this.simulationSystem.stop();

    // 重置网格（销毁后重新加载）
    this.grid.destroy();
    this.grid = new Grid(
      this,
      this.levelData?.rows || 6,
      this.levelData?.cols || 8,
      this.gridOffsetX,
      this.gridOffsetY
    );

    if (this.levelData) {
      this.grid.initFromLevelData(this.levelData);
    }

    // 更新模拟系统的网格引用
    this.simulationSystem.grid = this.grid;

    // 重置评分
    this.scoreSystem.reset();
    this.hud.updateMoves(0);

    // 重置模式
    this.currentMode = MODE.EDIT;
    this.toolbar.setMode(MODE.EDIT);
    this.hud.updateStatus('');
    this.clearSelection();

    // 重新设置瓦片交互
    this.enableTileInteraction();
  }

  /**
   * 禁用瓦片交互
   */
  disableTileInteraction() {
    for (let r = 0; r < this.grid.rows; r++) {
      for (let c = 0; c < this.grid.cols; c++) {
        const tile = this.grid.getTile(r, c);
        if (tile && tile.sprite) {
          tile.sprite.disableInteractive();
        }
      }
    }
  }

  /**
   * 启用瓦片交互
   */
  enableTileInteraction() {
    for (let r = 0; r < this.grid.rows; r++) {
      for (let c = 0; c < this.grid.cols; c++) {
        const tile = this.grid.getTile(r, c);
        if (tile && tile.sprite) {
          tile.sprite.setInteractive();
        }
      }
    }
  }

  /**
   * 处理关卡完成
   */
  handleLevelComplete() {
    this.currentMode = MODE.EDIT;
    this.hud.updateStatus('完成！');

    // 计算星级
    const stars = this.scoreSystem.calculateStars();
    const moves = this.scoreSystem.getMoves();

    // 保存进度
    LevelManager.completeLevel(this.levelData.id, stars);

    // 显示成功效果
    this.showSuccessEffect(() => {
      // 跳转到过关场景
      this.scene.start('LevelCompleteScene', {
        levelId: this.levelData.id,
        stars: stars,
        moves: moves,
        levelIndex: this.levelIndex,
        parMoves: this.levelData.parMoves || 10
      });
    });
  }

  /**
   * 处理关卡失败
   * @param {string} reason - 失败原因
   */
  handleLevelFail(reason) {
    this.currentMode = MODE.EDIT;
    this.toolbar.setMode(MODE.EDIT);
    this.hud.updateStatus('失败');

    // 显示失败提示
    this.showFailMessage(reason);

    // 启用交互，让玩家可以重置
    this.enableTileInteraction();
  }

  /**
   * 显示成功效果
   * @param {Function} callback - 效果完成后的回调
   */
  showSuccessEffect(callback) {
    const { width, height } = this.cameras.main;

    // 成功文字
    const successText = this.add.text(width / 2, height / 2, '过关！', {
      fontSize: '64px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#5b8c5a'
    }).setOrigin(0.5);
    successText.setAlpha(0);
    successText.setScale(0.5);
    successText.setDepth(150);

    this.tweens.add({
      targets: successText,
      alpha: 1,
      scale: 1,
      duration: 500,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.time.delayedCall(800, () => {
          this.tweens.add({
            targets: successText,
            alpha: 0,
            duration: 300,
            onComplete: () => {
              successText.destroy();
              if (callback) callback();
            }
          });
        });
      }
    });
  }

  /**
   * 显示失败提示
   * @param {string} reason - 失败原因
   */
  showFailMessage(reason) {
    const { width, height } = this.cameras.main;

    // 失败消息容器
    const container = this.add.container(width / 2, height / 2);
    container.setDepth(150);

    // 背景
    const bg = this.add.graphics();
    bg.fillStyle(0x242424, 0.9);
    bg.fillRoundedRect(-200, -60, 400, 120, 12);
    bg.lineStyle(3, COLORS.FAILURE, 1);
    bg.strokeRoundedRect(-200, -60, 400, 120, 12);
    container.add(bg);

    // 失败文字
    const failText = this.add.text(0, -20, '运行失败', {
      fontSize: '28px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#c45c4c'
    }).setOrigin(0.5);
    container.add(failText);

    // 原因
    const reasonText = this.add.text(0, 20, reason || '请检查流水线配置', {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      color: '#e8e8e8'
    }).setOrigin(0.5);
    container.add(reasonText);

    // 进入动画
    container.setAlpha(0);
    container.setScale(0.8);
    this.tweens.add({
      targets: container,
      alpha: 1,
      scale: 1,
      duration: 300,
      ease: 'Back.easeOut'
    });

    // 点击关闭
    const hitArea = this.add.rectangle(0, 0, 400, 120, 0x000000, 0);
    hitArea.setInteractive();
    container.add(hitArea);

    hitArea.on('pointerdown', () => {
      this.tweens.add({
        targets: container,
        alpha: 0,
        scale: 0.8,
        duration: 200,
        onComplete: () => {
          container.destroy();
        }
      });
    });

    // 自动关闭
    this.time.delayedCall(3000, () => {
      if (container.active) {
        this.tweens.add({
          targets: container,
          alpha: 0,
          duration: 300,
          onComplete: () => {
            container.destroy();
          }
        });
      }
    });
  }

  /**
   * 显示教学提示
   * @param {string} text - 提示文字
   */
  showTutorial(text) {
    this.tutorialOverlay = new TutorialOverlay(this, text);
    this.tutorialOverlay.show();
  }

  /**
   * 清理并退出到关卡选择
   */
  cleanupAndExit() {
    this.scene.start('LevelSelectScene');
  }

  /**
   * 场景关闭时清理所有元素
   */
  shutdown() {
    // 停止模拟系统
    if (this.simulationSystem) {
      this.simulationSystem.stop();
    }
    
    // 销毁 Grid
    if (this.grid) {
      this.grid.destroy();
    }
    
    // 销毁 HUD
    if (this.hud) {
      this.hud.destroy();
    }
    
    // 销毁 Toolbar
    if (this.toolbar) {
      this.toolbar.destroy();
    }
    
    // 销毁教程覆盖层
    if (this.tutorialOverlay) {
      this.tutorialOverlay.destroy();
    }
    
    // 清除选中状态
    this.selectedTile = null;
    
    // 停止所有 tween 动画
    this.tweens.killAll();
    // 移除所有定时器
    this.time.removeAllEvents();
    // 移除输入事件监听
    this.input.removeAllListeners();
    // 清理所有子元素
    this.children.removeAll(true);
  }

  /**
   * 获取默认测试关卡数据
   * @returns {object} 默认关卡数据
   */
  getDefaultLevelData() {
    const originalData = LevelManager.getCurrentLevel() || {};
    return {
      id: originalData.id || 1,
      name: originalData.name || '测试关卡',
      chapter: originalData.chapter || 1,
      chapterName: originalData.chapterName || '传送带基础',
      rows: 6,
      cols: 8,
      parMoves: originalData.parMoves || 10,
      stars: { three: 3, two: 5 },
      tutorial: '欢迎来到 FixLine！\n\n点击可旋转的瓦片改变方向。\n点击“运行”按钮启动流水线。',
      tiles: [
        // 源头（左侧）
        { type: 'source', row: 2, col: 0, direction: 1, itemType: 'raw_red', interval: 3 },
        // 传送带
        { type: 'conveyor', row: 2, col: 1, direction: 1, rotatable: true },
        { type: 'conveyor', row: 2, col: 2, direction: 1, rotatable: true },
        { type: 'conveyor', row: 2, col: 3, direction: 1, rotatable: true },
        { type: 'conveyor', row: 2, col: 4, direction: 1, rotatable: true },
        { type: 'conveyor', row: 2, col: 5, direction: 1, rotatable: true },
        { type: 'conveyor', row: 2, col: 6, direction: 1, rotatable: true },
        // 目标（右侧）
        { type: 'target', row: 2, col: 7, direction: 3, requiredType: 'raw_red', requiredCount: 3 }
      ]
    };
  }
}
