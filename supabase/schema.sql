-- Shared Supabase (PostgreSQL) schema for shaurya-portfolio & portfolio_analytics_dashboard

create extension if not exists pgcrypto;

create table if not exists visitor_sessions (
  id uuid primary key default gen_random_uuid(),
  session_id text not null unique,
  visitor_id text not null,
  landing_path text not null default '/',
  referrer text,
  referrer_host text not null default 'direct',
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  ref_tag text,
  country text,
  region text,
  city text,
  timezone text,
  device_type text not null default 'unknown',
  os text not null default 'unknown',
  browser text not null default 'unknown',
  in_app_browser text,
  screen_resolution text,
  active_time_ms integer not null default 0 check (active_time_ms >= 0),
  max_scroll_depth integer not null default 0 check (max_scroll_depth >= 0 and max_scroll_depth <= 100),
  sections_viewed text[] not null default '{}',
  click_count integer not null default 0 check (click_count >= 0),
  high_signal_alerted boolean not null default false,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create table if not exists click_events (
  id uuid primary key default gen_random_uuid(),
  session_id text not null references visitor_sessions(session_id) on delete cascade,
  event_name text not null,
  target_label text not null,
  target_url text,
  section text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  session_id text references visitor_sessions(session_id) on delete set null,
  name text not null,
  contact text not null,
  company text,
  note text not null,
  ref_tag text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  country text,
  region text,
  city text,
  status text not null default 'new' check (status in ('new', 'reviewed', 'replied', 'archived')),
  alert_sent boolean not null default false,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_sessions_first_seen on visitor_sessions (first_seen_at desc);
create index if not exists idx_sessions_ref_tag on visitor_sessions (ref_tag) where ref_tag is not null;
create index if not exists idx_sessions_utm_source on visitor_sessions (utm_source) where utm_source is not null;
create index if not exists idx_clicks_session_created on click_events (session_id, created_at desc);
create index if not exists idx_clicks_target_label on click_events (target_label);
create index if not exists idx_leads_created on leads (created_at desc);
create index if not exists idx_leads_status on leads (status);

-- Row-Level Security: strict server-side access via SUPABASE_SERVICE_ROLE_KEY only (zero anon/authenticated policies)
alter table visitor_sessions enable row level security;
alter table click_events enable row level security;
alter table leads enable row level security;

-- Atomic session upsert + optional click event insert in a single transaction
create or replace function record_portfolio_event(
  p_session_id text,
  p_visitor_id text default null,
  p_landing_path text default '/',
  p_referrer text default null,
  p_referrer_host text default 'direct',
  p_utm_source text default null,
  p_utm_medium text default null,
  p_utm_campaign text default null,
  p_utm_content text default null,
  p_utm_term text default null,
  p_ref_tag text default null,
  p_country text default null,
  p_region text default null,
  p_city text default null,
  p_timezone text default null,
  p_device_type text default 'unknown',
  p_os text default 'unknown',
  p_browser text default 'unknown',
  p_in_app_browser text default null,
  p_screen_resolution text default null,
  p_active_time_ms integer default 0,
  p_max_scroll_depth integer default 0,
  p_sections_viewed text[] default '{}',
  p_event_name text default null,
  p_target_label text default null,
  p_target_url text default null,
  p_section text default null,
  p_metadata jsonb default '{}'::jsonb
)
returns table (
  session_id text,
  ref_tag text,
  device_type text,
  active_time_ms integer,
  max_scroll_depth integer,
  high_signal_alerted boolean,
  country text,
  region text,
  city text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_session visitor_sessions%rowtype;
  v_clamped_active integer := greatest(0, coalesce(p_active_time_ms, 0));
  v_clamped_scroll integer := least(100, greatest(0, coalesce(p_max_scroll_depth, 0)));
  v_sections text[] := coalesce(p_sections_viewed, '{}');
  v_has_click boolean := p_event_name is not null and btrim(p_event_name) <> '';
begin
  insert into visitor_sessions (
    session_id,
    visitor_id,
    landing_path,
    referrer,
    referrer_host,
    utm_source,
    utm_medium,
    utm_campaign,
    utm_content,
    utm_term,
    ref_tag,
    country,
    region,
    city,
    timezone,
    device_type,
    os,
    browser,
    in_app_browser,
    screen_resolution,
    active_time_ms,
    max_scroll_depth,
    sections_viewed,
    click_count
  ) values (
    p_session_id,
    coalesce(nullif(btrim(p_visitor_id), ''), p_session_id),
    coalesce(nullif(btrim(p_landing_path), ''), '/'),
    nullif(btrim(p_referrer), ''),
    coalesce(nullif(btrim(p_referrer_host), ''), 'direct'),
    nullif(btrim(p_utm_source), ''),
    nullif(btrim(p_utm_medium), ''),
    nullif(btrim(p_utm_campaign), ''),
    nullif(btrim(p_utm_content), ''),
    nullif(btrim(p_utm_term), ''),
    nullif(btrim(p_ref_tag), ''),
    nullif(btrim(p_country), ''),
    nullif(btrim(p_region), ''),
    nullif(btrim(p_city), ''),
    nullif(btrim(p_timezone), ''),
    coalesce(nullif(btrim(p_device_type), ''), 'unknown'),
    coalesce(nullif(btrim(p_os), ''), 'unknown'),
    coalesce(nullif(btrim(p_browser), ''), 'unknown'),
    nullif(btrim(p_in_app_browser), ''),
    nullif(btrim(p_screen_resolution), ''),
    v_clamped_active,
    v_clamped_scroll,
    v_sections,
    case when v_has_click then 1 else 0 end
  )
  on conflict on constraint visitor_sessions_session_id_key do update set
    visitor_id = coalesce(nullif(visitor_sessions.visitor_id, ''), excluded.visitor_id),
    landing_path = coalesce(nullif(visitor_sessions.landing_path, ''), excluded.landing_path),
    referrer = coalesce(visitor_sessions.referrer, excluded.referrer),
    referrer_host = case
      when visitor_sessions.referrer_host = 'direct' and excluded.referrer_host <> 'direct'
        then excluded.referrer_host
      else visitor_sessions.referrer_host
    end,
    utm_source = coalesce(visitor_sessions.utm_source, excluded.utm_source),
    utm_medium = coalesce(visitor_sessions.utm_medium, excluded.utm_medium),
    utm_campaign = coalesce(visitor_sessions.utm_campaign, excluded.utm_campaign),
    utm_content = coalesce(visitor_sessions.utm_content, excluded.utm_content),
    utm_term = coalesce(visitor_sessions.utm_term, excluded.utm_term),
    ref_tag = coalesce(visitor_sessions.ref_tag, excluded.ref_tag),
    country = coalesce(visitor_sessions.country, excluded.country),
    region = coalesce(visitor_sessions.region, excluded.region),
    city = coalesce(visitor_sessions.city, excluded.city),
    timezone = coalesce(visitor_sessions.timezone, excluded.timezone),
    device_type = case
      when visitor_sessions.device_type = 'unknown' and excluded.device_type <> 'unknown'
        then excluded.device_type
      else visitor_sessions.device_type
    end,
    os = case
      when visitor_sessions.os = 'unknown' and excluded.os <> 'unknown'
        then excluded.os
      else visitor_sessions.os
    end,
    browser = case
      when visitor_sessions.browser = 'unknown' and excluded.browser <> 'unknown'
        then excluded.browser
      else visitor_sessions.browser
    end,
    in_app_browser = coalesce(visitor_sessions.in_app_browser, excluded.in_app_browser),
    screen_resolution = coalesce(visitor_sessions.screen_resolution, excluded.screen_resolution),
    active_time_ms = greatest(visitor_sessions.active_time_ms, excluded.active_time_ms),
    max_scroll_depth = greatest(visitor_sessions.max_scroll_depth, excluded.max_scroll_depth),
    sections_viewed = (
      select coalesce(array_agg(sec order by first_ord), '{}')
      from (
        select sec, min(ord) as first_ord
        from unnest(visitor_sessions.sections_viewed || excluded.sections_viewed) with ordinality as t(sec, ord)
        where sec is not null and sec <> ''
        group by sec
      ) dedup
    ),
    click_count = visitor_sessions.click_count + (case when v_has_click then 1 else 0 end),
    last_seen_at = now()
  returning * into v_session;

  if v_has_click then
    insert into click_events (
      session_id,
      event_name,
      target_label,
      target_url,
      section,
      metadata
    ) values (
      p_session_id,
      btrim(p_event_name),
      coalesce(nullif(btrim(p_target_label), ''), btrim(p_event_name)),
      nullif(btrim(p_target_url), ''),
      nullif(btrim(p_section), ''),
      coalesce(p_metadata, '{}'::jsonb)
    );
  end if;

  return query select
    v_session.session_id,
    v_session.ref_tag,
    v_session.device_type,
    v_session.active_time_ms,
    v_session.max_scroll_depth,
    v_session.high_signal_alerted,
    v_session.country,
    v_session.region,
    v_session.city;
end;
$$;

revoke all on function record_portfolio_event(
  text, text, text, text, text, text, text, text, text, text, text,
  text, text, text, text, text, text, text, text, text, integer, integer,
  text[], text, text, text, text, jsonb
) from public, anon, authenticated;

grant execute on function record_portfolio_event(
  text, text, text, text, text, text, text, text, text, text, text,
  text, text, text, text, text, text, text, text, text, integer, integer,
  text[], text, text, text, text, jsonb
) to service_role;
