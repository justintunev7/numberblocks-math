import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, BLOCK_SIZE } from '../config.js';
import { Numberblock } from '../objects/Numberblock.js';
import { animateButtonHover, animateFadeTransition } from '../utils/animations.js';
import audioManager from '../managers/AudioManager.js';

export class BlockBuilderScene extends Phaser.Scene {
  constructor() {
    super('BlockBuilder');
  }

  create() {
    this.currentNumber = 1;

    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x16213e, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Title
    this.add.text(GAME_WIDTH / 2, 40, 'Block Builder', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '36px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 75, 'Build numbers block by block!', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '18px',
      color: '#888888',
    }).setOrigin(0.5);

    // Numberblock display
    this.numberblock = new Numberblock(this, GAME_WIDTH / 2, 450, this.currentNumber);
    this.numberblock.playIdleAnimation();

    // Number name display
    const names = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
    this.nameText = this.add.text(GAME_WIDTH / 2, 520, names[this.currentNumber] || this.currentNumber.toString(), {
      fontFamily: 'Arial, sans-serif',
      fontSize: '32px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    // Plus button
    const plusBtn = this.createCircleButton(GAME_WIDTH / 2 + 150, 450, '+', '#44BB44', () => {
      if (this.currentNumber < 10) {
        this.currentNumber++;
        this.updateDisplay();
        audioManager.playBlockStack(this.currentNumber / 10 + 0.5);
      }
    });
    animateButtonHover(this, plusBtn);

    // Minus button
    const minusBtn = this.createCircleButton(GAME_WIDTH / 2 - 150, 450, '-', '#e94560', () => {
      if (this.currentNumber > 1) {
        this.currentNumber--;
        this.updateDisplay();
        audioManager.playBlockStack(0.5);
      }
    });
    animateButtonHover(this, minusBtn);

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

  createCircleButton(x, y, label, color, onClick) {
    const container = this.add.container(x, y);
    const radius = 35;
    const colorNum = parseInt(color.replace('#', ''), 16);

    const bg = this.add.graphics();
    bg.fillStyle(colorNum, 1);
    bg.fillCircle(0, 0, radius);
    bg.lineStyle(3, 0xffffff, 0.3);
    bg.strokeCircle(0, 0, radius);

    const text = this.add.text(0, 0, label, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '36px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    container.add([bg, text]);
    container.setSize(radius * 2, radius * 2);
    container.setInteractive(
      new Phaser.Geom.Rectangle(-radius, -radius, radius * 2, radius * 2),
      Phaser.Geom.Rectangle.Contains,
    );
    container.on('pointerdown', onClick);

    return container;
  }

  updateDisplay() {
    this.numberblock.setNumber(this.currentNumber);
    this.numberblock.playIdleAnimation();

    const names = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
    this.nameText.setText(names[this.currentNumber] || this.currentNumber.toString());

    // Bounce effect
    this.tweens.add({
      targets: this.numberblock,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 100,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }
}
