import Phaser from 'phaser';
import { BLOCK_SIZE } from '../config.js';
import { Numberblock } from './Numberblock.js';
import { animateButtonHover } from '../utils/animations.js';

export class AnswerButton extends Phaser.GameObjects.Container {
  constructor(scene, x, y, number, onClick) {
    super(scene, x, y);
    this.number = number;
    this.answered = false;

    const btnW = 120;
    const btnH = 120;

    // Background card
    this.bg = scene.add.graphics();
    this.bg.fillStyle(0x16213e, 1);
    this.bg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 14);
    this.bg.lineStyle(3, 0x444444, 1);
    this.bg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 14);
    this.add(this.bg);

    // Mini Numberblock preview
    const nb = new Numberblock(scene, 0, 20, number);
    const maxBlockHeight = number * BLOCK_SIZE;
    const scale = Math.min(0.45, 80 / maxBlockHeight);
    nb.setScale(scale);
    this.add(nb);

    // Number label
    this.label = scene.add.text(0, 48, number.toString(), {
      fontFamily: 'Arial, sans-serif',
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);
    this.add(this.label);

    this.setSize(btnW, btnH);
    this.setInteractive(
      new Phaser.Geom.Rectangle(-btnW / 2, -btnH / 2, btnW, btnH),
      Phaser.Geom.Rectangle.Contains,
    );
    this.on('pointerdown', () => {
      if (!this.answered) {
        onClick();
      }
    });

    animateButtonHover(scene, this);
    scene.add.existing(this);
  }

  showCorrect() {
    this.answered = true;
    this.bg.clear();
    this.bg.fillStyle(0x44bb44, 1);
    this.bg.fillRoundedRect(-60, -60, 120, 120, 14);
    this.bg.lineStyle(3, 0xffffff, 0.5);
    this.bg.strokeRoundedRect(-60, -60, 120, 120, 14);
  }

  showWrong() {
    this.answered = true;
    this.bg.clear();
    this.bg.fillStyle(0x333333, 0.5);
    this.bg.fillRoundedRect(-60, -60, 120, 120, 14);
    this.setAlpha(0.4);
    this.disableInteractive();
  }
}
