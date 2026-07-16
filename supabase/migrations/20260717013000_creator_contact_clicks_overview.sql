-- Add creator contact click KPIs to private analytics overview.

drop function if exists public.get_heinz_fest_analytics_overview();
create function public.get_heinz_fest_analytics_overview()
returns table (
  unique_visitors_entered bigint,
  creator_contact_clicks bigint,
  unique_creator_contact_visitors bigint,
  unique_share_visitors bigint,
  unique_festival_visitors bigint,
  unique_players_started bigint,
  started_games bigint,
  completed_games bigint,
  abandoned_games bigint,
  completion_rate_percent numeric,
  avg_games_per_player numeric,
  replay_players bigint,
  replay_players_percent numeric,
  total_play_time_seconds numeric,
  avg_completed_game_seconds numeric,
  avg_abandoned_game_seconds numeric,
  avg_score numeric,
  avg_accuracy numeric,
  avg_max_combo numeric,
  avg_perfect numeric,
  avg_super numeric,
  avg_good numeric,
  avg_miss numeric,
  avg_empty_clicks numeric,
  traps_hit_rate numeric,
  bonuses_catch_rate numeric
)
language sql
security definer
set search_path = ''
as $$
  with totals as (
    select
      count(*)::bigint as started_games,
      count(*) filter (where completed = true)::bigint as completed_games,
      count(*) filter (
        where completed = false
          and started_at < now() - interval '5 minutes'
      )::bigint as abandoned_games
    from public.heinz_fest_jungle_game_sessions
  ),
  per_player as (
    select user_id, count(*) as session_count
    from public.heinz_fest_jungle_game_sessions
    group by user_id
  ),
  replay_totals as (
    select
      count(*)::bigint as total_players,
      count(*) filter (where session_count >= 2)::bigint as replay_players,
      round(avg(session_count)::numeric, 2) as avg_games_per_player
    from per_player
  ),
  visitors as (
    select
      count(distinct user_id) filter (where event_name = 'welcome_enter_clicked')::bigint as unique_visitors_entered,
      count(*) filter (where event_name = 'creator_contact_clicked')::bigint as creator_contact_clicks,
      count(distinct user_id) filter (where event_name = 'creator_contact_clicked')::bigint as unique_creator_contact_visitors,
      count(distinct user_id) filter (where event_name = 'share_clicked')::bigint as unique_share_visitors,
      count(distinct user_id) filter (where event_name = 'festival_link_clicked')::bigint as unique_festival_visitors
    from public.heinz_fest_jungle_analytics_events
  ),
  players as (
    select
      count(distinct user_id)::bigint as unique_players_started
    from public.heinz_fest_jungle_game_sessions
  ),
  durations as (
    select
      round(sum(duration_ms) / 1000.0, 2) as total_play_time_seconds,
      round(avg(duration_ms) filter (where completed = true) / 1000.0, 2) as avg_completed_game_seconds,
      round(avg(duration_ms) filter (
        where completed = false
          and started_at < now() - interval '5 minutes'
      ) / 1000.0, 2) as avg_abandoned_game_seconds
    from public.heinz_fest_jungle_game_sessions
  ),
  performance as (
    select
      round(avg(score), 2) as avg_score,
      round(avg(accuracy), 2) as avg_accuracy,
      round(avg(max_combo), 2) as avg_max_combo,
      round(avg(perfect_count), 2) as avg_perfect,
      round(avg(super_count), 2) as avg_super,
      round(avg(good_count), 2) as avg_good,
      round(avg(miss_count), 2) as avg_miss
    from public.heinz_fest_jungle_game_sessions
    where completed = true
  ),
  difficulty as (
    select
      round(avg(empty_clicks), 2) as avg_empty_clicks,
      sum(traps_clicked)::numeric / nullif(sum(traps_displayed), 0) as traps_hit_rate,
      sum(bonuses_caught)::numeric / nullif(sum(bonuses_displayed), 0) as bonuses_catch_rate
    from public.heinz_fest_jungle_game_sessions
  )
  select
    visitors.unique_visitors_entered,
    visitors.creator_contact_clicks,
    visitors.unique_creator_contact_visitors,
    visitors.unique_share_visitors,
    visitors.unique_festival_visitors,
    players.unique_players_started,
    totals.started_games,
    totals.completed_games,
    totals.abandoned_games,
    round(100.0 * totals.completed_games / nullif(totals.started_games, 0), 2) as completion_rate_percent,
    replay_totals.avg_games_per_player,
    replay_totals.replay_players,
    round(100.0 * replay_totals.replay_players / nullif(replay_totals.total_players, 0), 2) as replay_players_percent,
    durations.total_play_time_seconds,
    durations.avg_completed_game_seconds,
    durations.avg_abandoned_game_seconds,
    performance.avg_score,
    performance.avg_accuracy,
    performance.avg_max_combo,
    performance.avg_perfect,
    performance.avg_super,
    performance.avg_good,
    performance.avg_miss,
    difficulty.avg_empty_clicks,
    difficulty.traps_hit_rate,
    difficulty.bonuses_catch_rate
  from totals
  cross join replay_totals
  cross join visitors
  cross join players
  cross join durations
  cross join performance
  cross join difficulty;
$$;

revoke all on function public.get_heinz_fest_analytics_overview() from public;
revoke all on function public.get_heinz_fest_analytics_overview() from anon;
grant execute on function public.get_heinz_fest_analytics_overview() to authenticated;
