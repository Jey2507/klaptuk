/**
 * One-time import of Klaptuk's Wikipedia user page into local seed JSON.
 *
 * Usage:
 *   node scripts/import-wiki.mjs            (downloads the page)
 *   node scripts/import-wiki.mjs raw.txt    (uses a local copy of the wikitext)
 *
 * Writes src/content/projects.json and src/content/posters.json.
 * After Supabase is connected, these files become the seed for the database
 * and the admin panel becomes the source of truth. Do not re-run the import
 * after that, or admin edits will be out of sync with the seed.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT_DIR = path.join(ROOT, 'src', 'content')
const WIKI_URL =
  'https://uk.wikipedia.org/w/index.php?title=%D0%9A%D0%BE%D1%80%D0%B8%D1%81%D1%82%D1%83%D0%B2%D0%B0%D1%87:Klaptuk&action=raw'

/* ------------------------------------------------------------------ */
/* Manual enrichment: English titles, media types, character names.   */
/* Only values we are confident about. Everything else stays null and */
/* the UI falls back to Ukrainian until it is filled in the admin.    */
/* ------------------------------------------------------------------ */

const PROJECT_META = {
  'Опісля буття': { notes: { uk: 'Також переклад', en: 'Also translated' } },
  'Пекло в Тихому': { type: 'film' },
  'Тиха вода': {},
  'Рятувальна шлюпка': { type: 'film' },
  'Саботаж': { type: 'film' },
  'Володарі часу': { en: 'Time Masters', type: 'animated-film' },
  'Перший фільм': { type: 'documentary' },
  'Ательє чаклунських капелюхів': { en: 'Witch Hat Atelier', type: 'anime' },
  'Пеклорай. 2 сезон': { en: "Hell's Paradise. Season 2", type: 'anime' },
  'Великий злий лис та інші байки': { en: 'The Big Bad Fox and Other Tales', type: 'animated-film' },
  'Аркейн: Погляд у Минуле': { type: 'docuseries', teams: ['kaizoku', 'catowl'] },
  'Дощ і ти': { en: 'With You and the Rain', type: 'anime' },
  'Лікоріс Рекойл: Друзі, мов ті крадії часу': { en: 'Lycoris Recoil: Friends Are Thieves of Time', type: 'anime' },
  'Цеглинка до цеглинки': { en: 'Piece by Piece', type: 'animated-film' },
  'Слідець-трихофіл Інаба': { en: 'Cuticle Detective Inaba', type: 'anime' },
  'Відьмак: Сирени з Глибин': { en: 'The Witcher: Sirens of the Deep', type: 'animated-film' },
  'Сім Смертних Гріхів (2 сезон)': { en: 'The Seven Deadly Sins. Season 2', type: 'anime' },
  'Лицарі Апокаліпсису (2 сезон)': { en: 'Four Knights of the Apocalypse. Season 2', type: 'anime' },
  'Блукач Кеншін (2 сезон)': { en: 'Rurouni Kenshin. Season 2', type: 'anime' },
  'Аркейн: Переправа до Ущелини': { en: 'Arcane: Bridging the Rift', type: 'docuseries' },
  'Люди Підземелля': { type: 'anime' },
  'Аркейн (1 сезон)': {
    en: 'Arcane. Season 1',
    type: 'animated-series',
    notes: { uk: 'Також куратор та редактор субтитрів', en: 'Also project curator and subtitle editor' },
  },
  'Храм кіно. 100-річчя Єгипетського театру': { en: 'Temple of Film: 100 Years of the Egyptian Theatre', type: 'documentary' },
  'Карас': { en: 'Karas', type: 'anime' },
  'Сім смертних гріхів. Чотири лицарі Апокаліпсису': { en: 'The Seven Deadly Sins: Four Knights of the Apocalypse', type: 'anime' },
  'Блакитний Гігант': { en: 'Blue Giant', type: 'anime' },
  'Пригоди Супергероїв. Льодова битва': { en: 'Marvel Super Hero Adventures: Frost Fight!', type: 'animated-film' },
  'МЕСНИКИ конфіденційні матеріали: Чорна Вдова та Каратель': { en: 'Avengers Confidential: Black Widow & Punisher', type: 'animated-film' },
  'Майстер демонічного клинка з академії Екскалібур': { en: 'The Demon Sword Master of Excalibur Academy', type: 'anime' },
  'Блукач Кеншін': { en: 'Rurouni Kenshin', type: 'anime' },
  'Кенді Кенді': { en: 'Candy Candy', type: 'anime', notes: { uk: 'Переклад 1-7 серій', en: 'Translated episodes 1-7' } },
  'Рубіжна служба': { en: 'The Marginal Service', type: 'anime', notes: { uk: 'Переклад 10-12 серій', en: 'Translated episodes 10-12' } },
  'Не знущайся з мене, Наґаторо! Повторний удар!': { en: "Don't Toy with Me, Miss Nagatoro. 2nd Attack", type: 'anime' },
  'Ворона з глибин палацу': { en: 'Raven of the Inner Palace', type: 'anime' },
  'Дрейфуючий Дім': { en: 'Drifting Home', type: 'anime' },
  'Запис Дубля!': {},
  'Аптека в Іншому Світі': { type: 'anime' },
  'Платинова Межа': { en: 'Platinum End', type: 'anime' },
  'Дракон і принцеса з ластовинням': { en: 'Belle', type: 'anime' },
  "Хлопчик на ім'я Різдво": { en: 'A Boy Called Christmas', type: 'film' },
  'Не знущайся з мене, Наґаторо!': { en: "Don't Toy with Me, Miss Nagatoro", type: 'anime' },
  'Лог Горизонт': { en: 'Log Horizon', type: 'anime' },
  'Сім Смертних Гріхів. Відродження заповідей': { en: 'The Seven Deadly Sins: Revival of the Commandments', type: 'anime' },
  'Безнадійний Ледацюга Танака': {
    en: 'Tanaka-kun Is Always Listless',
    type: 'anime',
    notes: { uk: 'Перше аніме, яке озвучив Клаптик', en: 'The first anime Klaptuk voiced' },
  },
}

const CHARACTER_EN = {
  'Меліодас': 'Meliodas',
  'Гаузер': 'Howzer',
  'Зелдріс': 'Zeldris',
  'Ґотер': 'Gowther',
  'Глоксинія': 'Gloxinia',
  'Джейс': 'Jayce',
  'Екко': 'Ekko',
  'Клаґґор': 'Claggor',
  'Бензо': 'Benzo',
  'Шішіо': 'Shishio',
  'Саноске': 'Sanosuke',
  'Сано': 'Sanosuke',
  'Бешімі': 'Beshimi',
  'Хання': 'Hannya',
  'Танака': 'Tanaka',
  'Міямото Дай': 'Dai Miyamoto',
  'Локі': 'Loki',
  'Галк': 'Hulk',
  'Ракета': 'Rocket',
  'Леоніс': 'Leonis',
  'Ентоні': 'Anthony',
  'Алістер': 'Alistair',
  'Арчибальд': 'Archibald',
  'Ка Кошюн': 'Ka Koshun',
  'Коске': 'Kosuke',
  'Метрополімен': 'Metropoliman',
  'Ревел': 'Revel',
  'Фаррелл Вільямс': 'Pharrell Williams',
  'Міка': 'Mika',
  'Крілик': 'Rabbit',
  'Клаптик': 'Klaptuk',
  'Крістіан Лінк': 'Christian Linke',
  'Японський військовий моряк': 'Japanese navy sailor',
}

const POSTER_EN = {
  'Ґівен': 'Given',
  'Тигр та Кролик': 'Tiger & Bunny',
  'Мисливці на тролів (2 сезон)': 'Trollhunters. Season 2',
  'Мисливці на тролів': 'Trollhunters',
  'Мисливці на тролів. Повстання Титанів': 'Trollhunters: Rise of the Titans',
  'Туалетний хлопчик Ханако. 2 сезон, 2 частина': 'Toilet-Bound Hanako-kun. Season 2, Part 2',
  'Літо смерті Хікару': 'The Summer Hikaru Died',
  'Водій міс Дейзі': 'Driving Miss Daisy',
  'Ця порцелянова лялечка закохалася. 2 сезон': 'My Dress-Up Darling. Season 2',
  'Меч демоноборця': 'Demon Slayer',
  'Покемон: Ліга Індиґо': 'Pokémon: Indigo League',
  'Самурай Чамплу': 'Samurai Champloo',
  'Ніч за трикутним вікном': 'The Night Beyond the Tricornered Window',
  'Заборонений детектив: Рон Камонохаші (2 сезон)': "Ron Kamonohashi's Forbidden Deductions. Season 2",
  'Заборонений детектив Рон Камонохаші': "Ron Kamonohashi's Forbidden Deductions",
  'Іну-О': 'Inu-Oh',
  'Пантеон (2 сезон)': 'Pantheon. Season 2',
  'Аквамен Король Атлантиди': 'Aquaman: King of Atlantis',
  'Вихідний пана лиходія': "Mr. Villain's Day Off",
  'Аркейн': 'Arcane',
  '4 Лицарі Апокаліпсису': 'Four Knights of the Apocalypse',
}

const POSTER_TYPES = {
  'аніме': 'anime',
  'мультфільму': 'animated-film',
  'доксеріалу': 'docuseries',
  'документального фільму': 'documentary',
  'серіалу': 'series',
  'мультсеріалу': 'animated-series',
  'мультисеріалу': 'animated-series',
  'фільму': 'film',
  'дорами': 'drama',
  'донгхуа': 'donghua',
}

/* ------------------------------------------------------------------ */

const TRANSLIT = {
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ie', ж: 'zh', з: 'z', и: 'y',
  і: 'i', ї: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's',
  т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch', ь: '', ю: 'iu', я: 'ia',
}

function slugify(text) {
  return text
    .toLowerCase()
    .split('')
    .map((ch) => TRANSLIT[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const norm = (s) => s.toLowerCase().replace(/[«»"'’\s.,:!()-]+/g, ' ').trim()

function parseYears(raw) {
  const [from, to] = raw.split(/[-–]/).map((s) => s.trim())
  const yearFrom = Number(from)
  if (to === undefined) return { yearFrom, yearTo: yearFrom }
  return { yearFrom, yearTo: /^\d{4}$/.test(to) ? Number(to) : null }
}

function teamFromUrl(url) {
  if (url.includes('tortuga_sunrise')) return ['tortuga']
  return ['kaizoku']
}

function parseRoles(smallText) {
  if (!smallText) return []
  const text = smallText.replace(/[;.]\s*$/, '').trim()

  if (/^другорядні персонажі$/i.test(text)) {
    return [{ name: { uk: 'Другорядні персонажі', en: 'Supporting characters' }, lead: false, kind: 'supporting' }]
  }
  const narrator = text.match(/^Головний оповідач (.+)$/)
  if (narrator) {
    const n = narrator[1].trim()
    return [{ name: { uk: n, en: CHARACTER_EN[n] ?? null }, lead: true, kind: 'narrator' }]
  }

  // Split on commas that are not inside parentheses.
  const parts = []
  let depth = 0
  let buf = ''
  for (const ch of text) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) {
      parts.push(buf)
      buf = ''
    } else buf += ch
  }
  parts.push(buf)

  return parts
    .map((p) => p.trim().replace(/\.$/, ''))
    .filter(Boolean)
    .map((p) => {
      const m = p.match(/^(.+?)\s*\((головний герой|головний антагоніст)\)$/)
      const name = (m ? m[1] : p).trim().replace(/^Фаррел /, 'Фаррелл ')
      const kind = m ? (m[2] === 'головний герой' ? 'protagonist' : 'antagonist') : 'character'
      return { name: { uk: name, en: CHARACTER_EN[name] ?? null }, lead: Boolean(m), kind }
    })
}

function parseProjects(wikitext) {
  const re = /^\* \[(\S+) «(.+?)\s*»\] \(озв\. ([^)]+)\)(.*)$/gm
  const seenUrls = new Set()
  const projects = []
  let order = 0

  for (const [, url, rawTitle, years, rest] of wikitext.matchAll(re)) {
    const title = rawTitle.trim()
    if (seenUrls.has(url) && projects.some((p) => norm(p.title.uk) === norm(title))) continue
    seenUrls.add(url)

    const small = rest.match(/\{\{Small\|(.+?)\}\}/)
    const meta = PROJECT_META[title] ?? {}
    const { yearFrom, yearTo } = parseYears(years)

    projects.push({
      id: slugify(title),
      title: { uk: title, en: meta.en ?? null },
      type: meta.type ?? null,
      yearFrom,
      yearTo,
      teams: meta.teams ?? teamFromUrl(url),
      roles: parseRoles(small?.[1]),
      notes: meta.notes ?? null,
      links: [{ label: url.includes('youtube') ? 'youtube' : url.includes('toloka') ? 'toloka' : 'telegram', url }],
      featured: false,
      order: order++,
    })
  }
  return projects
}

function parsePosters(wikitext, projects) {
  const section = wikitext.split('===Постери, які Клаптик українізував для Клану Кайзоку===')[1].split('== ТО Cat&Owl ==')[0]
  const typeAlt = Object.keys(POSTER_TYPES).sort((a, b) => b.length - a.length).join('|')
  const re = new RegExp(
    `^\\* (Постер|Допомога з постером) до (${typeAlt}) (?:\\[(\\S+) «(.+?)»\\]|«(.+?)»)(.*)$`,
    'gm',
  )
  const seen = new Set()
  const posters = []
  let order = 0

  for (const [, kind, typeWord, url, linkedTitle, plainTitle, rest] of section.matchAll(re)) {
    const title = (linkedTitle ?? plainTitle).trim()
    const key = `${norm(title)}|${url ?? ''}`
    if (seen.has(key)) continue
    seen.add(key)

    const count = Number(rest.match(/\((\d+)/)?.[1] ?? 1)
    const project = projects.find((p) => norm(p.title.uk) === norm(title))

    posters.push({
      id: slugify(title),
      title: { uk: title, en: project?.title.en ?? POSTER_EN[title] ?? null },
      type: POSTER_TYPES[typeWord],
      count,
      assist: kind === 'Допомога з постером',
      commission: rest.includes('замовлення'),
      projectId: project?.id ?? null,
      sourceUrl: url ?? null,
      images: [],
      order: order++,
    })
  }
  return posters
}

const source = process.argv[2]
const wikitext = source
  ? await readFile(source, 'utf8')
  : await (await fetch(WIKI_URL, { headers: { 'User-Agent': 'klaptuk-site-import/0.1' } })).text()

const projects = parseProjects(wikitext)
const posters = parsePosters(wikitext, projects)

// Highlight a few signature roles on the home page.
for (const id of projects.filter((p) => ['Сім Смертних Гріхів (2 сезон)', 'Аркейн (1 сезон)', 'Блукач Кеншін (2 сезон)', 'Блакитний Гігант'].includes(p.title.uk)).map((p) => p.id)) {
  projects.find((p) => p.id === id).featured = true
}

await writeFile(path.join(OUT_DIR, 'projects.json'), JSON.stringify(projects, null, 2) + '\n')
await writeFile(path.join(OUT_DIR, 'posters.json'), JSON.stringify(posters, null, 2) + '\n')
console.log(`projects: ${projects.length}, posters: ${posters.length}`)
