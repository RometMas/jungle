import { supabase } from './supabase';
import { ensureAnonymousSession } from './authService';
import { saveMyBestScore } from './playerService';
import { getAvatarPublicUrl } from './playerService';
import { GameResults } from '../types/game';

interface ScoreEntry {
  pseudo: string;
  score: number;
  accuracy: number;
  max_combo: number;
}

interface LeaderboardRow {
  pseudo: string;
  score: number;
  accuracy: number;
  max_combo: number;
  avatar_path: string | null;
  avatar_updated_at: string | null;
  created_at: string;
}

export interface LeaderboardEntry {
  pseudo: string;
  score: number;
  accuracy: number;
  maxCombo: number;
  avatarPath: string | null;
  avatarUpdatedAt: string | null;
  avatarUrl: string | null;
}

export async function saveScore(entry: ScoreEntry): Promise<boolean> {
  if (!supabase) return false;

  try {
    const emptyResults: GameResults = {
      score: entry.score,
      perfectCount: 0,
      superCount: 0,
      goodCount: 0,
      missCount: 0,
      currentCombo: 0,
      maxCombo: entry.max_combo,
      totalTargets: 0,
      accuracy: entry.accuracy,
      collectedByType: {
        banana: 0,
        coconut: 0,
        pineapple: 0,
        mango: 0,
      },
      relicCount: 0,
    };

    await saveMyBestScore({
      pseudo: entry.pseudo,
      results: emptyResults,
    });

    return true;
  } catch {
    return false;
  }
}

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  if (!supabase) return [];
  try {
    await ensureAnonymousSession();

    const { data, error } = await supabase
      .from('heinz_fest_jungle_leaderboard')
      .select('pseudo, score, accuracy, max_combo, avatar_path, avatar_updated_at, created_at')
      .order('score', { ascending: false })
      .order('accuracy', { ascending: false })
      .order('max_combo', { ascending: false })
      .limit(20);
    if (error || !data) return [];

    return (data as LeaderboardRow[]).map((row) => ({
      pseudo: row.pseudo,
      score: row.score,
      accuracy: row.accuracy,
      maxCombo: row.max_combo,
      avatarPath: row.avatar_path,
      avatarUpdatedAt: row.avatar_updated_at,
      avatarUrl: getAvatarPublicUrl(row.avatar_path, row.avatar_updated_at),
    }));
  } catch {
    return [];
  }
}

export const getLeaderboard = fetchLeaderboard;
