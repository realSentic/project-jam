-- Only the publishing backend can create entries. Do not treat hosting as authorship.
create table public.jam_games (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  jam_id uuid not null references public.jams(id) on delete cascade,
  title text not null check (length(btrim(title)) between 1 and 120),
  game_url text not null check (length(game_url) <= 2048 and game_url ~ '^https://[^[:space:]/?#]+[^[:space:]]*$'),
  cover_url text check (length(cover_url) <= 2048 and cover_url ~ '^https://[^[:space:]/?#]+[^[:space:]]*$'),
  published_at timestamptz
);
create index jam_games_author_idx on public.jam_games(author_id, published_at desc);
create index jam_games_jam_idx on public.jam_games(jam_id);
alter table public.jam_games enable row level security;
revoke all on public.jam_games from public, anon, authenticated;
grant select on public.jam_games to anon, authenticated;
grant select, insert, update, delete on public.jam_games to service_role;

create policy public_game_listing on public.jam_games for select to anon, authenticated
using (
  published_at <= now() and exists (
    select 1 from public.jams j where j.id = jam_games.jam_id
      and j.visibility = 'public' and j.status = 'published' and not j.is_adult_only
  )
);
