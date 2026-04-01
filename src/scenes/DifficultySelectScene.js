import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS } from '../config.js';
import { LEVELS } from '../data/levelConfig.js';
import { animateButtonHover, animateFadeTransition } from '../utils/animations.js';
import audioManager from '../managers/AudioManager.js';
import progressManager from '../managers/ProgressManager.js';

export class DifficultySelectScene extends Phaser.Scene {
  constructor() {
    super('DifficultySelect');
  }

  init(data) {
    this.gameMode = data.mode;
  }

  create() {
    const cx = GAME_WIDTH / 2;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x16213e, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    this.add.text(cx, 50, 'Choose Difficulty', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '40px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    // Mode name subtitle
    const modeNames = {
      addition: 'Addition',
      subtraction: 'Subtraction',
      multiplication: 'Multiplication',
      division: 'Division',
      mixed: 'Mixed Challenge',
    };
    this.add.text(cx, 95, modeNames[this.gameMode] || this.gameMode, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '22px',
      color: '#888888',
    }).setOrigin(0.5);

    // Difficulty cards
    const cardW = 200;
    const cardH = 260;
    const gap = 30;
    const totalW = LEVELS.length * cardW + (LEVELS.length - 1) * gap;
    const startX = cx - totalW / 2 + cardW / 2;

    const levelColors = ['#44BB44', '#33AADD', '#FF8833', '#e94560'];

    LEVELS.forEach((level, i) => {
      const x = startX + i * (cardW + gap);
      const y = 310;
      const card = this.createLevelCard(x, y, cardW, cardH, level, i, levelColors[i]);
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
      this.scene.start('ModeSelect');
    });

    animateFadeTransition(this, 'out');
  }

  createLevelCard(x, y, w, h, level, index, color) {
    const container = this.add.container(x, y);
    const colorNum = parseInt(color.replace('#', ''), 16);

    const bg = this.add.graphics();
    bg.fillStyle(colorNum, 0.85);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
    bg.lineStyle(3, 0xffffff, 0.2);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);

    // Level number
    const levelNum = this.add.text(0, -80, `Level ${index + 1}`, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '16px',
      color: '#ffffff',
      alpha: 0.7,
    }).setOrigin(0.5);

    // Level name
    const name = this.add.text(0, -50, level.name, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '26px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    // Number range
    const range = this.add.text(0, -15, `Numbers ${level.minNumber}-${level.maxNumber}`, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '16px',
      color: '#ffffff',
      alpha: 0.8,
    }).setOrigin(0.5);

    // Description
    const desc = this.add.text(0, 15, level.description, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '13px',
      color: '#ffffff',
      alpha: 0.7,
      wordWrap: { width: w - 30 },
      align: 'center',
    }).setOrigin(0.5);

    // Star display - show progress
    const progress = progressManager.getProgress(this.gameMode, index);
    const starY = 65;
    const starTexts = [];
    for (let s = 0; s < 3; s++) {
      const starColor = s < (progress?.bestStars || 0) ? '#ffdd00' : '#444444';
      const star = this.add.text(-25 + s * 25, starY, '\u2605', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '22px',
        color: starColor,
      }).setOrigin(0.5);
      starTexts.push(star);
    }

    // Problems completed
    const completed = progress?.completed || 0;
    const completedText = this.add.text(0, 95, `${completed} completed`, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '12px',
      color: '#ffffff',
      alpha: 0.5,
    }).setOrigin(0.5);

    container.add([bg, levelNum, name, range, desc, ...starTexts, completedText]);
    container.setSize(w, h);
    container.setInteractive(
      new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h),
      Phaser.Geom.Rectangle.Contains,
    );
    container.on('pointerdown', () => {
      audioManager.playClick();
      this.scene.start('Game', { mode: this.gameMode, level: index });
    });

    return container;
  }
}
