import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';

import { MenuScene } from './scenes/MenuScene.js';
import { ModeSelectScene } from './scenes/ModeSelectScene.js';
import { DifficultySelectScene } from './scenes/DifficultySelectScene.js';
import { GameScene } from './scenes/GameScene.js';
import { ResultScene } from './scenes/ResultScene.js';
import { CollectionScene } from './scenes/CollectionScene.js';
import { BlockBuilderScene } from './scenes/BlockBuilderScene.js';
import { GAME_WIDTH, GAME_HEIGHT } from './config.js';

const config = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: 'game',
  backgroundColor: '#1a1a2e',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [
    BootScene,
    MenuScene,
    ModeSelectScene,
    DifficultySelectScene,
    GameScene,
    BlockBuilderScene,
    ResultScene,
    CollectionScene,
  ],
};

new Phaser.Game(config);
