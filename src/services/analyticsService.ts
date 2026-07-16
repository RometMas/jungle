import { PostgrestError } from '@supabase/supabase-js';
import { ensureAnonymousSession } from './authService';
import { supabase } from './supabase';

export type AnalyticsEventName =
  | 'welcome_enter_clicked'
  | 'play_clicked'
  | 'tutorial_skipped'
  | 'tutorial_completed'
  | 'leaderboard_viewed'
  | 'replay_clicked'
  | 'share_clicked'
  | 'creator_contact_clicked'
  | 'festival_link_clicked'
  | 'score_saved'
  | 'avatar_uploaded'
  | 'audio_start_failed'
  | 'score_save_failed'
  | 'avatar_upload_failed';

export interface GameSessionCompletionMetrics {
  durationMs: number;
  lastSectionReached: number;
  score: number;
  accuracy: number;
  maxCombo: number;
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
}

function warnDev(message: string, error?: unknown): void {
  if (import.meta.env.DEV) {
    console.warn(`[analytics] ${message}`, error);
  }
}

export function detectDeviceType(): 'mobile' | 'tablet' | 'desktop' | 'unknown' {
  if (typeof window === 'undefined') {
    return 'unknown';
  }

  const width = window.innerWidth || window.screen?.width || 0;
  const hasTouch =
    navigator.maxTouchPoints > 0
    || ('ontouchstart' in window);

  if (width <= 0) {
    return 'unknown';
  }

  if (width < 600) {
    return 'mobile';
  }

  if (width <= 1024 && hasTouch) {
    return 'tablet';
  }

  return 'desktop';
}

export async function trackAnalyticsEvent(
  eventName: AnalyticsEventName,
  gameSessionId?: number | null
): Promise<boolean> {
  if (!supabase) {
    return false;
  }

  try {
    await ensureAnonymousSession();

    const args: {
      requested_event_name: AnalyticsEventName;
      requested_game_session_id?: number;
    } = {
      requested_event_name: eventName,
    };

    if (typeof gameSessionId === 'number') {
      args.requested_game_session_id = gameSessionId;
    }

    const { error } = await supabase.rpc('track_analytics_event', args);
    if (error) {
      warnDev('trackAnalyticsEvent failed', error);
      return false;
    }

    return true;
  } catch (error) {
    warnDev('trackAnalyticsEvent exception', error);
    return false;
  }
}

export async function startGameSession(): Promise<number | null> {
  if (!supabase) {
    return null;
  }

  try {
    await ensureAnonymousSession();

    const { data, error } = await supabase.rpc('start_game_session', {
      requested_device_type: detectDeviceType(),
    });

    if (error) {
      warnDev('startGameSession failed', error);
      return null;
    }

    return typeof data === 'number' ? data : null;
  } catch (error) {
    warnDev('startGameSession exception', error);
    return null;
  }
}

export async function updateGameSessionProgress(
  sessionId: number,
  durationMs: number,
  lastSectionReached: number
): Promise<boolean> {
  if (!supabase) {
    return false;
  }

  try {
    await ensureAnonymousSession();

    const { error } = await supabase.rpc('update_game_session_progress', {
      requested_session_id: sessionId,
      requested_duration_ms: Math.max(0, Math.round(durationMs)),
      requested_last_section_reached: Math.max(1, Math.round(lastSectionReached)),
    });

    if (error) {
      warnDev('updateGameSessionProgress failed', error);
      return false;
    }

    return true;
  } catch (error) {
    warnDev('updateGameSessionProgress exception', error);
    return false;
  }
}

export async function completeGameSession(
  sessionId: number,
  metrics: GameSessionCompletionMetrics
): Promise<boolean> {
  if (!supabase) {
    return false;
  }

  try {
    await ensureAnonymousSession();

    const { error } = await supabase.rpc('complete_game_session', {
      requested_session_id: sessionId,
      requested_duration_ms: Math.max(0, Math.round(metrics.durationMs)),
      requested_last_section_reached: Math.max(1, Math.round(metrics.lastSectionReached)),
      requested_score: Math.max(0, Math.round(metrics.score)),
      requested_accuracy: Math.max(0, Math.min(100, metrics.accuracy)),
      requested_max_combo: Math.max(0, Math.round(metrics.maxCombo)),
      requested_perfect_count: Math.max(0, Math.round(metrics.perfectCount)),
      requested_super_count: Math.max(0, Math.round(metrics.superCount)),
      requested_good_count: Math.max(0, Math.round(metrics.goodCount)),
      requested_miss_count: Math.max(0, Math.round(metrics.missCount)),
      requested_gameplay_clicks: Math.max(0, Math.round(metrics.gameplayClicks)),
      requested_empty_clicks: Math.max(0, Math.round(metrics.emptyClicks)),
      requested_traps_displayed: Math.max(0, Math.round(metrics.trapsDisplayed)),
      requested_traps_clicked: Math.max(0, Math.round(metrics.trapsClicked)),
      requested_bonuses_displayed: Math.max(0, Math.round(metrics.bonusesDisplayed)),
      requested_bonuses_caught: Math.max(0, Math.round(metrics.bonusesCaught)),
    });

    if (error) {
      const pgError = error as PostgrestError;
      warnDev(`completeGameSession failed: ${pgError.message}`, error);
      return false;
    }

    return true;
  } catch (error) {
    warnDev('completeGameSession exception', error);
    return false;
  }
}
