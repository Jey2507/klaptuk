/**
 * Fills `poster.original` (the original, non-localized poster) in src/content/posters.json,
 * shown next to Klaptuk's version in the poster modal.
 *
 *   node scripts/fetch-posters.mjs          only fills what is still empty
 *   node scripts/fetch-posters.mjs --force  refetches everything
 *
 * Order of sources:
 *  1. The linked project's cover (`projectId` -> projects.json `cover`), already checked by hand.
 *  2. Explicit queries below: AniList for anime, en.wikipedia page image for the rest.
 * Titles that are not listed stay empty on purpose: a wrong poster is worse than none.
 * Klaptuk can replace any of them in the admin later.
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const CONTENT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content')
const POSTERS = path.join(CONTENT, 'posters.json')
const PROJECTS = path.join(CONTENT, 'projects.json')
const force = process.argv.includes('--force')

/**
 * posterId -> where to look. `year` narrows AniList search for remakes.
 * `false` = no original on purpose (the only image found is a logo or banner, not a poster).
 */
const SOURCES = {
  'zelena-strila': false,
  'akvamen-korol-atlantydy': false,
  'pryhody-superheroiv-lodova-bytva': false,

  given: { anilist: 'Given', year: 2019 },
  'iaitsia-drakona-kai': { anilist: 'Dragon Ball Kai', year: 2009 },
  'tyhr-ta-krolyk': { anilist: 'Tiger & Bunny', year: 2011 },
  siti: { anilist: 'CITY THE ANIMATION' },
  'tualetnyi-khlopchyk-khanako-2-sezon-2-chastyna': { anilist: 'Jibaku Shounen Hanako-kun 2 Part 2' },
  'lito-smerti-khikaru': { anilist: 'Hikaru ga Shinda Natsu' },
  'tsia-portselianova-lialechka-zakokhalasia-2-sezon': { anilist: 'Sono Bisque Doll wa Koi wo Suru Season 2' },
  'shkilnyi-harmyder': { anilist: 'School Rumble', year: 2004 },
  'mech-demonobortsia': { anilist: 'Kimetsu no Yaiba', year: 2019 },
  'pokemon-liha-indygo': { anilist: 'Pokemon', year: 1997 },
  'iaitsia-drakona-film-2': { anilist: 'Dragon Ball: Majinjou no Nemuri Hime' },
  'rainbow-semero-v-iazniv-shostoi-kamery-druhoho-bloku': { anilist: 'Rainbow: Nisha Rokubou no Shichinin' },
  'samurai-champlu': { anilist: 'Samurai Champloo' },
  'nich-za-trykutnym-viknom': { anilist: 'Sankaku Mado no Sotogawa wa Yoru' },
  'zaboronenyi-detektyv-ron-kamonokhashi-2-sezon': { anilist: 'Kamonohashi Ron no Kindan Suiri 2nd Season' },
  'zaboronenyi-detektyv-ron-kamonokhashi': { anilist: 'Kamonohashi Ron no Kindan Suiri', year: 2023 },
  'inu-o': { anilist: 'Inu-Oh' },
  'vykhidnyi-pana-lykhodiia': { anilist: "Mr. Villain's Day Off" },
  '4-lytsari-apokalipsysu': { anilist: 'Nanatsu no Taizai: Mokushiroku no Yonkishi' },

  'arkein-pohliad-u-mynule': { wiki: 'Arcane: Bridging the Rift' },
  'pershyi-film': { wiki: 'The First Film' },
  'myslyvtsi-na-troliv-2-sezon': { wiki: 'Trollhunters: Tales of Arcadia' },
  'myslyvtsi-na-troliv': { wiki: 'Trollhunters: Tales of Arcadia' },
  'myslyvtsi-na-troliv-povstannia-tytaniv': { wiki: 'Trollhunters: Rise of the Titans' },
  'vodii-mis-deizi': { wiki: 'Driving Miss Daisy' },
  'povernennia-korolia': { wiki: 'The Return of the King (1980 film)' },
  'panteon-2-sezon': { wiki: 'Pantheon (TV series)' },
  'zv-iazok-izh-liuby-vbyvai': { wiki: 'Link: Eat, Love, Kill' },
  arkein: { wiki: 'Arcane (TV series)' },
  'novi-bohy-pererodzhennia-nedzhi': { wiki: 'New Gods: Nezha Reborn' },
  'chon-i': { wiki: 'Jung E' },
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function anilist(search, year) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        query: `query ($s: String, $y: Int) { Media(search: $s, type: ANIME, seasonYear: $y) {
          siteUrl title { romaji } startDate { year } coverImage { extraLarge large } } }`,
        variables: { s: search, y: year },
      }),
    })
    if (res.status === 429) {
      await sleep(Number(res.headers.get('retry-after') ?? 60) * 1000)
      continue
    }
    const json = await res.json()
    if (json.errors?.some((e) => e.status === 404)) return null
    if (json.errors) throw new Error(json.errors.map((e) => e.message).join('; '))
    return json.data.Media
  }
  throw new Error('AniList rate limit')
}

async function wikiImage(title) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=600&pilicense=any&redirects=1&format=json&titles=${encodeURIComponent(title)}`
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': 'klaptuk-site-media/0.1' } })
    if (res.status === 429 || !res.headers.get('content-type')?.includes('json')) {
      await sleep(5000 * (attempt + 1))
      continue
    }
    const page = Object.values((await res.json()).query.pages)[0]
    await sleep(1000)
    return page.thumbnail?.source ?? null
  }
  throw new Error('Wikipedia rate limit')
}

const posters = JSON.parse(await readFile(POSTERS, 'utf8'))
const projects = new Map(JSON.parse(await readFile(PROJECTS, 'utf8')).map((p) => [p.id, p]))
const report = []

for (const poster of posters) {
  if (poster.original && !force) continue

  const source = SOURCES[poster.id]
  const cover = projects.get(poster.projectId)?.cover
  if (cover && source !== false) {
    poster.original = cover
    report.push(`${poster.id}: project cover`)
    continue
  }

  if (!source) {
    poster.original = null
    report.push(`${poster.id}: (not listed)`)
    continue
  }

  if (source.wiki) {
    const url = await wikiImage(source.wiki)
    poster.original = url ? { url, source: 'wikipedia', ref: `https://en.wikipedia.org/wiki/${encodeURIComponent(source.wiki)}` } : null
    report.push(`${poster.id}: wiki ${url ? 'OK' : 'no image'}`)
    continue
  }

  const media = await anilist(source.anilist, source.year)
  await sleep(2500)
  poster.original = media ? { url: media.coverImage.extraLarge ?? media.coverImage.large, source: 'anilist', ref: media.siteUrl } : null
  report.push(`${poster.id}: ${media ? `${media.title.romaji} (${media.startDate.year})` : 'NOT FOUND'}`)
}

await writeFile(POSTERS, JSON.stringify(posters, null, 2) + '\n')
console.log(report.join('\n'))
