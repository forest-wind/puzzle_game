import Phaser from 'phaser';
import { COLORS } from '../constants.js';
import LevelManager from '../levels/LevelManager.js';

/**
 * 主菜单场景
 * 工业风格的主菜单，显示游戏标题和开始按钮
 */
export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    const { width, height } = this.cameras.main;
    
    // 初始化关卡管理器
    LevelManager.init();
    
    // 绘制工业风背景装饰
    this.drawBackground(width, height);
    
    // 创建标题（带动画）
    this.createTitle(width);
    
    // 创建开始按钮（带动画）
    this.createStartButton(width, height);
    
    // 显示总星数（如果有进度）
    this.showTotalStars(width, height);
  }

  /**
   * 绘制工业风背景装饰
   */
  drawBackground(width, height) {
    const graphics = this.add.graphics();
    
    // 绘制装饰性齿轮
    this.drawGear(graphics, 100, 100, 60, 8);
    this.drawGear(graphics, 700, 150, 45, 6);
    this.drawGear(graphics, 150, 500, 50, 7);
    this.drawGear(graphics, 680, 480, 55, 8);
    
    // 绘制装饰性管道
    graphics.lineStyle(6, 0x2e2e2e, 0.5);
    
    // 左侧竖向管道
    graphics.beginPath();
    graphics.moveTo(50, 200);
    graphics.lineTo(50, 400);
    graphics.strokePath();
    
    // 右侧竖向管道
    graphics.beginPath();
    graphics.moveTo(750, 250);
    graphics.lineTo(750, 450);
    graphics.strokePath();
    
    // 底部横向管道
    graphics.beginPath();
    graphics.moveTo(200, 550);
    graphics.lineTo(600, 550);
    graphics.strokePath();
    
    // 管道接口圆点
    graphics.fillStyle(0x3a3a3a, 0.6);
    graphics.fillCircle(50, 200, 10);
    graphics.fillCircle(50, 400, 10);
    graphics.fillCircle(750, 250, 10);
    graphics.fillCircle(750, 450, 10);
    graphics.fillCircle(200, 550, 8);
    graphics.fillCircle(600, 550, 8);
  }

  /**
   * 绘制齿轮装饰
   */
  drawGear(graphics, x, y, radius, teeth) {
    graphics.lineStyle(3, 0x2e2e2e, 0.4);
    
    // 外圈
    graphics.strokeCircle(x, y, radius);
    
    // 内圈
    graphics.strokeCircle(x, y, radius * 0.5);
    
    // 齿轮齿
    const toothLength = radius * 0.3;
    for (let i = 0; i < teeth; i++) {
      const angle = (i / teeth) * Math.PI * 2;
      const innerX = x + Math.cos(angle) * radius;
      const innerY = y + Math.sin(angle) * radius;
      const outerX = x + Math.cos(angle) * (radius + toothLength);
      const outerY = y + Math.sin(angle) * (radius + toothLength);
      
      graphics.beginPath();
      graphics.moveTo(innerX, innerY);
      graphics.lineTo(outerX, outerY);
      graphics.strokePath();
    }
    
    // 中心圆
    graphics.fillStyle(0x2e2e2e, 0.3);
    graphics.fillCircle(x, y, radius * 0.2);
  }

  /**
   * 创建标题文字（带入场动画）
   */
  createTitle(width) {
    // 主标题
    const title = this.add.text(width / 2, -100, 'FixLine', {
      fontSize: '72px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#e8e8e8',
      stroke: '#1c1c1c',
      strokeThickness: 6
    }).setOrigin(0.5);

    // 副标题
    const subtitle = this.add.text(width / 2, -50, '修复流水线', {
      fontSize: '28px',
      fontFamily: 'Arial, sans-serif',
      color: '#a0a0a0'
    }).setOrigin(0.5).setAlpha(0);

    // 标题滑入动画
    this.tweens.add({
      targets: title,
      y: 180,
      duration: 800,
      ease: 'Back.easeOut',
      onComplete: () => {
        // 副标题淡入
        this.tweens.add({
          targets: subtitle,
          y: 250,
          alpha: 1,
          duration: 500,
          ease: 'Power2'
        });
      }
    });
  }

  /**
   * 创建开始按钮
   */
  createStartButton(width, height) {
    const btnWidth = 220;
    const btnHeight = 60;
    const btnX = width / 2;
    const btnY = height / 2 + 50;

    // 创建按钮容器
    const buttonContainer = this.add.container(btnX, btnY);
    buttonContainer.setAlpha(0);

    // 按钮背景
    const btnBg = this.add.graphics();
    this.drawRoundedButton(btnBg, -btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 12, 0x1a1a1a, COLORS.UI_PRIMARY, 3);
    buttonContainer.add(btnBg);

    // 按钮文字
    const btnText = this.add.text(0, 0, '开始游戏', {
      fontSize: '28px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#d4915e'
    }).setOrigin(0.5);
    buttonContainer.add(btnText);

    // 交互区域
    const hitArea = this.add.rectangle(0, 0, btnWidth, btnHeight, 0x000000, 0);
    hitArea.setInteractive({ useHandCursor: true });
    buttonContainer.add(hitArea);

    // 按钮交互效果
    hitArea.on('pointerover', () => {
      btnBg.clear();
      this.drawRoundedButton(btnBg, -btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 12, 0x242424, 0xe8a878, 4);
      btnText.setColor('#e8a878');
    });

    hitArea.on('pointerout', () => {
      btnBg.clear();
      this.drawRoundedButton(btnBg, -btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 12, 0x1a1a1a, COLORS.UI_PRIMARY, 3);
      btnText.setColor('#d4915e');
      buttonContainer.setScale(1);
    });

    hitArea.on('pointerdown', () => {
      buttonContainer.setScale(0.95);
    });

    hitArea.on('pointerup', () => {
      buttonContainer.setScale(1);
      this.scene.start('LevelSelectScene');
    });

    // 按钮淡入动画（延迟执行）
    this.time.delayedCall(800, () => {
      this.tweens.add({
        targets: buttonContainer,
        alpha: 1,
        duration: 500,
        ease: 'Power2'
      });
    });
  }

  /**
   * 绘制圆角矩形按钮
   */
  drawRoundedButton(graphics, x, y, width, height, radius, fillColor, strokeColor, strokeWidth) {
    // 填充
    graphics.fillStyle(fillColor, 1);
    graphics.fillRoundedRect(x, y, width, height, radius);
    
    // 边框
    graphics.lineStyle(strokeWidth, strokeColor, 1);
    graphics.strokeRoundedRect(x, y, width, height, radius);
  }

  /**
   * 显示总星数
   */
  showTotalStars(width, height) {
    const totalStars = LevelManager.getTotalStars();
    const maxStars = LevelManager.getLevelCount() * 3;

    // 只有在有进度时才显示
    if (totalStars > 0) {
      const starContainer = this.add.container(width / 2, height - 60);
      starContainer.setAlpha(0);

      // 星星图标
      const starGraphics = this.add.graphics();
      this.drawStar(starGraphics, -50, 0, 15, 0xc49a5c);
      starContainer.add(starGraphics);

      // 星数文字
      const starText = this.add.text(-25, 0, `${totalStars} / ${maxStars}`, {
        fontSize: '24px',
        fontFamily: 'Arial, sans-serif',
        color: '#e8e8e8'
      }).setOrigin(0, 0.5);
      starContainer.add(starText);

      // 延迟淡入
      this.time.delayedCall(1200, () => {
        this.tweens.add({
          targets: starContainer,
          alpha: 1,
          duration: 400
        });
      });
    }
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
  }

  /**
   * 场景关闭时清理所有元素
   */
  shutdown() {
    // 停止所有 tween 动画
    this.tweens.killAll();
    // 移除所有定时器
    this.time.removeAllEvents();
    // 清理所有子元素
    this.children.removeAll(true);
  }
}
