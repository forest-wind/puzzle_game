import { COLORS, MODE, TILE_SIZE } from '../constants.js';

/**
 * 底部工具栏 - 显示零件库、模式指示和控制按钮
 * 区域: y = 540 ~ 600
 */
export default class Toolbar {
  /**
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {Array} inventory - 零件库（可放置的组件类型数组）
   */
  constructor(scene, inventory = []) {
    this.scene = scene;
    this.inventory = [...(inventory || [])]; // 复制一份
    this.container = null;
    this.runCallback = null;
    this.resetCallback = null;
    this.currentMode = MODE.EDIT;
    this.runButton = null;
    this.runButtonBg = null;
    this.runButtonText = null;
    this.modeText = null;
    this.selectedInventoryIndex = -1;
    this.inventoryItems = [];

    this.create();
  }

  /**
   * 创建工具栏元素
   */
  create() {
    const { width, height } = this.scene.cameras.main;
    const toolbarY = 540;
    const toolbarHeight = 60;

    // 主容器
    this.container = this.scene.add.container(0, toolbarY);
    this.container.setDepth(100);

    // 背景
    const bg = this.scene.add.graphics();
    bg.fillStyle(0x1a1a1a, 0.95);
    bg.fillRect(0, 0, width, toolbarHeight);
    bg.lineStyle(1, COLORS.UI_PRIMARY, 0.3);
    bg.lineBetween(0, 0, width, 0);
    this.container.add(bg);

    // 左侧：零件库
    this.createInventory();

    // 中间：模式指示
    this.modeText = this.scene.add.text(width / 2, 30, '编辑模式', {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      color: '#d4915e'
    }).setOrigin(0.5);
    this.container.add(this.modeText);

    // 右侧：运行和重置按钮
    this.createControlButtons(width);
  }

  /**
   * 创建零件库显示
   */
  createInventory() {
    const startX = 20;
    const itemSize = 40;
    const spacing = 50;

    if (!this.inventory || this.inventory.length === 0) {
      // 无零件库时显示提示
      const hint = this.scene.add.text(startX, 30, '无可用零件', {
        fontSize: '14px',
        fontFamily: 'Arial, sans-serif',
        color: '#666666'
      }).setOrigin(0, 0.5);
      this.container.add(hint);
      return;
    }

    this.inventoryItems = [];

    this.inventory.forEach((item, index) => {
      const x = startX + index * spacing + itemSize / 2;
      const y = 30;

      const itemContainer = this.scene.add.container(x, y);
      this.container.add(itemContainer);

      // 背景框
      const itemBg = this.scene.add.graphics();
      itemBg.fillStyle(0x242424, 1);
      itemBg.fillRoundedRect(-itemSize / 2, -itemSize / 2, itemSize, itemSize, 6);
      itemBg.lineStyle(2, COLORS.GRID_LINE, 1);
      itemBg.strokeRoundedRect(-itemSize / 2, -itemSize / 2, itemSize, itemSize, 6);
      itemContainer.add(itemBg);

      // 组件图标（使用纹理）
      const icon = this.scene.add.sprite(0, 0, item.type || item);
      icon.setDisplaySize(32, 32);
      itemContainer.add(icon);

      // 交互
      const hitArea = this.scene.add.rectangle(0, 0, itemSize, itemSize, 0x000000, 0);
      hitArea.setInteractive({ useHandCursor: true });
      itemContainer.add(hitArea);

      hitArea.on('pointerover', () => {
        if (this.currentMode === MODE.EDIT) {
          itemBg.clear();
          itemBg.fillStyle(0x2e2e2e, 1);
          itemBg.fillRoundedRect(-itemSize / 2, -itemSize / 2, itemSize, itemSize, 6);
          itemBg.lineStyle(2, COLORS.UI_PRIMARY, 1);
          itemBg.strokeRoundedRect(-itemSize / 2, -itemSize / 2, itemSize, itemSize, 6);
        }
      });

      hitArea.on('pointerout', () => {
        const isSelected = this.selectedInventoryIndex === index;
        itemBg.clear();
        itemBg.fillStyle(isSelected ? 0x3a3a3a : 0x242424, 1);
        itemBg.fillRoundedRect(-itemSize / 2, -itemSize / 2, itemSize, itemSize, 6);
        itemBg.lineStyle(2, isSelected ? COLORS.HIGHLIGHT : COLORS.GRID_LINE, 1);
        itemBg.strokeRoundedRect(-itemSize / 2, -itemSize / 2, itemSize, itemSize, 6);
      });

      hitArea.on('pointerdown', () => {
        if (this.currentMode === MODE.EDIT) {
          this.selectInventoryItem(index);
        }
      });

      this.inventoryItems.push({ container: itemContainer, bg: itemBg, item, hitArea });
    });
  }

  /**
   * 选中零件库物品
   * @param {number} index - 零件库索引
   */
  selectInventoryItem(index) {
    const itemSize = 40;

    // 取消之前的选中
    if (this.selectedInventoryIndex >= 0 && this.inventoryItems[this.selectedInventoryIndex]) {
      const prev = this.inventoryItems[this.selectedInventoryIndex];
      prev.bg.clear();
      prev.bg.fillStyle(0x242424, 1);
      prev.bg.fillRoundedRect(-itemSize / 2, -itemSize / 2, itemSize, itemSize, 6);
      prev.bg.lineStyle(2, COLORS.GRID_LINE, 1);
      prev.bg.strokeRoundedRect(-itemSize / 2, -itemSize / 2, itemSize, itemSize, 6);
    }

    // 如果点击同一个，取消选中
    if (this.selectedInventoryIndex === index) {
      this.selectedInventoryIndex = -1;
      return;
    }

    // 选中新的
    this.selectedInventoryIndex = index;
    if (this.inventoryItems[index]) {
      const curr = this.inventoryItems[index];
      curr.bg.clear();
      curr.bg.fillStyle(0x3a3a3a, 1);
      curr.bg.fillRoundedRect(-itemSize / 2, -itemSize / 2, itemSize, itemSize, 6);
      curr.bg.lineStyle(2, COLORS.HIGHLIGHT, 1);
      curr.bg.strokeRoundedRect(-itemSize / 2, -itemSize / 2, itemSize, itemSize, 6);
    }
  }

  /**
   * 创建控制按钮
   */
  createControlButtons(width) {
    const btnWidth = 80;
    const btnHeight = 40;
    const spacing = 90;

    // 运行按钮
    this.runButton = this.createButton(
      width - spacing * 2,
      30,
      '▶ 运行',
      btnWidth,
      btnHeight,
      () => {
        if (this.runCallback) {
          this.runCallback();
        }
      }
    );

    this.runButtonBg = this.runButton.bg;
    this.runButtonText = this.runButton.text;

    // 重置按钮
    this.createButton(
      width - spacing,
      30,
      '↺ 重置',
      btnWidth,
      btnHeight,
      () => {
        if (this.resetCallback) {
          this.resetCallback();
        }
      }
    );
  }

  /**
   * 创建按钮
   */
  createButton(x, y, text, width, height, callback) {
    const btnContainer = this.scene.add.container(x, y);
    this.container.add(btnContainer);

    const bg = this.scene.add.graphics();
    this.drawRoundedButton(bg, -width / 2, -height / 2, width, height, 6, 0x242424, COLORS.UI_PRIMARY, 2);
    btnContainer.add(bg);

    const btnText = this.scene.add.text(0, 0, text, {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#d4915e'
    }).setOrigin(0.5);
    btnContainer.add(btnText);

    const hitArea = this.scene.add.rectangle(0, 0, width, height, 0x000000, 0);
    hitArea.setInteractive({ useHandCursor: true });
    btnContainer.add(hitArea);

    hitArea.on('pointerover', () => {
      bg.clear();
      this.drawRoundedButton(bg, -width / 2, -height / 2, width, height, 6, 0x2e2e2e, 0xe8a878, 3);
      btnText.setColor('#e8a878');
    });

    hitArea.on('pointerout', () => {
      bg.clear();
      this.drawRoundedButton(bg, -width / 2, -height / 2, width, height, 6, 0x242424, COLORS.UI_PRIMARY, 2);
      btnText.setColor('#d4915e');
    });

    hitArea.on('pointerdown', () => {
      btnContainer.setScale(0.9);
    });

    hitArea.on('pointerup', () => {
      btnContainer.setScale(1);
      if (callback) callback();
    });

    return { container: btnContainer, bg, text: btnText, hitArea };
  }

  /**
   * 绘制圆角矩形按钮
   */
  drawRoundedButton(graphics, x, y, width, height, radius, fillColor, strokeColor, strokeWidth) {
    graphics.fillStyle(fillColor, 1);
    graphics.fillRoundedRect(x, y, width, height, radius);
    graphics.lineStyle(strokeWidth, strokeColor, 1);
    graphics.strokeRoundedRect(x, y, width, height, radius);
  }

  /**
   * 设置运行按钮回调
   * @param {Function} callback - 回调函数
   */
  onRun(callback) {
    this.runCallback = callback;
  }

  /**
   * 设置重置按钮回调
   * @param {Function} callback - 回调函数
   */
  onReset(callback) {
    this.resetCallback = callback;
  }

  /**
   * 设置运行/编辑模式
   * @param {string} mode - MODE.EDIT 或 MODE.RUN
   */
  setMode(mode) {
    this.currentMode = mode;

    if (this.modeText) {
      if (mode === MODE.RUN) {
        this.modeText.setText('运行中...');
        this.modeText.setColor('#c49a5c');
      } else {
        this.modeText.setText('编辑模式');
        this.modeText.setColor('#d4915e');
      }
    }

    // 更新运行按钮状态
    if (this.runButtonText) {
      if (mode === MODE.RUN) {
        this.runButtonText.setText('⏸ 停止');
      } else {
        this.runButtonText.setText('▶ 运行');
      }
    }

    // 禁用零件库交互
    this.inventoryItems.forEach(item => {
      if (item.hitArea) {
        if (mode === MODE.RUN) {
          item.hitArea.disableInteractive();
        } else {
          item.hitArea.setInteractive({ useHandCursor: true });
        }
      }
    });
  }

  /**
   * 获取选中的零件库物品
   * @returns {object|null} 选中的零件或 null
   */
  getSelectedInventoryItem() {
    if (this.selectedInventoryIndex >= 0 && this.selectedInventoryIndex < this.inventory.length) {
      return this.inventory[this.selectedInventoryIndex];
    }
    return null;
  }

  /**
   * 从零件库移除一个物品（放置后）
   * @param {number} index - 零件库索引
   */
  removeInventoryItem(index) {
    if (index >= 0 && index < this.inventory.length) {
      // 从数组移除
      this.inventory.splice(index, 1);

      // 销毁对应的 UI 元素
      if (this.inventoryItems[index]) {
        this.inventoryItems[index].container.destroy();
        this.inventoryItems.splice(index, 1);
      }

      // 重置选中
      this.selectedInventoryIndex = -1;

      // 更新剩余物品的位置
      const startX = 20;
      const itemSize = 40;
      const spacing = 50;

      this.inventoryItems.forEach((item, i) => {
        const x = startX + i * spacing + itemSize / 2;
        item.container.setX(x);
      });
    }
  }

  /**
   * 清除选中状态
   */
  clearSelection() {
    if (this.selectedInventoryIndex >= 0) {
      this.selectInventoryItem(this.selectedInventoryIndex); // 取消选中
    }
  }

  /**
   * 销毁工具栏
   */
  destroy() {
    if (this.container) {
      this.container.destroy();
      this.container = null;
    }
    this.inventoryItems = [];
  }
}
