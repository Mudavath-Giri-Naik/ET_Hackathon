create extension if not exists pgcrypto;

create table if not exists public.risk_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  input_text text not null,
  risk_score int not null check (risk_score between 0 and 100),
  risk_category text not null check (
    risk_category in (
      'Digital Arrest',
      'Investment Scam',
      'KYC Fraud',
      'Courier Scam',
      'Sextortion',
      'Job Scam',
      'Safe'
    )
  ),
  red_flags jsonb not null default '[]'::jsonb check (jsonb_typeof(red_flags) = 'array'),
  created_at timestamptz not null default now()
);

create table if not exists public.fraud_records (
  id uuid primary key default gen_random_uuid(),
  phone_number text not null,
  upi_id text not null,
  shared_ip_block text not null,
  shared_bank text not null,
  reported_count int not null default 0 check (reported_count >= 0),
  risk_level text not null check (risk_level in ('high', 'medium', 'low')),
  linked_to text[] not null default '{}'
);

create table if not exists public.chat_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  message text not null,
  response_en text not null,
  response_regional text,
  language text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.crime_locations (
  id uuid primary key default gen_random_uuid(),
  location_name text not null,
  latitude double precision not null,
  longitude double precision not null,
  incident_type text not null check (
    incident_type in ('digital_arrest', 'upi_fraud', 'counterfeit', 'investment_scam')
  ),
  severity text not null check (severity in ('high', 'medium', 'low')),
  reported_date date not null
);

alter table public.risk_logs enable row level security;
alter table public.fraud_records enable row level security;
alter table public.chat_logs enable row level security;
alter table public.crime_locations enable row level security;

drop policy if exists "Users can read own risk logs" on public.risk_logs;
create policy "Users can read own risk logs"
  on public.risk_logs for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Users can insert own risk logs" on public.risk_logs;
create policy "Users can insert own risk logs"
  on public.risk_logs for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "Users can read own chat logs" on public.chat_logs;
create policy "Users can read own chat logs"
  on public.chat_logs for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Users can insert own chat logs" on public.chat_logs;
create policy "Users can insert own chat logs"
  on public.chat_logs for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "Fraud records are public read" on public.fraud_records;
create policy "Fraud records are public read"
  on public.fraud_records for select
  to anon, authenticated
  using (true);

drop policy if exists "Crime locations are public read" on public.crime_locations;
create policy "Crime locations are public read"
  on public.crime_locations for select
  to anon, authenticated
  using (true);

grant usage on schema public to anon, authenticated;
grant select, insert on public.risk_logs to authenticated;
grant select, insert on public.chat_logs to authenticated;
grant select on public.fraud_records to anon, authenticated;
grant select on public.crime_locations to anon, authenticated;

insert into public.fraud_records (
  id, phone_number, upi_id, shared_ip_block, shared_bank, reported_count, risk_level, linked_to
) values
  ('10000000-0000-4000-8000-000000000001', '+91 98765 12001', 'verifycase01@okicici', '103.82.44.0/24', 'Axis Bank', 31, 'high', array['10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000006']),
  ('10000000-0000-4000-8000-000000000002', '+91 98765 12002', 'mumbaicourt.help@paytm', '103.82.44.0/24', 'Axis Bank', 28, 'high', array['10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000003']),
  ('10000000-0000-4000-8000-000000000003', '+91 98765 12003', 'parcelclearance@oksbi', '103.82.44.0/24', 'Kotak Mahindra Bank', 19, 'high', array['10000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000007']),
  ('10000000-0000-4000-8000-000000000004', '+91 98765 12004', 'rapidprofit9@ybl', '45.118.160.0/24', 'HDFC Bank', 24, 'high', array['10000000-0000-4000-8000-000000000005','10000000-0000-4000-8000-000000000008']),
  ('10000000-0000-4000-8000-000000000005', '+91 98765 12005', 'stockmentor.pro@okaxis', '45.118.160.0/24', 'HDFC Bank', 21, 'high', array['10000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000009']),
  ('10000000-0000-4000-8000-000000000006', '+91 98765 12006', 'aadhar-kyc-now@upi', '103.82.44.0/24', 'Axis Bank', 17, 'medium', array['10000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000010']),
  ('10000000-0000-4000-8000-000000000007', '+91 98765 12007', 'customsfee.del@okhdfcbank', '103.82.44.0/24', 'Kotak Mahindra Bank', 15, 'medium', array['10000000-0000-4000-8000-000000000003']),
  ('10000000-0000-4000-8000-000000000008', '+91 98765 12008', 'ipoallotmentfast@ybl', '45.118.160.0/24', 'HDFC Bank', 18, 'medium', array['10000000-0000-4000-8000-000000000004']),
  ('10000000-0000-4000-8000-000000000009', '+91 98765 12009', 'crypto-desk-india@paytm', '45.118.160.0/24', 'ICICI Bank', 16, 'medium', array['10000000-0000-4000-8000-000000000005']),
  ('10000000-0000-4000-8000-000000000010', '+91 98765 12010', 'simblock-help@oksbi', '117.207.12.0/24', 'State Bank of India', 12, 'medium', array['10000000-0000-4000-8000-000000000006']),
  ('10000000-0000-4000-8000-000000000011', '+91 98765 12011', 'jobdeposit.hr@okaxis', '117.207.12.0/24', 'State Bank of India', 11, 'medium', array['10000000-0000-4000-8000-000000000010','10000000-0000-4000-8000-000000000012']),
  ('10000000-0000-4000-8000-000000000012', '+91 98765 12012', 'trainingkitfee@ybl', '117.207.12.0/24', 'IndusInd Bank', 9, 'low', array['10000000-0000-4000-8000-000000000011']),
  ('10000000-0000-4000-8000-000000000013', '+91 98765 12013', 'electricbill-now@upi', '49.36.210.0/24', 'Punjab National Bank', 8, 'low', array['10000000-0000-4000-8000-000000000014']),
  ('10000000-0000-4000-8000-000000000014', '+91 98765 12014', 'rewardclaim-24@paytm', '49.36.210.0/24', 'Punjab National Bank', 7, 'low', array['10000000-0000-4000-8000-000000000013']),
  ('10000000-0000-4000-8000-000000000015', '+91 98765 12015', 'refunddesk.rbi@okicici', '49.36.210.0/24', 'ICICI Bank', 14, 'medium', array['10000000-0000-4000-8000-000000000009']),
  ('10000000-0000-4000-8000-000000000016', '+91 98765 12016', 'couriercase-legal@oksbi', '103.82.44.0/24', 'Kotak Mahindra Bank', 23, 'high', array['10000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000007'])
on conflict (id) do update set
  phone_number = excluded.phone_number,
  upi_id = excluded.upi_id,
  shared_ip_block = excluded.shared_ip_block,
  shared_bank = excluded.shared_bank,
  reported_count = excluded.reported_count,
  risk_level = excluded.risk_level,
  linked_to = excluded.linked_to;

insert into public.crime_locations (
  id, location_name, latitude, longitude, incident_type, severity, reported_date
) values
  ('20000000-0000-4000-8000-000000000001', 'Dwarka, Delhi', 28.5921, 77.0460, 'digital_arrest', 'high', '2026-01-12'),
  ('20000000-0000-4000-8000-000000000002', 'Whitefield, Bengaluru', 12.9698, 77.7500, 'investment_scam', 'high', '2026-01-18'),
  ('20000000-0000-4000-8000-000000000003', 'Andheri East, Mumbai', 19.1155, 72.8727, 'upi_fraud', 'medium', '2026-02-02'),
  ('20000000-0000-4000-8000-000000000004', 'Salt Lake, Kolkata', 22.5867, 88.4171, 'digital_arrest', 'high', '2026-02-07'),
  ('20000000-0000-4000-8000-000000000005', 'Gachibowli, Hyderabad', 17.4401, 78.3489, 'investment_scam', 'high', '2026-02-11'),
  ('20000000-0000-4000-8000-000000000006', 'T Nagar, Chennai', 13.0418, 80.2341, 'upi_fraud', 'medium', '2026-02-19'),
  ('20000000-0000-4000-8000-000000000007', 'Koregaon Park, Pune', 18.5362, 73.8938, 'counterfeit', 'low', '2026-03-03'),
  ('20000000-0000-4000-8000-000000000008', 'Vaishali Nagar, Jaipur', 26.9124, 75.7433, 'digital_arrest', 'medium', '2026-03-07'),
  ('20000000-0000-4000-8000-000000000009', 'SG Highway, Ahmedabad', 23.0707, 72.5170, 'investment_scam', 'medium', '2026-03-15'),
  ('20000000-0000-4000-8000-000000000010', 'Sector 62, Noida', 28.6271, 77.3732, 'upi_fraud', 'high', '2026-03-19'),
  ('20000000-0000-4000-8000-000000000011', 'Bistupur, Jamshedpur', 22.7875, 86.1847, 'counterfeit', 'medium', '2026-04-01'),
  ('20000000-0000-4000-8000-000000000012', 'Civil Lines, Lucknow', 26.8467, 80.9462, 'digital_arrest', 'high', '2026-04-10'),
  ('20000000-0000-4000-8000-000000000013', 'Panampilly Nagar, Kochi', 9.9667, 76.2999, 'upi_fraud', 'low', '2026-04-16'),
  ('20000000-0000-4000-8000-000000000014', 'Banjara Hills, Hyderabad', 17.4126, 78.4483, 'investment_scam', 'high', '2026-04-23'),
  ('20000000-0000-4000-8000-000000000015', 'Lalpur, Ranchi', 23.3706, 85.3257, 'counterfeit', 'low', '2026-05-05'),
  ('20000000-0000-4000-8000-000000000016', 'Hinjewadi, Pune', 18.5913, 73.7389, 'investment_scam', 'medium', '2026-05-14')
on conflict (id) do update set
  location_name = excluded.location_name,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  incident_type = excluded.incident_type,
  severity = excluded.severity,
  reported_date = excluded.reported_date;
