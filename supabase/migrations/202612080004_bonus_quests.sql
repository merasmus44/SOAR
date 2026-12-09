begin;

create table public.bonus_quests (like public.daily_quests including all);
alter table public.bonus_quests add foreign key (quest_date) references public.daily_quests(quest_date);
alter table public.bonus_quests enable row level security;
revoke all on public.bonus_quests from public, anon, authenticated;
grant select on public.bonus_quests to authenticated;
grant select, insert on public.bonus_quests to service_role;

create policy "Read today's bonus quest" on public.bonus_quests for select to authenticated
using (
  quest_date = (now() at time zone 'America/New_York')::date
  and exists (
    select 1 from public.quest_completions
    where quest_completions.quest_date = bonus_quests.quest_date
      and quest_completions.user_id = (select auth.uid())
  )
);

alter table public.daily_quests add column bonus_retry_after timestamptz;
-- Readers only need the public quest fields.
revoke select on public.daily_quests from authenticated;
grant select (quest_date, title, instructions, category, minutes)
on public.daily_quests to authenticated;

create function public.claim_bonus_quest(target_date date)
returns boolean
language sql
security definer
set search_path = ''
as $$
  with claimed as (
    update public.daily_quests
    set bonus_retry_after = now() + interval '30 seconds'
    where quest_date = target_date
      and target_date = (now() at time zone 'America/New_York')::date
      and (bonus_retry_after is null or bonus_retry_after <= now())
      and not exists (select 1 from public.bonus_quests where quest_date = target_date)
    returning quest_date
  )
  select exists (select 1 from claimed);
$$;

revoke all on function public.claim_bonus_quest(date) from public, anon, authenticated;
grant execute on function public.claim_bonus_quest(date) to service_role;

commit;
