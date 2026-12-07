# 5. Внешние сервисы, доступы и переменные окружения

## Что уже известно

Эти значения присутствуют в текущем проекте или проверены для Sanity:

| Настройка | Значение / состояние | Секрет? |
|---|---|---|
| Sanity project ID | `z971melu` | Нет |
| Sanity dataset | `production` | Нет |
| Sanity API version в исходнике | `2025-01-01` | Нет; при пересборке выбрать актуальную фиксированную дату |
| Hosted Studio URL | `https://cs-playbook.sanity.studio` (указан в исходнике; доступность входа нужно проверить владельцу) | Нет |
| Санити схемы | `map`, `strategy`, `grenadePack`, `callout`, `mapPoint` существуют remote | Нет |
| Published content | 1 Mirage, 0 strategy, 1 тестовый pack; см. [снимок модели](03-content-model.md) | — |
| Внешняя временная картинка Mirage | один URL в `src/lib/fallbackImages.ts` | Нет; временная, проверить разрешение/лицензию |
| Sanity tokens в исходной копии | Не обнаружены; runtime просит владельца вставить их локально | Секрет |

В проверенном локальном снимке нет `.env`-файла, скопированных Sanity schema source-файлов или локальной библиотеки игровых ассетов. Не помещать секреты в папку спецификаций и не коммитить их.

## Минимальный MVP — публичное чтение

Для чтения опубликованного публичного Sanity dataset отдельный API secret обычно не требуется. Создать локальный `.env.local` из шаблона:

```dotenv
NEXT_PUBLIC_SANITY_PROJECT_ID=z971melu
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2026-12-07
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

API version — фиксированная дата при создании приложения; примерная дата выше не обязательна, выбрать дату разработки и обновлять осознанно. Проверить, что dataset опубликован публично и запросы действительно возвращают ожидаемые документы.

На Vercel установить production `NEXT_PUBLIC_SITE_URL` как реальный origin. Public project ID/dataset доступны клиенту по определению и не являются учётными данными.

## Санити preview и revalidation — только если включаются

```dotenv
# Server-only. Нужен только если сервер должен читать черновики.
SANITY_API_READ_TOKEN=

# Server-only secret для подписи/проверки Sanity webhook.
SANITY_REVALIDATE_SECRET=

# Случайный секрет для безопасного включения Draft Mode (если используется).
DRAFT_MODE_SECRET=
```

- Не добавлять prefix `NEXT_PUBLIC_` для токенов и секретов.
- Viewer/read token создать с минимальными правами и хранить в локальном `.env.local` и Vercel Environment Variables.
- Черновой режим включать через защищённый endpoint и проверенную сессию/secret, выключать выходом и чисткой cookie.
- `SANITY_REVALIDATE_SECRET` нужен лишь если настроен webhook revalidation.
- Для простого публичного MVP эти три значения можно пока не заводить.

## Администратор сайта — без Supabase и пользовательской БД

Для одного владельца возможен простой server-side owner gate. Это отдельная проверка, чтобы сайт показал административные ссылки; Sanity Studio всё равно авторизует владельца независимо. Возможный шаблон env:

```dotenv
ADMIN_PASSWORD_HASH=
ADMIN_SESSION_SECRET=
```

- `ADMIN_PASSWORD_HASH` — хэш длинной уникальной passphrase, не открытый пароль. Создать его безопасным локальным инструментом; не класть исходный пароль ни в документацию, ни в репозиторий.
- `ADMIN_SESSION_SECRET` — длинный случайный секрет для подписи сессии; хранить только в `.env.local` и Vercel Environment Variables.
- Реализовать серверный login endpoint, выдать короткоживущую `HttpOnly`, `SameSite` cookie с `Secure` в production, добавить logout и rate limiting.
- Сайт не может надёжно «прочитать» вход пользователя в `cs-playbook.sanity.studio`: Studio находится на другом origin и управляет собственной сессией. Поэтому owner gate на сайте отдельный; при переходе в Studio может потребоваться отдельный Sanity login.
- На сайте нет multi-user профилей, Supabase Auth, Supabase keys, аккаунтной синхронизации или приватных заметок.
- Этот owner gate включает/скрывает UI, но не логинит пользователя в Sanity Studio. Для сохранения и публикации владелец должен быть отдельно авторизован Sanity.
- Если позже удобнее входить через Google/email, можно рассмотреть OAuth с одним разрешённым owner identity и JWT-сессией без базы; это потребует credentials провайдера и не обязательно для старта.

## Нужны от владельца до полноценного запуска

### Sanity

- Доступ владельца к проекту `z971melu` и dataset `production`.
- Источники deployed Studio schemas: получить из исходного старого репозитория/истории или восстановить из действующей Studio до начала изменений.
- Проверить доступ к `cs-playbook.sanity.studio`, владельцев и роли.
- Подтвердить, что существующий `Test pack` — только тест и можно ли его удалить/переименовать.
- Подготовить реальные изображения карт и радаров, стратегии, аннотированные карты, видео и aim screenshots. Для каждого медиа указать источник и права на использование.
- Выбрать видеохостинг для production. Для небольшого объёма можно начать с YouTube/Vimeo embeds; для управляемого streaming — Mux/другой специализированный сервис.

### Hosting / аккаунты

- Vercel account и новый deployment project; custom domain (не обязателен до MVP).
- Подготовить уникальную администраторскую passphrase и `ADMIN_SESSION_SECRET`; добавить их в локальный `.env.local` и Vercel Environment Variables только после реализации owner gate.
- Решить, достаточно ли одной passphrase, или нужен вход через конкретный identity provider. Не создавать лишний внешний auth account, если passphrase решает задачу.
- Sanity CORS origins: добавить `http://localhost:3000`, Vercel preview и production URL, если используется browser Studio/Visual Editing. CORS не заменяет авторизацию; credentials включать только когда конкретная интеграция этого требует.
- Отдельный телефон/планшет для проверки сценария «игра идёт, сайт открыт рядом».

## Checklist перед production

- [ ] Ни одного токена в `.env.example`, git history, логах или browser bundle.
- [ ] В Vercel заданы только нужные переменные отдельно для Preview/Production.
- [ ] Sanity production read работает, mock fallback не маскирует пустую базу.
- [ ] Studio CORS содержит только нужные origins.
- [ ] Owner gate проверяет администратора на сервере; cookie HttpOnly/SameSite и есть logout.
- [ ] Rate limiting/brute-force control включён для входа.
- [ ] Sanity Studio отдельно требует действующий вход и права владельца; сайт не раскрывает write token.
- [ ] Supabase credentials/сервисы отсутствуют, так как эта версия их не использует.
- [ ] Flags/last map документированы как локальные browser data с экспортом/импортом.
- [ ] Privacy policy/условия и Valve trademark disclaimer подготовлены перед публичным запуском.
