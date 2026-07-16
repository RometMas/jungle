-- Track contact creator click in analytics events and expose it in engagement RPC.

alter table public.heinz_fest_jungle_analytics_events
  drop constraint if exists heinz_fest_jungle_analytics_events_name_allowed;

alter table public.heinz_fest_jungle_analytics_events
  add constraint heinz_fest_jungle_analytics_events_name_allowed check (
    event_name in (
      'welcome_enter_clicked',
      'play_clicked',
      'tutorial_skipped',
      'tutorial_completed',
      'leaderboard_viewed',
      'replay_clicked',
      'share_clicked',
      'creator_contact_clicked',
      'festival_link_clicked',
      'score_saved',
      'avatar_uploaded',
      'audio_start_failed',
      'score_save_failed',
      'avatar_upload_failed'
    )
  );

drop function if exists public.track_analytics_event(text, bigint);
create function public.track_analytics_event(
  requested_event_name text,
  requested_game_session_id bigint default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid;
  events_last_hour integer;
  allowed_events text[] := array[
    'welcome_enter_clicked',
    'play_clicked',
    'tutorial_skipped',
    'tutorial_completed',
    'leaderboard_viewed',
    'replay_clicked',
    'share_clicked',
    'creator_contact_clicked',
    'festival_link_clicked',
    'score_saved',
    'avatar_uploaded',
    'audio_start_failed',
    'score_save_failed',
    'avatar_upload_failed'
  ];
  session_exists boolean;
begin
  current_user_id := auth.uid();

  if current_user_id is null then
    raise exception using errcode = 'P0001', message = 'AUTH_REQUIRED';
  end if;

  if requested_event_name is null
    or not (requested_event_name = any(allowed_events)) then
    raise exception using errcode = 'P0001', message = 'EVENT_NAME_INVALID';
  end if;

  select count(*)
  into events_last_hour
  from public.heinz_fest_jungle_analytics_events
  where user_id = current_user_id
    and created_at >= now() - interval '1 hour';

  if events_last_hour >= 100 then
    raise exception using errcode = 'P0001', message = 'ANALYTICS_RATE_LIMIT_EXCEEDED';
  end if;

  if requested_game_session_id is not null then
    select exists(
      select 1
      from public.heinz_fest_jungle_game_sessions
      where id = requested_game_session_id
        and user_id = current_user_id
    )
    into session_exists;

    if not session_exists then
      raise exception using errcode = 'P0001', message = 'SESSION_NOT_FOUND';
    end if;
  end if;

  insert into public.heinz_fest_jungle_analytics_events (
    user_id,
    game_session_id,
    event_name
  ) values (
    current_user_id,
    requested_game_session_id,
    requested_event_name
  );

  return true;
end;
$$;

create or replace function public.get_heinz_fest_analytics_events()
returns table (
  event_name text,
  event_count bigint
)
language sql
security definer
set search_path = ''
as $$
  select
    event_name,
    count(*)::bigint as event_count
  from public.heinz_fest_jungle_analytics_events
  where event_name in (
    'leaderboard_viewed',
    'replay_clicked',
    'share_clicked',
    'creator_contact_clicked',
    'festival_link_clicked',
    'score_saved',
    'avatar_uploaded',
    'tutorial_skipped',
    'tutorial_completed'
  )
  group by event_name
  order by event_name;
$$;

revoke all on function public.track_analytics_event(text, bigint) from public;
revoke all on function public.track_analytics_event(text, bigint) from anon;
grant execute on function public.track_analytics_event(text, bigint) to authenticated;

revoke all on function public.get_heinz_fest_analytics_events() from public;
revoke all on function public.get_heinz_fest_analytics_events() from anon;
grant execute on function public.get_heinz_fest_analytics_events() to authenticated;
