create function jam_private.valid_social_links(links jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(links) = 'object' then
    (select count(*) <= 12 and coalesce(bool_and(
      length(btrim(key)) between 1 and 50 and jsonb_typeof(value) = 'string'
      and length(value #>> '{}') <= 2048
      and (value #>> '{}') ~ '^https://[^[:space:]/?#]+[^[:space:]]*$'
    ), true) from jsonb_each(links))
  else false end
$$;
revoke execute on function jam_private.valid_social_links(jsonb) from public, anon;
grant execute on function jam_private.valid_social_links(jsonb) to authenticated, service_role;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[a-zA-Z0-9_]{3,24}$'),
  display_name text not null check (length(btrim(display_name)) between 1 and 60),
  avatar_url text check (length(avatar_url) <= 2048 and avatar_url ~ '^https://[^[:space:]/?#]+[^[:space:]]*$'),
  bio text check (length(bio) <= 500),
  website text check (length(website) <= 2048 and website ~ '^https://[^[:space:]/?#]+[^[:space:]]*$'),
  social_links jsonb not null default '{}' check (jam_private.valid_social_links(social_links)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index profiles_username_unique on public.profiles(lower(username));

alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated, service_role;
grant select on public.profiles to anon, authenticated;
grant update (username, display_name, avatar_url, bio, website, social_links) on public.profiles to authenticated;
grant select,insert,update,delete on public.profiles to service_role;
create policy read_profiles on public.profiles for select to anon, authenticated using (true);
create policy update_own_profile on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create function jam_private.touch_profile() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end
$$;
revoke execute on function jam_private.touch_profile() from public,anon,authenticated;
create trigger touch_profile before update on public.profiles
  for each row execute function jam_private.touch_profile();

-- Reserve the requested handle atomically. Never copy email or privileges from metadata.
create function jam_private.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  handle text := new.raw_user_meta_data ->> 'username';
begin
  if handle is null then
    handle := 'user_' || left(replace(new.id::text,'-',''),19);
  end if;
  insert into public.profiles(id,username,display_name) values (new.id,handle,handle);
  return new;
end
$$;
revoke execute on function jam_private.create_profile() from public,anon,authenticated,service_role;
create trigger create_profile after insert on auth.users
  for each row execute function jam_private.create_profile();

insert into public.profiles(id,username,display_name)
select id,'projectjam_demo','Project Jam Demo' from auth.users
where raw_app_meta_data->>'demo_host'='true' and email='project-jam-demo@example.invalid';

create function public.username_available(candidate text) returns boolean
language sql stable security invoker set search_path = '' as $$
  select candidate ~ '^[a-zA-Z0-9_]{3,24}$'
    and not exists(select 1 from public.profiles where lower(username)=lower(candidate))
$$;
revoke execute on function public.username_available(text) from public, anon, authenticated;
grant execute on function public.username_available(text) to anon, authenticated;

