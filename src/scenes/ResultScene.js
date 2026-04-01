import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS } from '../config.js';
import { animateButtonHover, animateFadeTransition } from '../utils/animations.js';
import audioManager from '../managers/AudioManager.js';
import progressManager from '../managers/ProgressManager.js';

export class ResultScene extends Phaser.Scene {
  constructor() {
    super('Result');
  }

  init(data) {
    this.gameMode = data.mode;
    this.levelIndex = data.level;
    this.score = data.score;
    this.roundStars = data.stars;
    this.totalStars = data.totalStars;
    this.maxStars = data.maxStars;
    this.avgStars = data.avgStars;
    this.problemCount = data.problemCount;
    this.newUnlocks = data.newUnlocks || [];
    this.newBadges = data.newBadges || [];
  }

  create() {
    const cx = GAME_WIDTH / 2;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x16213e, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Title
    const titleText = this.avgStars >= 3 ? 'Perfect!' :
                       this.avgStars >= 2 ? 'Great Job!' : 'Good Try!';
    this.add.text(cx, 80, titleText, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '52px',
      fontStyle: 'bold',
      color: '#ffdd00',
      stroke: '#333333',
      strokeThickness: 4,
    }).setOrigin(0.5);

    // Score
    this.add.text(cx, 150, `Score: ${this.score}`, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '28px',
      color: '#ffffff',
    }).setOrigin(0.5);

    // Stars display
    this.add.text(cx, 200, `${this.totalStars} / ${this.maxStars} Stars`, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '22px',
      color: '#888888',
    }).setOrigin(0.5);

    // Big star rating
    const starSize = 50;
    for (let i = 0; i < 3; i++) {
      const filled = i < this.avgStars;
      const star = this.add.text(cx - 60 + i * 60, 270, '\u2605', {
        fontFamily: 'Arial, sans-serif',
        fontSize: `${starSize}px`,
        color: filled ? '#ffdd00' : '#444444',
      }).setOrigin(0.5);

      if (filled) {
        star.setScale(0);
        this.tweens.add({
          targets: star,
          scale: 1,
          duration: 400,
          delay: i * 200,
          ease: 'Back.easeOut',
        });
      }
    }

    // Per-problem star breakdown
    const breakdownY = 360;
    this.add.text(cx, breakdownY - 25, 'Problem breakdown:', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '16px',
      color: '#888888',
    }).setOrigin(0.5);

    const cols = Math.min(this.problemCount, 10);
    const bSpacing = 50;
    const bStartX = cx - (cols - 1) * bSpacing / 2;

    this.roundStars.forEach((s, i) => {
      const x = bStartX + i * bSpacing;
      for (let j = 0; j < 3; j++) {
        this.add.text(x, breakdownY + j * 18, '\u2605', {
          fontFamily: 'Arial, sans-serif',
          fontSize: '14px',
          color: j < s ? '#ffdd00' : '#333333',
        }).setOrigin(0.5);
      }
    });

    // Show unlocks/badges earned during the round
    const newUnlocks = this.newUnlocks;
    const newBadges = this.newBadges;

    if (newUnlocks.length > 0 || newBadges.length > 0) {
      let unlockY = 470;
      if (newUnlocks.length > 0) {
        audioManager.playUnlock();
        this.add.text(cx, unlockY, `New character unlocked: ${newUnlocks.join(', ')}!`, {
          fontFamily: 'Arial, sans-serif',
          fontSize: '22px',
          fontStyle: 'bold',
          color: '#44bb44',
        }).setOrigin(0.5);
        unlockY += 35;
      }
      if (newBadges.length > 0) {
        audioManager.playStar();
        this.add.text(cx, unlockY, `Badge earned: ${newBadges.join(', ')}!`, {
          fontFamily: 'Arial, sans-serif',
          fontSize: '20px',
          fontStyle: 'bold',
          color: '#33AADD',
        }).setOrigin(0.5);
      }
    }

    // Buttons
    const playAgainBtn = this.createButton(cx - 120, GAME_HEIGHT - 80, 'Play Again', '#44BB44', () => {
      audioManager.playClick();
      this.scene.start('Game', { mode: this.gameMode, level: this.levelIndex });
    });
    animateButtonHover(this, playAgainBtn);

    const menuBtn = this.createButton(cx + 120, GAME_HEIGHT - 80, 'Menu', '#4444BB', () => {
      audioManager.playClick();
      this.scene.start('ModeSelect');
    });
    animateButtonHover(this, menuBtn);

    animateFadeTransition(this, 'out');
  }

  createButton(x, y, label, color, onClick) {
    const container = this.add.container(x, y);
    const w = 180;
    const h = 50;
    const colorNum = parseInt(color.replace('#', ''), 16);

    const bg = this.add.graphics();
    bg.fillStyle(colorNum, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    bg.lineStyle(2, 0xffffff, 0.3);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);

    const text = this.add.text(0, 0, label, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    container.add([bg, text]);
    container.setSize(w, h);
    container.setInteractive(
      new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h),
      Phaser.Geom.Rectangle.Contains,
    );
    container.on('pointerdown', onClick);

    return container;
  }
}
