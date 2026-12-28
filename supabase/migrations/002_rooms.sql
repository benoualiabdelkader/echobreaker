-- A live round: a teacher opens it, groups enter with the code, and each group judges the same cards.
-- Groups are guests: no name of a child, no email. Rounds are deleted after 60 days.
create table echobreaker.rounds (
  id uuid primary key default gen_random_uuid(),
  teacher uuid not null references auth.users on delete cascade,
  code text not null unique,
  cards text[] not null check (cardinality(cards) between 1 and 20 and length(array_to_string(cards, '')) <= 400),
  closed boolean not null default false,
  made timestamptz not null default now()
);
create index on echobreaker.rounds (teacher, made);
create table echobreaker.groups (
  id uuid primary key default gen_random_uuid(),
  round uuid not null references echobreaker.rounds on delete cascade,
  person uuid not null references auth.users on delete cascade,
  name text not null check (length(name) between 1 and 40),
  made timestamptz not null default clock_timestamp(),
  unique (round, person)
);
create unique index on echobreaker.groups (round, lower(name));
create table echobreaker.answers (
  grp uuid not null references echobreaker.groups on delete cascade,
  card text not null,
  plays boolean not null, -- the group's answer: does this post play them?
  primary key (grp, card)
);
-- Closed tables: only the functions below reach them.
alter table echobreaker.rounds enable row level security; alter table echobreaker.groups enable row level security; alter table echobreaker.answers enable row level security;

create function echobreaker.new_code() returns text language sql volatile set search_path = '' as $$ select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + get_byte(b, i) % 31, 1), '') from (select uuid_send(gen_random_uuid()) b) x, generate_series(0, 5) i $$;

create function echobreaker.open_round(cards text[]) returns uuid language plpgsql security definer set search_path = '' as $$
declare made_id uuid;
begin
  if auth.uid() is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then raise exception 'signin'; end if;
  delete from echobreaker.rounds where made < now() - interval '60 days';
  if (select count(*) from echobreaker.rounds r where r.teacher = auth.uid()) >= 100 then raise exception 'full'; end if;
  update echobreaker.rounds r set closed = true where r.teacher = auth.uid() and not r.closed;
  insert into echobreaker.rounds (teacher, code, cards) values (auth.uid(), echobreaker.new_code(), open_round.cards) returning id into made_id; return made_id;
end $$;

-- The teacher's rounds, newest first, with every group's answers.
create function echobreaker.my_rounds() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'code', r.code, 'cards', r.cards, 'closed', r.closed, 'made', r.made,
    'groups', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'answers', coalesce((select jsonb_object_agg(a.card, a.plays) from echobreaker.answers a where a.grp = g.id), '{}')) order by g.made) from echobreaker.groups g where g.round = r.id), '[]')) order by r.made desc), '[]')
  from (select * from echobreaker.rounds where teacher = auth.uid() order by made desc limit 12) r
$$;
create function echobreaker.close_round(round uuid) returns void language plpgsql security definer set search_path = '' as $$
begin update echobreaker.rounds r set closed = true where r.id = close_round.round and r.teacher = auth.uid(); if not found then raise exception 'not_yours'; end if; end $$;
create function echobreaker.delete_round(round uuid) returns void language plpgsql security definer set search_path = '' as $$
begin delete from echobreaker.rounds r where r.id = delete_round.round and r.teacher = auth.uid(); if not found then raise exception 'not_yours'; end if; end $$;

-- What one group sees: the cards and its own answers. Never the other groups'.
create function echobreaker.my_seat(grp uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('grp', g.id, 'name', g.name, 'cards', r.cards, 'closed', r.closed, 'answers', coalesce((select jsonb_object_agg(a.card, a.plays) from echobreaker.answers a where a.grp = g.id), '{}'))
  from echobreaker.groups g join echobreaker.rounds r on r.id = g.round where g.id = my_seat.grp and g.person = auth.uid()
$$;
create function echobreaker.enter_round(code text, name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r uuid; g uuid; shut boolean;
begin
  if auth.uid() is null then raise exception 'signin'; end if;
  select x.id, x.closed into r, shut from echobreaker.rounds x where x.code = upper(regexp_replace(enter_round.code, '[^A-Za-z0-9]', '', 'g')) and x.made > now() - interval '1 day'; if r is null then raise exception 'code'; end if;
  select x.id into g from echobreaker.groups x where x.round = r and x.person = auth.uid();
  if g is null then
    if shut then raise exception 'closed'; end if; if (select count(*) from echobreaker.groups x where x.round = r) >= 60 then raise exception 'full'; end if;
    begin insert into echobreaker.groups (round, person, name) values (r, auth.uid(), trim(enter_round.name)) returning id into g; exception when unique_violation then raise exception 'name_taken'; end;
  end if; return echobreaker.my_seat(g);
end $$;
create function echobreaker.answer(grp uuid, card text, plays boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from echobreaker.groups g join echobreaker.rounds r on r.id = g.round where g.id = answer.grp and g.person = auth.uid() and answer.card = any (r.cards) and not r.closed; if not found then raise exception 'closed'; end if;
  insert into echobreaker.answers as a (grp, card, plays) values (answer.grp, answer.card, answer.plays) on conflict on constraint answers_pkey do update set plays = excluded.plays; return echobreaker.my_seat(answer.grp);
end $$;

create function echobreaker.erase() returns void language plpgsql security definer set search_path = '' as $$
begin if auth.uid() is null then raise exception 'signin'; end if; delete from echobreaker.rounds where teacher = auth.uid(); delete from echobreaker.groups where person = auth.uid(); end $$;

revoke execute on all functions in schema echobreaker from public, anon;
grant execute on all functions in schema echobreaker to authenticated;
revoke execute on function echobreaker.new_code() from authenticated;
