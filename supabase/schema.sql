-- =====================================================================
-- SlotShare — Supabase Schema & Seed Data
-- Run this once in Supabase Dashboard → SQL Editor → New Query → Run
-- =====================================================================

-- 1. Profiles (demo + registered users)
create table if not exists public.profiles (
  id text primary key,
  name text not null,
  handle text not null,
  email text,
  city text not null default 'Bengaluru',
  initials text not null default 'S',
  member_since text not null default '2026',
  verified_email boolean not null default true,
  verified_phone boolean not null default false,
  verified_id boolean not null default false,
  completed_transfers integer not null default 0,
  rating numeric(3,1) not null default 5.0,
  review_count integer not null default 0,
  wallet_balance numeric(12,2) not null default 5000,
  total_saved numeric(12,2) not null default 0,
  total_recovered numeric(12,2) not null default 0,
  bio text not null default '',
  reviews jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 2. Slot / Ticket / Reservation Listings
create table if not exists public.slots (
  id text primary key,
  code text not null,
  title text not null,
  subtitle text,
  category text not null,
  venue text not null,
  address text not null default '',
  area text not null default '',
  city text not null default 'Bengaluru',
  start_at timestamptz not null,
  end_at timestamptz not null,
  duration_mins integer not null default 120,
  quantity integer not null default 1,
  quantity_available integer not null default 1,
  allow_split boolean not null default false,
  original_price numeric(12,2) not null default 0,
  price numeric(12,2) not null default 0,
  mode text not null default 'instant',
  swap_for text,
  handover text not null default 'QR Ticket Transfer',
  booking_ref text not null default '',
  booking_ref_masked text not null default '',
  proof_file_name text,
  notes text not null default '',
  tags text[] not null default '{}',
  details jsonb not null default '{}'::jsonb,
  status text not null default 'available',
  seller_id text not null references public.profiles(id) on delete cascade,
  buyer_id text references public.profiles(id) on delete set null,
  pin_code text not null default '000000',
  verified boolean not null default true,
  reason text,
  created_at timestamptz not null default now()
);

-- 3. Offers & Swap Proposals
create table if not exists public.offers (
  id text primary key,
  slot_id text not null references public.slots(id) on delete cascade,
  from_user_id text not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('offer', 'swap')),
  amount numeric(12,2),
  swap_slot_id text,
  message text not null default '',
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);

-- 4. Alerts
create table if not exists public.alerts (
  id text primary key,
  user_id text,
  label text not null,
  category text not null default 'All',
  area text not null default 'Any',
  max_price numeric(12,2) not null default 1500,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. Messages
create table if not exists public.messages (
  id text primary key,
  slot_id text not null references public.slots(id) on delete cascade,
  sender_id text not null,
  text text not null,
  kind text not null default 'user',
  created_at timestamptz not null default now()
);

-- 6. Wallet Entries
create table if not exists public.wallet_entries (
  id text primary key,
  user_id text not null references public.profiles(id) on delete cascade,
  type text not null,
  amount numeric(12,2) not null,
  label text not null,
  ref_code text not null,
  created_at timestamptz not null default now()
);

-- 7. Saved / Bookmarked Slots
create table if not exists public.saved_slots (
  user_id text not null references public.profiles(id) on delete cascade,
  slot_id text not null references public.slots(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, slot_id)
);

-- =====================================================================
-- Row Level Security (Open demo policies so publishable key works directly)
-- Note: Tighten these with auth.uid() when enabling email-verified prod auth.
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.slots enable row level security;
alter table public.offers enable row level security;
alter table public.alerts enable row level security;
alter table public.messages enable row level security;
alter table public.wallet_entries enable row level security;
alter table public.saved_slots enable row level security;

drop policy if exists "public_all_profiles" on public.profiles;
create policy "public_all_profiles" on public.profiles for all using (true) with check (true);

drop policy if exists "public_all_slots" on public.slots;
create policy "public_all_slots" on public.slots for all using (true) with check (true);

drop policy if exists "public_all_offers" on public.offers;
create policy "public_all_offers" on public.offers for all using (true) with check (true);

drop policy if exists "public_all_alerts" on public.alerts;
create policy "public_all_alerts" on public.alerts for all using (true) with check (true);

drop policy if exists "public_all_messages" on public.messages;
create policy "public_all_messages" on public.messages for all using (true) with check (true);

drop policy if exists "public_all_wallet" on public.wallet_entries;
create policy "public_all_wallet" on public.wallet_entries for all using (true) with check (true);

drop policy if exists "public_all_saved" on public.saved_slots;
create policy "public_all_saved" on public.saved_slots for all using (true) with check (true);

-- Enable Realtime updates (safe if re-run)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'slots'
  ) then
    alter publication supabase_realtime add table public.slots;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'offers'
  ) then
    alter publication supabase_realtime add table public.offers;
  end if;
end $$;

-- =====================================================================
-- Seed Profiles (Sourab, Prathibha, Priya S., Maya Nair)
-- =====================================================================
insert into public.profiles (id, name, handle, city, initials, member_since, verified_email, verified_phone, verified_id, completed_transfers, rating, review_count, wallet_balance, total_saved, total_recovered, bio, reviews)
values
  ('u-sourab', 'Sourab', '@sourab', 'Bengaluru', 'S', '2025', true, true, true, 26, 4.9, 21, 8500, 12450, 9800,
   'Always catching IMAX movies, live gigs, and evening badminton games. Instant QR forwarding.',
   '[{"id":"rev-1","byName":"Priya S.","rating":5,"comment":"Sent both IMAX tickets on BookMyShow in 2 minutes flat. Best center seats!","itemTitle":"Dune: Part Two — IMAX","createdAt":"2026-12-26T10:00:00Z"}]'::jsonb),
  ('u-prathibha', 'Prathibha', '@prathibha', 'Bengaluru', 'P', '2025', true, true, true, 14, 4.9, 11, 6200, 5800, 4100,
   'Loves weekend movies, brunch tables, and live shows. Quick ticket transfers on WhatsApp & BMS.',
   '[{"id":"rev-pr1","byName":"Sourab","rating":5,"comment":"Super quick transfer and great front-row seats!","itemTitle":"Standup Comedy Night","createdAt":"2026-12-25T10:00:00Z"}]'::jsonb),
  ('u-priya', 'Priya S.', '@priya', 'Bengaluru', 'PS', '2025', true, true, true, 19, 4.8, 14, 4200, 7100, 5400,
   'Concert junkie and foodie. Happy to swap weekend reservations.',
   '[{"id":"rev-3","byName":"Sourab","rating":5,"comment":"Fast reply and clear ticket transfer on District app.","itemTitle":"Anirudh Live — Fan Pit","createdAt":"2026-12-24T10:00:00Z"}]'::jsonb),
  ('u-maya', 'Maya Nair', '@maya', 'Bengaluru', 'MN', '2024', true, true, true, 52, 5.0, 39, 16400, 6200, 38500,
   'Shares last-minute clinic openings, comedy passes, and Playo court slots.',
   '[]'::jsonb)
on conflict (id) do nothing;

-- =====================================================================
-- Seed Real INR Listings (Movies, Concerts, Restaurants, Sports, Hotels...)
-- =====================================================================
insert into public.slots (id, code, title, subtitle, category, venue, address, area, city, start_at, end_at, duration_mins, quantity, quantity_available, allow_split, original_price, price, mode, swap_for, handover, booking_ref, booking_ref_masked, notes, tags, details, status, seller_id, buyer_id, pin_code, verified)
values
  ('t-1', 'SS-1042', 'Interstellar (IMAX Re-Release)', '2 Center Recliner Tickets', 'Movies',
   'PVR Director’s Cut, Forum Mall', 'Koramangala 7th Block', 'Koramangala', 'Bengaluru',
   now() + interval '2.5 hours', now() + interval '5.3 hours', 169, 2, 2, true, 1200, 700, 'instant', null,
   'QR Ticket Transfer', 'BMS-782419', 'BMS-•••19',
   'Dead-center row F seats — grab 1 seat (₹350) or both (₹700).',
   array['IMAX','Best Seats','Split OK'],
   '{"format":"IMAX 2D","language":"English","screen":"Audi 1 (IMAX)","seats":"F11, F12","runtime":"2h 49m","rating":"UA","ticketApp":"BookMyShow"}'::jsonb,
   'available', 'u-priya', null, '482910', true),
  ('t-2', 'SS-1043', 'Diljit / Live Arena Concert — Fan Pit', 'General Admission Floor Passes', 'Concerts & Events',
   'NICE Grounds', 'Madavara, Tumkur Road', 'Yeshwanthpur', 'Bengaluru',
   now() + interval '5.5 hours', now() + interval '9 hours', 210, 2, 2, true, 7000, 4999, 'instant', null,
   'Booking App Transfer', 'DST-9034412', 'DST-••••12',
   'Transferred directly inside District app to your number.',
   array['Sold Out','Fan Pit','App Transfer'],
   '{"artist":"Live Arena Tour","section":"Fan Pit GA","gate":"Gate B","doorsOpen":"6:30 PM","ticketApp":"District by Zomato"}'::jsonb,
   'available', 'u-maya', null, '719204', true),
  ('t-3', 'SS-1044', 'Toit / Rooftop Dinner Table for 4', 'Prime Friday Reservation', 'Restaurants',
   'Far & East Rooftop', '100 Feet Rd, Indiranagar', 'Indiranagar', 'Bengaluru',
   now() + interval '26 hours', now() + interval '28 hours', 120, 4, 4, false, 2000, 1100, 'swap', 'Weekend movie tickets or Sunday brunch table',
   'Name Change at Venue', 'ZMT-44821', 'ZMT-••21',
   'Includes ₹2,000 prepaid cover charge which adjusts straight off your bill!',
   array['Cover Included','Rooftop','Swap OK'],
   '{"cuisine":"Modern Asian","tableArea":"Heated Rooftop Booth","partySize":4,"depositIncluded":2000,"ticketApp":"Zomato Dining"}'::jsonb,
   'available', 'u-priya', null, '604318', true),
  ('t-4', 'SS-1045', 'Dune: Part Two — Dolby Atmos', '1 Premium Recliner Seat', 'Movies',
   'INOX Insignia, Mantri Square', 'Sampige Road, Malleshwaram', 'Malleshwaram', 'Bengaluru',
   now() + interval '4.1 hours', now() + interval '6.9 hours', 166, 1, 1, false, 550, 0, 'free', null,
   'QR Ticket Transfer', 'INX-21049', 'INX-•••49',
   'Giving away free so the seat doesn’t go empty!',
   array['Free Pass','Dolby Atmos','Recliner'],
   '{"format":"Dolby Atmos","language":"English","screen":"Screen 3","seats":"D07 (Aisle)","runtime":"2h 46m","rating":"UA","ticketApp":"BookMyShow"}'::jsonb,
   'available', 'u-sourab', null, '193840', true),
  ('t-5', 'SS-1046', 'Badminton Court #4 — Evening Slot', '90-Min Booking · Up to 4 Players', 'Sports & Courts',
   'Play Arena Indoor Courts', 'Sarjapur Main Rd', 'Sarjapur', 'Bengaluru',
   now() + interval '6.2 hours', now() + interval '7.7 hours', 90, 4, 4, true, 1000, 600, 'instant', null,
   'QR Ticket Transfer', 'PLY-33109', 'PLY-•••09',
   'Grab the full court or pick individual player spots at ₹150 each.',
   array['Prime Time','Wooden Court','Split OK'],
   '{"courtNumber":"Court #4 (Synthetic)","equipment":"Rackets & feather shuttles free","checklist":"Non-marking shoes required","ticketApp":"Playo"}'::jsonb,
   'available', 'u-maya', null, '842091', true),
  ('t-6', 'SS-1047', 'Standup Comedy Night (Front Row)', '2 Table Passes + Drink Coupons', 'Concerts & Events',
   'The Underground Comedy Club', 'Koramangala 4th Block', 'Koramangala', 'Bengaluru',
   now() + interval '28.5 hours', now() + interval '30.5 hours', 120, 2, 2, false, 1600, 899, 'offer', null,
   'QR Ticket Transfer', 'BMS-55219', 'BMS-•••19',
   'Front table right by the stage, includes 2 drink coupons.',
   array['Front Row','Make Offer','18+'],
   '{"artist":"Weekend Headliners","section":"Table Row A","gate":"Main Entrance","doorsOpen":"8:30 PM","checklist":"Carry valid ID (18+)","ticketApp":"BookMyShow"}'::jsonb,
   'available', 'u-priya', null, '502847', true),
  ('t-7', 'SS-1048', 'Boutique King Suite — 1 Night Stay', 'Non-Refundable Weekend Booking', 'Travel & Hotels',
   'Bloom Suites MG Road', 'Church Street Crossing', 'MG Road', 'Bengaluru',
   now() + interval '29 hours', now() + interval '47 hours', 1080, 2, 2, false, 6500, 3600, 'instant', null,
   'Name Change at Venue', 'MMT-99391', 'MMT-•••91',
   'Front desk confirmed free primary guest name update.',
   array['45% Off','Breakfast Included'],
   '{"roomType":"King Suite + Breakfast","nights":1,"checkOut":"Next day 11:00 AM","checklist":"Aadhaar / Passport at check-in","ticketApp":"MakeMyTrip"}'::jsonb,
   'available', 'u-maya', null, '912340', true),
  ('t-8', 'SS-1049', 'Dental Scaling & Consultation Slot', 'Same-Day Canceled Chair Opening', 'Salon & Clinics',
   'SmileCraft Dental Studio', 'HSR Layout Sector 2', 'HSR Layout', 'Bengaluru',
   now() + interval '3.2 hours', now() + interval '4 hours', 45, 1, 1, false, 1500, 750, 'instant', null,
   'Name Change at Venue', 'PRC-89041', 'PRC-•••41',
   'Full scaling, polish & doctor consultation included.',
   array['Same-Day','Verified Clinic'],
   '{"hostName":"Dr. Maya Nair","checklist":"Arrive 10 min early","ticketApp":"Practo"}'::jsonb,
   'available', 'u-maya', null, '391042', true),
  ('t-9', 'SS-1050', 'Driving License Road Test Slot', 'Hard-to-Get Morning RTO Slot', 'Exams & Official',
   'RTO Koramangala Track', 'BDA Complex, Koramangala', 'Koramangala', 'Bengaluru',
   now() + interval '49 hours', now() + interval '50 hours', 60, 1, 1, false, 600, 300, 'swap', 'Any afternoon driving slot next week',
   'Meet at Entrance', 'RTO-44912', 'RTO-•••12',
   'We coordinate the exact release moment together.',
   array['Rare Slot','Coordinated'],
   '{"hostName":"Koramangala Test Track","checklist":"Learner license, RC & insurance copy"}'::jsonb,
   'available', 'u-sourab', null, '671230', true),
  ('t-10', 'SS-1051', 'Omakase / Chef Tasting Table for 2', 'Evening First Seating', 'Restaurants',
   'Kaze Courtyard', 'Lavelle Road', 'Central', 'Bengaluru',
   now() + interval '30 hours', now() + interval '32 hours', 120, 2, 2, false, 4500, 2800, 'instant', null,
   'Name Change at Venue', 'KAZ-11208', 'KAZ-•••08',
   'Prepaid deposit transfers directly via Dineout.',
   array['Booked Out','Deposit Included'],
   '{"cuisine":"Japanese Tasting","tableArea":"Chef Counter (Seats 3–4)","partySize":2,"depositIncluded":4500,"ticketApp":"Swiggy Dineout"}'::jsonb,
   'confirmed', 'u-maya', 'u-sourab', '229018', true)
on conflict (id) do nothing;

insert into public.messages (id, slot_id, sender_id, text, kind)
values
  ('msg-1', 't-10', 'system', 'Booking confirmed for Sourab. Ref KAZ-11208 & check-in PIN unlocked.', 'system'),
  ('msg-2', 't-10', 'u-maya', 'Just updated the Dineout reservation under your name! Enjoy dinner.', 'user'),
  ('msg-3', 't-10', 'u-sourab', 'Got the confirmation SMS — thank you so much!', 'user')
on conflict (id) do nothing;

insert into public.wallet_entries (id, user_id, type, amount, label, ref_code)
values
  ('w-1', 'u-sourab', 'paid', -2800, 'Chef Tasting Table for 2 — Kaze Courtyard', 'TX-49102'),
  ('w-2', 'u-sourab', 'received', 700, 'Passed on Badminton Court #2 slot', 'TX-48990'),
  ('w-3', 'u-sourab', 'top_up', 5000, 'Wallet Top-Up (UPI)', 'TX-48712')
on conflict (id) do nothing;
