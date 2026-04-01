import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, BLOCK_SIZE } from '../config.js';
import { Numberblock } from '../objects/Numberblock.js';
import { animateButtonHover, animateFadeTransition } from '../utils/animations.js';
import audioManager from '../managers/AudioManager.js';
import progressManager from '../managers/ProgressManager.js';

export class CollectionScene extends Phaser.Scene {
  constructor() {
    super('Collection');
  }

  create() {
    const cx = GAME_WIDTH / 2;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x16213e, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    this.add.text(cx, 40, 'My Collection', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '36px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    const unlocked = progressManager.getUnlockedNumbers();

    // Display Numberblocks in a row
    const cols = 5;
    const spacing = 100;
    const startX = cx - (cols - 1) * spacing / 2;
    const row1Y = 230;
    const row2Y = 480;

    for (let n = 1; n <= 10; n++) {
      const col = (n - 1) % cols;
      const row = Math.floor((n - 1) / cols);
      const x = startX + col * spacing;
      const y = row === 0 ? row1Y : row2Y;
      const isUnlocked = unlocked.includes(n);

      if (isUnlocked) {
        const nb = new Numberblock(this, x, y, n);
        nb.setScale(0.6);

        // Click to animate
        const hitW = 60;
        const hitH = n * BLOCK_SIZE * 0.6 + 30;
        nb.setInteractive({
          hitArea: new Phaser.Geom.Rectangle(-hitW / 2, -hitH, hitW, hitH),
          hitAreaCallback: Phaser.Geom.Rectangle.Contains,
          useHandCursor: true,
        });
        nb.on('pointerdown', () => {
          audioManager.playBlockStack(n / 10 + 0.5);
          this.tweens.add({
            targets: nb,
            scaleX: 0.75,
            scaleY: 0.75,
            duration: 150,
            yoyo: true,
            ease: 'Quad.easeOut',
          });
        });
      } else {
        // Locked - show silhouette
        const lockBg = this.add.graphics();
        lockBg.fillStyle(0x333333, 0.5);
        lockBg.fillRoundedRect(x - 25, y - n * BLOCK_SIZE * 0.6 - 15, 50, n * BLOCK_SIZE * 0.6 + 15, 8);

        this.add.text(x, y - 20, '?', {
          fontFamily: 'Arial, sans-serif',
          fontSize: '32px',
          color: '#555555',
        }).setOrigin(0.5);
      }

      // Number label below
      this.add.text(x, y + 25, n.toString(), {
        fontFamily: 'Arial, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: isUnlocked ? '#ffffff' : '#555555',
      }).setOrigin(0.5);
    }

    // Badges section
    this.add.text(cx, row2Y + 100, 'Badges', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    const badges = progressManager.getBadges();
    const allBadges = [
      { id: 'first_perfect', name: 'First Perfect', icon: '\u2605' },
      { id: 'addition_master', name: 'Addition Master', icon: '+' },
      { id: 'subtraction_master', name: 'Subtraction Master', icon: '-' },
      { id: 'multiplication_master', name: 'Multiplication Master', icon: '\u00d7' },
      { id: 'streak_5', name: '5 Streak', icon: '5' },
      { id: 'streak_10', name: '10 Streak', icon: '10' },
      { id: 'streak_25', name: '25 Streak', icon: '25' },
      { id: 'all_numbers', name: 'All Numbers', icon: '\u221e' },
      { id: 'century', name: 'Century', icon: '100' },
    ];

    const badgeSpacing = 80;
    const badgeCols = Math.min(allBadges.length, 8);
    const badgeStartX = cx - (badgeCols - 1) * badgeSpacing / 2;
    const badgeY = row2Y + 150;

    allBadges.forEach((badge, i) => {
      const col = i % badgeCols;
      const row = Math.floor(i / badgeCols);
      const bx = badgeStartX + col * badgeSpacing;
      const by = badgeY + row * 70;
      const earned = badges.includes(badge.id);

      // Badge circle
      const circle = this.add.graphics();
      circle.fillStyle(earned ? 0xffdd00 : 0x333333, earned ? 1 : 0.5);
      circle.fillCircle(bx, by, 22);

      this.add.text(bx, by, badge.icon, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: earned ? '#333333' : '#555555',
      }).setOrigin(0.5);

      this.add.text(bx, by + 30, badge.name, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '9px',
        color: earned ? '#ffffff' : '#555555',
      }).setOrigin(0.5);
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
}
