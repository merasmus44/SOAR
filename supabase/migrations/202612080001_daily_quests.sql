begin;

create table public.daily_quests (
  quest_date date primary key,
  title text not null check (char_length(trim(title)) between 1 and 90),
  instructions text not null check (char_length(trim(instructions)) between 1 and 350),
  category text not null check (category in ('Social', 'Outdoors', 'Creative')),
  minutes integer not null check (minutes between 1 and 20)
);

create table public.quest_completions (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  quest_date date not null references public.daily_quests(quest_date),
  primary key (user_id, quest_date)
);

alter table public.daily_quests enable row level security;
alter table public.quest_completions enable row level security;
revoke all on public.daily_quests, public.quest_completions from public, anon, authenticated;
grant select on public.daily_quests, public.quest_completions to authenticated;
grant insert (quest_date) on public.quest_completions to authenticated;

create policy "Read released quests" on public.daily_quests for select to authenticated
using (quest_date <= (now() at time zone 'America/New_York')::date);

create policy "Read own completions" on public.quest_completions for select to authenticated
using (user_id = (select auth.uid()));

create policy "Complete today's quest" on public.quest_completions for insert to authenticated
with check (
  user_id = (select auth.uid())
  and quest_date = (now() at time zone 'America/New_York')::date
);

commit;
