import Phaser from 'phaser';
import { COLORS } from '../constants.js';
import LevelManager from '../levels/LevelManager.js';

/**
 * 关卡完成场景
 * 显示过关结算，星级、步数和操作按钮
 * 
 * 数据传递：this.scene.start('LevelCompleteScene', { levelId, stars, moves, levelIndex })
 */
export class LevelCompleteScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelCompleteScene' });
  }

  init(data) {
    // 接收传递的数据
    this.levelId = data.levelId || 1;
    this.stars = data.stars || 0;
    this.moves = data.moves || 0;
    this.levelIndex = data.levelIndex !== undefined ? data.levelIndex : LevelManager.currentLevelIndex;
    this.parMoves = data.parMoves || 10;
  }

  create() {
    const { width, height } = this.cameras.main;

    // 半透明背景遮罩
    this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);

    // 结算面板
    this.createPanel(width, height);
  }

  /**
   * 创建结算面板
   */
  createPanel(width, height) {
    const panelWidth = 400;
    const panelHeight = 380;
    const panelX = width / 2;
    const panelY = height / 2;

    // 面板容器
    const panel = this.add.container(panelX, panelY);
    panel.setScale(0.5);
    panel.setAlpha(0);

    // 面板背景
    const bg = this.add.graphics();
    bg.fillStyle(0x16213e, 1);
    bg.fillRoundedRect(-panelWidth / 2, -panelHeight / 2, panelWidth, panelHeight, 16);
    bg.lineStyle(4, COLORS.UI_PRIMARY, 1);
    bg.strokeRoundedRect(-panelWidth / 2, -panelHeight / 2, panelWidth, panelHeight, 16);
    panel.add(bg);

    // 装饰边角
    this.drawCornerDecorations(bg, -panelWidth / 2, -panelHeight / 2, panelWidth, panelHeight);

    // 标题
    const title = this.add.text(0, -panelHeight / 2 + 45, '关卡完成！', {
      fontSize: '36px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#53d8fb'
    }).setOrigin(0.5);
    panel.add(title);

    // 分隔线
    const line = this.add.graphics();
    line.lineStyle(2, COLORS.UI_PRIMARY, 0.5);
    line.beginPath();
    line.moveTo(-panelWidth / 2 + 30, -panelHeight / 2 + 80);
    line.lineTo(panelWidth / 2 - 30, -panelHeight / 2 + 80);
    line.strokePath();
    panel.add(line);

    // 星星容器（用于动画）
    this.starContainers = [];
    const starY = -panelHeight / 2 + 140;
    const starSpacing = 70;

    for (let i = 0; i < 3; i++) {
      const starX = (i - 1) * starSpacing;
      const starContainer = this.add.container(starX, starY);
      starContainer.setScale(0);
      panel.add(starContainer);
      this.starContainers.push(starContainer);

      const starGraphics = this.add.graphics();
      const starColor = i < this.stars ? 0xf39c12 : 0x333333;
      this.drawStar(starGraphics, 0, 0, 25, starColor);
      
      // 如果是获得的星，添加发光效果
      if (i < this.stars) {
        const glow = this.add.graphics();
        glow.fillStyle(0xf39c12, 0.3);
        glow.fillCircle(0, 0, 35);
        starContainer.add(glow);
      }
      
      starContainer.add(starGraphics);
    }

    // 步数信息
    const movesText = this.add.text(0, -panelHeight / 2 + 210, `使用步数: ${this.moves}`, {
      fontSize: '22px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff'
    }).setOrigin(0.5);
    panel.add(movesText);

    const parText = this.add.text(0, -panelHeight / 2 + 245, `基准步数: ${this.parMoves}`, {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#888888'
    }).setOrigin(0.5);
    panel.add(parText);

    // 按钮区域
    const btnY = panelHeight / 2 - 70;
    const btnWidth = 100;
    const btnHeight = 45;
    const btnSpacing = 115;

    // 重试按钮
    this.createPanelButton(panel, -btnSpacing, btnY, btnWidth, btnHeight, '重试', () => {
      LevelManager.setCurrentLevel(this.levelIndex);
      this.scene.start('GameScene');
    });

    // 下一关按钮（如果有下一关）
    if (LevelManager.hasNextLevel()) {
      this.createPanelButton(panel, 0, btnY, btnWidth, btnHeight, '下一关', () => {
        LevelManager.nextLevel();
        this.scene.start('GameScene');
      });
    }

    // 关卡选择按钮
    this.createPanelButton(panel, btnSpacing, btnY, btnWidth, btnHeight, '选关', () => {
      this.scene.start('LevelSelectScene');
    });

    // 面板进入动画
    this.tweens.add({
      targets: panel,
      scale: 1,
      alpha: 1,
      duration: 400,
      ease: 'Back.easeOut',
      onComplete: () => {
        // 星星弹出动画
        this.animateStars();
      }
    });
  }

  /**
   * 绘制边角装饰
   */
  drawCornerDecorations(graphics, x, y, width, height) {
    const cornerSize = 15;
    graphics.lineStyle(2, COLORS.UI_PRIMARY, 0.8);

    // 左上角
    graphics.beginPath();
    graphics.moveTo(x + cornerSize, y);
    graphics.lineTo(x, y);
    graphics.lineTo(x, y + cornerSize);
    graphics.strokePath();

    // 右上角
    graphics.beginPath();
    graphics.moveTo(x + width - cornerSize, y);
    graphics.lineTo(x + width, y);
    graphics.lineTo(x + width, y + cornerSize);
    graphics.strokePath();

    // 左下角
    graphics.beginPath();
    graphics.moveTo(x, y + height - cornerSize);
    graphics.lineTo(x, y + height);
    graphics.lineTo(x + cornerSize, y + height);
    graphics.strokePath();

    // 右下角
    graphics.beginPath();
    graphics.moveTo(x + width, y + height - cornerSize);
    graphics.lineTo(x + width, y + height);
    graphics.lineTo(x + width - cornerSize, y + height);
    graphics.strokePath();
  }

  /**
   * 星星弹出动画
   */
  animateStars() {
    this.starContainers.forEach((container, index) => {
      this.time.delayedCall(index * 200, () => {
        this.tweens.add({
          targets: container,
          scale: 1,
          duration: 400,
          ease: 'Back.easeOut'
        });

        // 如果是获得的星，添加额外的光芒效果
        if (index < this.stars) {
          this.tweens.add({
            targets: container,
            angle: { from: -10, to: 10 },
            duration: 100,
            yoyo: true,
            repeat: 2
          });
        }
      });
    });
  }

  /**
   * 绘制星形
   */
  drawStar(graphics, cx, cy, radius, color) {
    graphics.fillStyle(color, 1);
    graphics.beginPath();
    
    const spikes = 5;
    const outerRadius = radius;
    const innerRadius = radius * 0.5;
    
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = (i * Math.PI / spikes) - Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      
      if (i === 0) {
        graphics.moveTo(x, y);
      } else {
        graphics.lineTo(x, y);
      }
    }
    
    graphics.closePath();
    graphics.fillPath();

    // 边框
    graphics.lineStyle(2, color === 0xf39c12 ? 0xd68910 : 0x222222, 1);
    graphics.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = (i * Math.PI / spikes) - Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      
      if (i === 0) {
        graphics.moveTo(x, y);
      } else {
        graphics.lineTo(x, y);
      }
    }
    graphics.closePath();
    graphics.strokePath();
  }

  /**
   * 创建面板内按钮
   */
  createPanelButton(panel, x, y, width, height, text, callback) {
    const container = this.add.container(x, y);
    panel.add(container);

    // 按钮背景
    const bg = this.add.graphics();
    this.drawRoundedButton(bg, -width / 2, -height / 2, width, height, 8, 0x0a0a1e, COLORS.UI_PRIMARY, 2);
    container.add(bg);

    // 按钮文字
    const btnText = this.add.text(0, 0, text, {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#53d8fb'
    }).setOrigin(0.5);
    container.add(btnText);

    // 交互区域
    const hitArea = this.add.rectangle(0, 0, width, height, 0x000000, 0);
    hitArea.setInteractive({ useHandCursor: true });
    container.add(hitArea);

    // 交互效果
    hitArea.on('pointerover', () => {
      bg.clear();
      this.drawRoundedButton(bg, -width / 2, -height / 2, width, height, 8, 0x1a1a3e, 0x7de8ff, 3);
      btnText.setColor('#7de8ff');
    });

    hitArea.on('pointerout', () => {
      bg.clear();
      this.drawRoundedButton(bg, -width / 2, -height / 2, width, height, 8, 0x0a0a1e, COLORS.UI_PRIMARY, 2);
      btnText.setColor('#53d8fb');
      container.setScale(1);
    });

    hitArea.on('pointerdown', () => {
      container.setScale(0.9);
    });

    hitArea.on('pointerup', () => {
      container.setScale(1);
      if (callback) callback();
    });

    return container;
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
   * 场景关闭时清理所有元素
   */
  shutdown() {
    // 清理星星容器引用
    this.starContainers = [];
    // 停止所有 tween 动画
    this.tweens.killAll();
    // 移除所有定时器
    this.time.removeAllEvents();
    // 移除输入事件监听
    this.input.removeAllListeners();
    // 清理所有子元素
    this.children.removeAll(true);
  }
}
