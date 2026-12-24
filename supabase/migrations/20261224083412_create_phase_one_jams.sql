-- Project Jam, Phase 1. No participant, voting, or upload records yet.
create schema jam_private;
revoke all on schema jam_private from public, anon, authenticated;
grant usage on schema jam_private to authenticated;

create table public.jams (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
  name text not null check (name ~ '[^[:space:]]' and length(name) <= 120),
  slug text not null unique check (length(slug) between 1 and 120 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  short_description text check (length(short_description) <= 280),
  description text,
  rules text,
  jam_type text not null default 'casual' check (jam_type in ('casual','competitive')),
  cover_image text,
  banner_image text,
  logo_image text,

  starts_at timestamptz,
  ends_at timestamptz,
  registration_deadline timestamptz,
  voting_ends_at timestamptz,
  timezone text not null default 'UTC',
  max_participants integer check (max_participants > 0),
  max_team_size integer check (max_team_size >= 2),
  allow_solo boolean not null default true,
  allow_teams boolean not null default true,
  allow_late_submissions boolean not null default false,
  require_approval boolean not null default false,
  allow_browser_games boolean not null default true,
  allow_downloadable_games boolean not null default true,
  allow_multiple_submissions boolean not null default false,

  voting_type text not null default 'none'
    check (voting_type in ('none','community','participants','judges')),
  judging_criteria text,
  prize_description text,
  ai_policy text check (ai_policy in ('allowed','prohibited','disclosure_required','custom')),
  ai_policy_details text,
  is_adult_only boolean not null default false,
  content_warning text,

  visibility text not null default 'public' check (visibility in ('public','unlisted','private')),
  status text not null default 'draft' check (status in ('draft','published','cancelled','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz,

  constraint jam_duration check (
    (starts_at is null and ends_at is null) or
    (starts_at is not null and ends_at is not null and isfinite(starts_at) and isfinite(ends_at)
      and ends_at >= starts_at + interval '1 hour'
      and ends_at <= (((starts_at at time zone 'UTC') + interval '1 year') at time zone 'UTC'))
  ),
  constraint registration_window check (registration_deadline is null or
    (ends_at is not null and isfinite(registration_deadline) and registration_deadline <= ends_at)),
  constraint voting_window check (voting_ends_at is null or
    (voting_type <> 'none' and ends_at is not null and isfinite(voting_ends_at) and voting_ends_at > ends_at)),
  constraint participation_format check (allow_solo or allow_teams),
  constraint submission_format check (allow_browser_games or allow_downloadable_games),
  constraint publication_requirements check (status <> 'published' or (
    starts_at is not null and ends_at is not null
    and coalesce(short_description,'') ~ '[^[:space:]]'
    and coalesce(description,'') ~ '[^[:space:]]'
    and coalesce(cover_image,'') ~ '[^[:space:]]'
    and ai_policy is not null
    and (ai_policy <> 'custom' or coalesce(ai_policy_details,'') ~ '[^[:space:]]')
    and (voting_type = 'none' or voting_ends_at is not null)
  ))
);

create index jams_host_idx on public.jams(host_id);
create index jams_discovery_idx on public.jams(starts_at, ends_at)
  where status = 'published' and visibility = 'public';

create table public.genres (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
create unique index genres_name_idx on public.genres(lower(name));

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
create unique index tags_name_idx on public.tags(lower(name));

create table public.jam_genres (
  jam_id uuid references public.jams(id) on delete cascade,
  genre_id uuid references public.genres(id) on delete restrict,
  primary key (jam_id, genre_id)
);
create index jam_genres_genre_idx on public.jam_genres(genre_id);

create table public.jam_tags (
  jam_id uuid references public.jams(id) on delete cascade,
  tag_id uuid references public.tags(id) on delete restrict,
  primary key (jam_id, tag_id)
);
create index jam_tags_tag_idx on public.jam_tags(tag_id);

create table public.jam_themes (
  id uuid primary key default gen_random_uuid(),
  jam_id uuid not null references public.jams(id) on delete cascade,
  theme text not null check (length(btrim(theme)) between 1 and 200),
  description text,
  -- When omitted, reveal at the current jam start time, even after rescheduling.
  reveal_at timestamptz
);
create index jam_themes_jam_idx on public.jam_themes(jam_id);

create table public.jam_links (
  id uuid primary key default gen_random_uuid(),
  jam_id uuid not null references public.jams(id) on delete cascade,
  label text not null check (length(btrim(label)) between 1 and 80),
  url text not null check (url ~ '^https://[^[:space:]/?#]+[^[:space:]]*$' and length(url) <= 2048),
  unique (jam_id, url)
);

-- One replaceable invitation per private jam. No plaintext token is stored.
create table jam_private.invites (
  jam_id uuid primary key references public.jams(id) on delete cascade,
  token_hash bytea not null unique,
  expires_at timestamptz not null
);
alter table jam_private.invites enable row level security;
revoke all on jam_private.invites from public, anon, authenticated;

insert into public.genres (name,slug) values
  ('Action','action'), ('Adventure','adventure'), ('Horror','horror'), ('Puzzle','puzzle'),
  ('Simulation','simulation'), ('Strategy','strategy'), ('RPG','rpg'), ('Platformer','platformer');

insert into public.tags (name,slug) values
  ('Beginner Friendly','beginner-friendly'), ('48 Hour','48-hour'), ('Solo','solo'),
  ('Pixel Art','pixel-art'), ('Cozy','cozy'), ('No AI','no-ai'),
  ('Open Source','open-source'), ('Educational','educational'), ('Sponsored','sponsored');

-- Read verification from Auth, not user-editable metadata or a client-supplied field.
create function jam_private.verified_user_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from auth.users
  where id = (select auth.uid()) and email_confirmed_at is not null
    and email is not null and deleted_at is null and not is_anonymous
$$;

-- Only a trusted administrative process may set this flag after age verification.
create function jam_private.adult_access() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users where id = (select jam_private.verified_user_id())
      and raw_app_meta_data -> 'adult_verified' = 'true'::jsonb
  )
$$;

create function jam_private.prepare_jam() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.created_at := now();
    new.published_at := null;
  else
    if new.id <> old.id or new.host_id <> old.host_id then
      raise exception 'Jam identity and host cannot be changed';
    end if;
    new.created_at := old.created_at;
    new.published_at := old.published_at;
  end if;

  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  new.updated_at := now();

  if tg_op = 'INSERT' or new.timezone is distinct from old.timezone then
    if not exists (select 1 from pg_catalog.pg_timezone_names where name = new.timezone) then
      raise exception 'Unknown time zone';
    end if;
  end if;
  return new;
end
$$;
create trigger prepare_jam before insert or update on public.jams
  for each row execute function jam_private.prepare_jam();

-- An authenticated host can rotate an invitation or revoke it by passing null.
create function jam_private.set_jam_invite(p_jam_id uuid, p_expires_at timestamptz)
returns text language plpgsql security definer set search_path = '' as $$
declare
  token text;
begin
  perform 1 from public.jams j
    where j.id = p_jam_id and j.host_id = jam_private.verified_user_id()
      and j.visibility = 'private' and (not j.is_adult_only or jam_private.adult_access())
    for update;
  if not found then
    raise exception 'Only the verified host of a private jam can manage invites' using errcode = '42501';
  end if;

  if p_expires_at is null then
    delete from jam_private.invites where jam_id = p_jam_id;
    return null;
  end if;
  if not isfinite(p_expires_at) or p_expires_at <= now() then
    raise exception 'Invitation expiry must be in the future';
  end if;

  token := gen_random_uuid()::text || gen_random_uuid()::text;
  insert into jam_private.invites (jam_id, token_hash, expires_at)
    values (p_jam_id, sha256(convert_to(token,'UTF8')), p_expires_at)
    on conflict (jam_id) do update
    set token_hash = excluded.token_hash, expires_at = excluded.expires_at;
  return token;
end
$$;

create function public.set_jam_invite(p_jam_id uuid, p_expires_at timestamptz)
returns text language sql security invoker set search_path = '' as $$
  select jam_private.set_jam_invite(p_jam_id, p_expires_at)
$$;

create function jam_private.invited_jam() returns uuid
language sql stable security definer set search_path = '' as $$
  select jam_id from jam_private.invites
  where (select jam_private.verified_user_id()) is not null and expires_at > now()
    and token_hash = sha256(convert_to(
      nullif(current_setting('request.headers', true),'')::jsonb ->> 'x-jam-invite', 'UTF8'))
$$;

create function jam_private.clear_invite() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from jam_private.invites where jam_id = old.id;
  return new;
end
$$;
create trigger clear_invite after update of visibility, status on public.jams
  for each row when (old.visibility = 'private' and
    (new.visibility <> 'private' or new.status in ('archived','cancelled')))
  execute function jam_private.clear_invite();

revoke execute on all functions in schema jam_private from public, anon, authenticated, service_role;
grant execute on function jam_private.verified_user_id(), jam_private.adult_access(),
  jam_private.invited_jam(), jam_private.set_jam_invite(uuid,timestamptz) to authenticated;
revoke execute on function public.set_jam_invite(uuid,timestamptz) from public, anon, authenticated, service_role;
grant execute on function public.set_jam_invite(uuid,timestamptz) to authenticated;

alter table public.jams enable row level security;
alter table public.genres enable row level security;
alter table public.tags enable row level security;
alter table public.jam_genres enable row level security;
alter table public.jam_tags enable row level security;
alter table public.jam_themes enable row level security;
alter table public.jam_links enable row level security;

revoke all on public.jams, public.genres, public.tags, public.jam_genres, public.jam_tags,
  public.jam_themes, public.jam_links from public, anon, authenticated, service_role;
grant select on public.jams, public.genres, public.tags, public.jam_genres, public.jam_tags,
  public.jam_themes, public.jam_links to anon, authenticated;
grant insert, update on public.jams to authenticated;
grant insert, delete on public.jam_genres, public.jam_tags to authenticated;
grant insert, update, delete on public.jam_themes, public.jam_links to authenticated;
grant select, insert, update, delete on public.jams, public.genres, public.tags,
  public.jam_genres, public.jam_tags, public.jam_themes, public.jam_links to service_role;

create policy read_genres on public.genres for select to anon, authenticated using (true);
create policy read_tags on public.tags for select to anon, authenticated using (true);

create policy guest_jams on public.jams for select to anon using (
  status = 'published' and not is_adult_only and (
    visibility = 'public' or (visibility = 'unlisted' and
      slug = (select nullif(current_setting('request.headers',true),'')::jsonb ->> 'x-jam-slug'))
  )
);
create policy member_jams on public.jams for select to authenticated using (
  (not is_adult_only or (select jam_private.adult_access())) and (
    host_id = (select auth.uid()) or (
      status = 'published' and (
        visibility = 'public' or
        (visibility = 'unlisted' and
          slug = (select nullif(current_setting('request.headers',true),'')::jsonb ->> 'x-jam-slug')) or
        (visibility = 'private' and id = (select jam_private.invited_jam()))
      )
    )
  )
);
create policy create_jams on public.jams for insert to authenticated with check (
  host_id = (select jam_private.verified_user_id())
  and (not is_adult_only or (select jam_private.adult_access()))
);
create policy edit_jams on public.jams for update to authenticated
  using (host_id = (select jam_private.verified_user_id())
    and (not is_adult_only or (select jam_private.adult_access())))
  with check (host_id = (select jam_private.verified_user_id())
    and (not is_adult_only or (select jam_private.adult_access())));

-- All related rows inherit the parent jam's visibility. Themes also require reveal.
create policy read_jam_themes on public.jam_themes for select to anon, authenticated using (
  exists (select 1 from public.jams j where j.id = jam_id
    and (j.host_id = (select auth.uid()) or coalesce(reveal_at,j.starts_at) <= now()))
);

create policy read_jam_genres on public.jam_genres for select to anon, authenticated
  using (exists (select 1 from public.jams j where j.id = jam_id));
create policy add_jam_genres on public.jam_genres for insert to authenticated
  with check (exists (select 1 from public.jams j
    where j.id = jam_id and j.host_id = (select jam_private.verified_user_id())));
create policy remove_jam_genres on public.jam_genres for delete to authenticated
  using (exists (select 1 from public.jams j
    where j.id = jam_id and j.host_id = (select jam_private.verified_user_id())));

create policy read_jam_tags on public.jam_tags for select to anon, authenticated
  using (exists (select 1 from public.jams j where j.id = jam_id));
create policy add_jam_tags on public.jam_tags for insert to authenticated
  with check (exists (select 1 from public.jams j
    where j.id = jam_id and j.host_id = (select jam_private.verified_user_id())));
create policy remove_jam_tags on public.jam_tags for delete to authenticated
  using (exists (select 1 from public.jams j
    where j.id = jam_id and j.host_id = (select jam_private.verified_user_id())));

create policy read_jam_links on public.jam_links for select to anon, authenticated
  using (exists (select 1 from public.jams j where j.id = jam_id));
create policy add_jam_links on public.jam_links for insert to authenticated
  with check (exists (select 1 from public.jams j
    where j.id = jam_id and j.host_id = (select jam_private.verified_user_id())));
create policy remove_jam_links on public.jam_links for delete to authenticated
  using (exists (select 1 from public.jams j
    where j.id = jam_id and j.host_id = (select jam_private.verified_user_id())));
create policy edit_jam_links on public.jam_links for update to authenticated
  using (exists (select 1 from public.jams j
    where j.id = jam_id and j.host_id = (select jam_private.verified_user_id())))
  with check (exists (select 1 from public.jams j
    where j.id = jam_id and j.host_id = (select jam_private.verified_user_id())));

create policy add_jam_themes on public.jam_themes for insert to authenticated
  with check (exists (select 1 from public.jams j
    where j.id = jam_id and j.host_id = (select jam_private.verified_user_id())));
create policy remove_jam_themes on public.jam_themes for delete to authenticated
  using (exists (select 1 from public.jams j
    where j.id = jam_id and j.host_id = (select jam_private.verified_user_id())));
create policy edit_jam_themes on public.jam_themes for update to authenticated
  using (exists (select 1 from public.jams j
    where j.id = jam_id and j.host_id = (select jam_private.verified_user_id())))
  with check (exists (select 1 from public.jams j
    where j.id = jam_id and j.host_id = (select jam_private.verified_user_id())));
