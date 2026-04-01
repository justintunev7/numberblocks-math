import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS } from '../config.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.add.text(cx, cy - 40, 'Loading...', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '28px',
      color: COLORS.text,
    }).setOrigin(0.5);

    const barBg = this.add.graphics();
    barBg.fillStyle(0x333333, 1);
    barBg.fillRoundedRect(cx - 150, cy, 300, 20, 10);

    const barFill = this.add.graphics();
    barFill.fillStyle(0xe94560, 1);
    barFill.fillRoundedRect(cx - 148, cy + 2, 296, 16, 8);
  }

  create() {
    this.scene.start('Menu');
  }
}
