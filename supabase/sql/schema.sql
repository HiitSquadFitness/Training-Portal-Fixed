create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text check (role in ('trainer','client')) not null default 'client',
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.trainers (
  id uuid primary key references profiles(id) on delete cascade,
  business_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.clients (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  trainer_id uuid not null references trainers(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, trainer_id)
);

create table if not exists public.programs (
  id uuid primary key default uuid_generate_v4(),
  trainer_id uuid not null references trainers(id) on delete cascade,
  title text not null,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.client_programs (
  id uuid primary key default uuid_generate_v4(),
  program_id uuid not null references programs(id) on delete cascade,
  client_user_id uuid not null references profiles(id) on delete cascade,
  start_date date,
  end_date date
);

create table if not exists public.workouts (
  id uuid primary key default uuid_generate_v4(),
  program_id uuid not null references programs(id) on delete cascade,
  day_index int not null default 0,
  title text not null
);

create table if not exists public.exercises (
  id uuid primary key default uuid_generate_v4(),
  workout_id uuid not null references workouts(id) on delete cascade,
  name text not null,
  prescription jsonb not null default '{}'::jsonb
);

create table if not exists public.set_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  exercise_id uuid not null references exercises(id) on delete cascade,
  performed_at timestamptz not null default now(),
  set_number int not null,
  weight numeric(6,2),
  reps int,
  rpe numeric(3,1)
);

create table if not exists public.body_metrics (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  recorded_at date not null default current_date,
  weight_kg numeric(6,2),
  body_fat_pct numeric(5,2),
  waist_cm numeric(6,2),
  notes text
);

create table if not exists public.habits (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  schedule text,
  created_at timestamptz not null default now()
);

create table if not exists public.habit_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references profiles(id) on delete cascade,
  habit_id uuid not null references habits(id) on delete cascade,
  done_on date not null default current_date
);

create or replace view public.clients_view as
select c.id, c.user_id, c.trainer_id, p.full_name
from clients c
join profiles p on p.id = c.user_id;

create or replace function public.client_overview(p_user_id uuid)
returns table (last_checkin text, habits_this_week int)
language plpgsql as $$
begin
  return query
  select
    coalesce(to_char(max(b.recorded_at), 'YYYY-MM-DD'), null) as last_checkin,
    coalesce((select count(*) from habit_logs hl where hl.user_id = p_user_id and hl.done_on >= current_date - 7), 0)::int as habits_this_week;
end; $$;

alter table profiles enable row level security;
alter table trainers enable row level security;
alter table clients enable row level security;
alter table programs enable row level security;
alter table client_programs enable row level security;
alter table workouts enable row level security;
alter table exercises enable row level security;
alter table set_logs enable row level security;
alter table body_metrics enable row level security;
alter table habits enable row level security;
alter table habit_logs enable row level security;

create policy "Profiles: read own" on profiles for select using (auth.uid() = id);
create policy "Profiles: update own" on profiles for update using (auth.uid() = id);

create policy "Trainers: read own" on trainers for select using (auth.uid() = id);
create policy "Trainers: upsert own" on trainers for insert with check (auth.uid() = id);
create policy "Trainers: update own" on trainers for update using (auth.uid() = id);

create policy "Clients: trainer read" on clients for select using (auth.uid() = trainer_id);
create policy "Clients: client read" on clients for select using (auth.uid() = user_id);
create policy "Clients: trainer insert" on clients for insert with check (auth.uid() = trainer_id);
create policy "Clients: trainer update" on clients for update using (auth.uid() = trainer_id);

create policy "Programs: trainer read" on programs for select using (auth.uid() = trainer_id);
create policy "Programs: trainer write" on programs for all using (auth.uid() = trainer_id) with check (auth.uid() = trainer_id);

create policy "Workouts: via program" on workouts
  for all using (exists (select 1 from programs p where p.id = workouts.program_id and p.trainer_id = auth.uid()))
  with check (exists (select 1 from programs p where p.id = workouts.program_id and p.trainer_id = auth.uid()));

create policy "Exercises: via workout" on exercises
  for all using (exists (select 1 from workouts w join programs p on p.id = w.program_id where w.id = exercises.workout_id and p.trainer_id = auth.uid()))
  with check (exists (select 1 from workouts w join programs p on p.id = w.program_id where w.id = exercises.workout_id and p.trainer_id = auth.uid()));

create policy "ClientPrograms: read own" on client_programs
  for select using (auth.uid() = client_user_id or exists (select 1 from programs p where p.id = client_programs.program_id and p.trainer_id = auth.uid()));
create policy "ClientPrograms: trainer manage" on client_programs
  for all using (exists (select 1 from programs p where p.id = client_programs.program_id and p.trainer_id = auth.uid()))
  with check (exists (select 1 from programs p where p.id = client_programs.program_id and p.trainer_id = auth.uid()));

create policy "SetLogs: client write" on set_logs for insert with check (auth.uid() = user_id);
create policy "SetLogs: read own" on set_logs for select using (auth.uid() = user_id);

create policy "BodyMetrics: client write" on body_metrics for insert with check (auth.uid() = user_id);
create policy "BodyMetrics: read own" on body_metrics for select using (auth.uid() = user_id);

create policy "Habits: client manage" on habits for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "HabitLogs: client manage" on habit_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
