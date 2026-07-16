import { GameResults } from './game';

export interface PlayerProfile {
  userId: string;
  pseudo: string;
  bestScore: number;
  accuracy: number;
  maxCombo: number;
  pseudoChangeCount: number;
  lastPseudoChangedAt: string | null;
  nextPseudoChangeAt: string | null;
  canChangePseudo: boolean;
  hasFreePseudoChange: boolean;
  avatarPath: string | null;
  avatarUpdatedAt: string | null;
  avatarUrl: string | null;
}

export interface SaveMyBestScoreInput {
  pseudo: string | null;
  results: GameResults;
}

export type PlayerErrorCode =
  | 'ANONYMOUS_AUTH_DISABLED'
  | 'AUTH_REQUIRED'
  | 'PSEUDO_INVALID'
  | 'PSEUDO_ALREADY_TAKEN'
  | 'PLAYER_NOT_FOUND'
  | 'PSEUDO_CHANGE_COOLDOWN'
  | 'SCORE_INVALID'
  | 'AVATAR_FILE_TOO_LARGE'
  | 'AVATAR_FORMAT_INVALID'
  | 'AVATAR_PROCESSING_FAILED'
  | 'AVATAR_UPLOAD_FAILED'
  | 'AVATAR_REMOVE_FAILED'
  | 'AVATAR_PATH_INVALID'
  | 'UNKNOWN_ERROR';

export interface PlayerServiceError {
  code: PlayerErrorCode;
  nextPseudoChangeAt: string | null;
  message: string;
}
