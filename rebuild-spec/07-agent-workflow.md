# 7. Навыки и задания агентам

## Рекомендуемые навыки

Проверены через каталог Skills CLI на дату создания документа. Install counts динамические; перед установкой проверьте содержимое навыка и совместимость с вашим агентом. Навыки не являются зависимостями приложения.

### Установить в первую очередь

1. **Sanity best practices** — уже загружен для этой задачи и имеется в текущей среде пользователя. Оставить включённым; применим к схемам, GROQ, TypeGen и Next integration.
2. **Vercel React Best Practices** — официальный skill из `vercel-labs/agent-skills`; полезен для App Router/React, производительности, server/client boundaries. В каталоге около 965K installs при проверке.

```bash
npx skills add vercel-labs/agent-skills@vercel-react-best-practices
```

3. **Playwright Best Practices** — `currents-dev/playwright-best-practices-skill`; покрывает E2E и браузерную проверку, в каталоге около 116K installs.

```bash
npx skills add currents-dev/playwright-best-practices-skill@playwright-best-practices
```

### По желанию

- **Frontend Design** от Anthropic — для проработки интерфейса/визуального качества, в skills.sh входит в популярные навыки. Сначала просмотреть skill и применимость к вашему IDE/агенту.

```bash
npx skills add anthropics/skills@frontend-design
```

- **typescript-setup** уже присутствует среди доступных пользовательских навыков этой среды. Включать только при создании/настройке TypeScript проекта.
- Для доступности или безопасности искать специализированный skill в каталоге, но сначала проверить автора, README и реальные install numbers. Не считать низкоустановленный неизвестный skill доверенным только из-за хорошего названия.

Информация каталога: [skills.sh](https://skills.sh/), [Vercel React best practices](https://skills.sh/vercel-labs/agent-skills/vercel-react-best-practices), [Playwright best practices](https://skills.sh/currents-dev/playwright-best-practices-skill/playwright-best-practices).

## Эффективные команды coding-агенту

Для coding tasks выдавать узкую задачу с измеримым результатом. Не просить «сделать весь проект сразу». Пример порядка:

1. **Scaffold / data contract** — структура, схема/types, Sanity read-only queries, тестовые fixtures.
2. **Одна пользовательская вертикаль** — одна страница от query до мобильного UI и тестов.
3. **Owner gate** — server-side one-admin session + ссылки в Studio.
4. **Feature implementation** — один ограниченный сценарий (practice или radar).
5. **Audit/verification** — прочитать конкретный diff, тестировать только затронутые сценарии.

В каждом запросе явно укажите, какие файлы разрешено менять, ожидаемый UI state, критерии теста, что не трогать и что сообщить после выполнения. Для параллельной работы делить только на независимые компоненты с явными владельцами файлов; не давать двум агентам одновременно менять shared query/schema.

## Готовые задания

### 1. Sanity data layer

> Реализуй только серверный Sanity data layer для Next.js App Router: env validation, client, typed GROQ queries, TypeGen-compatible projections для map/strategy/grenadePack, image URLs и published-content caching. Опирайся на `rebuild-spec/03-content-model.md` и `04-architecture-and-rebuild.md`. Не добавляй browser token, локальные mock данные в production или client-side write API. Напиши тесты на нормализацию проекций/параметров и запусти typecheck + выбранные тесты. В конце укажи затронутые файлы, команды и любые блокеры.

### 2. Один feature slice: каталог карты

> Реализуй страницу `/map/[slug]` от серверного query до responsive UI: выбор T/CT/Both, priority groups без дублирования, фильтры и карточки. Сохрани прямые ссылки и accessible empty/loading/error states. Не трогай auth, Studio schemas и практику. Добавь unit/E2E тесты на комбинации labels и filter-side behavior. Проверь мобильную ширину 360 px и `prefers-reduced-motion`; верни список изменённых файлов и результаты проверок.

### 3. Защищённый owner gate

> Реализуй только owner gate для одного администратора, без Supabase и без базы пользователей: серверная проверка passphrase/hash из env, подписанная короткоживущая `HttpOnly; SameSite` cookie (`Secure` в production), logout и защита login endpoint от перебора. После входа показывай ссылки на Sanity Studio create/edit/delete intents; не выполняй запись в Sanity и не запрашивай write token. Studio должна отдельно проверять собственный Sanity login. Добавь тесты guest, invalid/expired session, logout и rate limiting. Не помещай секреты в клиент или `NEXT_PUBLIC_*`.

### 4. Практика

> Реализуй флаги «Изучить», import/export JSON и practice session по `02-functional-spec.md`. Данные остаются в браузере: без аккаунтов и без Supabase. Сохрани совместимость с исходным форматом JSON, валидируй импорт и не перезаписывай существующие флаги без подтверждения. Не меняй Sanity content model. Проверить undo, random, keyboard navigation, пустую сессию и невалидный файл.

### 5. Radar viewer

> Реализуй только `/map/[slug]/lineups`: normalized radar coordinates, pan/zoom, фильтры и URL search params, focus mode, accessible touch flow и hover tooltip с одним видео. Используй `getTrajectoryPath` с прямым SVG path; не добавляй редактор или write endpoint. Тестировать два совпадающих маркера, missing coordinates/radar image, touch preview→focus и Esc/back. Не подключать видео остальных маркеров до hover.

### 6. Безопасный owner editor

> Это необязательная будущая задача; сейчас CRUD общей базы остаётся в Sanity Studio. Если владелец отдельно запросит запись координат прямо из сайта, сначала опиши границы доверия. Затем реализуй только owner-only обновление `startPoint`/`endPoint` через серверный Route Handler с session validation, Zod validation и Sanity token только в server env. Не принимать произвольный patch и не отправлять token клиенту. Добавить тесты guest, invalid session, invalid coordinates и success; не публиковать автоматически.

### 7. Review перед релизом

> Проведи read-only review текущего diff по критериям `06-roadmap-and-acceptance.md`: correctness, authorization/RLS, mobile UX, accessibility и cache behavior. Не исправляй файлы. Верни только воспроизводимые findings с severity, file/line и точным сценарием; если находок нет, перечисли проверенные области и ограничения.

## Инструкции, которые копировать в корень нового проекта

Шаблон ниже можно использовать как новый root `AGENTS.md`:

> **Product:** CS2 Playbook — fast reference for CS2 map strategies, grenade lineups, practice and single-owner content management. The player chooses a map manually. Follow `rebuild-spec/` as the product source of truth; identify any conflict between it, deployed Sanity schemas, and current code before changing content contracts.
>
> - Stack: Next.js App Router + TypeScript + Sanity + Tailwind CSS + shadcn/ui + Vercel. Do not add Supabase or another database unless explicitly requested.
> - Never expose Sanity write/read-draft tokens, owner secrets, or webhook secrets in browser code, `NEXT_PUBLIC_*`, logs, or committed files.
> - Enforce owner gate on the server. A hidden button, localStorage setting, or client-supplied identity is not authentication.
> - Owner buttons link to Sanity Studio; Studio authentication is separate and performs the actual content writes.
> - Practice flags and last selected map are browser-local and exportable/importable.
> - Public routes and query-driven, shareable map/strategy/pack modal behavior must remain stable.
> - All label ordering goes through a pure, tested `groupByPriority`: Default → Best → Other (no labels) → Specific; an item appears once while retaining all badges.
> - Use Sanity references for relationships; use generated `_id`s for normal documents. Keep GROQ projections typed and aligned with Sanity schema.
> - Never pretend demo fixtures are production content. Show a deliberate empty/error state when the real dataset is empty or unavailable.
> - Media is lazy; no mass video mounts on the radar. Missing media gets a reusable placeholder. Respect keyboard, touch, screen readers and `prefers-reduced-motion`.
> - Make small, scoped changes. Read adjacent patterns first, test the exact behavior changed, and report files/commands/results and remaining blockers.
> - The player selects the map manually. Do not implement game integration or automatic map detection.
