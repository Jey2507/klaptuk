-- Vertical framing of the image on the project card (CSS object-position y, 0 = top, 100 = bottom).
-- null = centered. Set in /admin/projects/:id ("Кадр на картці").
alter table public.projects add column if not exists poster_y int
  check (poster_y between 0 and 100);
