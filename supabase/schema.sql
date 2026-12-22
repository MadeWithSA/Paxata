-- PAXATA hotel: Supabase schema. Paste into Supabase Dashboard -> SQL Editor -> Run (safe to re-run).

-- ============ Tables ============
create table if not exists public.rooms (
  id        int primary key,
  floor     int  not null check (floor between 0 and 2),
  slot      int  not null check (slot between 0 and 7),
  kind      int  not null default 0,
  name      text not null check (char_length(name) between 1 and 80),
  area      int  not null check (area between 5 and 500),
  guests    int  not null check (guests between 1 and 12),
  view_key  text not null default 'garden',
  price     numeric(10,2) not null check (price > 0),
  bed       text not null default 'queen' check (bed in ('queen','king','twin')),
  busy      boolean not null default false,
  hidden    boolean not null default false
);

create table if not exists public.bookings (
  id          bigint generated always as identity primary key,
  room_id     int  not null references public.rooms(id) on delete cascade,
  check_in    date not null,
  check_out   date not null,
  guest_name  text not null check (char_length(guest_name) between 1 and 100),
  phone       text not null check (char_length(phone) between 5 and 40),
  nights      int  not null default 0,
  total       numeric(10,2) not null default 0,
  status      text not null default 'new' check (status in ('new','ok','no')),
  created_at  timestamptz not null default now()
);

create table if not exists public.messages (
  id          bigint generated always as identity primary key,
  name        text not null check (char_length(name) between 1 and 100),
  email       text not null check (char_length(email) between 3 and 200),
  body        text not null check (char_length(body) between 1 and 4000),
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);

-- users listed here (they must exist in Authentication -> Users) can use the admin panel
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- ============ Helper ============
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ============ Triggers ============
-- A guest can only send dates + contact data; price, nights and status are set by the server.
create or replace function public.bookings_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare p numeric; h boolean;
begin
  select price, hidden into p, h from public.rooms where id = new.room_id;
  if p is null or h then raise exception 'Room is not available'; end if;
  if new.check_out <= new.check_in then raise exception 'Check-out must be after check-in'; end if;
  if new.check_in < current_date then raise exception 'Check-in date is in the past'; end if;
  new.nights := new.check_out - new.check_in;
  new.total := p * new.nights;
  new.status := 'new';
  new.created_at := now();
  return new;
end $$;

drop trigger if exists trg_bookings_before_insert on public.bookings;
create trigger trg_bookings_before_insert before insert on public.bookings
  for each row execute function public.bookings_before_insert();

-- confirming a booking marks the room occupied; rejecting/deleting a confirmed one frees it
create or replace function public.bookings_sync_room() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    if new.status = 'ok' and old.status <> 'ok' then
      update public.rooms set busy = true where id = new.room_id;
    elsif old.status = 'ok' and new.status <> 'ok' then
      update public.rooms set busy = false where id = new.room_id;
    end if;
    return new;
  elsif tg_op = 'DELETE' then
    if old.status = 'ok' then update public.rooms set busy = false where id = old.room_id; end if;
    return old;
  end if;
  return null;
end $$;

drop trigger if exists trg_bookings_sync_room on public.bookings;
create trigger trg_bookings_sync_room after update or delete on public.bookings
  for each row execute function public.bookings_sync_room();

-- ============ Row Level Security ============
alter table public.rooms    enable row level security;
alter table public.bookings enable row level security;
alter table public.messages enable row level security;
alter table public.admins   enable row level security;

drop policy if exists rooms_read   on public.rooms;
drop policy if exists rooms_admin  on public.rooms;
create policy rooms_read  on public.rooms for select to anon, authenticated using (true);
create policy rooms_admin on public.rooms for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists bookings_insert on public.bookings;
drop policy if exists bookings_admin  on public.bookings;
create policy bookings_insert on public.bookings for insert to anon, authenticated with check (true);
create policy bookings_admin  on public.bookings for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists messages_insert on public.messages;
drop policy if exists messages_admin  on public.messages;
create policy messages_insert on public.messages for insert to anon, authenticated with check (true);
create policy messages_admin  on public.messages for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists admins_self on public.admins;
create policy admins_self on public.admins for select to authenticated using (user_id = auth.uid());

-- ============ Seed: 24 rooms (3 floors x 8) ============
insert into public.rooms (id, floor, slot, kind, name, area, guests, view_key, price, bed, busy) values
  (101, 0, 0, 0, 'Garden Standard', 28, 2, 'garden', 140, 'queen', false),
  (102, 0, 1, 1, 'Garden Twin', 32, 2, 'garden', 150, 'twin', false),
  (103, 0, 2, 2, 'Courtyard Studio', 36, 2, 'courtyard', 170, 'queen', true),
  (104, 0, 3, 3, 'Terrace Garden', 48, 3, 'terraceGarden', 210, 'king', false),
  (105, 0, 4, 0, 'Garden Standard', 32, 2, 'garden', 155, 'queen', false),
  (106, 0, 5, 1, 'Garden Twin', 36, 2, 'garden', 165, 'twin', true),
  (107, 0, 6, 2, 'Courtyard Studio', 40, 2, 'courtyard', 185, 'queen', false),
  (108, 0, 7, 3, 'Terrace Garden', 52, 3, 'terraceGarden', 225, 'king', false),
  (201, 1, 0, 4, 'Deluxe Garden', 42, 2, 'garden', 240, 'king', false),
  (202, 1, 1, 5, 'Deluxe Courtyard', 44, 2, 'courtyard', 250, 'king', true),
  (203, 1, 2, 6, 'Deluxe Twin', 46, 3, 'city', 260, 'twin', false),
  (204, 1, 3, 7, 'Deluxe Corner', 52, 3, 'cityGarden', 290, 'king', false),
  (205, 1, 4, 4, 'Deluxe Garden', 46, 2, 'garden', 255, 'king', true),
  (206, 1, 5, 5, 'Deluxe Courtyard', 48, 2, 'courtyard', 265, 'king', false),
  (207, 1, 6, 6, 'Deluxe Twin', 50, 3, 'city', 275, 'twin', true),
  (208, 1, 7, 7, 'Deluxe Corner', 56, 3, 'cityGarden', 305, 'king', false),
  (301, 2, 0, 8, 'Junior Suite', 62, 3, 'city', 340, 'king', true),
  (302, 2, 1, 9, 'Family Suite', 74, 4, 'garden', 390, 'twin', false),
  (303, 2, 2, 10, 'Spa Suite', 78, 2, 'spaGarden', 430, 'king', false),
  (304, 2, 3, 11, 'Paxata Penthouse', 120, 4, 'panorama', 780, 'king', true),
  (305, 2, 4, 8, 'Junior Suite', 66, 3, 'city', 355, 'king', false),
  (306, 2, 5, 9, 'Family Suite', 78, 4, 'garden', 405, 'twin', false),
  (307, 2, 6, 10, 'Spa Suite', 82, 2, 'spaGarden', 445, 'king', false),
  (308, 2, 7, 11, 'Paxata Penthouse', 124, 4, 'panorama', 795, 'king', true)
on conflict (id) do nothing;

-- ============ Make yourself an admin ============
-- 1) Dashboard -> Authentication -> Users -> Add user (email + password)
-- 2) Run (with your email):
--    insert into public.admins (user_id) select id from auth.users where email = 'you@example.com' on conflict do nothing;
