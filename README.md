# Клаптик

Сайт-портфоліо Клаптика (Shøsetsuma): актора озвучування, перекладача й дизайнера постерів.
Публічна частина українською та англійською, плюс адмінка для керування контентом.

## Запуск

```bash
npm install
npm run dev
```

- Сайт: http://localhost:5173
- Адмінка: http://localhost:5173/admin (у dev-режимі відкривається без входу, поки не підключено Supabase)

## Дані

Поки бекенду немає, контент лежить у `src/content/*.json`. Його імпортовано зі сторінки
[Користувач:Klaptuk](https://uk.wikipedia.org/wiki/Користувач:Klaptuk) скриптом `scripts/import-wiki.mjs`.

Підключення Supabase: скопіювати `.env.example` у `.env.local`, заповнити ключі, застосувати
`supabase/migrations/0001_init.sql`. Деталі в `CLAUDE.md`.
