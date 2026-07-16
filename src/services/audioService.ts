import waitingUrl from '../assets/audio/waiting-theme.mp3';
import gameplayUrl from '../assets/audio/gameplay-theme.mp3';
import victoryUrl from '../assets/audio/victory-theme.mp3';

let waitingAudio: HTMLAudioElement | null = null;
let gameplayAudio: HTMLAudioElement | null = null;
let victoryAudio: HTMLAudioElement | null = null;
let audioContext: AudioContext | null = null;
let gameplaySourceNode: MediaElementAudioSourceNode | null = null;
let gameplayAnalyserNode: AnalyserNode | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }

  if (!audioContext) {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) {
      return null;
    }
    audioContext = new Ctx();
  }

  return audioContext;
}

function ensureGameplayAudioGraph(): void {
  if (gameplaySourceNode && gameplayAnalyserNode) {
    return;
  }

  const context = getAudioContext();
  if (!context) {
    return;
  }

  const audio = getGameplay();

  if (!gameplaySourceNode) {
    gameplaySourceNode = context.createMediaElementSource(audio);
  }

  if (!gameplayAnalyserNode) {
    gameplayAnalyserNode = context.createAnalyser();
    gameplayAnalyserNode.fftSize = 256;
    gameplayAnalyserNode.smoothingTimeConstant = 0.76;
    gameplayAnalyserNode.minDecibels = -94;
    gameplayAnalyserNode.maxDecibels = -18;
  }

  gameplaySourceNode.connect(gameplayAnalyserNode);
  gameplayAnalyserNode.connect(context.destination);
}

function getWaiting(): HTMLAudioElement {
  if (!waitingAudio) {
    waitingAudio = new Audio(waitingUrl);
    waitingAudio.loop = true;
    waitingAudio.volume = 0.3;
    waitingAudio.preload = 'auto';
  }
  return waitingAudio;
}

function getGameplay(): HTMLAudioElement {
  if (!gameplayAudio) {
    gameplayAudio = new Audio(gameplayUrl);
    gameplayAudio.volume = 1.0;
    gameplayAudio.preload = 'auto';
  }
  return gameplayAudio;
}

function getVictory(): HTMLAudioElement {
  if (!victoryAudio) {
    victoryAudio = new Audio(victoryUrl);
    victoryAudio.volume = 0.6;
    victoryAudio.preload = 'auto';
  }
  return victoryAudio;
}

async function safePlay(
  audio: HTMLAudioElement,
  label: string
): Promise<boolean> {
  try {
    await audio.play();
    return true;
  } catch (error) {
    const isInterruptedPlay =
      error instanceof DOMException
      && error.name === 'AbortError';

    const isAutoplayRestriction =
      error instanceof DOMException
      && error.name === 'NotAllowedError';

    if (isInterruptedPlay) {
      // Changement de piste volontaire: ne pas traiter comme echec technique.
      return true;
    }

    if (!isAutoplayRestriction) {
      console.error(
        `[AUDIO] Impossible de jouer ${label}`,
        error
      );
    }

    return false;
  }
}

export async function playWaitingMusic(): Promise<boolean> {
  const audio = getWaiting();

  if (!audio.paused) {
    return true;
  }

  audio.currentTime = 0;

  return safePlay(
    audio,
    'waiting-theme.mp3'
  );
}

export function stopWaitingMusic(): void {
  if (waitingAudio) {
    waitingAudio.pause();
    waitingAudio.currentTime = 0;
  }
}

export async function playGameplayMusic(): Promise<boolean> {
  const audio = getGameplay();
  ensureGameplayAudioGraph();

  const context = getAudioContext();
  if (context && context.state === 'suspended') {
    try {
      await context.resume();
    } catch {
      // Ignore: audio playback can still fail safely in safePlay.
    }
  }

  audio.currentTime = 0;

  return safePlay(
    audio,
    'gameplay-theme.mp3'
  );
}

export function stopGameplayMusic(): void {
  if (gameplayAudio) {
    gameplayAudio.pause();
    gameplayAudio.currentTime = 0;
  }
}

export function getGameplayAnalyser(): AnalyserNode | null {
  ensureGameplayAudioGraph();
  return gameplayAnalyserNode;
}

export function getGameplayTimeMs(): number {
  if (!gameplayAudio) return 0;
  return gameplayAudio.currentTime * 1000;
}

export function seekGameplayByMs(deltaMs: number): number {
  const audio = getGameplay();
  const durationMs = getGameplayDurationMs();
  const currentMs = audio.currentTime * 1000;
  const targetMs = currentMs + deltaMs;
  const clampedMs = durationMs > 0
    ? Math.max(0, Math.min(durationMs, targetMs))
    : Math.max(0, targetMs);

  audio.currentTime = clampedMs / 1000;
  return clampedMs;
}

export function getGameplayDurationMs(): number {
  if (!gameplayAudio) return 0;
  if (isNaN(gameplayAudio.duration) || !isFinite(gameplayAudio.duration)) return 0;
  return gameplayAudio.duration * 1000;
}

export function isGameplayEnded(): boolean {
  if (!gameplayAudio) return false;
  return gameplayAudio.ended;
}

export function onGameplayEnded(cb: () => void): () => void {
  const a = getGameplay();
  a.addEventListener('ended', cb);
  return () => a.removeEventListener('ended', cb);
}

export async function playVictoryMusic(): Promise<boolean> {
  const audio = getVictory();

  audio.currentTime = 0;

  return safePlay(
    audio,
    'victory-theme.mp3'
  );
}

export function stopVictoryMusic(): void {
  if (victoryAudio) {
    victoryAudio.pause();
    victoryAudio.currentTime = 0;
  }
}

export function stopAllAudio(): void {
  stopWaitingMusic();
  stopGameplayMusic();
  stopVictoryMusic();
}

export function resetAllAudio(): void {
  stopAllAudio();
  if (waitingAudio) { waitingAudio.currentTime = 0; }
  if (gameplayAudio) { gameplayAudio.currentTime = 0; }
  if (victoryAudio) { victoryAudio.currentTime = 0; }
}

export function preloadGameplayAudio(): Promise<void> {
  return new Promise((resolve) => {
    const a = getGameplay();
    if (a.readyState >= 1) {
      resolve();
      return;
    }
    a.addEventListener('loadedmetadata', () => resolve(), { once: true });
    // Fallback timeout
    setTimeout(resolve, 3000);
  });
}

export function preloadAllAudio(): void {
  const audios = [
    getWaiting(),
    getGameplay(),
    getVictory(),
  ];

  for (const audio of audios) {
    audio.preload = 'auto';
    audio.load();
  }
}

export function resumeGameplay(): void {
  if (gameplayAudio && !gameplayAudio.ended) {
    gameplayAudio.play().catch(() => {});
  }
}
