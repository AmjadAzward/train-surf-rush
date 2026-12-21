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
