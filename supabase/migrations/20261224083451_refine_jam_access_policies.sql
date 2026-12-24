-- Keep request parsing outside the per-row portion of both read policies.
create function jam_private.requested_slug() returns text
language sql stable security invoker set search_path = '' as $$
  select nullif(current_setting('request.headers',true),'')::jsonb ->> 'x-jam-slug'
$$;
revoke execute on function jam_private.requested_slug() from public, anon, authenticated, service_role;
grant execute on function jam_private.requested_slug() to anon, authenticated;

-- Invites are accessed only through the restricted helpers, never as API rows.
create policy deny_direct_invite_access on jam_private.invites as restrictive
  for all to public using (false) with check (false);

alter policy guest_jams on public.jams to anon using (
  status = 'published' and not is_adult_only and (
    visibility = 'public' or (visibility = 'unlisted' and
      slug = (select jam_private.requested_slug()))
  )
);
alter policy member_jams on public.jams to authenticated using (
  (not is_adult_only or (select jam_private.adult_access())) and (
    host_id = (select auth.uid()) or (
      status = 'published' and (
        visibility = 'public' or
        (visibility = 'unlisted' and
          slug = (select jam_private.requested_slug())) or
        (visibility = 'private' and id = (select jam_private.invited_jam()))
      )
    )
  )
);
