/**
 * Fills project covers and voiced-character photos in src/content/projects.json.
 *
 *   node scripts/fetch-media.mjs          only fills what is still empty
 *   node scripts/fetch-media.mjs --force  refetches everything listed below
 *
 * Sources:
 *  - AniList GraphQL (anime covers + character images), public, no key.
 *  - English Wikipedia page images (films, western animation).
 * Images are hotlinked for now; once Supabase is connected, Klaptuk can
 * replace any of them by uploading his own in the admin.
 *
 * Matching is done with explicit queries below, checked by hand. If a title
 * or character is not listed, it stays empty on purpose: a wrong picture
 * is worse than none.
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content', 'projects.json')
const force = process.argv.includes('--force')

/** projectId -> where to look. `year` narrows AniList search for remakes. */
const SOURCES = {
  'atelie-chaklunskykh-kapeliukhiv': { anilist: 'Tongari Boushi no Atelier' },
  'peklorai-2-sezon': { anilist: 'Jigokuraku 2' },
  'doshch-i-ty': { anilist: 'Ame to Kimi to' },
  'likoris-rekoil-druzi-mov-ti-kradii-chasu': { anilist: 'Lycoris Recoil: Friends are thieves of time' },
  'slidets-trykhofil-inaba': { character: 'Hiroshi Inaba' },
  'sim-smertnykh-hrikhiv-2-sezon': { anilist: 'Nanatsu no Taizai: Imashime no Fukkatsu' },
  'lytsari-apokalipsysu-2-sezon': { anilist: 'Nanatsu no Taizai: Mokushiroku no Yonkishi 2nd Season' },
  'blukach-kenshin-2-sezon': { anilist: 'Rurouni Kenshin: Meiji Kenkaku Romantan - Kyoto Douran' },
  'karas': { anilist: 'Karas' },
  'sim-smertnykh-hrikhiv-chotyry-lytsari-apokalipsysu': { anilist: 'Nanatsu no Taizai: Mokushiroku no Yonkishi' },
  'blakytnyi-hihant': { anilist: 'Blue Giant' },
  'mesnyky-konfidentsiini-materialy-chorna-vdova-ta-karatel': { anilist: 'Avengers Confidential: Black Widow & Punisher' },
  'maister-demonichnoho-klynka-z-akademii-ekskalibur': { anilist: 'Seiken Gakuin no Maken Tsukai' },
  'blukach-kenshin': { anilist: 'Rurouni Kenshin: Meiji Kenkaku Romantan', year: 2023 },
  'kendi-kendi': { anilist: 'Candy Candy' },
  'rubizhna-sluzhba': { character: 'Brian Nightraider' },
  'ne-znushchaisia-z-mene-nagatoro-povtornyi-udar': { anilist: 'Ijiranaide, Nagatoro-san 2nd Attack' },
  'vorona-z-hlybyn-palatsu': { anilist: 'Koukyuu no Karasu' },
  'dreifuiuchyi-dim': { anilist: 'Ame wo Tsugeru Hyouryuu Danchi' },
  'platynova-mezha': { anilist: 'Platinum End' },
  'drakon-i-pryntsesa-z-lastovynniam': { anilist: 'Ryuu to Sobakasu no Hime' },
  'ne-znushchaisia-z-mene-nagatoro': { anilist: 'Ijiranaide, Nagatoro-san', year: 2021 },
  'loh-horyzont': { anilist: 'Log Horizon: Entaku Houkai' },
  'sim-smertnykh-hrikhiv-vidrodzhennia-zapovidei': { anilist: 'Nanatsu no Taizai: Imashime no Fukkatsu' },
  'beznadiinyi-ledatsiuha-tanaka': { anilist: 'Tanaka-kun wa Itsumo Kedaruge' },

  'volodari-chasu': { wiki: 'Time Masters' },
  'velykyi-zlyi-lys-ta-inshi-baiky': { wiki: 'The Big Bad Fox and Other Tales' },
  'tsehlynka-do-tsehlynky': { wiki: 'Piece by Piece (2024 film)' },
  'vidmak-syreny-z-hlybyn': { wiki: 'The Witcher: Sirens of the Deep' },
  'arkein-1-sezon': { wiki: 'Arcane (TV series)' },
  'pryhody-superheroiv-lodova-bytva': { wiki: 'Marvel Super Hero Adventures: Frost Fight!' },
  'khlopchyk-na-im-ia-rizdvo': { wiki: 'A Boy Called Christmas (film)' },
}

/** Ukrainian character name -> how AniList spells it (romaji). Only when `name.en` is missing or differs. */
const CHARACTER_QUERY = {
  'Тарта': 'Tartah',
  'Юіні': 'Euini',
  'Іґуїн': 'Iguin',
  'Чоубей': 'Choubei',
  'Тамія': 'Tamiya',
  'Шіон': 'Shion',
  'Інаба Хіроші': 'Hiroshi Inaba',
  'Лоренцо': 'Lorenzo',
  'Куре': 'Kure',
  'Блакус': 'Blackas',
  'Браян Найтрейдер': 'Brian Nightraider',
  'Сайрус Н. Куґа': 'Cyrus',
  'Нао': 'Naoto',
  'Метрополімен': 'Kanade',
  'Шішіо': 'Shishio',
  'Саноске': 'Sanosuke',
  'Сано': 'Sanosuke',
  'Міямото Дай': 'Dai Miyamoto',
  'Ка Кошюн': 'Koushun',
  'Коске': 'Kousuke',
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function anilist(query, variables) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query, variables }),
    })
    if (res.status === 429) {
      await sleep(Number(res.headers.get('retry-after') ?? 60) * 1000)
      continue
    }
    const json = await res.json()
    if (json.errors) throw new Error(json.errors.map((e) => e.message).join('; '))
    return json.data
  }
  throw new Error('AniList rate limit')
}

const MEDIA_FIELDS = `id siteUrl title { romaji english } startDate { year }
  coverImage { extraLarge large }
  characters(perPage: 50, sort: [ROLE, RELEVANCE]) { nodes { name { full native alternative } image { large } } }`

async function findMedia({ anilist: search, year, character }) {
  if (character) {
    const data = await anilist(
      `query ($s: String) { Character(search: $s) { media(type: ANIME, perPage: 1, sort: START_DATE) { nodes { ${MEDIA_FIELDS} } } } }`,
      { s: character },
    )
    return data.Character?.media.nodes[0] ?? null
  }
  const data = await anilist(
    `query ($s: String, $y: Int) { Media(search: $s, type: ANIME, seasonYear: $y) { ${MEDIA_FIELDS} } }`,
    { s: search, y: year },
  )
  return data.Media
}

function matchCharacter(media, role) {
  const wanted = (CHARACTER_QUERY[role.name.uk] ?? role.name.en ?? '').toLowerCase()
  if (!wanted || role.kind === 'supporting') return null
  const tokens = wanted.split(/\s+/)
  const hit = media.characters.nodes.find((c) => {
    const names = [c.name.full, ...(c.name.alternative ?? [])].filter(Boolean).map((n) => n.toLowerCase())
    return names.some((n) => tokens.every((t) => n.split(/[\s-]+/).includes(t)))
  })
  return hit?.image?.large ?? null
}

async function wikiCover(title) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=500&pilicense=any&redirects=1&format=json&titles=${encodeURIComponent(title)}`
  const res = await fetch(url, { headers: { 'User-Agent': 'klaptuk-site-media/0.1' } })
  const page = Object.values((await res.json()).query.pages)[0]
  return page.thumbnail?.source ?? null
}

const projects = JSON.parse(await readFile(FILE, 'utf8'))
const report = []

for (const project of projects) {
  const source = SOURCES[project.id]
  if (!source || (project.cover && !force)) continue

  if (source.wiki) {
    const url = await wikiCover(source.wiki)
    if (url) project.cover = { url, source: 'wikipedia', ref: `https://en.wikipedia.org/wiki/${encodeURIComponent(source.wiki)}` }
    report.push(`${project.id}: wiki ${url ? 'OK' : 'no image'}`)
    continue
  }

  const media = await findMedia(source)
  await sleep(2500)
  if (!media) {
    report.push(`${project.id}: NOT FOUND`)
    continue
  }
  project.cover = { url: media.coverImage.extraLarge ?? media.coverImage.large, source: 'anilist', ref: media.siteUrl }
  const faces = []
  for (const role of project.roles) {
    const image = matchCharacter(media, role)
    if (image) role.image = image
    faces.push(`${role.name.uk}${image ? '✓' : '✗'}`)
  }
  report.push(`${project.id}: ${media.title.romaji} (${media.startDate.year}) | ${faces.join(' ')}`)
}

await writeFile(FILE, JSON.stringify(projects, null, 2) + '\n')
console.log(report.join('\n'))
