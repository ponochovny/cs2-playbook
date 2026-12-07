# 4. Архитектура новой версии и перенос

## Рекомендуемый стек

- **Next.js App Router**, React и TypeScript, deploy web на Vercel.
- **Sanity + next-sanity**, GROQ, Portable Text и Next/Sanity typed query workflow — редакционный контент.
- **Tailwind CSS 4 + shadcn/ui + Radix** — базовые стили и доступные интерактивные компоненты.
- **Без Supabase и пользовательской БД** — посетители публичные; study flags и последняя выбранная карта могут оставаться в `localStorage`.
- **Owner gate** — один администратор входит через защищённый server-side механизм; общие изменения делает Sanity Studio под своей авторизацией.
- **Vitest** для чистых функций; **Playwright** для основных браузерных сценариев и мобильной ширины.
- pnpm/npm workspaces только если нужна совместная разработка web и отдельного Studio; не добавлять ещё backend только ради простого CRUD.

## Высокоуровневая схема

```text
Browser
  ├─ Next.js UI: map pages, search, modals, lineup radar, practice
  ├─ public visitor: read-only published Sanity content
  └─ owner session: show admin links/panel (not Sanity credentials)

Next.js server components / route handlers
  ├─ published, read-only content ────> Sanity CDN/API
  ├─ draft preview ───────────────────> Sanity API (server secret only)
  └─ owner gate ──────────────────────> signed HttpOnly session (server secret)

Sanity Studio (separate app or existing hosted Studio)
  └─ editor's authenticated publishing workflow
```

Публичный контент должен рендериться с сервера для быстрой первой загрузки и SEO. Интерактивные части карты, canvas, фильтры, модалки и видео — небольшие Client Components. Не делать весь сайт client-only.

## Предлагаемая структура

```text
src/
  app/
    (public)/
      page.tsx
      map/[slug]/page.tsx
      map/[slug]/lineups/page.tsx
      practice/page.tsx
    api/
      sanity/revalidate/route.ts
  components/
    cards/ modals/ radar/ practice/ owner/ ui/
  lib/
    sanity/{client,queries,live,images}.ts
    grouping.ts
    validation/
studio/
  sanity.config.ts
  schemaTypes/
  structure/
```

Названия групп/маршрутов можно адаптировать; держать серверные credentials отдельно от browser clients. Если existing Studio `https://cs-playbook.sanity.studio` уже достаточно, можно начать с него и добавить локальный Studio как независимый шаг после получения schema source.

## Доступ к Sanity и безопасность

- Публичный опубликованный Sanity dataset обычно читается без токена. Project ID и dataset — не секреты.
- Не помещать Sanity Viewer/Editor token в `NEXT_PUBLIC_*`, `localStorage`, код или browser bundle.
- Draft Mode выдавать только через серверный маршрут с проверенным случайным secret/проверкой сессии; preview token хранить только в server env.
- Публикация общего контента проходит через авторизованный Sanity Studio.
- Owner gate на сайте и вход в Sanity Studio — две независимые сессии. Сайт не читает cookies hosted Studio с другого origin. Owner gate показывает кнопки; Studio login и права определяют, может ли владелец сохранить документ.
- Для одного администратора использовать сильный owner secret/passphrase в server-only env, подписанную короткоживущую `HttpOnly`, `Secure`, `SameSite` cookie и ограничение попыток входа. Это не требует базы пользователей.
- Если когда-нибудь понадобится запись координат прямо из сайта, сервер проверяет owner session и разрешает ограниченные поля `grenadePack`; token остаётся в server-only env. Валидировать payload через Zod, не принимать произвольный GROQ или patch.
- Защищённые действия не должны опираться на скрытую кнопку или localStorage-флаг.

## Получение и кэширование контента

- Серверные typed GROQ-запросы, отдельные проекции для главной, карты, стратегии/пакета и радарной карты.
- Начать с Sanity CDN для published content и разумного revalidation interval; добавлять tag/path revalidation через Sanity webhook для обновлений без ожидания кэша.
- Предпочитать рекомендованный актуальной версией `next-sanity` способ server fetching/caching. Не добавлять TanStack Query на сервер только ради повторения клиентского текущего кода.
- TanStack Query не обязателен для сайта с server-first контентом. Использовать клиентский кеш только для состояния, если это доказанно нужно; study flags и last-map остаются browser-local.
- Публичная страница должна иметь явно разработанный режим ошибки Sanity. Demo data — только dev/demo/fallback scenario с заметным бейджем; production не должен молча выдавать фальшивую тактику как реальную.
- Загружать изображения оптимизированными Sanity image URLs; запросить необходимые `remotePatterns` для внешних image domains.
- Не загружать видео на hover по всему списку: одна tooltip video instance максимум. В Practice Session предзагружать только ближайшее изображение, а видео подключать при открытии записи.

## Next.js-решения для существующих URL

Сохранить публичные пути:

- `/`
- `/map/[slug]`
- `/map/[slug]/lineups`
- `/practice`
- `/edit` или отдельная owner-зона
- `/editor/[mapSlug]` только для owner

Сохранить shareable query strings `?side=`, `?strat=`, `?pack=`, `?type=`, `?throw=`, `?label=`, `?focus=` там, где они применимы. Обновлять фильтры через `router.replace`; открытие/закрытие модалок должно корректно поддерживать browser Back и прямую ссылку. Не делать все фильтры глобальным серверным URL state, если это мешает моментальному использованию.

## Один owner и локальные пользовательские данные

- Не создавать таблицы аккаунтов и не добавлять Supabase.
- Гость читает опубликованный Sanity контент. Флаги практики и последняя выбранная карта хранятся в `localStorage`; поддержать экспорт/импорт практики.
- Owner gate подтверждается на сервере, не через localStorage или URL. Для единственного владельца начать с сильного секрета в server-only env, подписанной короткоживущей HttpOnly cookie и rate limiting.
- Owner session только включает owner UI/ссылки. Sanity Studio требует отдельный Sanity login и проверяет роль; не пытаться определять сессию Studio с другого домена.
- Не отдавать API write token сайту. Если позже понадобится in-site mutation, owner-only server API получает token из env и разрешает только конкретные операции после проверки сессии.
- Общие заметки вводятся как Sanity Portable Text в стратегии/раскиде. Приватные аккаунтные заметки не входят в текущий scope.

## Качество, ошибки и наблюдаемость

- Логировать серверные ошибки без токенов, пользовательских заметок и чувствительных URL.
- Пользователю показывать понятный message и retry, а не показывать пустой экран или ложный успех.
- Zod-схемы для параметров API и импортируемых файлов.
- Метаданные/OG описания генерировать из данных карты; metadata queries с stega выключенным.
- Не использовать raw Sanity Portable Text HTML и не принимать arbitrary iframe URLs.
- Следить за размером бандла: editor/radar tools могут быть динамическими imports.

## Что перенести, что перепроектировать

### Сохранить как поведение и предметную область

- Три типа общих документов: map, strategy, grenadePack; Portable Text + callout.
- Side, grenade type, throw type, labels, order, references и нормализованные radar points.
- Priority grouping и его тесты.
- URL-driven modals; command search; map filters; practice session; media placeholders.
- Общий дизайн-язык и мобильный сценарий.

### Переписать под Next.js

- TanStack file routes → App Router pages/layouts/route handlers.
- ТанStack Start/Vite shell и root error setup → Next layouts, error/not-found boundaries, metadata API.
- Централизованный client-side fetch all-content → server GROQ queries и Next cache/revalidation.
- LocalStorage flags сохраняются локальными; не добавлять облачную синхронизацию без отдельного требования.

### Не переносить без изменения

- Viewer/Editor tokens в localStorage.
- Browser-side write token / генерацию draft ID вручную.
- Безусловный silent fallback к mock content в production.
- Загрузку видео как файла в Sanity для основного playback traffic.
- `buildMockContent()` как содержимое production.
- Generated route tree и файлы, специфичные для Lovable/Vite.

## Улучшения, дающие наибольшую пользу

1. **Quick access во время матча:** закреплённая карта, запоминание последнего фильтра/стороны, короткая ссылка/shortcut, поиск с первых символов, мобильные sticky controls.
2. **Работа с плохим интернетом:** PWA как устанавливаемая web app и аккуратное offline cache для недавно открытой карты, опубликованного текста и radar image.
3. **Быстрые заметки:** простая ссылка с карты/раскида в Studio; заметка сохраняется как часть общего контента.
4. **Надёжность контента:** модераторские правила перед публикацией, уникальные slug, цельность карты/стороны и проверка references.
5. **Подготовка контента:** Sanity Studio structure и template values для уменьшения ручных ошибок.
6. **Адаптивность:** mobile bottom sheet вместо боковой панели, крупные marker touch targets, портретный радар, поддержка одной руки.
7. Пользователь сам выбирает карту; интеграции с CS2 нет.
