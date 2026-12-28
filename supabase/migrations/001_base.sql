-- EchoBreaker keeps everything in its own schema, so it can live alone or beside other apps.
-- Nobody reads a table directly from the browser: each action is a function, and row rules apply under it.
create schema if not exists echobreaker;
grant usage on schema echobreaker to authenticated;

-- How often each person used the AI today. Protects the server's key.
create table echobreaker.ai_use (
  person uuid not null references auth.users on delete cascade,
  day date not null default current_date,
  n int not null default 0,
  primary key (person, day)
);
alter table echobreaker.ai_use enable row level security;

create function echobreaker.take_ai() returns text language plpgsql security definer set search_path = '' as $$
declare used int; everyone bigint;
begin
  if auth.uid() is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then return 'signin'; end if;
  select coalesce(sum(n), 0) into everyone from echobreaker.ai_use where day = current_date;
  if everyone >= 1000 then return 'today'; end if;
  insert into echobreaker.ai_use as u (person, n) values (auth.uid(), 1)
    on conflict (person, day) do update set n = u.n + 1 returning n into used;
  return case when used > 40 then 'today' else 'ok' end;
end $$;
