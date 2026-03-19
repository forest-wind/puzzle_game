import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { LevelSelectScene } from './scenes/LevelSelectScene.js';
import { GameScene } from './scenes/GameScene.js';
import { LevelCompleteScene } from './scenes/LevelCompleteScene.js';

// Phaser 游戏配置
const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: 'game-container',
  backgroundColor: '#1c1c1c',
  render: {
    antialias: true,
    roundPixels: true,
    transparent: false
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  resolution: window.devicePixelRatio || 1,
  scene: [
    BootScene,
    MenuScene,
    LevelSelectScene,
    GameScene,
    LevelCompleteScene
  ]
};

// 创建游戏实例
const game = new Phaser.Game(config);

export default game;
