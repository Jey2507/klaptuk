-- Klaptuk's own part in a team ({uk,en}), shown after the team's self-description.
alter table public.teams add column if not exists story jsonb;
