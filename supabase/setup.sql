-- UniRide fresh Supabase project setup
-- Run this file once in the Supabase SQL Editor for a new project.
-- It sets up the tables, policies, triggers, profile-photo bucket, and Realtime.
-- It does not create an admin account or modify existing wallet balances.
-- WARNING: the current app stores admin passwords as plaintext and exposes
-- admin records through its anon-key login flow. Do not use this as-is in production.

create extension if not exists pgcrypto;

-- Student profiles
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  photo_url text,
  created_at timestamptz not null default now()
);

alter table public.students
  add column if not exists photo_url text;

alter table public.students enable row level security;

create or replace function public.handle_new_student()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.students (auth_user_id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', 'Student'), new.email);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_student on auth.users;
create trigger on_auth_user_created_student
  after insert on auth.users
  for each row execute procedure public.handle_new_student();

drop policy if exists "Students can create their profile" on public.students;
create policy "Students can create their profile"
  on public.students for insert
  with check (auth.uid() = auth_user_id);

drop policy if exists "Students can view profiles" on public.students;
create policy "Students can view profiles"
  on public.students for select
  using (true);

drop policy if exists "Students can update their own profile" on public.students;
create policy "Students can update their own profile"
  on public.students for update
  to authenticated
  using (auth_user_id = auth.uid())
  with check (auth_user_id = auth.uid());

grant update (full_name, photo_url) on public.students to authenticated;

drop policy if exists "Admins can delete student profiles" on public.students;
create policy "Admins can delete student profiles"
  on public.students for delete
  using (true);

-- Student wallets
create table if not exists public.wallet (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null unique references public.students(id) on delete restrict,
  amount numeric(10, 2) not null check (amount > 0),
  created_at timestamptz not null default now()
);

create unique index if not exists wallet_student_id_idx
  on public.wallet (student_id);

create or replace function public.create_student_wallet()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.wallet (student_id, amount)
  values (new.id, 1000)
  on conflict (student_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_student_created_wallet on public.students;
create trigger on_student_created_wallet
  after insert on public.students
  for each row execute procedure public.create_student_wallet();

create index if not exists wallet_created_at_idx
  on public.wallet (created_at desc);

alter table public.wallet enable row level security;

drop policy if exists "Admins can view wallet top-ups" on public.wallet;
create policy "Admins can view wallet top-ups"
  on public.wallet for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can create wallet top-ups" on public.wallet;
create policy "Admins can create wallet top-ups"
  on public.wallet for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admins can update wallet top-ups" on public.wallet;
create policy "Admins can update wallet top-ups"
  on public.wallet for update
  to anon, authenticated
  using (true)
  with check (amount > 0);

drop policy if exists "Students can view their wallet" on public.wallet;
create policy "Students can view their wallet"
  on public.wallet for select
  to authenticated
  using (
    exists (
      select 1
      from public.students
      where students.id = wallet.student_id
        and students.auth_user_id = auth.uid()
    )
  );

drop policy if exists "Students can update their wallet" on public.wallet;
create policy "Students can update their wallet"
  on public.wallet for update
  to authenticated
  using (
    exists (
      select 1
      from public.students
      where students.id = wallet.student_id
        and students.auth_user_id = auth.uid()
    )
  )
  with check (amount > 0);

-- Bus routes
create table if not exists public.routes (
  id uuid primary key default gen_random_uuid(),
  starting_point text not null,
  ending_point text not null,
  ticket_price numeric(10, 2) not null check (ticket_price >= 0),
  created_at timestamptz not null default now()
);

alter table public.routes enable row level security;

drop policy if exists "Admins can view routes" on public.routes;
create policy "Admins can view routes"
  on public.routes for select
  using (true);

drop policy if exists "Admins can create routes" on public.routes;
create policy "Admins can create routes"
  on public.routes for insert
  with check (true);

drop policy if exists "Admins can delete routes" on public.routes;
create policy "Admins can delete routes"
  on public.routes for delete
  using (true);

-- Wallet transactions and ticket purchases
create table if not exists public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.students(id) on delete set null,
  booking_token text not null unique,
  route text not null,
  tickets integer not null check (tickets > 0),
  payment_method text not null,
  amount numeric(10, 2) not null check (amount >= 0),
  balance_after numeric(10, 2) not null check (balance_after >= 0),
  status text not null default 'completed',
  created_at timestamptz not null default now()
);

alter table public.wallet_transactions
  add column if not exists student_id uuid references public.students(id) on delete set null;

create index if not exists wallet_transactions_created_at_idx
  on public.wallet_transactions (created_at desc);

alter table public.wallet_transactions enable row level security;

drop policy if exists "Allow wallet transaction inserts" on public.wallet_transactions;
create policy "Allow wallet transaction inserts"
  on public.wallet_transactions for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow wallet transaction reads" on public.wallet_transactions;
create policy "Allow wallet transaction reads"
  on public.wallet_transactions for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow wallet transaction deletes" on public.wallet_transactions;
create policy "Allow wallet transaction deletes"
  on public.wallet_transactions for delete
  to anon, authenticated
  using (true);

-- Student feedback
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  feedback text not null,
  rating integer not null check (rating between 1 and 5),
  created_at timestamptz not null default now()
);

alter table public.feedback
  add column if not exists auth_user_id uuid;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'feedback_auth_user_id_fkey'
      and conrelid = 'public.feedback'::regclass
  ) then
    alter table public.feedback
      add constraint feedback_auth_user_id_fkey
      foreign key (auth_user_id) references auth.users(id) on delete cascade;
  end if;
end $$;

alter table public.feedback enable row level security;

drop policy if exists "Anyone can submit feedback" on public.feedback;
drop policy if exists "Authenticated users can submit feedback" on public.feedback;
create policy "Authenticated users can submit feedback"
  on public.feedback for insert
  with check (
    auth_user_id = auth.uid()
    and char_length(trim(student_name)) between 2 and 100
    and char_length(trim(feedback)) between 1 and 2000
  );

drop policy if exists "Authenticated users can view feedback" on public.feedback;
drop policy if exists "Admins can view feedback" on public.feedback;
create policy "Admins can view feedback"
  on public.feedback for select
  using (true);

drop policy if exists "Students can update their own feedback" on public.feedback;
create policy "Students can update their own feedback"
  on public.feedback for update
  using (auth_user_id = auth.uid())
  with check (
    auth_user_id = auth.uid()
    and char_length(trim(student_name)) between 2 and 100
    and char_length(trim(feedback)) between 1 and 2000
  );

drop policy if exists "Admins can delete feedback" on public.feedback;
create policy "Admins can delete feedback"
  on public.feedback for delete
  using (true);

-- Conductor ticket verification
create table if not exists public.ticket_verifications (
  id uuid primary key default gen_random_uuid(),
  booking_token text not null,
  ticket_number text not null,
  route text not null,
  tickets integer not null check (tickets > 0),
  payment_method text not null,
  amount numeric not null check (amount >= 0),
  facility_code text not null,
  verified_at timestamptz not null default now()
);

create index if not exists ticket_verifications_booking_token_idx
  on public.ticket_verifications (booking_token);

create unique index if not exists ticket_verifications_booking_token_unique_idx
  on public.ticket_verifications (booking_token);

alter table public.ticket_verifications enable row level security;

drop policy if exists "Allow conductor verification inserts" on public.ticket_verifications;
create policy "Allow conductor verification inserts"
  on public.ticket_verifications for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow conductor verification updates" on public.ticket_verifications;
create policy "Allow conductor verification updates"
  on public.ticket_verifications for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Allow conductor verification reads" on public.ticket_verifications;
create policy "Allow conductor verification reads"
  on public.ticket_verifications for select
  to anon, authenticated
  using (true);

-- Admin records
-- This matches the current app's admin login implementation; see the warning above.
create table if not exists public.admins (
  id bigint generated by default as identity primary key,
  name text not null,
  email text not null unique,
  password text not null,
  role text not null default 'admin',
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

drop policy if exists "Admins can read admin records" on public.admins;
create policy "Admins can read admin records"
  on public.admins for select
  using (true);

drop policy if exists "Admins can create admin records" on public.admins;
create policy "Admins can create admin records"
  on public.admins for insert
  with check (true);

drop policy if exists "Admins can delete admin records" on public.admins;
create policy "Admins can delete admin records"
  on public.admins for delete
  using (true);

-- Student profile photo storage
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'student-profile-photos',
  'student-profile-photos',
  true,
  3145728,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Students can view their profile photo object" on storage.objects;
create policy "Students can view their profile photo object"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'student-profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Students can upload their profile photo" on storage.objects;
create policy "Students can upload their profile photo"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'student-profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Students can update their profile photo" on storage.objects;
create policy "Students can update their profile photo"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'student-profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'student-profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Students can delete their profile photo" on storage.objects;
create policy "Students can delete their profile photo"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'student-profile-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Enable dashboard Realtime subscriptions
do $$
declare
  target_table text;
begin
  if not exists (
    select 1
    from pg_publication
    where pubname = 'supabase_realtime'
  ) then
    raise exception 'Supabase Realtime publication is not available.';
  end if;

  foreach target_table in array array['students', 'wallet', 'wallet_transactions', 'feedback'] loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = target_table
    ) then
      execute format('alter publication supabase_realtime add table public.%I', target_table);
    end if;
  end loop;
end;
$$;

-- OPTIONAL: to add LKR 1,000 to every existing wallet, run this separately.
-- Do not run it as part of a fresh database setup.
-- update public.wallet
-- set amount = amount + 1000
-- where amount > 0;
