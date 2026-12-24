begin;
do $test$
declare
  owner_id uuid:=gen_random_uuid();
  other_id uuid:=gen_random_uuid();
begin
  insert into auth.users(id,raw_user_meta_data) values
    (owner_id,'{"username":"Example_Test_984"}'),(other_id,'{}');
  set local role anon;
  if public.username_available('example_test_984') or
     not exists(select from public.profiles where id=owner_id and username='Example_Test_984')
    then raise exception 'Profile creation or lookup failed'; end if;
  set local role authenticated;
  perform set_config('request.jwt.claim.sub',owner_id::text,true);
  update public.profiles set username='Changed_Test_984',website='https://example.org',
    social_links='{"Site":"https://example.org"}' where id=owner_id;
  if not found then raise exception 'Owner update failed'; end if;
  update public.profiles set bio='Other' where id=other_id;
  if found then raise exception 'Cross-account edit allowed'; end if;
  begin
    update public.profiles set username='ab' where id=owner_id;
    raise exception 'Invalid username accepted';
  exception when check_violation then null; end;
  begin
    update public.profiles set social_links='{"Site":"invalid"}' where id=owner_id;
    raise exception 'Invalid link accepted';
  exception when check_violation then null; end;
  perform set_config('request.jwt.claim.sub',other_id::text,true);
  begin
    update public.profiles set username='changed_test_984' where id=other_id;
    raise exception 'Duplicate accepted';
  exception when unique_violation then null; end;
  reset role;
end
$test$;
select 'Profile checks passed' as result;
rollback;
