-- "Де лого?" mini-game: Klaptuk hides small Clan Kaizoku logos in some posters.
-- logo_hunt = { level: easy|medium|hard, note: {uk, en} } turns the game on for a poster, null = no game.
-- The hidden logos themselves live inside images[]: each image may have logos: [{x, y, r}]
-- (percent of the image: x of its width, y of its height, radius r of its width). Set in /admin/posters/:id.
alter table public.posters add column if not exists logo_hunt jsonb;
