-- Existing profile policies restrict updates to the authenticated owner.
alter table public.profiles add column theme jsonb
  check (jsonb_typeof(theme) = 'object' and octet_length(theme::text) <= 1024);
grant update (theme) on public.profiles to authenticated;
