-- Restores posters.images from the files still lying in Storage (media/posters/<poster id>/...).
-- Needed after seed.sql was re-run and reset images to []. Run step 1, check it, then step 2.
-- Files are put in upload order. An uploaded ORIGINAL poster sits in the same folder and comes back
-- as a version too: if "files" > "count" below, fix that poster in /admin/posters.

-- 1. Preview: which posters have files in Storage and how many.
select p.id, p.count, jsonb_array_length(p.images) as images_now, f.files
from public.posters p
join (
  select split_part(name, '/', 2) as poster_id, count(*) as files
  from storage.objects
  where bucket_id = 'media' and name like 'posters/%/%'
  group by 1
) f on f.poster_id = p.id
order by f.files > p.count desc, p.id;

-- 2. Restore (only posters whose images are empty now).
update public.posters p
set images = f.images
from (
  select split_part(name, '/', 2) as poster_id,
         jsonb_agg(
           jsonb_build_object(
             'url', 'https://kcxasxyfdxckkkrvkafr.supabase.co/storage/v1/object/public/media/' || name,
             'path', name
           )
           order by created_at
         ) as images
  from storage.objects
  where bucket_id = 'media' and name like 'posters/%/%'
  group by 1
) f
where f.poster_id = p.id
  and jsonb_array_length(p.images) = 0;

-- 3. Other uploads the seed also reset (project covers / character photos, hero photos).
--    They cannot be matched back automatically: re-pick them in the admin. This lists what exists.
select split_part(name, '/', 1) as folder, split_part(name, '/', 2) as item, count(*) as files
from storage.objects
where bucket_id = 'media' and (name like 'projects/%' or name like 'hero/%')
group by 1, 2
order by 1, 2;
