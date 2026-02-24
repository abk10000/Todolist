create table if not exists profiles (
  user_id uuid primary key,
  role text,
  industry text,
  goals text,
  preferences jsonb default '{}'::jsonb
);

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  difficulty text not null,
  persona text not null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_seconds int,
  drill_id uuid
);

create table if not exists session_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references sessions(id) on delete cascade,
  speaker text not null,
  text text not null,
  time_offset int not null,
  audio_url text
);

create table if not exists session_scores (
  session_id uuid primary key references sessions(id) on delete cascade,
  rubric jsonb not null,
  total int not null,
  narrative_summary text not null,
  recommendations text not null
);

create table if not exists drills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  title text not null,
  setup text not null,
  objective text not null,
  constraints jsonb not null,
  success_criteria jsonb not null,
  is_system boolean default false
);
