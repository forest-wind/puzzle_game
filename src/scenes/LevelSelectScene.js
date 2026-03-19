import Phaser from 'phaser';
import { COLORS } from '../constants.js';
import LevelManager from '../levels/LevelManager.js';

/**
 * 关卡选择场景
 * 章节式关卡选择界面，6个章节每章3关
 */
export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelSelectScene' });
  }

  create() {
    const { width, height } = this.cameras.main;
    
    // 绘制背景装饰
    this.drawBackground(width, height);
    
    // 创建标题和返回按钮
    this.createHeader(width);
    
    // 创建章节区域
    this.createChapterGrid(width, height);
  }

  /**
   * 绘制简单的背景装饰
   */
  drawBackground(width, height) {
    const graphics = this.add.graphics();
    
    // 顶部装饰线
    graphics.lineStyle(2, COLORS.UI_PRIMARY, 0.3);
    graphics.beginPath();
    graphics.moveTo(0, 50);
    graphics.lineTo(width, 50);
    graphics.strokePath();
    
    // 底部装饰线
    graphics.beginPath();
    graphics.moveTo(0, height - 20);
    graphics.lineTo(width, height - 20);
    graphics.strokePath();
  }

  /**
   * 创建顶部标题和返回按钮
   */
  createHeader(width) {
    // 标题
    this.add.text(width / 2, 25, '选择关卡', {
      fontSize: '32px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#e8e8e8'
    }).setOrigin(0.5);

    // 返回按钮
    const backBtn = this.createButton(60, 25, '← 返回', 100, 36, () => {
      this.scene.start('MenuScene');
    });
  }

  /**
   * 创建章节网格布局
   * 2列3行排列章节
   */
  createChapterGrid(width, height) {
    const levels = LevelManager.getAllLevels();
    
    // 章节信息
    const chapters = [
      { id: 1, name: '传送带基础' },
      { id: 2, name: '分流与合并' },
      { id: 3, name: '加工处理' },
      { id: 4, name: '分类过滤' },
      { id: 5, name: '时序控制' },
      { id: 6, name: '综合挑战' }
    ];

    // 布局参数
    const startY = 65;
    const chapterWidth = 380;
    const chapterHeight = 165;
    const gapX = 20;
    const gapY = 10;
    const cols = 2;

    chapters.forEach((chapter, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      
      const x = (width - chapterWidth * 2 - gapX) / 2 + col * (chapterWidth + gapX);
      const y = startY + row * (chapterHeight + gapY);

      // 获取该章节的关卡
      const chapterLevels = levels.filter(l => l.chapter === chapter.id);
      
      this.createChapterBlock(x, y, chapterWidth, chapterHeight, chapter, chapterLevels);
    });
  }

  /**
   * 创建单个章节块
   */
  createChapterBlock(x, y, width, height, chapter, levels) {
    const container = this.add.container(x, y);

    // 章节背景
    const bg = this.add.graphics();
    bg.fillStyle(0x242424, 0.8);
    bg.fillRoundedRect(0, 0, width, height, 8);
    bg.lineStyle(2, COLORS.UI_PRIMARY, 0.5);
    bg.strokeRoundedRect(0, 0, width, height, 8);
    container.add(bg);

    // 章节名称
    const chapterName = this.add.text(width / 2, 25, `第${chapter.id}章 - ${chapter.name}`, {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#d4915e'
    }).setOrigin(0.5);
    container.add(chapterName);

    // 分隔线
    const line = this.add.graphics();
    line.lineStyle(1, COLORS.UI_PRIMARY, 0.3);
    line.beginPath();
    line.moveTo(20, 50);
    line.lineTo(width - 20, 50);
    line.strokePath();
    container.add(line);

    // 关卡按钮
    const levelBtnRadius = 35;
    const levelStartX = width / 2 - (levels.length - 1) * 55;
    const levelY = 105;

    levels.forEach((level, i) => {
      // 计算关卡在全局数组中的索引
      const globalIndex = LevelManager.getAllLevels().findIndex(l => l.id === level.id);
      const isUnlocked = LevelManager.isLevelUnlocked(globalIndex);
      const progress = LevelManager.getLevelProgress(level.id);
      
      const btnX = levelStartX + i * 110;
      
      this.createLevelButton(container, btnX, levelY, levelBtnRadius, level, globalIndex, isUnlocked, progress);
    });
  }

  /**
   * 创建关卡按钮（圆形）
   */
  createLevelButton(container, x, y, radius, level, globalIndex, isUnlocked, progress) {
    const btnContainer = this.add.container(x, y);
    container.add(btnContainer);

    // 按钮背景
    const bg = this.add.graphics();
    
    if (isUnlocked) {
      // 解锁状态
      bg.fillStyle(0x1a1a1a, 1);
      bg.fillCircle(0, 0, radius);
      bg.lineStyle(3, COLORS.UI_PRIMARY, 1);
      bg.strokeCircle(0, 0, radius);
      
      // 关卡编号
      const levelNum = this.add.text(0, -5, `${level.id}`, {
        fontSize: '22px',
        fontFamily: 'Arial, sans-serif',
        fontStyle: 'bold',
        color: '#e8e8e8'
      }).setOrigin(0.5);
      btnContainer.add(levelNum);

      // 星级显示
      const starY = 18;
      const starSpacing = 14;
      const starRadius = 5;
      
      for (let s = 0; s < 3; s++) {
        const starX = (s - 1) * starSpacing;
        const starColor = s < progress.stars ? 0xc49a5c : 0x3a3a3a;
        this.drawSmallStar(bg, starX, starY, starRadius, starColor);
      }
      
      btnContainer.add(bg);

      // 交互区域
      const hitArea = this.add.circle(0, 0, radius, 0x000000, 0);
      hitArea.setInteractive({ useHandCursor: true });
      btnContainer.add(hitArea);

      // 交互效果
      hitArea.on('pointerover', () => {
        bg.clear();
        bg.fillStyle(0x242424, 1);
        bg.fillCircle(0, 0, radius);
        bg.lineStyle(4, 0xe8a878, 1);
        bg.strokeCircle(0, 0, radius);
        for (let s = 0; s < 3; s++) {
          const starX = (s - 1) * starSpacing;
          const starColor = s < progress.stars ? 0xc49a5c : 0x3a3a3a;
          this.drawSmallStar(bg, starX, starY, starRadius, starColor);
        }
      });

      hitArea.on('pointerout', () => {
        bg.clear();
        bg.fillStyle(0x1a1a1a, 1);
        bg.fillCircle(0, 0, radius);
        bg.lineStyle(3, COLORS.UI_PRIMARY, 1);
        bg.strokeCircle(0, 0, radius);
        for (let s = 0; s < 3; s++) {
          const starX = (s - 1) * starSpacing;
          const starColor = s < progress.stars ? 0xc49a5c : 0x3a3a3a;
          this.drawSmallStar(bg, starX, starY, starRadius, starColor);
        }
        btnContainer.setScale(1);
      });

      hitArea.on('pointerdown', () => {
        btnContainer.setScale(0.9);
      });

      hitArea.on('pointerup', () => {
        btnContainer.setScale(1);
        LevelManager.setCurrentLevel(globalIndex);
        this.scene.start('GameScene');
      });
    } else {
      // 锁定状态
      bg.fillStyle(0x1c1c1c, 0.5);
      bg.fillCircle(0, 0, radius);
      bg.lineStyle(2, 0x3a3a3a, 1);
      bg.strokeCircle(0, 0, radius);
      btnContainer.add(bg);

      // 锁图标
      this.drawLockIcon(btnContainer, 0, 0, 15);
    }
  }

  /**
   * 绘制小星星
   */
  drawSmallStar(graphics, cx, cy, radius, color) {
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
   * 绘制锁图标
   */
  drawLockIcon(container, x, y, size) {
    const graphics = this.add.graphics();
    
    // 锁身（圆角矩形）
    graphics.fillStyle(0x4a4a4a, 1);
    graphics.fillRoundedRect(x - size * 0.6, y - size * 0.2, size * 1.2, size * 1.0, 3);
    
    // 锁环（半圆弧）
    graphics.lineStyle(3, 0x4a4a4a, 1);
    graphics.beginPath();
    graphics.arc(x, y - size * 0.2, size * 0.4, Math.PI, 0, false);
    graphics.strokePath();
    
    // 锁孔
    graphics.fillStyle(0x1c1c1c, 1);
    graphics.fillCircle(x, y + size * 0.1, size * 0.15);
    
    container.add(graphics);
  }

  /**
   * 创建通用按钮
   */
  createButton(x, y, text, width, height, callback) {
    const container = this.add.container(x, y);

    // 按钮背景
    const bg = this.add.graphics();
    this.drawRoundedButton(bg, -width / 2, -height / 2, width, height, 8, 0x1a1a1a, COLORS.UI_PRIMARY, 2);
    container.add(bg);

    // 按钮文字
    const btnText = this.add.text(0, 0, text, {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      color: '#d4915e'
    }).setOrigin(0.5);
    container.add(btnText);

    // 交互区域
    const hitArea = this.add.rectangle(0, 0, width, height, 0x000000, 0);
    hitArea.setInteractive({ useHandCursor: true });
    container.add(hitArea);

    // 交互效果
    hitArea.on('pointerover', () => {
      bg.clear();
      this.drawRoundedButton(bg, -width / 2, -height / 2, width, height, 8, 0x242424, 0xe8a878, 3);
      btnText.setColor('#e8a878');
    });

    hitArea.on('pointerout', () => {
      bg.clear();
      this.drawRoundedButton(bg, -width / 2, -height / 2, width, height, 8, 0x1a1a1a, COLORS.UI_PRIMARY, 2);
      btnText.setColor('#d4915e');
      container.setScale(1);
    });

    hitArea.on('pointerdown', () => {
      container.setScale(0.95);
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
