import { COLORS } from '../constants.js';

/**
 * 顶部信息栏 - 显示关卡名称、步数和返回按钮
 * 区域: y = 0 ~ 55
 */
export default class HUD {
  /**
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {object} levelData - 关卡数据
   */
  constructor(scene, levelData) {
    this.scene = scene;
    this.levelData = levelData;
    this.container = null;
    this.movesText = null;
    this.statusText = null;
    this.backCallback = null;

    this.create();
  }

  /**
   * 创建 HUD 元素
   */
  create() {
    const { width } = this.scene.cameras.main;

    // 主容器
    this.container = this.scene.add.container(0, 0);
    this.container.setDepth(100);

    // 背景
    const bg = this.scene.add.graphics();
    bg.fillStyle(0x0a0a1e, 0.9);
    bg.fillRect(0, 0, width, 55);
    bg.lineStyle(1, COLORS.UI_PRIMARY, 0.3);
    bg.lineBetween(0, 55, width, 55);
    this.container.add(bg);

    // 返回按钮
    this.createBackButton();

    // 关卡名称（中间）
    const levelName = this.levelData?.name || '关卡';
    const chapterName = this.levelData?.chapterName || '';
    const titleText = chapterName ? `${chapterName} - ${levelName}` : levelName;
    
    const title = this.scene.add.text(width / 2, 28, titleText, {
      fontSize: '20px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);
    this.container.add(title);

    // 步数显示（右侧）
    this.movesText = this.scene.add.text(width - 120, 18, '步数: 0', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#53d8fb'
    }).setOrigin(0, 0);
    this.container.add(this.movesText);

    // 星级目标提示
    const thresholds = this.levelData?.stars;
    let hintText = '';
    if (thresholds) {
      if (thresholds.three !== undefined) {
        hintText = `★★★: ≤${thresholds.three}步`;
      } else if (thresholds.two !== undefined) {
        hintText = `★★: ≤${thresholds.two}步`;
      }
    }
    if (hintText) {
      const hint = this.scene.add.text(width - 120, 36, hintText, {
        fontSize: '12px',
        fontFamily: 'Arial, sans-serif',
        color: '#f39c12'
      }).setOrigin(0, 0);
      this.container.add(hint);
    }

    // 状态文字（可选，显示在标题下方）
    this.statusText = this.scene.add.text(width / 2, 48, '', {
      fontSize: '12px',
      fontFamily: 'Arial, sans-serif',
      color: '#888888'
    }).setOrigin(0.5);
    this.statusText.setVisible(false);
    this.container.add(this.statusText);
  }

  /**
   * 创建返回按钮
   */
  createBackButton() {
    const btnWidth = 50;
    const btnHeight = 36;
    const x = 35;
    const y = 28;

    const btnContainer = this.scene.add.container(x, y);
    this.container.add(btnContainer);

    // 按钮背景
    const bg = this.scene.add.graphics();
    this.drawRoundedButton(bg, -btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 6, 0x16213e, COLORS.UI_PRIMARY, 2);
    btnContainer.add(bg);

    // 按钮文字
    const text = this.scene.add.text(0, 0, '←', {
      fontSize: '20px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#53d8fb'
    }).setOrigin(0.5);
    btnContainer.add(text);

    // 交互区域
    const hitArea = this.scene.add.rectangle(0, 0, btnWidth, btnHeight, 0x000000, 0);
    hitArea.setInteractive({ useHandCursor: true });
    btnContainer.add(hitArea);

    hitArea.on('pointerover', () => {
      bg.clear();
      this.drawRoundedButton(bg, -btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 6, 0x1a1a3e, 0x7de8ff, 3);
      text.setColor('#7de8ff');
    });

    hitArea.on('pointerout', () => {
      bg.clear();
      this.drawRoundedButton(bg, -btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 6, 0x16213e, COLORS.UI_PRIMARY, 2);
      text.setColor('#53d8fb');
    });

    hitArea.on('pointerdown', () => {
      btnContainer.setScale(0.9);
    });

    hitArea.on('pointerup', () => {
      btnContainer.setScale(1);
      if (this.backCallback) {
        this.backCallback();
      }
    });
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
   * 更新步数显示
   * @param {number} moves - 当前步数
   */
  updateMoves(moves) {
    if (this.movesText) {
      this.movesText.setText(`步数: ${moves}`);
    }
  }

  /**
   * 更新状态文字
   * @param {string} text - 状态文字（编辑中/运行中/已完成）
   */
  updateStatus(text) {
    if (this.statusText) {
      if (text) {
        this.statusText.setText(text);
        this.statusText.setVisible(true);
      } else {
        this.statusText.setVisible(false);
      }
    }
  }

  /**
   * 设置返回按钮回调
   * @param {Function} callback - 回调函数
   */
  onBack(callback) {
    this.backCallback = callback;
  }

  /**
   * 销毁 HUD
   */
  destroy() {
    if (this.container) {
      this.container.destroy();
      this.container = null;
    }
    this.movesText = null;
    this.statusText = null;
  }
}
