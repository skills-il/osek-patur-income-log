-- The income log in Postgres. The setup script (scripts/setup-db.mjs) runs this file once, on
-- deploy. To change the tables later, add a new file next to it; never edit one that already ran.

-- Who may use this copy. Signing up is not enough: Supabase lets anyone with the public key create
-- an account, so every policy below also asks for a row here. Only the server can add one.
create table public.members (
  user_id uuid primary key references auth.users on delete cascade,
  is_owner boolean not null default false,
  added_at timestamptz not null default now()
);
create unique index members_one_owner on public.members (is_owner) where is_owner;

create table public.entries (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null check (char_length(id) between 1 and 64),
  date date not null,
  -- Whole agorot. The upper limit is the largest whole number JavaScript holds exactly.
  agorot bigint not null check (agorot between 1 and 9007199254740991),
  client text not null default '' check (char_length(client) <= 2000),
  note text not null default '' check (char_length(note) <= 2000),
  equipment boolean not null default false,
  primary key (user_id, id)
);

create table public.settings (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  start_date date,
  last_backup date
);

alter table public.members enable row level security;
alter table public.entries enable row level security;
alter table public.settings enable row level security;

-- Start from nothing, then grant only what is needed. Older projects grant everything by default.
revoke all on public.members, public.entries, public.settings from anon, authenticated;
grant select on public.members to authenticated;
grant select, insert, update, delete on public.entries, public.settings to authenticated;
grant select, insert, delete on public.members to service_role;

create policy "members see themselves" on public.members
  for select to authenticated using (user_id = (select auth.uid()));

create policy "members keep their own entries" on public.entries
  for all to authenticated
  using (user_id = (select auth.uid()) and exists (select 1 from public.members m where m.user_id = (select auth.uid())))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.members m where m.user_id = (select auth.uid())));

create policy "members keep their own settings" on public.settings
  for all to authenticated
  using (user_id = (select auth.uid()) and exists (select 1 from public.members m where m.user_id = (select auth.uid())))
  with check (user_id = (select auth.uid()) and exists (select 1 from public.members m where m.user_id = (select auth.uid())));

-- The whole log in one piece, in the shape of a backup file. Reading the table through the API
-- would stop at 1,000 rows without saying so. Null for an account that is not a member.
create function public.read_log() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select case when exists (select 1 from public.members m where m.user_id = (select auth.uid())) then
    jsonb_build_object(
      'version', 1,
      -- Whose log this is: the account may have changed while the request was on its way.
      'owner', (select auth.uid()),
      'startDate', (select s.start_date from public.settings s where s.user_id = (select auth.uid())),
      'lastBackup', (select s.last_backup from public.settings s where s.user_id = (select auth.uid())),
      'entries', coalesce((
        select jsonb_agg(jsonb_build_object(
          'id', e.id, 'date', e.date, 'agorot', e.agorot,
          'client', e.client, 'note', e.note, 'equipment', e.equipment) order by e.date, e.id)
        from public.entries e where e.user_id = (select auth.uid())), '[]'::jsonb))
  end
$$;

-- Only what changed, all or nothing: two devices do not overwrite each other's entries, and a
-- restore from a backup can not stop halfway.
create function public.save_log(changes jsonb, owner uuid) returns void
language plpgsql security invoker set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if not exists (select 1 from public.members m where m.user_id = me) then
    raise exception 'not a member' using errcode = '42501';
  end if;
  -- One person's changes sent with another's session: possible when the account changes mid-request.
  if owner is distinct from me then
    raise exception 'these changes belong to another account' using errcode = '42501';
  end if;
  if (changes ->> 'replace')::boolean then
    delete from public.entries e where e.user_id = me;
  end if;
  delete from public.entries e
    where e.user_id = me and e.id in (select jsonb_array_elements_text(changes -> 'remove'));
  insert into public.entries (user_id, id, date, agorot, client, note, equipment)
    select me, x.id, x.date, x.agorot, x.client, x.note, x.equipment
    from jsonb_to_recordset(changes -> 'upsert')
      as x(id text, date date, agorot bigint, client text, note text, equipment boolean)
  on conflict (user_id, id) do update set
    date = excluded.date, agorot = excluded.agorot, client = excluded.client,
    note = excluded.note, equipment = excluded.equipment;
  -- A setting that is not mentioned stays as it is.
  insert into public.settings as s (user_id, start_date, last_backup)
    values (me, (changes ->> 'startDate')::date, (changes ->> 'lastBackup')::date)
  on conflict (user_id) do update set
    start_date = case when changes ? 'startDate' then excluded.start_date else s.start_date end,
    last_backup = case when changes ? 'lastBackup' then excluded.last_backup else s.last_backup end;
end
$$;

revoke execute on function public.read_log(), public.save_log(jsonb, uuid) from public, anon;
grant execute on function public.read_log(), public.save_log(jsonb, uuid) to authenticated;
