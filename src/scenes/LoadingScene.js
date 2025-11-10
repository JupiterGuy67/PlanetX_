import Phaser from 'phaser';

export default class LoadingScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LoadingScene' });
  }

  preload() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Create stunning gradient background
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0a0e27, 0x0a0e27, 0x1a1f3a, 0x2d1b4e, 1);
    bg.fillRect(0, 0, width, height);

    // Add stars to background
    this.createStarfield(width, height);

    // Create "Planet X" text with stunning effects
    const spaceText = this.add.text(width / 2, height / 2 - 100, 'Planet X', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '120px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#4a90e2',
      strokeThickness: 8,
      shadow: {
        offsetX: 0,
        offsetY: 0,
        color: '#4a90e2',
        blur: 20,
        fill: true
      }
    });
    spaceText.setOrigin(0.5);

    // Animate the text
    this.tweens.add({
      targets: spaceText,
      scale: { from: 0.9, to: 1.1 },
      alpha: { from: 0.8, to: 1 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Loading bar background
    const barWidth = 600;
    const barHeight = 30;
    const barX = width / 2 - barWidth / 2;
    const barY = height / 2 + 100;

    const progressBg = this.add.graphics();
    progressBg.fillStyle(0x222222, 0.8);
    progressBg.fillRoundedRect(barX, barY, barWidth, barHeight, 15);

    const progressBar = this.add.graphics();

    // Loading text
    const loadingText = this.add.text(width / 2, barY + 60, 'Loading Assets...', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '24px',
      color: '#ffffff'
    });
    loadingText.setOrigin(0.5);

    // Update progress bar
    this.load.on('progress', (value) => {
      progressBar.clear();
      progressBar.fillStyle(0x4a90e2, 1);
      progressBar.fillRoundedRect(barX + 5, barY + 5, (barWidth - 10) * value, barHeight - 10, 10);
      
      // Add glow effect
      progressBar.lineStyle(3, 0x6ab7ff, 1);
      progressBar.strokeRoundedRect(barX + 5, barY + 5, (barWidth - 10) * value, barHeight - 10, 10);
    });

    this.load.on('complete', () => {
      loadingText.setText('Ready!');
      this.time.delayedCall(500, () => {
        this.scene.start('RocketLaunchScene', { fromMainMenu: true });
      });
    });

    // Load game assets here (for now, we'll simulate loading)
    // In a real game, you'd load images, sounds, etc.
    for (let i = 0; i < 20; i++) {
      this.load.image(
        `dummy${i}`,
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
      );
    }
  }

  createStarfield(width, height) {
    const stars = this.add.graphics();
    stars.fillStyle(0xffffff, 1);
    
    for (let i = 0; i < 200; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height);
      const radius = Phaser.Math.FloatBetween(0.5, 2);
      const alpha = Phaser.Math.FloatBetween(0.3, 1);
      
      stars.fillStyle(0xffffff, alpha);
      stars.fillCircle(x, y, radius);
    }

    // Animate stars twinkling
    this.tweens.add({
      targets: stars,
      alpha: { from: 0.7, to: 1 },
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  create() {
    // Assets loaded, ready to proceed
  }
}
