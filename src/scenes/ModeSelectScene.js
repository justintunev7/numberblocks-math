import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS } from '../config.js';
import { GAME_MODES } from '../data/levelConfig.js';
import { animateButtonHover, animateFadeTransition } from '../utils/animations.js';
import audioManager from '../managers/AudioManager.js';

export class ModeSelectScene extends Phaser.Scene {
  constructor() {
    super('ModeSelect');
  }

  create() {
    const cx = GAME_WIDTH / 2;

    // Background
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x16213e, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Title
    this.add.text(cx, 50, 'Choose a Mode', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '40px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    // Mode cards in 2x3 grid
    const cols = 3;
    const cardW = 260;
    const cardH = 180;
    const gapX = 30;
    const gapY = 30;
    const totalW = cols * cardW + (cols - 1) * gapX;
    const startX = cx - totalW / 2 + cardW / 2;
    const startY = 160;

    GAME_MODES.forEach((mode, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = startX + col * (cardW + gapX);
      const y = startY + row * (cardH + gapY);

      const card = this.createModeCard(x, y, cardW, cardH, mode);
      animateButtonHover(this, card);
    });

    // Back button
    const backBtn = this.add.text(50, GAME_HEIGHT - 40, '< Back', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '22px',
      color: '#888888',
    }).setOrigin(0, 0.5).setInteractive({ useHandCursor: true });
    backBtn.on('pointerdown', () => {
      audioManager.playClick();
      this.scene.start('Menu');
    });

    animateFadeTransition(this, 'out');
  }

  createModeCard(x, y, w, h, mode) {
    const container = this.add.container(x, y);

    const colorNum = parseInt(mode.color.replace('#', ''), 16);

    // Card background
    const bg = this.add.graphics();
    bg.fillStyle(colorNum, 0.85);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
    bg.lineStyle(3, 0xffffff, 0.25);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);

    // Icon symbol
    const iconMap = {
      build: '+/-',
      plus: '+',
      minus: '-',
      times: '\u00d7',
      divide: '\u00f7',
      star: '\u2605',
    };
    const icon = this.add.text(0, -30, iconMap[mode.icon] || '?', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    // Mode name
    const name = this.add.text(0, 20, mode.name, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    // Description
    const desc = this.add.text(0, 50, mode.description, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '14px',
      color: '#ffffff',
      alpha: 0.8,
    }).setOrigin(0.5);

    container.add([bg, icon, name, desc]);
    container.setSize(w, h);
    container.setInteractive(
      new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h),
      Phaser.Geom.Rectangle.Contains,
    );
    container.on('pointerdown', () => {
      audioManager.playClick();
      if (mode.id === 'builder') {
        this.scene.start('BlockBuilder');
      } else {
        this.scene.start('DifficultySelect', { mode: mode.id });
      }
    });

    return container;
  }
}
