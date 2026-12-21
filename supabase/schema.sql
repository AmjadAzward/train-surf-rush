create table public.players (
  id uuid primary key default gen_random_uuid(),
  nickname text not null check (char_length(nickname) between 1 and 16),
  device_token_hash text unique not null,
  created_at timestamptz not null default now()
);

create table public.scores (
  id uuid primary key default gen_random_uuid(),
  player_id uuid references public.players(id) on delete cascade,
  nickname text not null,
  score integer not null check (score >= 0),
  distance_m integer not null check (distance_m >= 0),
  survival_ms integer not null check (survival_ms > 0),
  coins integer not null default 0,
  max_multiplier integer not null default 1,
  mode text not null check (mode in ('daily','endless','journey','cup')),
  daily_date date,
  region_reached smallint not null default 1,
  input_log jsonb,            -- compact action log for plausibility/replay checks
  created_at timestamptz not null default now()
);

create index scores_daily_idx   on public.scores (mode, daily_date, score desc);
create index scores_alltime_idx on public.scores (mode, score desc);
create index scores_weekly_idx  on public.scores (mode, created_at desc);

alter table public.players enable row level security;
alter table public.scores  enable row level security;

create policy "public read scores" on public.scores for select using (true);
-- No public insert/update/delete. Writes only via server functions using the service role key.
alter table public.scores add column run_id uuid unique;
create table public.flagged_scores(id bigint generated always as identity primary key, score_id uuid references public.scores(id), reason text not null, created_at timestamptz default now());
alter table public.flagged_scores enable row level security;
create table public.request_limits(key text primary key, hits integer not null, minute bigint not null);
alter table public.request_limits enable row level security;
create function public.allow_request(bucket text, ceiling integer) returns boolean language plpgsql as $$
declare m bigint := floor(extract(epoch from now()) / 60); n integer;
begin
insert into public.request_limits as r values(bucket,1,m)
on conflict(key) do update set hits=case when r.minute=m then r.hits+1 else 1 end,minute=m returning hits into n;
return n<=ceiling;
end $$;
revoke all on function public.allow_request(text,integer) from public,anon,authenticated;
grant execute on function public.allow_request(text,integer) to service_role;
revoke select on public.scores from anon,authenticated;
grant select(id,nickname,score,mode,daily_date,distance_m,created_at) on public.scores to anon,authenticated;
grant select,insert,update,delete on public.players, public.scores, public.flagged_scores, public.request_limits to service_role;
grant usage,select on sequence public.flagged_scores_id_seq to service_role;
alter table public.scores add column if not exists sri_lanka boolean not null default false;
create index if not exists scores_lk on public.scores(mode,score desc) where sri_lanka;
create table if not exists public.game_saves(
 code_hash text primary key,
 backup jsonb not null,
 created_at timestamptz not null default now()
);
alter table public.game_saves enable row level security;
revoke all on public.game_saves from public,anon,authenticated;
grant insert,select,delete on public.game_saves to service_role;
