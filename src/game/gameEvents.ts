import { Judgment } from '../types/game';

type EventCallback = (...args: unknown[]) => void;

const listeners: Record<string, EventCallback[]> = {};

export function on(event: string, cb: EventCallback): () => void {
  if (!listeners[event]) listeners[event] = [];
  listeners[event].push(cb);
  return () => {
    const arr = listeners[event];
    if (arr) {
      const i = arr.indexOf(cb);
      if (i >= 0) arr.splice(i, 1);
    }
  };
}

export function emit(event: string, ...args: unknown[]): void {
  const arr = listeners[event];
  if (arr) arr.forEach(cb => cb(...args));
}

export function offAll(): void {
  for (const key of Object.keys(listeners)) {
    delete listeners[key];
  }
}

// Event names
export const EVT_JUDGMENT = 'judgment';
export const EVT_SCORE = 'score';
export const EVT_GAME_OVER = 'gameover';
export const EVT_PROGRESS = 'progress';
export const EVT_SECTION = 'section';
export const EVT_FLASH = 'flash';

export type SectionAnimation =
  | 'monkey'
  | 'parrot'
  | 'snake'
  | 'totem'
  | 'burst';

export interface JudgmentPayload {
  judgment: Judgment;
  x: number;
  y: number;
}

export type ScoreSource =
  | 'rhythm'
  | 'rotten'
  | 'bonus';

export interface ScorePayload {
  score: number;
  combo: number;
  multiplier: number;
  judgment?: Judgment;
  progress: number;
  source?: ScoreSource;
  scoreDelta?: number;
}

export interface SectionPayload {
  id: string;
  title: string;
  subtitle?: string;
  emoji: string;
  animation: SectionAnimation;
  durationMs: number;
}

export interface FlashPayload {
  id: string;
  text: string;
  durationMs: number;
  xPercent: number;
  yPercent: number;
  rotationDeg: number;
}
