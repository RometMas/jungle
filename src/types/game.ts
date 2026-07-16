export type TargetType = 'banana' | 'coconut' | 'pineapple' | 'mango';

export const TARGET_EMOJI: Record<TargetType, string> = {
  banana: '🧭',
  coconut: '📷',
  pineapple: '🗺️',
  mango: '🔦',
};

export const FRUIT_EMOJI = TARGET_EMOJI;

export const FRUIT_TYPES: TargetType[] = ['banana', 'coconut', 'pineapple', 'mango'];

export type GameScreen = 'welcome' | 'start' | 'countdown' | 'playing' | 'result' | 'leaderboard' | 'analytics' | 'about';

export type Judgment = 'PARFAIT' | 'SUPER' | 'BIEN' | 'RATE';

export const JUDGMENT_SCORES: Record<Judgment, number> = {
  PARFAIT: 300,
  SUPER: 200,
  BIEN: 100,
  RATE: 0,
};

export const JUDGMENT_COLORS: Record<Judgment, string> = {
  PARFAIT: '#d0aa67',
  SUPER: '#eee4cb',
  BIEN: '#a5a66e',
  RATE: '#8c3932',
};

export const PERFECT_WINDOW = 120;
export const SUPER_WINDOW = 250;
export const GOOD_WINDOW = 450;
export const ROTTEN_FRUIT_PENALTY = 300;
export const BONUS_TARGET_POINTS = 500;

export function getMultiplier(combo: number): number {
  if (combo >= 50) return 4;
  if (combo >= 25) return 3;
  if (combo >= 10) return 2;
  return 1;
}

export function getJudgment(deltaMs: number): Judgment {
  if (deltaMs <= PERFECT_WINDOW) return 'PARFAIT';
  if (deltaMs <= SUPER_WINDOW) return 'SUPER';
  if (deltaMs <= GOOD_WINDOW) return 'BIEN';
  return 'RATE';
}

export interface GameResults {
  score: number;
  perfectCount: number;
  superCount: number;
  goodCount: number;
  missCount: number;
  currentCombo: number;
  maxCombo: number;
  totalTargets: number;
  accuracy: number;
  collectedByType: Record<TargetType, number>;
  relicCount: number;
  analyticsSummary: GameAnalyticsSummary;
}

export interface GameAnalyticsSummary {
  perfectCount: number;
  superCount: number;
  goodCount: number;
  missCount: number;
  gameplayClicks: number;
  emptyClicks: number;
  trapsDisplayed: number;
  trapsClicked: number;
  bonusesDisplayed: number;
  bonusesCaught: number;
  lastSectionReached: number;
  durationMs: number;
}
