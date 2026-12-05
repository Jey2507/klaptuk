-- Team status on the timeline in #teams: 'active' | 'paused' | 'ended' (null = no badge).
alter table public.teams add column if not exists status text;
