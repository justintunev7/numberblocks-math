import Phaser from 'phaser';
import { BlockUnit } from './BlockUnit.js';
import { NUMBERBLOCK_DATA } from '../data/numberblockData.js';
import { BLOCK_SIZE } from '../config.js';

function toNumericColor(color) {
  if (typeof color === 'number') return color;
  return parseInt(color.replace('#', ''), 16);
}

export class Numberblock extends Phaser.GameObjects.Container {
  constructor(scene, x, y, number) {
    super(scene, x, y);

    this.number = number;
    this.blockSize = BLOCK_SIZE;
    this.blocks = [];
    this.faceGraphics = null;
    this.numberlingText = null;

    this.data_ = NUMBERBLOCK_DATA[number] || this.getFallbackData(number);

    this.build();

    scene.add.existing(this);
  }

  getFallbackData(n) {
    // Fallback for numbers > 10
    const colors = ['#FF4444', '#FF8833', '#FFDD00', '#44BB44', '#33AADD', '#4444BB', '#9944BB', '#DD44AA', '#888888', '#FFFFFF'];
    return {
      number: n,
      name: String(n),
      color: colors[(n - 1) % colors.length],
      eyeStyle: 'two round eyes',
      mouthStyle: 'smile',
      isSquare: false,
      squareDim: null,
      personality: 'A number full of potential',
    };
  }

  build() {
    const data = this.data_;
    const size = this.blockSize;

    const { cols, rows } = this.getLayout(this.number);
    this.layoutCols = cols;
    this.layoutRows = rows;
    this.buildGrid(data, size, cols, rows);

    this.drawFace();
    this.drawNumberling();
  }

  getLayout(n) {
    // Returns {cols, rows} for the best rectangular arrangement
    // Small numbers stack vertically, larger ones use wider rectangles
    const layouts = {
      1: { cols: 1, rows: 1 },
      2: { cols: 1, rows: 2 },
      3: { cols: 1, rows: 3 },
      4: { cols: 2, rows: 2 },
      5: { cols: 1, rows: 5 },
      6: { cols: 2, rows: 3 },
      7: { cols: 1, rows: 7 },  // Rainbow stays tall for visual identity
      8: { cols: 2, rows: 4 },
      9: { cols: 3, rows: 3 },
      10: { cols: 2, rows: 5 },
    };
    if (layouts[n]) return layouts[n];

    // For 11+, find the best rectangle with width >= 2
    // Prefer wider layouts that keep height manageable
    const cols = n <= 15 ? 3 : n <= 20 ? 4 : 5;
    const rows = Math.ceil(n / cols);
    return { cols, rows };
  }

  buildGrid(data, size, cols, rows) {
    const totalWidth = cols * size;
    const offsetX = -totalWidth / 2;

    let blockIndex = 0;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        if (blockIndex >= this.number) break;
        const color = this.getBlockColor(data, blockIndex);
        const blockX = offsetX + col * size;
        const blockY = -((row + 1) * size);

        const block = new BlockUnit(this.scene, blockX, blockY, color, size);
        this.scene.children.remove(block);
        this.add(block);
        this.blocks.push(block);
        blockIndex++;
      }
    }
  }

  getBlockColor(data, index) {
    if (Array.isArray(data.color)) {
      return data.color[index % data.color.length];
    }
    return data.color;
  }

  drawFace() {
    if (this.faceGraphics) {
      this.remove(this.faceGraphics, true);
      this.faceGraphics = null;
    }

    const gfx = this.scene.add.graphics();
    const size = this.blockSize;
    const topPos = this.getTopBlockLocalPosition();

    // Face is drawn relative to the top block's center
    const centerX = topPos.x + size / 2;
    const centerY = topPos.y + size / 2;

    const eyeStyle = this.data_.eyeStyle || 'two round eyes';
    const mouthStyle = this.data_.mouthStyle || 'smile';

    this.drawEyes(gfx, centerX, centerY, eyeStyle, size);
    this.drawMouth(gfx, centerX, centerY, mouthStyle, size);

    this.scene.children.remove(gfx);
    this.add(gfx);
    this.faceGraphics = gfx;
  }

  drawEyes(gfx, cx, cy, eyeStyle, size) {
    const eyeY = cy - size * 0.08;
    const spacing = size * 0.22;

    if (eyeStyle.includes('single') || eyeStyle === 'single large circle eye') {
      // Single large eye centered
      gfx.fillStyle(0xFFFFFF, 1);
      gfx.fillCircle(cx, eyeY, 8);
      gfx.fillStyle(0x000000, 1);
      gfx.fillCircle(cx, eyeY, 4);
    } else if (eyeStyle.includes('square')) {
      // Square eyes
      const eyeSize = 10;
      const pupilSize = 5;
      // Left eye
      gfx.fillStyle(0xFFFFFF, 1);
      gfx.fillRect(cx - spacing - eyeSize / 2, eyeY - eyeSize / 2, eyeSize, eyeSize);
      gfx.fillStyle(0x000000, 1);
      gfx.fillRect(cx - spacing - pupilSize / 2, eyeY - pupilSize / 2, pupilSize, pupilSize);
      // Right eye
      gfx.fillStyle(0xFFFFFF, 1);
      gfx.fillRect(cx + spacing - eyeSize / 2, eyeY - eyeSize / 2, eyeSize, eyeSize);
      gfx.fillStyle(0x000000, 1);
      gfx.fillRect(cx + spacing - pupilSize / 2, eyeY - pupilSize / 2, pupilSize, pupilSize);
    } else if (eyeStyle.includes('star')) {
      // Left eye as 5-pointed star, right eye round
      this.drawStar(gfx, cx - spacing, eyeY, 5, 7, 3.5, 0xFFFFFF);
      gfx.fillStyle(0x000000, 1);
      gfx.fillCircle(cx - spacing, eyeY, 2.5);
      // Right eye round
      gfx.fillStyle(0xFFFFFF, 1);
      gfx.fillCircle(cx + spacing, eyeY, 6);
      gfx.fillStyle(0x000000, 1);
      gfx.fillCircle(cx + spacing, eyeY, 3);
    } else if (eyeStyle.includes('lash')) {
      // Round eyes with lashes
      // Left eye
      gfx.fillStyle(0xFFFFFF, 1);
      gfx.fillCircle(cx - spacing, eyeY, 6);
      gfx.fillStyle(0x000000, 1);
      gfx.fillCircle(cx - spacing, eyeY, 3);
      // Left lashes
      gfx.lineStyle(1.5, 0x000000, 1);
      gfx.lineBetween(cx - spacing - 3, eyeY - 6, cx - spacing - 4, eyeY - 9);
      gfx.lineBetween(cx - spacing + 1, eyeY - 6, cx - spacing + 1, eyeY - 9);
      // Right eye
      gfx.fillStyle(0xFFFFFF, 1);
      gfx.fillCircle(cx + spacing, eyeY, 6);
      gfx.fillStyle(0x000000, 1);
      gfx.fillCircle(cx + spacing, eyeY, 3);
      // Right lashes
      gfx.lineBetween(cx + spacing - 1, eyeY - 6, cx + spacing - 1, eyeY - 9);
      gfx.lineBetween(cx + spacing + 3, eyeY - 6, cx + spacing + 4, eyeY - 9);
    } else {
      // Default: two round eyes
      // Left eye
      gfx.fillStyle(0xFFFFFF, 1);
      gfx.fillCircle(cx - spacing, eyeY, 6);
      gfx.fillStyle(0x000000, 1);
      gfx.fillCircle(cx - spacing, eyeY, 3);
      // Right eye
      gfx.fillStyle(0xFFFFFF, 1);
      gfx.fillCircle(cx + spacing, eyeY, 6);
      gfx.fillStyle(0x000000, 1);
      gfx.fillCircle(cx + spacing, eyeY, 3);
    }
  }

  drawStar(gfx, cx, cy, points, outerRadius, innerRadius, color) {
    gfx.fillStyle(color, 1);
    gfx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = (Math.PI / 2) * -1 + (Math.PI / points) * i;
      const px = cx + Math.cos(angle) * radius;
      const py = cy + Math.sin(angle) * radius;
      if (i === 0) {
        gfx.moveTo(px, py);
      } else {
        gfx.lineTo(px, py);
      }
    }
    gfx.closePath();
    gfx.fillPath();
  }

  drawMouth(gfx, cx, cy, mouthStyle, size) {
    const mouthY = cy + size * 0.18;

    gfx.lineStyle(2, 0x000000, 1);

    if (mouthStyle.includes('grin') || mouthStyle.includes('big smile')) {
      // Wide grin
      gfx.beginPath();
      gfx.arc(cx, mouthY - 3, 8, 0, Math.PI, false);
      gfx.strokePath();
    } else if (mouthStyle.includes('open')) {
      // Open smile (oval mouth)
      gfx.fillStyle(0x000000, 1);
      gfx.fillEllipse(cx, mouthY, 10, 7);
    } else if (mouthStyle.includes('serious') || mouthStyle.includes('sturdy')) {
      // Straight line mouth
      gfx.lineBetween(cx - 6, mouthY, cx + 6, mouthY);
    } else if (mouthStyle.includes('wonder')) {
      // Small 'o' mouth
      gfx.fillStyle(0x000000, 1);
      gfx.fillCircle(cx, mouthY, 4);
    } else if (mouthStyle.includes('playful')) {
      // Playful wavy mouth
      gfx.beginPath();
      gfx.arc(cx - 4, mouthY - 1, 4, 0, Math.PI, false);
      gfx.strokePath();
      gfx.beginPath();
      gfx.arc(cx + 4, mouthY - 1, 4, Math.PI, 0, false);
      gfx.strokePath();
    } else if (mouthStyle.includes('proud')) {
      // Proud confident smile
      gfx.beginPath();
      gfx.arc(cx, mouthY - 2, 7, 0.1, Math.PI - 0.1, false);
      gfx.strokePath();
    } else {
      // Default: small smile arc
      gfx.beginPath();
      gfx.arc(cx, mouthY - 2, 6, 0, Math.PI, false);
      gfx.strokePath();
    }
  }

  drawNumberling() {
    if (this.numberlingText) {
      this.remove(this.numberlingText, true);
      this.numberlingText = null;
    }

    const topPos = this.getTopBlockLocalPosition();
    const textX = topPos.x + this.blockSize / 2;
    const textY = topPos.y - 14;

    this.numberlingText = this.scene.add.text(textX, textY, this.number.toString(), {
      fontFamily: 'Arial, sans-serif',
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3,
    });
    this.numberlingText.setOrigin(0.5, 1);

    this.scene.children.remove(this.numberlingText);
    this.add(this.numberlingText);
  }

  getTopBlockLocalPosition() {
    // Returns the local position of the top-left corner of the top-center block
    const cols = this.layoutCols || 1;
    const rows = this.layoutRows || this.number;
    const totalWidth = cols * this.blockSize;
    const midCol = Math.floor(cols / 2);
    const offsetX = -totalWidth / 2;
    return {
      x: offsetX + midCol * this.blockSize,
      y: -(rows * this.blockSize),
    };
  }

  setNumber(n) {
    // Destroy all existing children
    this.destroyContents();

    this.number = n;
    this.data_ = NUMBERBLOCK_DATA[n] || this.getFallbackData(n);
    this.build();
  }

  destroyContents() {
    // Stop animations and destroy blocks
    for (const block of this.blocks) {
      block.stopIdleAnimation();
      this.remove(block, true);
    }
    this.blocks = [];

    if (this.faceGraphics) {
      this.remove(this.faceGraphics, true);
      this.faceGraphics = null;
    }

    if (this.numberlingText) {
      this.remove(this.numberlingText, true);
      this.numberlingText = null;
    }
  }

  getTopPosition() {
    const topLocal = this.getTopBlockLocalPosition();
    return {
      x: this.x + topLocal.x + this.blockSize / 2,
      y: this.y + topLocal.y,
    };
  }

  getBlockCount() {
    return this.blocks.length;
  }

  playIdleAnimation() {
    this.blocks.forEach((block, index) => {
      if (!this.scene) return;
      this.scene.time.delayedCall(index * 100, () => {
        if (block.scene) block.playIdleAnimation();
      });
    });
  }

  stopIdleAnimation() {
    this.blocks.forEach((block) => {
      block.stopIdleAnimation();
    });
  }

  addBlock() {
    this.destroyContents();
    this.number += 1;
    this.data_ = NUMBERBLOCK_DATA[this.number] || this.getFallbackData(this.number);
    this.build();
    return this.number;
  }

  removeBlock() {
    if (this.number <= 1) return this.number;

    this.destroyContents();
    this.number -= 1;
    this.data_ = NUMBERBLOCK_DATA[this.number] || this.getFallbackData(this.number);
    this.build();
    return this.number;
  }
}
