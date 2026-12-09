begin;

-- Keep individual completion rows private. Share only a name and total for each participant.
create function public.quest_leaderboard()
returns table (place bigint, display_name text, quests_completed bigint, is_you boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with scores as (
    select user_id, count(*) as total
    from public.quest_completions
    group by user_id
  )
  select
    rank() over (order by scores.total desc),
    coalesce(
      nullif(split_part(trim(users.raw_user_meta_data ->> 'full_name'), ' ', 1), ''),
      'SOAR member'
    ),
    scores.total,
    users.id = auth.uid()
  from scores
  join auth.users on users.id = scores.user_id
  where auth.uid() is not null
  order by scores.total desc, users.id
  limit 100;
$$;

revoke all on function public.quest_leaderboard() from public, anon, authenticated;
grant execute on function public.quest_leaderboard() to authenticated;

commit;
