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

export interface LeaderboardPage {
  rows: LeaderboardEntry[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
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
      analyticsSummary: {
        perfectCount: 0,
        superCount: 0,
        goodCount: 0,
        missCount: 0,
        gameplayClicks: 0,
        emptyClicks: 0,
        trapsDisplayed: 0,
        trapsClicked: 0,
        bonusesDisplayed: 0,
        bonusesCaught: 0,
        lastSectionReached: 1,
        durationMs: 0,
      },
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

export async function fetchLeaderboardPage(
  page = 1,
  pageSize = 20
): Promise<LeaderboardPage> {
  if (!supabase) {
    return {
      rows: [],
      totalCount: 0,
      page: 1,
      pageSize,
      totalPages: 0,
    };
  }

  const normalizedPage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
  const normalizedPageSize = Number.isFinite(pageSize) && pageSize > 0
    ? Math.floor(pageSize)
    : 20;

  const from = (normalizedPage - 1) * normalizedPageSize;
  const to = from + normalizedPageSize - 1;

  try {
    await ensureAnonymousSession();

    const { data, error } = await supabase
      .from('heinz_fest_jungle_leaderboard')
      .select('pseudo, score, accuracy, max_combo, avatar_path, avatar_updated_at, created_at')
      .order('score', { ascending: false })
      .order('accuracy', { ascending: false })
      .order('max_combo', { ascending: false })
      .range(from, to);

    if (error || !data) {
      return {
        rows: [],
        totalCount: 0,
        page: normalizedPage,
        pageSize: normalizedPageSize,
        totalPages: 0,
      };
    }

    const rows = (data as LeaderboardRow[]).map((row) => ({
      pseudo: row.pseudo,
      score: row.score,
      accuracy: row.accuracy,
      maxCombo: row.max_combo,
      avatarPath: row.avatar_path,
      avatarUpdatedAt: row.avatar_updated_at,
      avatarUrl: getAvatarPublicUrl(row.avatar_path, row.avatar_updated_at),
    }));

    const { count: totalCountValue } = await supabase
      .from('heinz_fest_jungle_leaderboard')
      .select('*', { count: 'exact', head: true });

    const totalCount = totalCountValue ?? 0;
    const totalPages = totalCount > 0
      ? Math.ceil(totalCount / normalizedPageSize)
      : 0;

    return {
      rows,
      totalCount,
      page: normalizedPage,
      pageSize: normalizedPageSize,
      totalPages,
    };
  } catch {
    return {
      rows: [],
      totalCount: 0,
      page: normalizedPage,
      pageSize: normalizedPageSize,
      totalPages: 0,
    };
  }
}

export async function fetchLeaderboard(page = 1, pageSize = 20): Promise<LeaderboardEntry[]> {
  const { rows } = await fetchLeaderboardPage(page, pageSize);
  return rows;
}

export const getLeaderboard = fetchLeaderboard;
