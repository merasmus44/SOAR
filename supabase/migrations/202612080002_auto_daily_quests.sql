begin;

create schema if not exists soar_internal;
revoke all on schema soar_internal from public, anon, authenticated;

-- One short lease per day prevents simultaneous visits from calling Gemini twice.
create table soar_internal.quest_generation (
  quest_date date primary key,
  retry_after timestamptz not null
);

alter table soar_internal.quest_generation enable row level security;

create function public.claim_daily_quest(target_date date)
returns boolean
language sql
security definer
set search_path = ''
as $$
  with claimed as (
    insert into soar_internal.quest_generation (quest_date, retry_after)
    select target_date, now() + interval '30 seconds'
    where target_date = (now() at time zone 'America/New_York')::date
      and not exists (
        select 1 from public.daily_quests where quest_date = target_date
      )
    on conflict (quest_date) do update
      set retry_after = excluded.retry_after
      where soar_internal.quest_generation.retry_after <= now()
    returning quest_date
  )
  select exists (select 1 from claimed);
$$;

revoke all on function public.claim_daily_quest(date) from public, anon, authenticated;
grant execute on function public.claim_daily_quest(date) to service_role;
grant select, insert on public.daily_quests to service_role;

commit;
