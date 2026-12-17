-- ADERINTOOS ACA AI cloud pilot schema. Safe to run more than once.
create table if not exists public.academic_records (
 id uuid primary key default gen_random_uuid(),
 owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
 kind text not null check (kind in ('memory','funding','event','contact','document','publication')),
 title text not null check (char_length(title) between 1 and 300),
 text text not null check (char_length(text) <= 50000),
 created timestamptz not null default now()
);
alter table public.academic_records enable row level security;
revoke all on public.academic_records from anon;
revoke all on public.academic_records from authenticated;
grant select, insert, delete on public.academic_records to authenticated;
drop policy if exists own_read on public.academic_records;
drop policy if exists own_insert on public.academic_records;
drop policy if exists own_delete on public.academic_records;
create policy own_read on public.academic_records for select to authenticated using (owner = (select auth.uid()));
create policy own_insert on public.academic_records for insert to authenticated with check (owner = (select auth.uid()));
create policy own_delete on public.academic_records for delete to authenticated using (owner = (select auth.uid()));
create index if not exists academic_owner_created on public.academic_records(owner, created desc);
