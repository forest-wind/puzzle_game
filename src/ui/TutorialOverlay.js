import { COLORS } from '../constants.js';

/**
 * 教学提示覆盖层 - 显示关卡教学提示
 * 半透明遮罩 + 文字提示框，点击任意处关闭
 */
export default class TutorialOverlay {
  /**
   * @param {Phaser.Scene} scene - Phaser 场景实例
   * @param {string} text - 提示文字
   */
  constructor(scene, text) {
    this.scene = scene;
    this.text = text;
    this.container = null;
    this.onCloseCallback = null;
  }

  /**
   * 显示教学提示
   */
  show() {
    const { width, height } = this.scene.cameras.main;

    // 主容器
    this.container = this.scene.add.container(0, 0);
    this.container.setDepth(200);

    // 半透明黑色遮罩
    const overlay = this.scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);
    overlay.setInteractive();
    this.container.add(overlay);

    // 文字框背景
    const boxWidth = Math.min(500, width - 80);
    const boxPadding = 30;
    const boxX = width / 2;
    const boxY = height / 2;

    // 先创建文字以获取高度
    const tutorialText = this.scene.add.text(boxX, boxY - 20, this.text, {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#e8e8e8',
      align: 'center',
      wordWrap: { width: boxWidth - boxPadding * 2 },
      lineSpacing: 8
    }).setOrigin(0.5);

    const textHeight = tutorialText.height;
    const boxHeight = textHeight + boxPadding * 2 + 40; // 额外空间给"点击继续"

    // 背景框
    const box = this.scene.add.graphics();
    box.fillStyle(0x242424, 0.95);
    box.fillRoundedRect(boxX - boxWidth / 2, boxY - boxHeight / 2, boxWidth, boxHeight, 12);
    box.lineStyle(3, COLORS.UI_PRIMARY, 1);
    box.strokeRoundedRect(boxX - boxWidth / 2, boxY - boxHeight / 2, boxWidth, boxHeight, 12);
    this.container.add(box);

    // 调整文字位置
    tutorialText.setY(boxY - 10);
    this.container.add(tutorialText);

    // "点击继续" 小字
    const continueText = this.scene.add.text(boxX, boxY + textHeight / 2 + 25, '点击任意处继续', {
      fontSize: '14px',
      fontFamily: 'Arial, sans-serif',
      color: '#808080'
    }).setOrigin(0.5);
    this.container.add(continueText);

    // 闪烁效果
    this.scene.tweens.add({
      targets: continueText,
      alpha: 0.4,
      duration: 800,
      yoyo: true,
      repeat: -1
    });

    // 进入动画
    this.container.setAlpha(0);
    this.scene.tweens.add({
      targets: this.container,
      alpha: 1,
      duration: 300,
      ease: 'Power2'
    });

    // 点击关闭
    overlay.on('pointerdown', () => {
      this.close();
    });
  }

  /**
   * 关闭提示
   */
  close() {
    if (!this.container) return;

    this.scene.tweens.add({
      targets: this.container,
      alpha: 0,
      duration: 200,
      ease: 'Power2',
      onComplete: () => {
        this.destroy();
        if (this.onCloseCallback) {
          this.onCloseCallback();
        }
      }
    });
  }

  /**
   * 设置关闭回调
   * @param {Function} callback - 关闭时的回调函数
   */
  onClose(callback) {
    this.onCloseCallback = callback;
  }

  /**
   * 销毁
   */
  destroy() {
    if (this.container) {
      this.container.destroy();
      this.container = null;
    }
  }
}
