-- Run only after creating the intended owner's account in Supabase Authentication.
-- Replace owner@example.com below with the verified owner email.
-- Entire migration is transactional; it aborts if the owner account is missing.
begin;
create table if not exists public.smokehouse_store (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.smokehouse_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.smokehouse_admins enable row level security;
revoke all on public.smokehouse_admins from public, anon, authenticated;

do $$
declare owner_id uuid;
begin
  select id into owner_id from auth.users
    where lower(email) = lower('owner@example.com') and email_confirmed_at is not null;
  if owner_id is null then
    raise exception 'Create and verify the owner account before applying this migration';
  end if;
  insert into public.smokehouse_admins(user_id) values (owner_id) on conflict do nothing;
end $$;

create or replace function public.smokehouse_is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.smokehouse_admins where user_id = (select auth.uid()));
$$;
revoke all on function public.smokehouse_is_admin() from public, anon, authenticated;
grant execute on function public.smokehouse_is_admin() to authenticated;

alter table public.smokehouse_store enable row level security;
-- Remove all legacy permissive policies from this catalogue table only.
do $$
declare policy_row record;
begin
  for policy_row in select policyname from pg_policies where schemaname = 'public' and tablename = 'smokehouse_store' loop
    execute format('drop policy %I on public.smokehouse_store', policy_row.policyname);
  end loop;
end $$;
revoke all on public.smokehouse_store from public, anon, authenticated;
grant select on public.smokehouse_store to anon, authenticated;
grant insert, update on public.smokehouse_store to authenticated;
create policy smokehouse_public_catalog_read on public.smokehouse_store for select to anon, authenticated using (id = 'catalog');
create policy smokehouse_owner_insert on public.smokehouse_store for insert to authenticated with check (id = 'catalog' and (select public.smokehouse_is_admin()));
create policy smokehouse_owner_update on public.smokehouse_store for update to authenticated using (id = 'catalog' and (select public.smokehouse_is_admin())) with check (id = 'catalog' and (select public.smokehouse_is_admin()));
-- Do not expose credentials, legacy PINs, or cloud connection settings in the public row.
update public.smokehouse_store
set data = jsonb_set(data, '{settings}', coalesce((select jsonb_object_agg(key, value) from jsonb_each(case when jsonb_typeof(data->'settings') = 'object' then data->'settings' else '{}'::jsonb end) where key in ('shopName','tagline','phone','whatsapp','cleanWhatsApp','address','googleMapsUrl','hours','currencySymbol','deliveryNotes','upiId')), '{}'::jsonb))
where id = 'catalog';
commit;


