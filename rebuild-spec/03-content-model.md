# 3. Модель контента Sanity

## Источник и проверенное состояние

В скачанном проекте GROQ query и TypeScript types находятся в `src/lib/sanity/`, но исходников Studio schemas нет. Удалённая Sanity-схема была доступна для чтения и содержит типы `map`, `strategy`, `grenadePack`, а также объекты `callout` и `mapPoint`.

**Проверка production dataset на 2026-12-07:**

- `map`: 1 опубликованный документ — Mirage, slug `mirage`, active.
- `strategy`: 0 опубликованных документов.
- `grenadePack`: 1 опубликованный документ — `Test pack`, map Mirage, сторона T, smoke, jumpthrow.
- У карты отсутствуют `image` и `radarImage`.
- У `Test pack` есть preview image, загруженный video asset, `videoUrl` и 2 aim images; нет `startPoint` и `endPoint`.

Это снимок на дату проверки, данные могут измениться. Схемы описаны по доступному remote Sanity schema, а не скопированы из локального проекта.

## Общие соглашения

- Тип документа — источник истины; ссылки — Sanity `reference`, не денормализованные строковые ID.
- `_id` назначает Sanity при создании обычных документов. Не генерировать slug- или UUID-derived ID вручную. `slug.current` нужен для URL.
- У страниц есть стабильный slug; валидировать уникальность.
- `order` — небольшое число, более низкое значение показывается первым.
- Опциональные поля в запросе нормализовать в пустые массивы/`null`, сохраняя различие между опубликованным и demo содержимым.
- Для Portable Text запрашивать `_key`, `_type`, необходимые annotations и типы custom blocks.
- Media projection включает asset URL, dimensions и LQIP, где применимо.

## `map`

| Поле | Тип | Обязательность / назначение |
|---|---|---|
| `name` | string | Обязательно; имя карты |
| `slug` | slug | Обязательно, уникальный, генерируется от `name` |
| `image` | image | Необязательно; изображение карточки, hotspot включён |
| `radarImage` | image | Необязательно; top-down радар для интерактивной карты |
| `order` | number | По умолчанию 100; порядок карт и материалов |
| `isActive` | boolean | По умолчанию true; показывать ли в активном каталоге |

## `strategy`

| Поле | Тип | Обязательность / назначение |
|---|---|---|
| `title` | string | Обязательно |
| `slug` | slug | Обязательно, генерируется от title |
| `map` | reference → `map` | Обязательно |
| `side` | `T \| CT` | Обязательно |
| `labels` | array of `default \| best \| specific` | Может быть пустым; влияет на приоритетный блок |
| `tags` | array of string | Например `A-site`, `eco`, `anti-eco` |
| `order` | number | По умолчанию 100 |
| `image` | image + `alt` | Annotated map screenshot; в текущей remote schema поле и alt обязательны |
| `content` | Portable Text | Блоки, image с alt/caption, custom `callout` |
| `grenadePacks` | array of references → `grenadePack` | Связанные раскиды; список желательно ограничить той же картой и стороной |

Remote schema позволяет Portable Text блоки с normal, headings, quote, списками, strong/em/code/underline/strike-through, ссылками и изображениями; callout tones: `info`, `tip`, `warning`.

## `grenadePack`

| Поле | Тип | Обязательность / назначение |
|---|---|---|
| `title` | string | Обязательно |
| `slug` | slug | Обязательно, генерируется от title |
| `map` | reference → `map` | Обязательно |
| `side` | `T \| CT` | Обязательно |
| `grenadeType` | `smoke \| flash \| molotov \| he \| decoy` | Обязательно |
| `throwType` | string enum | Remote schema требует значение: jumpthrow, w+jumpthrow, step jumpthrow, run throw, standing throw, crouch throw, left-click, right-click, left+right click |
| `labels` | array of `default \| best \| specific` | Может быть пустым |
| `order` | number | По умолчанию 100 |
| `description` | Portable Text | Текст шагов/деталей |
| `previewImage` | image | Карточка/видеоплейсхолдер |
| `video` | file | Санити video upload; не лучший production streaming host |
| `videoUrl` | URL | Сейчас YouTube/Vimeo; валидировать host |
| `aimImages` | array of image + caption | Не более двух, hotspot включён |
| `startPoint` | `mapPoint` | Нормализованные координаты начала броска, оба значения в `[0,1]` |
| `endPoint` | `mapPoint` | Нормализованные координаты приземления, оба значения в `[0,1]` |

`mapPoint` — объект `{x:number, y:number}`; оба поля обязательны, min 0, max 1.

**Совпадение имени поля:** deployed schema хранит upload в поле `video`, а GROQ проекция исходного сайта переименовывает URL в frontend-поле `videoFile`. В новой версии либо сохранить явный alias, либо единообразно назвать поле в API model; не менять Sanity schema ради frontend naming без необходимости. На момент проверки у тестового документа одновременно заполнены `video` и `videoUrl`, поэтому пока не включать валидацию «ровно один источник» до решения о существующей записи.

## Семантика меток и сортировки

Для показа объектов применить одну pure-функцию `groupByPriority(items)` во всех соответствующих списках:

1. `default`
2. `best`
3. `other` — пустой набор меток
4. `specific`

Объект относится к **первому** подходящему блоку: `[default,best]` попадает только в Default, `[best,specific]` только в Best, `[]` — Other. Карточка при этом показывает исходные все метки. Сортировать внутри блока по `order`; скрывать пустые блоки. Сохранить юнит-тесты для приоритета, отсутствующих меток, уникальности отображения и порядка.

## Sanity Studio: что сохранить и улучшить

- Сохранить существующий production project/dataset и проверенные типы — не создавать второй dataset без необходимости.
- Получить исходники deployed Studio schema и положить их в новый репозиторий. Иначе последующая смена схемы зависит от потерянных локальных исходников.
- Добавить иконки, groups/desk structure по Map → side → тип документа; в форме раскида собрать media, coordinates и content в понятные группы.
- Добавить проверки slug uniqueness, `aimImages` max 2, coordinates bounds, `videoUrl` allowed hosts, title/map/side required.
- Проверять, что strategy и связанные packs имеют одну карту/сторону, и что slug уникален; использовать `options.filter` и validation.
- Решить, должна ли стратегия требовать annotated image: remote schema требует его, а demo code допускает его отсутствие. Сохранить обязательность только если это действительно бизнес-правило.
- Для публикации редактор проверяет важные fields (видео или aim images — согласно выбранным content standards), но разрешает draft неполного документа.
- Контент ссылается на справочные документы; не дублировать данные карты в каждой стратегии.

## Типизация запросов

- Typed GROQ через `groq`/`defineQuery` и Sanity TypeGen; генерировать типы из schema + query.
- Не держать ручные дублирующие интерфейсы, которые расходятся с remote Schema.
- Запрашивать только поля, которые нужны конкретной странице; типизированные проекции могут включать `"map": map->{_id,name,"slug":slug.current}` и связанные pack previews.
- Для модального списка сохранять slug и ссылку на документ, чтобы вычислять URL и открывать Studio без повторных lookups.
- Для draft preview использовать предусмотренную Next/Sanity integration perspective; не выставлять read token в клиентский JavaScript.

## Достаточность схем и дальнейшее масштабирование

Существующих типов `map`, `strategy`, `grenadePack`, объектов `callout` и `mapPoint` достаточно для основного функционального набора: карта → стороны → стратегии/раскиды → Portable Text/медиа → интерактивные точки радара. Для первой версии не нужны отдельные документы Profile, User, Note, Role, Team или Comment.

**Sanity** — общая редакционная база. Владелец добавляет заметки как часть стратегии или описания раскида через Studio. **Браузер (`localStorage`)** хранит study flags и последнюю выбранную карту; они не синхронизируются между устройствами.

До разработки восстановить локальный source код deployed schemas; у владельца есть remote schema, но исходники схем не входили в скачанный снимок.

### Рекомендуемые schema-улучшения до роста каталога

- Уникальность `slug.current` внутри типа документа; проверка при вводе/публикации.
- Валидации required side/map/type, координат `[0,1]`, максимум двух aim images, допустимых video hosts.
- Условие «ровно один источник видео»: `video` **или** `videoUrl`, если это остаётся продуктовым правилом; текущий тестовый документ содержит оба поля, поэтому сначала принять решение о существующих данных.
- Проверка связей: pack и strategy должны ссылаться на существующую карту; связанные packs должны совпадать со strategy по карте и стороне.
- `isActive` оставлять у map; для черновиков/публикаций использовать draft/published workflow Sanity, а не добавлять собственный `isPublished`.
- Использовать существующие `_createdAt`/`_updatedAt`. Добавить `reviewedAt`/`gameVersion` только если нужно отслеживать актуальность тактик после патчей CS2.
- Текущие string arrays для tags и enums подходят для одного редактора и умеренного каталога. Отдельный `tag` document вводить лишь при реальной необходимости общего словаря, синонимов или сложной фильтрации.
- `siteSettings` singleton не требуется, пока настройки сайта ограничены текущими полями map и кодом. Добавлять его, если появятся управляемые из Studio системные тексты или глобальная конфигурация.

### Не создавать сейчас

- Пользовательские документы/профили и роли на стороне Sanity.
- Общедоступные пользовательские submissions без moderation workflow.
- Лишние коллекции `note`, `tag`, `season`, если поля и references существующих типов решают задачу.
- Дублирующие boolean поля `isDraft` / `isPublished`, которые расходятся с Sanity draft workflow.
