import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, BLOCK_SIZE } from '../config.js';
import { Numberblock } from '../objects/Numberblock.js';
import { AnswerButton } from '../objects/AnswerButton.js';
import { ProblemGenerator } from '../managers/ProblemGenerator.js';
import progressManager from '../managers/ProgressManager.js';
import audioManager from '../managers/AudioManager.js';
import { animateCelebration, animateShake, animateFadeTransition } from '../utils/animations.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  init(data) {
    this.gameMode = data.mode;
    this.levelIndex = data.level;
    this.problemCount = 0;
    this.totalProblems = 10;
    this.score = 0;
    this.stars = [];
    this.attempts = 0;
    this.currentProblem = null;
    this.answerButtons = [];
    this.numberblocks = [];
    this.isAnimating = false;
    this.subtractCount = 0;
    this.newUnlocks = [];
    this.newBadges = [];
  }

  create() {
    this.generator = new ProblemGenerator(this.gameMode, this.levelIndex);

    // Background
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x16213e, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // HUD
    this.createHUD();

    // Start first problem
    this.nextProblem();

    animateFadeTransition(this, 'out');
  }

  createHUD() {
    // Progress indicator
    this.progressText = this.add.text(GAME_WIDTH / 2, 25, '', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '18px',
      color: '#888888',
    }).setOrigin(0.5);

    // Score
    this.scoreText = this.add.text(GAME_WIDTH - 30, 25, 'Score: 0', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '18px',
      color: '#ffffff',
    }).setOrigin(1, 0.5);

    // Back button
    const backBtn = this.add.text(30, 25, '< Quit', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '18px',
      color: '#888888',
    }).setInteractive({ useHandCursor: true });
    backBtn.on('pointerdown', () => {
      audioManager.playClick();
      this.scene.start('ModeSelect');
    });

    // Progress bar
    this.progressBar = this.add.graphics();
    this.updateProgressBar();
  }

  updateProgressBar() {
    this.progressBar.clear();
    const barWidth = 300;
    const barHeight = 6;
    const x = GAME_WIDTH / 2 - barWidth / 2;
    const y = 45;

    // Background
    this.progressBar.fillStyle(0x333333, 1);
    this.progressBar.fillRoundedRect(x, y, barWidth, barHeight, 3);

    // Fill
    const fillWidth = (this.problemCount / this.totalProblems) * barWidth;
    if (fillWidth > 0) {
      this.progressBar.fillStyle(0xe94560, 1);
      this.progressBar.fillRoundedRect(x, y, fillWidth, barHeight, 3);
    }

    this.progressText.setText(`${this.problemCount} / ${this.totalProblems}`);
  }

  nextProblem() {
    if (this.problemCount >= this.totalProblems) {
      this.endRound();
      return;
    }

    // Clean up previous
    this.clearProblem();

    this.currentProblem = this.generator.generate();
    this.attempts = 0;
    this.subtractCount = 0;

    this.layoutProblem();
  }

  clearProblem() {
    this.numberblocks.forEach(nb => nb.destroy());
    this.numberblocks = [];
    this.answerButtons.forEach(ab => ab.destroy());
    this.answerButtons = [];
    if (this.operatorText) {
      this.operatorText.destroy();
      this.operatorText = null;
    }
    if (this.equalsText) {
      this.equalsText.destroy();
      this.equalsText = null;
    }
    if (this.questionText) {
      this.questionText.destroy();
      this.questionText = null;
    }
    if (this.instructionText) {
      this.instructionText.destroy();
      this.instructionText = null;
    }
    if (this.combineBtn) {
      this.combineBtn.destroy();
      this.combineBtn = null;
    }
  }

  layoutProblem() {
    const p = this.currentProblem;
    const cy = 300;

    switch (p.type) {
      case 'addition':
        this.layoutAddition(p, cy);
        break;
      case 'subtraction':
        this.layoutSubtraction(p, cy);
        break;
      case 'multiplication':
        this.layoutMultiplication(p, cy);
        break;
    }

    // Answer buttons at bottom
    this.createAnswerButtons(p.choices);
  }

  layoutAddition(p, cy) {
    const nbA = new Numberblock(this, GAME_WIDTH / 2 - 160, cy, p.a);
    const nbB = new Numberblock(this, GAME_WIDTH / 2 + 160, cy, p.b);
    this.numberblocks.push(nbA, nbB);

    this.operatorText = this.add.text(GAME_WIDTH / 2, cy - 40, '+', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '48px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    this.equalsText = this.add.text(GAME_WIDTH / 2 + 320, cy - 40, '= ?', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#ffdd00',
    }).setOrigin(0.5);
  }

  playCombineAnimation(p, onComplete) {
    // Animate nbB flying into nbA after correct answer
    const nbA = this.numberblocks[0];
    const nbB = this.numberblocks[1];
    if (!nbA || !nbB) { if (onComplete) onComplete(); return; }

    this.tweens.add({
      targets: nbB,
      x: nbA.x,
      y: nbA.y,
      alpha: 0,
      duration: 400,
      ease: 'Quad.easeIn',
      onComplete: () => {
        nbB.destroy();
        nbA.setNumber(p.answer);
        audioManager.playBlockStack(p.answer / 10 + 0.5);

        this.tweens.add({
          targets: nbA,
          scaleX: 1.15,
          scaleY: 1.15,
          duration: 150,
          yoyo: true,
          ease: 'Quad.easeOut',
          onComplete: () => { if (onComplete) onComplete(); },
        });
      },
    });
  }

  layoutSubtraction(p, cy) {
    const nb = new Numberblock(this, GAME_WIDTH / 2 - 100, cy, p.a);
    this.numberblocks.push(nb);

    this.operatorText = this.add.text(GAME_WIDTH / 2 + 30, cy - 40, `- ${p.b}`, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    this.equalsText = this.add.text(GAME_WIDTH / 2 + 200, cy - 40, '= ?', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#ffdd00',
    }).setOrigin(0.5);

    // Instruction
    this.instructionText = this.add.text(GAME_WIDTH / 2, 100, `Click ${p.b} block${p.b > 1 ? 's' : ''} to remove!`, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '22px',
      color: '#33AADD',
    }).setOrigin(0.5);

    // Make each block in the Numberblock clickable
    this.makeBlocksClickable(nb, p);
  }

  makeBlocksClickable(nb, p) {
    nb.blocks.forEach((block, i) => {
      block.setInteractive({
        hitArea: new Phaser.Geom.Rectangle(0, 0, BLOCK_SIZE, BLOCK_SIZE),
        hitAreaCallback: Phaser.Geom.Rectangle.Contains,
        useHandCursor: true,
      });

      block.on('pointerover', () => {
        if (this.subtractCount < p.b) {
          block.setScale(1.1);
        }
      });
      block.on('pointerout', () => {
        block.setScale(1.0);
      });
      block.on('pointerdown', () => {
        if (this.subtractCount >= p.b || this.isAnimating) return;
        this.subtractCount++;
        audioManager.playBlockStack(0.5);

        // Pop animation
        this.tweens.add({
          targets: block,
          scaleX: 1.3,
          scaleY: 1.3,
          alpha: 0,
          y: block.y - 60,
          duration: 300,
          ease: 'Quad.easeOut',
          onComplete: () => {
            block.setVisible(false);
          },
        });

        if (this.subtractCount >= p.b) {
          // All blocks removed — show result
          this.time.delayedCall(400, () => {
            nb.setNumber(p.answer);
            audioManager.playBlockStack(p.answer / 10 + 0.5);
            if (this.instructionText) {
              this.instructionText.setText('Now pick the answer!');
            }
          });
        }
      });
    });
  }

  layoutMultiplication(p, cy) {
    // Show p.b copies of the multiplicand (p.a)
    const spacing = 80;
    const totalW = (p.b - 1) * spacing;
    const startX = GAME_WIDTH / 2 - totalW / 2;

    for (let i = 0; i < p.b; i++) {
      const nb = new Numberblock(this, startX + i * spacing, cy, p.a);
      nb.setScale(0.7);
      this.numberblocks.push(nb);

      // Stagger entrance
      nb.setAlpha(0);
      this.tweens.add({
        targets: nb,
        alpha: 1,
        y: cy,
        duration: 300,
        delay: i * 200,
        ease: 'Bounce.easeOut',
      });
    }

    this.operatorText = this.add.text(GAME_WIDTH / 2, 100, `${p.a} \u00d7 ${p.b} = ?`, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);
  }

  createAnswerButtons(choices) {
    const y = GAME_HEIGHT - 100;
    const spacing = 160;
    const totalW = (choices.length - 1) * spacing;
    const startX = GAME_WIDTH / 2 - totalW / 2;

    choices.forEach((choice, i) => {
      const btn = new AnswerButton(this, startX + i * spacing, y, choice, () => {
        this.checkAnswer(choice, btn);
      });
      this.answerButtons.push(btn);
    });
  }

  checkAnswer(chosen, btn) {
    if (this.isAnimating) return;
    this.attempts++;

    if (chosen === this.currentProblem.answer) {
      // Correct!
      audioManager.playCorrect();
      this.isAnimating = true;

      // Calculate stars
      let earnedStars = 3;
      if (this.attempts === 2) earnedStars = 2;
      if (this.attempts >= 3) earnedStars = 1;
      this.stars.push(earnedStars);

      this.score += earnedStars * 10;
      this.scoreText.setText(`Score: ${this.score}`);

      progressManager.updateStreak(true);
      const { newBadges, newUnlocks } = progressManager.recordResult(this.gameMode, this.levelIndex, earnedStars);
      this.newBadges.push(...newBadges);
      this.newUnlocks.push(...newUnlocks);

      // Celebration
      btn.showCorrect();
      animateCelebration(this, btn.x, btn.y);

      // Show star feedback
      this.showStarFeedback(earnedStars, btn.x, btn.y - 60);

      this.problemCount++;
      this.updateProgressBar();

      // For addition, play combine animation before advancing
      if (this.currentProblem.type === 'addition') {
        this.time.delayedCall(500, () => {
          this.playCombineAnimation(this.currentProblem, () => {
            this.time.delayedCall(600, () => {
              this.isAnimating = false;
              this.nextProblem();
            });
          });
        });
      } else {
        this.time.delayedCall(1200, () => {
          this.isAnimating = false;
          this.nextProblem();
        });
      }
    } else {
      // Wrong
      audioManager.playWrong();
      progressManager.updateStreak(false);
      btn.showWrong();
      animateShake(this, btn);
    }
  }

  showStarFeedback(count, x, y) {
    for (let i = 0; i < count; i++) {
      const star = this.add.text(x - (count - 1) * 12 + i * 24, y, '\u2605', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '28px',
        color: '#ffdd00',
      }).setOrigin(0.5);

      star.setAlpha(0);
      star.setScale(0);
      this.tweens.add({
        targets: star,
        alpha: 1,
        scale: 1,
        duration: 300,
        delay: i * 100,
        ease: 'Back.easeOut',
        onComplete: () => {
          this.tweens.add({
            targets: star,
            alpha: 0,
            y: y - 30,
            duration: 400,
            delay: 400,
            onComplete: () => star.destroy(),
          });
        },
      });
    }
  }

  createActionButton(x, y, label, onClick) {
    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    const w = 180;
    const h = 50;
    bg.fillStyle(0xe94560, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    bg.lineStyle(2, 0xffffff, 0.3);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);

    const text = this.add.text(0, 0, label, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '22px',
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

  endRound() {
    const totalStars = this.stars.reduce((sum, s) => sum + s, 0);
    const maxStars = this.totalProblems * 3;
    const avgStars = Math.round(totalStars / this.totalProblems);

    this.scene.start('Result', {
      mode: this.gameMode,
      level: this.levelIndex,
      score: this.score,
      stars: this.stars,
      totalStars,
      maxStars,
      avgStars,
      problemCount: this.totalProblems,
      newUnlocks: this.newUnlocks,
      newBadges: this.newBadges,
    });
  }
}
