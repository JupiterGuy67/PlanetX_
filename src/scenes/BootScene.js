import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // Preload minimal assets needed for the loading screen
  }

  create() {
    // Move to loading scene
    this.scene.start('LoadingScene');
  }
}
