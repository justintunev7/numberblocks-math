import Phaser from 'phaser';

function lightenColor(hex, percent) {
  const num = typeof hex === 'number' ? hex : parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, (num >> 16) + Math.round(255 * percent / 100));
  const g = Math.min(255, ((num >> 8) & 0x00FF) + Math.round(255 * percent / 100));
  const b = Math.min(255, (num & 0x0000FF) + Math.round(255 * percent / 100));
  return (r << 16) | (g << 8) | b;
}

function darkenColor(hex, percent) {
  const num = typeof hex === 'number' ? hex : parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, (num >> 16) - Math.round(255 * percent / 100));
  const g = Math.max(0, ((num >> 8) & 0x00FF) - Math.round(255 * percent / 100));
  const b = Math.max(0, (num & 0x0000FF) - Math.round(255 * percent / 100));
  return (r << 16) | (g << 8) | b;
}

function toNumericColor(color) {
  if (typeof color === 'number') return color;
  return parseInt(color.replace('#', ''), 16);
}

export class BlockUnit extends Phaser.GameObjects.Container {
  constructor(scene, x, y, color, size = 50) {
    super(scene, x, y);

    this.blockSize = size;
    this.blockColor = color;
    this.idleTween = null;

    this.graphics = this.createBlockGraphics(color);
    this.add(this.graphics);

    scene.add.existing(this);
  }

  createBlockGraphics(color) {
    const gfx = this.scene.add.graphics();
    const size = this.blockSize;
    const radius = 6;
    const baseColor = toNumericColor(color);

    // Main block fill
    gfx.fillStyle(baseColor, 1);
    gfx.fillRoundedRect(0, 0, size, size, radius);

    // Highlight strip across top 30% (white overlay with alpha)
    gfx.fillStyle(0xFFFFFF, 0.3);
    gfx.fillRoundedRect(0, 0, size, size * 0.3, { tl: radius, tr: radius, bl: 0, br: 0 });

    // Shadow strip across bottom 15% (black overlay with alpha)
    gfx.fillStyle(0x000000, 0.2);
    gfx.fillRoundedRect(0, size * 0.85, size, size * 0.15, { tl: 0, tr: 0, bl: radius, br: radius });

    // 1px stroke border slightly darker than base color
    const borderColor = darkenColor(baseColor, 15);
    gfx.lineStyle(1, borderColor, 1);
    gfx.strokeRoundedRect(0, 0, size, size, radius);

    return gfx;
  }

  setBlockColor(color) {
    this.blockColor = color;

    // Remove old graphics and redraw
    this.remove(this.graphics, true);
    this.graphics = this.createBlockGraphics(color);
    this.add(this.graphics);
  }

  playIdleAnimation() {
    if (!this.scene) return;
    if (this.idleTween) {
      this.idleTween.stop();
    }

    const randomOffset = Math.random() * 500;

    this.idleTween = this.scene.tweens.add({
      targets: this,
      y: this.y - 2,
      duration: 1500 + randomOffset,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  stopIdleAnimation() {
    if (this.idleTween) {
      this.idleTween.stop();
      this.idleTween = null;
    }
  }

  playPopAnimation(onComplete) {
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.3,
      scaleY: 1.3,
      duration: 150,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: this,
          scaleX: 0,
          scaleY: 0,
          alpha: 0,
          duration: 200,
          ease: 'Power2',
          onComplete: () => {
            if (onComplete) onComplete();
          },
        });
      },
    });
  }
}
