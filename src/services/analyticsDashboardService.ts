import { ensureAnonymousSession } from './authService';
import { supabase } from './supabase';

export interface AnalyticsOverview {
  unique_visitors_entered: number;
  creator_contact_clicks: number;
  unique_creator_contact_visitors: number;
  unique_share_visitors: number;
  unique_festival_visitors: number;
  unique_players_started: number;
  started_games: number;
  completed_games: number;
  abandoned_games: number;
  completion_rate_percent: number | null;
  avg_games_per_player: number | null;
  replay_players: number;
  replay_players_percent: number | null;
  total_play_time_seconds: number | null;
  avg_completed_game_seconds: number | null;
  avg_abandoned_game_seconds: number | null;
  avg_score: number | null;
  avg_accuracy: number | null;
  avg_max_combo: number | null;
  avg_perfect: number | null;
  avg_super: number | null;
  avg_good: number | null;
  avg_miss: number | null;
  avg_empty_clicks: number | null;
  traps_hit_rate: number | null;
  bonuses_catch_rate: number | null;
}

export interface NamedCount {
  event_name: string;
  event_count?: number;
  error_count?: number;
}

export interface UsagePoint {
  day?: string;
  hour?: string;
  unique_players: number;
  started_games: number;
}

export interface AbandonBySection {
  last_section_reached: number;
  abandoned_games: number;
}

export interface AnalyticsDashboardData {
  overview: AnalyticsOverview | null;
  engagementEvents: NamedCount[];
  technicalErrors: NamedCount[];
  dailyUsage: UsagePoint[];
  hourlyUsage: UsagePoint[];
  abandonBySection: AbandonBySection[];
}

export async function getAnalyticsDashboardData(): Promise<AnalyticsDashboardData> {
  const empty: AnalyticsDashboardData = {
    overview: null,
    engagementEvents: [],
    technicalErrors: [],
    dailyUsage: [],
    hourlyUsage: [],
    abandonBySection: [],
  };

  if (!supabase) {
    return empty;
  }

  try {
    await ensureAnonymousSession();

    const [
      overviewResp,
      engagementResp,
      errorsResp,
      dailyResp,
      hourlyResp,
      abandonResp,
    ] = await Promise.all([
      supabase.rpc('get_heinz_fest_analytics_overview'),
      supabase.rpc('get_heinz_fest_analytics_events'),
      supabase.rpc('get_heinz_fest_analytics_errors'),
      supabase.rpc('get_heinz_fest_analytics_daily_usage'),
      supabase.rpc('get_heinz_fest_analytics_hourly_usage'),
      supabase.rpc('get_heinz_fest_analytics_abandon_by_section'),
    ]);

    if (
      overviewResp.error
      || engagementResp.error
      || errorsResp.error
      || dailyResp.error
      || hourlyResp.error
      || abandonResp.error
    ) {
      return empty;
    }

    const overview = Array.isArray(overviewResp.data) && overviewResp.data.length > 0
      ? (overviewResp.data[0] as AnalyticsOverview)
      : null;

    return {
      overview,
      engagementEvents: (engagementResp.data ?? []) as NamedCount[],
      technicalErrors: (errorsResp.data ?? []) as NamedCount[],
      dailyUsage: (dailyResp.data ?? []) as UsagePoint[],
      hourlyUsage: (hourlyResp.data ?? []) as UsagePoint[],
      abandonBySection: (abandonResp.data ?? []) as AbandonBySection[],
    };
  } catch {
    return empty;
  }
}
