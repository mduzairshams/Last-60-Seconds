import Phaser from 'phaser';
import './style.css';
import { GameScene } from './scene.js';
new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', backgroundColor: '#0b1026', pixelArt: true,
  scale: { mode: Phaser.Scale.RESIZE, width: innerWidth, height: innerHeight }, scene: GameScene,
});
