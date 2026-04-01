import Phaser from 'phaser';

export class StarDisplay extends Phaser.GameObjects.Container {
  constructor(scene, x, y, count = 0, maxStars = 3) {
    super(scene, x, y);
    this.starCount = count;
    this.maxStars = maxStars;
    this.starTexts = [];

    this.draw();
    scene.add.existing(this);
  }

  draw() {
    this.starTexts.forEach(s => s.destroy());
    this.starTexts = [];

    const spacing = 30;
    const startX = -(this.maxStars - 1) * spacing / 2;

    for (let i = 0; i < this.maxStars; i++) {
      const filled = i < this.starCount;
      const star = this.scene.add.text(startX + i * spacing, 0, '\u2605', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '26px',
        color: filled ? '#ffdd00' : '#444444',
      }).setOrigin(0.5);
      this.starTexts.push(star);
      this.add(star);
    }
  }

  setStars(count) {
    this.starCount = count;
    this.draw();
  }
}
