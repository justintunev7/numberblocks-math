import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT, COLORS, BLOCK_SIZE } from '../config.js';
import { Numberblock } from '../objects/Numberblock.js';
import { animateButtonHover, animateFadeTransition } from '../utils/animations.js';
import audioManager from '../managers/AudioManager.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    const cx = GAME_WIDTH / 2;

    // Background gradient effect
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x16213e, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Title
    this.add.text(cx, 100, 'NUMBERBLOCKS', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '64px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#e94560',
      strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(cx, 165, 'MATH GAME', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '36px',
      fontStyle: 'bold',
      color: '#ffdd00',
      stroke: '#333333',
      strokeThickness: 4,
    }).setOrigin(0.5);

    // Decorative Numberblocks across the middle
    const decorNumbers = [1, 3, 5, 2, 4];
    const startX = cx - (decorNumbers.length - 1) * 90 / 2;
    decorNumbers.forEach((n, i) => {
      const nb = new Numberblock(this, startX + i * 90, 380, n);
      nb.setScale(0.8);
      nb.playIdleAnimation();
    });

    // Play button
    const playBtn = this.createButton(cx, 520, 'PLAY!', COLORS.accent, () => {
      audioManager.ensureContext();
      audioManager.playClick();
      this.scene.start('ModeSelect');
    });
    animateButtonHover(this, playBtn);

    // Collection button
    const collBtn = this.createButton(cx, 600, 'Collection', '#4444BB', () => {
      audioManager.playClick();
      this.scene.start('Collection');
    });
    collBtn.setScale(0.8);
    animateButtonHover(this, collBtn);

    // Settings button (small)
    const settingsText = this.add.text(GAME_WIDTH - 20, GAME_HEIGHT - 20, 'Settings', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '18px',
      color: '#888888',
    }).setOrigin(1, 1).setInteractive({ useHandCursor: true });
    settingsText.on('pointerdown', () => this.showSettings());

    // Fade in
    animateFadeTransition(this, 'out');
  }

  createButton(x, y, label, color, onClick) {
    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    const width = 260;
    const height = 60;
    const colorNum = parseInt(color.replace('#', ''), 16);
    bg.fillStyle(colorNum, 1);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, 16);
    // Border
    bg.lineStyle(3, 0xffffff, 0.3);
    bg.strokeRoundedRect(-width / 2, -height / 2, width, height, 16);

    const text = this.add.text(0, 0, label, {
      fontFamily: 'Arial, sans-serif',
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);

    container.add([bg, text]);
    container.setSize(width, height);
    container.setInteractive(
      new Phaser.Geom.Rectangle(-width / 2, -height / 2, width, height),
      Phaser.Geom.Rectangle.Contains,
    );
    container.on('pointerdown', onClick);

    return container;
  }

  showSettings() {
    audioManager.playClick();
    // Simple settings overlay
    const overlay = this.add.container(0, 0);
    overlay.setDepth(100);

    const dimBg = this.add.graphics();
    dimBg.fillStyle(0x000000, 0.7);
    dimBg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    overlay.add(dimBg);

    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    const panel = this.add.graphics();
    panel.fillStyle(0x16213e, 1);
    panel.fillRoundedRect(cx - 200, cy - 150, 400, 300, 20);
    panel.lineStyle(2, 0xe94560, 1);
    panel.strokeRoundedRect(cx - 200, cy - 150, 400, 300, 20);
    overlay.add(panel);

    const settingsTitle = this.add.text(cx, cy - 120, 'Settings', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '32px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);
    overlay.add(settingsTitle);

    // Music toggle
    const musicLabel = this.add.text(cx - 80, cy - 50, 'Music:', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '22px',
      color: '#ffffff',
    }).setOrigin(0, 0.5);
    overlay.add(musicLabel);

    const musicToggle = this.add.text(cx + 80, cy - 50, audioManager.musicOn ? 'ON' : 'OFF', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '22px',
      fontStyle: 'bold',
      color: audioManager.musicOn ? '#44bb44' : '#dd4444',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    musicToggle.on('pointerdown', () => {
      audioManager.setMusicEnabled(!audioManager.musicOn);
      musicToggle.setText(audioManager.musicOn ? 'ON' : 'OFF');
      musicToggle.setColor(audioManager.musicOn ? '#44bb44' : '#dd4444');
    });
    overlay.add(musicToggle);

    // Sound toggle
    const soundLabel = this.add.text(cx - 80, cy, 'Sound:', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '22px',
      color: '#ffffff',
    }).setOrigin(0, 0.5);
    overlay.add(soundLabel);

    const soundToggle = this.add.text(cx + 80, cy, audioManager.soundOn ? 'ON' : 'OFF', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '22px',
      fontStyle: 'bold',
      color: audioManager.soundOn ? '#44bb44' : '#dd4444',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    soundToggle.on('pointerdown', () => {
      audioManager.setSoundEnabled(!audioManager.soundOn);
      soundToggle.setText(audioManager.soundOn ? 'ON' : 'OFF');
      soundToggle.setColor(audioManager.soundOn ? '#44bb44' : '#dd4444');
    });
    overlay.add(soundToggle);

    // Close button
    const closeBtn = this.add.text(cx, cy + 100, 'Close', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#e94560',
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => {
      overlay.destroy(true);
    });
    overlay.add(closeBtn);

    dimBg.setInteractive();
    dimBg.on('pointerdown', () => overlay.destroy(true));
  }
}
