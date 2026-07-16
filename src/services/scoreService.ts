import { supabase } from './supabase';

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
  created_at: string;
}

export async function saveScore(entry: ScoreEntry): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('heinz_fest_jungle_scores')
      .insert({
        pseudo: entry.pseudo.slice(0, 20),
        score: entry.score,
        accuracy: entry.accuracy,
        max_combo: entry.max_combo,
      });
    return !error;
  } catch {
    return false;
  }
}

export async function fetchLeaderboard(): Promise<LeaderboardRow[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from('heinz_fest_jungle_scores')
      .select('pseudo, score, accuracy, max_combo, created_at')
      .order('score', { ascending: false })
      .order('accuracy', { ascending: false })
      .order('max_combo', { ascending: false })
      .limit(20);
    if (error || !data) return [];
    return data;
  } catch {
    return [];
  }
}
