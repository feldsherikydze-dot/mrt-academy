# Академия оператора МРТ/КТ — PWA

Учебная веб-программа для операторов МРТ/КТ (МРТ Лидер, Красноярск): короткие уроки, тесты с разбором ошибок, глоссарий, библиотека исходных материалов, прогресс и офлайн-режим.

## Запуск

```bash
cd app
npm install
npm run dev        # разработка, http://localhost:5173
npm run build      # tsc -b + vite build → dist/
npm run preview    # предпросмотр сборки
```

Сборка `dist/` — статические файлы с относительными путями (`base: './'`): можно положить на любой хостинг или открыть локально. Для установки как приложение (PWA) нужен HTTPS или localhost.

## Что уже внутри (этап 2, MVP)

| Блок | Где | Объём |
|---|---|---|
| Модуль 0 «Старт» | `src/data/lessons.ts` | 2 урока: как учиться, роли и маршрут пациента |
| Модуль 1 «Основы и библиотека» | `src/data/lessons.ts` | 6 уроков: МРТ, КТ, сравнение методов, последовательности, аббревиатуры, подготовка |
| Глоссарий | `src/data/glossary.ts` | 215 терминов, 9 тегов, поиск |
| Тесты | `src/data/quizzes.ts` | 53 вопроса (старт 6, основы 35, аббревиатуры 12), проходной 80 % |
| Библиотека | `public/materials/`, `src/data/materials.ts` | 4 исходных PDF/JPG + встроенный просмотрщик (`#/library/<slug>`), «открыть в новой вкладке» и «скачать» + ссылка на сайт МРТ Лидер |
| **Атлас анатомии** | `public/atlas/`, `src/data/anatomy.ts`, `src/data/atlasImages.ts` | 43 иллюстрации (Wikimedia Commons, свободные лицензии) в 7 разделах: кости и суставы, мышцы и ткани, головной мозг, нервы, сердце и сосуды, органы, малый таз. Карточка: «что рассмотреть», строка «На МРТ/КТ», ссылки на термины глоссария, автор и лицензия |
| Модули 2–6 | `src/data/modules.ts` | карточки-заглушки «в работе» (у модуля 2 «Анатомия» — ссылка на атлас) |

## Визуал и дизайн-система

- **Шрифты локально:** `@fontsource-variable/inter` (текст) и `@fontsource-variable/manrope` (заголовки) — в `src/fonts.css` подключены только кириллица и латиница (woff2, ~105 КБ), без внешних CDN — работает офлайн.
- **Иконки:** собственный набор SVG в `src/components/Icons.tsx` (штрих `currentColor`, 24×24), `ModuleGlyph` выдаёт иконку модуля по id. Эмодзи из интерфейса убраны (поле `icon` в `modules.ts` больше не используется).
- **Токены:** `src/styles.css`, `:root` / `[data-theme='dark']`; акценты модулей — классы `.m0`…`.m6` (переменная `--mc`), от неё красятся иконки, чипы, прогресс, кнопки на страницах модуля/урока/теста.
- **Компоненты:** «стеклянная» шапка, hero с сеткой и кольцом прогресса, карточки с подъёмом при наведении, нижняя навигация на мобильных (≤720 px), полоса прогресса чтения в уроке, кольцевой результат теста, чипы-мета, шаги с номерами.
- **Доступность:** `:focus-visible`, `prefers-reduced-motion`, адаптив 360 / 720 / 860 px, тёмная и светлая темы.

## Маршруты

`#/` — главная, `#/module/:id` — модуль, `#/lesson/:id` — урок, `#/quiz/:quizId` — тест, `#/atlas` — атлас анатомии, `#/atlas/:id` — карточка атласа (модальное окно, закрывается по Esc и клику по фону), `#/glossary` — глоссарий (поддерживает `?q=термин`), `#/library` — библиотека, `#/library/:slug` — просмотр материала (страницы PDF картинками, JPG картинкой).

## Атлас анатомии

- **Данные:** `src/data/anatomy.ts` — группы `ANATOMY_GROUPS` (7 шт.) и карточки `ANATOMY` (43 шт.): `id` (= имя файла в `public/atlas/<id>.jpg`), `image`, `title`, `latin`, `group`, `summary`, `structures[]` («что рассмотреть»), `mri`, `terms[]` (термины глоссария).
- **Изображения и лицензии:** `public/atlas/*.jpg` (1400 px по длинной стороне, JPEG q82, белый фон; всего ~7 МБ), метаданные — `src/data/atlasImages.ts` (`file`, `w`, `h`, `artist`, `license`, `licenseUrl`, `source`, `title`). Все файлы — Wikimedia Commons: Public domain, CC BY 2.5/3.0, CC BY-SA 2.1 JP/3.0/4.0; автор и ссылка показываются в карточке. При добавлении картинки — обновить оба файла (скачивание и конвертация: скрипты `atlas_download.py`, `atlas_fixartists.py` в `%TEMP%\opencode`).
- **Страница:** `src/pages/AtlasPage.tsx` — поиск по названию/латинскому/структурам, фильтр по разделам (чипы), сетка карточек, карточка-модалка (`#/atlas/<id>`) с крупным рисунком, списком структур, блоком «На МРТ/КТ», чипами терминов (ведут в `#/glossary?q=…`) и перелистыванием «Назад / Далее».
- **Где ещё видно:** промо-блок на главной, пункт «Атлас» в верхней и нижней навигации, ссылка из модуля 2 «Анатомия».
- **Офлайн:** картинки атласа кэшируются service worker'ом при первом просмотре (cache-first, как остальные GET).

## Как добавить контент

- **Урок:** объект в `LESSONS` (`src/data/lessons.ts`): `id` вида `модуль-номер`, `moduleId`, `title`, `minutes`, `content` (markdown), `source`.
- **Вопрос:** объект в `QUESTIONS` (`src/data/quizzes.ts`): `id`, `moduleId`, `topic`, `q`, `options`, `correct` (индекс с нуля), `why`. Затем добавить `id` в `questionIds` нужного теста в `QUIZZES` (там же `pass`, если проходной балл не 80 %).
- **Термин:** объект в `GLOSSARY` (`src/data/glossary.ts`): `term`, `full?`, `desc`, `tag`.
- **Модуль:** когда контент готов, в `src/data/modules.ts` поставить `status: 'ready'`.
- **Материал:** файл в `public/materials/` + запись в `MATERIALS` (`src/data/materials.ts`): `slug`, `file`, `kind` (`PDF`/`JPG`), `title`, `meta`, `desc`, для PDF — `pages` (число JPG-страниц в `public/materials/pages/<slug>/p-001.jpg…`; генерируются PyMuPDF скриптом из журнала). Просмотрщик откроется по `#/library/<slug>` автоматически.

## Прогресс и данные

- Прогресс: `localStorage` → ключ `mrt-academy-v1` (`lessons`: id → дата, `quizzes`: id → `{ best, total, last }`). На главной — экспорт JSON и сброс.
- Тема: `localStorage` → `mrt-academy-theme` (`light` / `dark`), по умолчанию — системная.
- Никаких сетевых запросов наружу: всё работает локально.

## PWA и офлайн

- `public/manifest.webmanifest`: имя, иконки 192/512/PNG + SVG, `display: standalone`.
- `public/sw.js`: при установке кэширует оболочку; навигацию отдаёт из сети с фолбэком на `index.html`; остальные GET — cache-first с догрузкой в кэш (только полные ответы 200). **PDF не перехватываются** — встроенный просмотрщик браузера ходит range-запросами. Версию кэша (`CACHE`, сейчас `mrt-academy-v4`) поднимать при крупных обновлениях.
- Service worker регистрируется только в production-сборке (`main.tsx`).

## Структура

```
app/
  index.html
  public/            manifest, sw.js, иконки, materials/, atlas/ (43 JPG)
  src/
    data/            modules.ts, lessons.ts, glossary.ts, quizzes.ts, anatomy.ts, atlasImages.ts, materials.ts
    lib/             store.tsx (прогресс), router.ts (hash), stats.ts
    components/      Icons.tsx (SVG), Markdown.tsx
    pages/           HomePage, ModulePage, LessonPage, GlossaryPage, QuizPage, LibraryPage, MaterialPage, AtlasPage
    types.ts, App.tsx, main.tsx, styles.css, fonts.css
  docs (в корне проекта): audit-and-concept.md, data/prices-krasnoyarsk-2026-12-29.json
```

## Важно

Программа учебная: не заменяет инструктаж, должностную инструкцию и протоколы клиники. Спорные клинические случаи — через врача-рентгенолога. Контент модулей 0–1 собран по внутренним PDF (2023–2024) и сайту `mrt-lider.ru/krasnoyarsk` (29.12.2026); перед публикацией — рецензия врача.
