-- New Supabase projects do not grant table privileges to the API roles by default.
-- Grant them explicitly; row level security (0001_init.sql) still decides which rows
-- each role may read or change, so writes stay admin-only.

grant usage on schema public to anon, authenticated;

grant select on public.profile, public.teams, public.projects, public.posters, public.pages to anon, authenticated;
grant insert, update, delete on public.profile, public.teams, public.projects, public.posters, public.pages to authenticated;

grant select on public.admins to authenticated;

grant execute on function public.is_admin() to anon, authenticated;
