-- ÍKORA | Supabase PostgreSQL schema
-- Execute no SQL Editor do Supabase. Pode ser executado uma única vez num projecto novo.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'client' check (role in ('client','partner','admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name',''),
    case when new.raw_user_meta_data->>'account_type' = 'partner' then 'partner' else 'client' end
  ) on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin'); $$;

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.profiles(id) on delete restrict,
  property_name text not null,
  owner_name text not null,
  contact_email text not null,
  phone text not null,
  partner_type text not null,
  property_type text not null,
  province text not null default 'Luanda',
  municipality text not null,
  neighborhood text not null,
  address text not null,
  capacity integer not null check (capacity > 0),
  bedrooms integer not null default 0 check (bedrooms >= 0),
  bathrooms integer not null default 0 check (bathrooms >= 0),
  price_per_night numeric(12,2) not null check (price_per_night > 0),
  confirmation_mode text not null,
  availability_note text not null default 'A confirmar',
  description text not null,
  amenities text[] not null default '{}',
  photo_urls text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending','approved','rejected','corrections_requested')),
  review_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, listing_id)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete restrict,
  listing_id uuid not null references public.listings(id) on delete restrict,
  check_in date not null,
  check_out date not null,
  guests integer not null check (guests > 0),
  total_amount numeric(12,2),
  status text not null default 'requested' check (status in ('requested','confirmed','declined','cancelled','completed')),
  partner_note text,
  created_at timestamptz not null default now(),
  check (check_out > check_in)
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text not null,
  price_from numeric(12,2),
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete restrict,
  service_id uuid references public.services(id) on delete set null,
  details jsonb not null default '{}',
  status text not null default 'requested' check (status in ('requested','in_progress','completed','cancelled')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.favorites enable row level security;
alter table public.bookings enable row level security;
alter table public.services enable row level security;
alter table public.service_requests enable row level security;

drop policy if exists "profiles select own or admin" on public.profiles;
create policy "profiles select own or admin" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles update own name" on public.profiles;
create policy "profiles update own name" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()));

drop policy if exists "public read approved listings" on public.listings;
create policy "public read approved listings" on public.listings for select to anon, authenticated using (status = 'approved');
drop policy if exists "partner read own listings" on public.listings;
create policy "partner read own listings" on public.listings for select to authenticated using (partner_id = auth.uid() or public.is_admin());
drop policy if exists "partner submit listing" on public.listings;
create policy "partner submit listing" on public.listings for insert to authenticated with check (partner_id = auth.uid() and exists(select 1 from public.profiles p where p.id = auth.uid() and p.role in ('partner','admin')) and status = 'pending');
drop policy if exists "partner edit own pending listings" on public.listings;
create policy "partner edit own pending listings" on public.listings for update to authenticated using (partner_id = auth.uid() and status in ('pending','corrections_requested')) with check (partner_id = auth.uid() and status = 'pending');
drop policy if exists "admin manage listings" on public.listings;
create policy "admin manage listings" on public.listings for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "favorites own rows" on public.favorites;
create policy "favorites own rows" on public.favorites for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "customer own bookings" on public.bookings;
create policy "customer own bookings" on public.bookings for select to authenticated using (customer_id = auth.uid() or public.is_admin());
drop policy if exists "customer create booking" on public.bookings;
create policy "customer create booking" on public.bookings for insert to authenticated with check (customer_id = auth.uid());
drop policy if exists "admin manage bookings" on public.bookings;
create policy "admin manage bookings" on public.bookings for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "public read active services" on public.services;
create policy "public read active services" on public.services for select to anon, authenticated using (is_active = true or public.is_admin());
drop policy if exists "customer own service requests" on public.service_requests;
create policy "customer own service requests" on public.service_requests for all to authenticated using (customer_id = auth.uid() or public.is_admin()) with check (customer_id = auth.uid() or public.is_admin());

-- Bucket público apenas para fotografias comerciais dos anúncios. Não guardar documentos pessoais aqui.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ikora-listing-photos','ikora-listing-photos',true,6291456,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 6291456, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "partners upload listing photos to own folder" on storage.objects;
create policy "partners upload listing photos to own folder" on storage.objects for insert to authenticated
with check (bucket_id = 'ikora-listing-photos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "partners update own listing photos" on storage.objects;
create policy "partners update own listing photos" on storage.objects for update to authenticated
using (bucket_id = 'ikora-listing-photos' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'ikora-listing-photos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "partners delete own listing photos" on storage.objects;
create policy "partners delete own listing photos" on storage.objects for delete to authenticated
using (bucket_id = 'ikora-listing-photos' and (storage.foldername(name))[1] = auth.uid()::text);

grant select on public.listings, public.services to anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.favorites to authenticated;
grant select, insert, update on public.bookings to authenticated;
grant select, insert, update, delete on public.service_requests to authenticated;
grant insert, update, delete on public.listings to authenticated;

-- IMPORTANTE: depois de criar a primeira conta administrativa, atribua o papel manualmente:
-- update public.profiles set role = 'admin' where id = 'UUID_DA_CONTA';
