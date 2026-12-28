-- Meja: everything the calorie tracker for two keeps in the database.
-- Paste all of it into Supabase > SQL Editor and press Run. It can be run again at any time; nothing that is already saved gets lost.
-- When it worked, the answer says: Done. Meja is ready.

-- ── what is kept ───────────────────────────────────────────────────────────────────────────────
-- a table seats one or two people; the code is how the second one finds it
create table if not exists public.meja_tables (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create table if not exists public.meja_seats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  table_id uuid not null references public.meja_tables(id) on delete cascade,
  joined_at timestamptz not null default now()
);
create index if not exists meja_seats_table on public.meja_seats(table_id);

-- what the other person may see of you
create table if not exists public.meja_people (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  target int check (target between 800 and 6000),
  show_weight boolean not null default false,
  adds_moves boolean not null default false,
  updated_at timestamptz not null default now()
);
-- what only you see
create table if not exists public.meja_body (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  sex text not null check (sex in ('f', 'm')),
  born int not null check (born between 1900 and 2100),
  height numeric(4,1) not null check (height between 100 and 230),
  life numeric(4,3) not null default 1.2 check (life between 1 and 2.5),
  aim text not null default 'keep' check (aim in ('lose', 'keep', 'gain')),
  pace numeric(3,2) not null default 0 check (pace between 0 and 1),
  burn int check (burn between 800 and 8000),
  typed int check (typed between 1200 and 6000),
  updated_at timestamptz not null default now()
);
create table if not exists public.meja_food (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  with_id uuid references auth.users(id) on delete set null,
  day date not null,
  at timestamptz not null default now(),
  food text check (char_length(food) <= 60),
  name text not null check (char_length(name) between 1 and 80),
  look text not null default 'mixedrice' check (char_length(look) <= 40),
  serving text check (char_length(serving) <= 80),
  kcal numeric(8,2) not null check (kcal between 0 and 20000),
  qty numeric(6,2) not null default 1 check (qty > 0 and qty <= 100),
  part numeric(5,4) not null default 1 check (part between 0 and 1),
  updated_at timestamptz not null default now()
);
create index if not exists meja_food_user_day on public.meja_food(user_id, day);
create index if not exists meja_food_with_day on public.meja_food(with_id, day) where with_id is not null;
create table if not exists public.meja_moves (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day date not null,
  at timestamptz not null default now(),
  move text check (char_length(move) <= 60),
  name text not null check (char_length(name) between 1 and 80),
  met numeric(4,1) check (met between 1 and 25),
  minutes int check (minutes between 1 and 1440),
  kcal numeric(7,1) check (kcal between 0 and 10000),
  updated_at timestamptz not null default now(),
  check (kcal is not null or (met is not null and minutes is not null))
);
create index if not exists meja_moves_user_day on public.meja_moves(user_id, day);
create table if not exists public.meja_weights (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day date not null,
  kg numeric(5,2) not null check (kg between 20 and 400),
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);
-- your own dishes, and numbers you changed
create table if not exists public.meja_dishes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  food text check (char_length(food) <= 60),
  name text not null check (char_length(name) between 1 and 80),
  look text not null default 'mixedrice' check (char_length(look) <= 40),
  serving text check (char_length(serving) <= 80),
  kcal numeric(8,2) not null check (kcal between 0 and 20000),
  updated_at timestamptz not null default now()
);
create index if not exists meja_dishes_user on public.meja_dishes(user_id);

-- ── who sees what ──────────────────────────────────────────────────────────────────────────────
-- you and the person at your table
create or replace function public.meja_us() returns setof uuid language sql stable security definer set search_path = '' as $$
  select s.user_id from public.meja_seats s where s.table_id = (select m.table_id from public.meja_seats m where m.user_id = auth.uid())
  union select auth.uid() where auth.uid() is not null
$$;
-- the people whose weight you may see: yourself, and the other one only while they allow it
create or replace function public.meja_scales() returns setof uuid language sql stable security definer set search_path = '' as $$
  select p.user_id from public.meja_people p where p.show_weight and p.user_id in (select public.meja_us())
  union select auth.uid() where auth.uid() is not null
$$;

do $$
declare t text; p record;
begin
  foreach t in array array['meja_tables','meja_seats','meja_people','meja_body','meja_food','meja_moves','meja_weights','meja_dishes'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated, public', t);
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop execute format('drop policy %I on public.%I', p.policyname, t); end loop;
  end loop;
  foreach t in array array['meja_people','meja_body','meja_food','meja_moves','meja_weights','meja_dishes'] loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
  grant select on public.meja_seats to authenticated;
end $$;

create policy see on public.meja_seats for select to authenticated using (user_id in (select public.meja_us()));
create policy see on public.meja_people for select to authenticated using (user_id in (select public.meja_us()));
create policy own on public.meja_people for insert to authenticated with check (user_id = (select auth.uid()));
create policy change on public.meja_people for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own on public.meja_body for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy see on public.meja_food for select to authenticated using (user_id in (select public.meja_us()) or with_id = (select auth.uid()));
create policy own on public.meja_food for insert to authenticated with check (user_id = (select auth.uid()) and (with_id is null or (with_id <> (select auth.uid()) and with_id in (select public.meja_us()))));
create policy change on public.meja_food for update to authenticated using (user_id = (select auth.uid()) or (with_id = (select auth.uid()) and user_id in (select public.meja_us()))) with check (user_id = (select auth.uid()) or user_id in (select public.meja_us()));
create policy remove on public.meja_food for delete to authenticated using (user_id = (select auth.uid()) or (with_id = (select auth.uid()) and user_id in (select public.meja_us())));

create policy see on public.meja_moves for select to authenticated using (user_id in (select public.meja_us()));
create policy own on public.meja_moves for insert to authenticated with check (user_id = (select auth.uid()));
create policy change on public.meja_moves for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy remove on public.meja_moves for delete to authenticated using (user_id = (select auth.uid()));

create policy see on public.meja_weights for select to authenticated using (user_id in (select public.meja_scales()));
create policy own on public.meja_weights for insert to authenticated with check (user_id = (select auth.uid()));
create policy change on public.meja_weights for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy remove on public.meja_weights for delete to authenticated using (user_id = (select auth.uid()));

create policy see on public.meja_dishes for select to authenticated using (user_id in (select public.meja_us()));
create policy own on public.meja_dishes for insert to authenticated with check (user_id = (select auth.uid()));
create policy change on public.meja_dishes for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy remove on public.meja_dishes for delete to authenticated using (user_id = (select auth.uid()));

-- ── small rules ────────────────────────────────────────────────────────────────────────────────
create or replace function public.meja_stamp() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
-- a dish stays with the one who wrote it down, and can only be shared with the person at the same table
create or replace function public.meja_food_rules() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.updated_at := now();
  if tg_op = 'UPDATE' then
    new.user_id := old.user_id;
    if new.with_id is distinct from old.with_id and new.with_id is not null and (new.with_id = new.user_id or new.with_id not in (select public.meja_us())) then
      raise exception 'A dish can only be shared with the person at your table' using errcode = '42501';
    end if;
  end if;
  return new;
end $$;
do $$
declare t text;
begin
  foreach t in array array['meja_people','meja_body','meja_moves','meja_weights','meja_dishes'] loop
    execute format('drop trigger if exists stamp on public.%I', t);
    execute format('create trigger stamp before insert or update on public.%I for each row execute function public.meja_stamp()', t);
  end loop;
  drop trigger if exists rules on public.meja_food;
  create trigger rules before insert or update on public.meja_food for each row execute function public.meja_food_rules();
end $$;

-- ── sitting down ───────────────────────────────────────────────────────────────────────────────
create or replace function public.meja_new_code() returns text language plpgsql volatile security definer set search_path = '' as $$
declare a constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; b bytea; c text;
begin
  loop
    b := decode(replace(gen_random_uuid()::text, '-', ''), 'hex'); c := '';
    for i in 0..9 loop if i not in (6, 8) then c := c || substr(a, 1 + get_byte(b, i) % 31, 1); end if; end loop;
    exit when not exists (select 1 from public.meja_tables where code = c);
  end loop;
  return c;
end $$;

-- called when Meja opens: gives you a seat the first time, and says who else is at the table
create or replace function public.meja_open() returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t uuid; other uuid; n int; called text; linked boolean := false;
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  if to_regclass('public.couple_members') is not null then
    begin execute 'select display_name from public.couple_members where user_id = $1 and display_name is not null order by joined_at desc limit 1' into called using me; exception when others then called := null; end;
  end if;
  select table_id into t from public.meja_seats where user_id = me;
  if t is null then
    perform pg_advisory_xact_lock(hashtext('meja_seats'));
    select table_id into t from public.meja_seats where user_id = me;
  end if;
  if t is null then
    -- two people who already share their lists on the other site share a table from the start
    if to_regclass('public.couple_members') is not null then
      begin
        execute 'select count(distinct b.user_id), min(b.user_id::text)::uuid from public.couple_members a join public.couple_members b on b.list_id = a.list_id and b.user_id <> a.user_id where a.user_id = $1' into n, other using me;
        if n = 1 then
          execute 'select count(distinct b.user_id) from public.couple_members a join public.couple_members b on b.list_id = a.list_id and b.user_id <> a.user_id where a.user_id = $1' into n using other;
          if n = 1 then select s.table_id into t from public.meja_seats s where s.user_id = other and (select count(*) from public.meja_seats x where x.table_id = s.table_id) = 1; end if;
        end if;
      exception when others then t := null; end;
    end if;
    linked := t is not null;
    if t is null then insert into public.meja_tables(code, created_by) values (public.meja_new_code(), me) returning id into t; end if;
    insert into public.meja_seats(user_id, table_id) values (me, t);
  end if;
  return jsonb_build_object('me', me, 'table', t, 'code', (select code from public.meja_tables where id = t), 'linked', linked, 'called', called,
    'people', (select coalesce(jsonb_agg(jsonb_build_object('user_id', s.user_id, 'name', p.name, 'target', p.target, 'show_weight', coalesce(p.show_weight, false), 'adds_moves', coalesce(p.adds_moves, false)) order by s.joined_at), '[]') from public.meja_seats s left join public.meja_people p on p.user_id = s.user_id where s.table_id = t));
end $$;

create or replace function public.meja_join(join_code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t uuid; mine uuid;
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtext('meja_seats'));
  select id into t from public.meja_tables where code = upper(regexp_replace(coalesce(join_code, ''), '[^A-Za-z0-9]', '', 'g'));
  if t is null then raise exception 'No table has that code'; end if;
  select table_id into mine from public.meja_seats where user_id = me;
  if mine = t then raise exception 'That is the code of the table you are at'; end if;
  if (select count(*) from public.meja_seats where table_id = t) >= 2 then raise exception 'That table already has two people'; end if;
  if mine is not null and (select count(*) from public.meja_seats where table_id = mine) > 1 then raise exception 'You already share a table. Leave it first, then join this one'; end if;
  insert into public.meja_seats(user_id, table_id) values (me, t) on conflict (user_id) do update set table_id = excluded.table_id, joined_at = now();
  if mine is not null then delete from public.meja_tables where id = mine; end if;
  return public.meja_open();
end $$;

-- to a table of your own; the other person keeps this one, with a new code
create or replace function public.meja_leave() returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); mine uuid; t uuid;
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtext('meja_seats'));
  select table_id into mine from public.meja_seats where user_id = me;
  if mine is not null and (select count(*) from public.meja_seats where table_id = mine) > 1 then
    insert into public.meja_tables(code, created_by) values (public.meja_new_code(), me) returning id into t;
    update public.meja_seats set table_id = t, joined_at = now() where user_id = me;
    update public.meja_tables set code = public.meja_new_code() where id = mine;
  end if;
  return public.meja_open();
end $$;

-- removes all you ever logged in Meja, and your seat. Your login stays
create or replace function public.meja_forget() returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); mine uuid;
begin
  if me is null then raise exception 'Sign in first' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtext('meja_seats'));
  update public.meja_food set with_id = null where with_id = me;
  delete from public.meja_food where user_id = me; delete from public.meja_moves where user_id = me; delete from public.meja_weights where user_id = me;
  delete from public.meja_dishes where user_id = me; delete from public.meja_body where user_id = me; delete from public.meja_people where user_id = me;
  select table_id into mine from public.meja_seats where user_id = me; delete from public.meja_seats where user_id = me;
  if mine is not null then if exists (select 1 from public.meja_seats where table_id = mine) then update public.meja_tables set code = public.meja_new_code() where id = mine; else delete from public.meja_tables where id = mine; end if; end if;
end $$;

do $$
declare f text;
begin
  foreach f in array array['meja_us()','meja_scales()','meja_open()','meja_join(text)','meja_leave()','meja_forget()'] loop
    execute 'revoke all on function public.' || f || ' from public, anon'; execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
  foreach f in array array['meja_new_code()','meja_stamp()','meja_food_rules()'] loop execute 'revoke all on function public.' || f || ' from public, anon, authenticated'; end loop;
end $$;

-- ── both phones at once ────────────────────────────────────────────────────────────────────────
-- weight and body are left out on purpose
do $$
declare t text;
begin
  foreach t in array array['meja_food','meja_moves','meja_people','meja_dishes','meja_seats'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      begin execute format('alter publication supabase_realtime add table public.%I', t); exception when others then raise notice 'Live updates for % are off: %', t, sqlerrm; end;
    end if;
  end loop;
end $$;
notify pgrst, 'reload schema';

select 'Done. Meja is ready.' as result;
