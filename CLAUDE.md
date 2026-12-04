# Klaptuk: project guide for Claude

Personal portfolio site for **Клаптик** (Roman, alias Shøsetsuma): Ukrainian voice actor, translator and poster designer
(Clan Kaizoku, Tortuga, Cat&Owl). Public site + an admin panel where he edits his own content.

Content was imported from his Wikipedia user page: https://uk.wikipedia.org/wiki/Користувач:Klaptuk
(CC BY-SA 4.0, attribution lives in the footer).

## Rules

- **Never use em dashes (—)** anywhere: UI strings, content JSON, comments, commits, docs. Use a comma, colon,
  period, parentheses or a hyphen. En dash (–) is fine for year ranges only.
- The user talks Ukrainian; reply in Ukrainian. Code, comments and commit messages are in English.
- Every user-facing string exists in **both** `uk` and `en`. UI text goes to `src/shared/i18n/locales/*.json`,
  content text is stored as `{ "uk": "...", "en": "..." }` and read with `pick()` from `useLocalized()`.
  `en` may be `null`; the UI then falls back to `uk`. Never invent English titles for anime/films you are not sure of.
- The admin UI (`/admin`) is Ukrainian-only on purpose (only Klaptuk uses it).
- Do not re-run `scripts/import-wiki.mjs` once Supabase is the source of truth: it overwrites the seed JSON.

## Stack

React 19 + Vite 8 (JS, no TS), Tailwind CSS v4 (`@tailwindcss/vite`, tokens in CSS), react-router v7
(data router, admin routes lazy-loaded), TanStack Query, i18next. Supabase planned for DB, auth and storage
(`@supabase/supabase-js` installed, client returns `null` until env vars exist).

Commands: `npm run dev`, `npm run build`, `npm run lint`.

## Structure (feature-based)

```
src/
  app/                  App shell: providers, router, layouts
    layouts/            PublicLayout, AdminLayout, components/ (Header, Footer, LanguageSwitcher)
  pages/                Route components only: compose features, no data logic
    public/             HomePage (the whole one-page site) + sections/ (cross-feature sections), CustomPage, NotFound
    admin/              Dashboard, Projects, Posters, Pages, Login (+ components/ for admin-only UI)
  features/             One folder per domain. Each has api.js (data access), hooks.js (TanStack Query),
    profile/            components/ (incl. its *Section of the home page), lib/ (pure helpers).
    projects/           Features may import shared/ and other features' components, never pages/ or app/.
    posters/
    pages/              Custom pages ("вкладки") built from blocks
    auth/               RequireAdmin guard (login TODO with Supabase)
  shared/               Domain-agnostic building blocks
    ui/                 Section, SectionHeading, Scrap, Logo, BrandMark, LinkButton, AnimatedHeight, ShowMoreButton, ...
    lib/                cn, torn-edge, useScrollSpy, useHashTab, supabase client, query-client, link-icon
    api/                content-source.js: the ONLY place that knows where data comes from
    i18n/               i18next setup, locales, useLocalized
    styles/             index.css with Tailwind @theme tokens
  content/              Seed JSON (projects, posters, teams, profile, pages)
scripts/                import-wiki.mjs (one-time Wikipedia import), fetch-media.mjs (covers, character photos)
supabase/migrations/    SQL schema draft with RLS
```

Path alias: `@/` = `src/`.

## Data flow

`content/*.json` → `shared/api/content-source.js` → `features/*/api.js` → `features/*/hooks.js` → components.
To move to Supabase, change only `content-source.js` (collection names = table names; DB uses snake_case
like `year_from`, so map to camelCase there). Then seed the DB from `src/content`.

Data model notes:
- Project: `id` (slug), `title{uk,en}`, `type`, `yearFrom`, `yearTo` (null = ongoing), `teams[]`,
  `roles[{ name{uk,en}, lead, kind: protagonist|antagonist|narrator|character|supporting, image? }]`, `notes`,
  `links[]` (Telegram / YouTube / toloka.to), `cover? { url, source: anilist|wikipedia|upload, ref }`, `order`.
- `role.image` = photo of the voiced character, `project.cover` = title art. Filled by
  `scripts/fetch-media.mjs` (AniList for anime, en.wikipedia page image for films), hotlinked for now.
  Klaptuk must be able to replace/add both in the admin (upload to Storage). Script order:
  `import-wiki.mjs` (overwrites projects.json!) then `fetch-media.mjs`, then `fetch-posters.mjs`.
- Profile `heroCharacters[{ projectId, character }]` picks the portraits in the hero (role must have `image`).
- Poster: `count` = number of versions, `images[]` empty until uploaded via admin, `projectId` links to a project.
  `original { url, source, ref }` = the original title poster, shown ONLY in the poster modal next to Klaptuk's
  version (desktop: side by side, original left; mobile: flip card, Klaptuk front, original back). The tile in
  the grid always shows Klaptuk's version. Filled by `scripts/fetch-posters.mjs` (project cover first, then
  AniList / en.wikipedia), `null` when unsure. Klaptuk must be able to replace it in the admin.
- Previews (300+) are intentionally NOT a gallery: only a text callout in `PostersPanel` and a stat.
- Profile `showreel[{ youtubeId, title{uk,en}, note?{uk,en} }]`: voice samples after #about, first = main video.
  Lite embed (thumbnail until click). Edited in `/admin/showreel` (paste any YouTube link,
  `parseYouTubeId` in `features/profile/lib/youtube.js`), saved via `contentSource.updateProfile` (in-memory
  until Supabase, then upsert into `profile`).
- Team: `since` = year Klaptuk joined (shown as "у команді з"), `logo { url, source } | null` (first letter on a
  scrap until uploaded in the admin), optional `disclaimer` (collapsed "Правова примітка"). `#teams` puts the
  team with the most projects in a big card; per-team counts are computed, "Дивитись роботи" links to
  `/#voice` with router `state.team`, which `VoicePanel` applies as its team filter.
- Profile `contacts[{ kind, role{uk,en}, label, url }]`: `role` is the small line on the button
  (Написати / Канал / YouTube) so two Telegram links are not confused; the first contact is the gold primary.
- Profile stats with `value: null` are computed from data (projects count, posters count).

## Layout

The public site is ONE page (`HomePage`) with anchored sections, in order:
hero (`#top`), `#about`, `#showreel`, `#works`, `#teams`, `#contacts`.
`#works` (`pages/public/sections/WorksSection.jsx`) holds two big tab buttons, left "Озвучення" and right
"Постери"; the active tab lives in the URL hash (`/#voice`, `/#posters`, see `useHashTab`), so header links
open the right tab. Scroll spy highlights the current nav item. Old URLs /about, /voice, /posters redirect.
Long lists collapse with "Показати всі"; collapsing scrolls smoothly back to the top of `#works`.
Only custom pages from the admin get their own route (/p/:slug) and an extra nav item.

## Motion

Everything that opens, closes or switches animates: `AnimatedHeight` for lists and tab panels, `animate-fade-up`
for appearing items/panels, grid-rows transition for the mobile menu, 200-300ms color transitions on hover.
Easing token `--ease-soft`; `prefers-reduced-motion` disables it all (index.css). Keep new UI consistent.

## Design system

- Readability first. Dark blue-tinted ink background, light text, accent **gold** (Meliodas' hair,
  `gold-400 #f2c94c`) for small details: eyebrows, numbers, lead roles, active states, one primary button.
  Never large gold-filled blocks. Tokens live in `src/shared/styles/index.css` under `@theme`.
- Font: **Onest** (Ukrainian-designed, self-hosted via @fontsource) for everything. No wide display fonts.
- Logo: Klaptuk's own (handwritten name on torn paper over the flag), source Wikimedia Commons, CC BY-SA 4.0,
  by Klaptuk. `public/brand/logo-*.webp|png` = full logo (`<Logo>`, contacts, favicon, OG).
  `logo-mark.webp` = the paper cut out of the flag. The top header bar = small flag `<Logo>` + text name.
  The big name in the hero (h1) = `<BrandMark size="xl">` (mark on a grey torn scrap, no flag colors).
- `<Scrap>` (torn paper) is the signature accent: bio, poster tiles, character photos, header mark, 404.
  Avoid big tilted text-scrap collages (rejected as noisy). Use `shadow={false}` for tiny scraps in tight spots.
- External links are always visible buttons (`<LinkButton>`, icon + service name), never small text links.
- Cards: `rounded-lg border-ink-700 bg-ink-900`. Voice work = rows with cover, info, links, and on the right
  "Озвучені персонажі" scraps (photo or first letter). Character names appear ONLY there, never duplicated as text.
- Sticky elements need ancestors without `overflow: hidden`: `AnimatedHeight` uses `overflow-clip` for that reason.
- Poster tiles have no external links under them; the tile opens `PosterModal` (details + Telegram source).

## Roadmap

1. Supabase: project + env, apply migration, seed from JSON, swap `content-source.js`.
2. Auth: login page, real `RequireAdmin` (session + `admins` table).
3. Admin CRUD: projects (roles editor with character photo upload, cover upload), posters (image upload to
   `media` bucket), hero characters, pages (block editor), profile/teams. Invalidate TanStack queries after mutations.
4. Upload Klaptuk's poster files, fill missing English titles and covers (Tortuga films have none yet).
5. SEO: per-page titles/meta, OG image, sitemap. Deploy (Vercel or Netlify, SPA fallback to index.html).
6. Custom domain (last step): DNS records at the registrar, HTTPS on the host, then put the final URL into
   Supabase Auth (Site URL + redirect URLs), canonical/OG URLs and the sitemap.
