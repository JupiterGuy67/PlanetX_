import Phaser from 'phaser';
import BootScene from './scenes/BootScene';
import LoadingScene from './scenes/LoadingScene';
import MainMenuScene from './scenes/MainMenuScene';
import RocketLaunchScene from './scenes/RocketLaunchScene';
import RoverExplorationScene from './scenes/RoverExplorationScene';

const config = {
  type: Phaser.AUTO,
  width: 1080,
  height: 1920,
  parent: 'game-container',
  backgroundColor: '#000000',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 300 },
      debug: false
    }
  },
  scene: [
    BootScene,
    LoadingScene,
    MainMenuScene,
    RocketLaunchScene,
    RoverExplorationScene
  ]
};

const game = new Phaser.Game(config);

export default game;
