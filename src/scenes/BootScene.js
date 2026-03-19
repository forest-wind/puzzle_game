import Phaser from 'phaser';
import { generateAllTextures } from '../utils/TextureGenerator.js';

/**
 * 启动场景
 * 负责生成所有纹理资源，然后转场到主菜单
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create() {
    // 显示加载文字
    const loadingText = this.add.text(
      this.cameras.main.centerX,
      this.cameras.main.centerY,
      'Loading...',
      {
        fontSize: '32px',
        fontFamily: 'Arial, sans-serif',
        color: '#53d8fb'
      }
    ).setOrigin(0.5);

    // 生成所有纹理
    generateAllTextures(this);

    // 短暂延迟后转场到菜单
    this.time.delayedCall(500, () => {
      this.scene.start('MenuScene');
    });
  }

  /**
   * 场景关闭时清理所有元素
   */
  shutdown() {
    // 移除所有定时器
    this.time.removeAllEvents();
    // 清理所有子元素
    this.children.removeAll(true);
  }
}
