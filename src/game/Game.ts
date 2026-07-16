import Phaser from 'phaser';
import { RhythmScene } from './RhythmScene';
import { BeatTarget } from './beatmap';

let currentGame: Phaser.Game | null = null;

export function createGame(
  container: HTMLElement,
  beatmap: BeatTarget[]
): Phaser.Game {
  if (currentGame) {
    currentGame.destroy(true);
    currentGame = null;
  }

  const bounds = container.getBoundingClientRect();

  const width = Math.max(1, Math.round(bounds.width));
  const height = Math.max(1, Math.round(bounds.height));

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: container,
    width,
    height,
    backgroundColor: '#1a4d1a',
    scene: [],
    scale: {
      mode: Phaser.Scale.RESIZE,
      width,
      height,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    input: {
      activePointers: 3,
    },
    render: {
      pixelArt: false,
      antialias: true,
    },
  };

  const game = new Phaser.Game(config);
  game.scene.add('RhythmScene', RhythmScene, true, { beatmap });
  currentGame = game;
  return game;
}

export function destroyGame(): void {
  if (currentGame) {
    currentGame.destroy(true);
    currentGame = null;
  }
}

export function getCurrentGame(): Phaser.Game | null {
  return currentGame;
}
