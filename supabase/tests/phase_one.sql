-- Run as the migration owner. All fixtures, including Auth identities, are rolled back.
begin;
do $test$
declare
  host uuid := gen_random_uuid();
  member uuid := gen_random_uuid();
  unverified uuid := gen_random_uuid();
  prefix text := 'jamtest-' || host::text;
  visible_id uuid;
  secret_id uuid;
  old_token text;
  token text;
  start_time timestamptz := '2028-01-01 00:00:00+00';
  duration interval;
begin
  insert into auth.users(id,email,email_confirmed_at,raw_app_meta_data) values
    (host,host::text || '@example.invalid',now(),'{"adult_verified":true}'),
    (member,member::text || '@example.invalid',now(),'{}'),
    (unverified,unverified::text || '@example.invalid',null,'{}');

  set local role authenticated;
  perform set_config('request.jwt.claim.sub',unverified::text,true);
  begin
    insert into public.jams(name,slug) values ('Unverified',prefix);
    raise exception 'Unverified host accepted';
  exception when insufficient_privilege then null;
  end;

  perform set_config('request.jwt.claim.sub',host::text,true);
  insert into public.jams(name,slug) values ('Draft',prefix);
  foreach duration in array array[interval '59 minutes', interval '1 year 1 second'] loop
    begin
      insert into public.jams(name,slug,starts_at,ends_at)
        values ('Bad duration',prefix||'-invalid',start_time,start_time+duration);
      raise exception 'Bad duration accepted';
    exception when check_violation then null;
    end;
  end loop;

  insert into public.jams(name,slug,short_description,description,cover_image,starts_at,
                          ends_at,status,visibility,ai_policy,is_adult_only)
  select kind,prefix||'-'||kind,'Preview','Description','test.webp',start_time,
         start_time + case when kind='private' then interval '1 year' else interval '1 hour' end,
         'published',case when kind='adult' then 'public' else kind end,'allowed',kind='adult'
    from unnest(array['public','private','unlisted','adult']) kind;

  select id into strict visible_id from public.jams where slug = prefix||'-public';
  select id into strict secret_id from public.jams where slug = prefix||'-private';

  insert into public.jam_themes(jam_id,theme,reveal_at) values
    (visible_id,'Hidden',now()+interval '1 day'),(visible_id,'Released',now()-interval '1 day');
  insert into public.jam_links(jam_id,label,url) values (secret_id,'Site','https://example.org');
  insert into public.jam_tags(jam_id,tag_id) select visible_id,id from public.tags limit 2;
  insert into public.jam_genres(jam_id,genre_id) select visible_id,id from public.genres limit 2;

  if (select count(*) from public.jam_themes where jam_id=visible_id) <> 2 then
    raise exception 'Host cannot read unreleased theme';
  end if;
  begin
    update public.jams set ai_policy='custom' where id=visible_id;
    raise exception 'Missing AI terms accepted';
  exception when check_violation then null;
  end;
  old_token := public.set_jam_invite(secret_id,now()+interval '1 day');
  token := public.set_jam_invite(secret_id,now()+interval '1 day');

  perform set_config('request.jwt.claim.sub','',true);
  set local role anon;
  if (select count(*) from public.jams where slug like prefix||'%') <> 1
    or not exists(select from public.jams where id=visible_id)
    or (select count(*) from public.jam_themes where jam_id=visible_id) <> 1
    or exists(select from public.jam_themes where jam_id=visible_id and theme='Hidden')
    or exists(select from public.jam_links where jam_id=secret_id) then
    raise exception 'Guest visibility failed';
  end if;
  perform set_config('request.headers',json_build_object('x-jam-slug',prefix||'-unlisted')::text,true);
  if not exists(select from public.jams where slug=prefix||'-unlisted') then
    raise exception 'Unlisted lookup failed';
  end if;

  set local role authenticated;
  perform set_config('request.jwt.claim.sub',member::text,true);
  perform set_config('request.headers',json_build_object('x-jam-invite',old_token)::text,true);
  if (select count(*) from public.jams where slug like prefix||'%') <> 1 then
    raise exception 'Invalid invite or restricted content visible';
  end if;

  begin
    insert into public.tags(name,slug) values ('Fake',prefix);
    raise exception 'Member could create tag';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.set_jam_invite(secret_id,null);
    raise exception 'Non-host managed invite';
  exception when insufficient_privilege then null;
  end;

  perform set_config('request.headers',json_build_object('x-jam-invite',token)::text,true);
  if not exists(select from public.jam_links where jam_id=secret_id) then
    raise exception 'Valid invitation denied';
  end if;
  update public.jams set name='Edited' where id=secret_id;
  if found then raise exception 'Member edited another host jam'; end if;

  perform set_config('request.jwt.claim.sub',host::text,true);
  perform public.set_jam_invite(secret_id,null);
  perform set_config('request.jwt.claim.sub',member::text,true);
  if exists(select from public.jams where id=secret_id) then
    raise exception 'Revoked invitation accepted';
  end if;
  reset role;
end
$test$;
select 'Phase 1 checks passed' as result;
rollback;
