# CS2 Playbook — план реализации и статус

Обновлено: 2026-12-07

Легенда:
- `[x]` выполнено
- `[~]` частично выполнено
- `[ ]` не выполнено

## Итог

- Реализованы scaffold, read-only Sanity data layer, дизайн каталога, страница карты, модалка раскида, practice и базовый radar viewer.
- Основной production dataset доступен без токена.
- Mirage и Test pack доступны; у Mirage отсутствует radar image, у Test pack отсутствуют start/end points.
- Seed production: опубликованы 5 strategies и 6 дополнительных grenade packs для Mirage.
- Добавлен reproducible seed script с production approval guard и server-only write token.
- Добавлен опубликованный Mirage seed: 5 strategies и 6 новые grenade packs для UI testing.
- Фаза owner gate, локальный Studio, стратегия-модалка, search palette, реальные медиа и production deployment ещё не готовы.

## Фаза 0 — workspace и Next.js scaffold

- [x] Создать чистый Next.js App Router + TypeScript workspace.
- [x] Настроить Tailwind CSS и shadcn/ui.
- [x] Добавить базовые layout, loading, error и not-found состояния.
- [x] Настроить lint, typecheck и Vitest scripts.
- [x] Добавить минимальную проверку env.
- [x] Подготовить `.env.example` без секретов.
- [x] Проверить production build и локальный запуск.

Результат фазы: завершена.

## Фаза 1 — Sanity read-only data layer

- [x] Проверить доступ к project `z971melu`, dataset `production`.
- [x] Подключить публичный published-content API без write token.
- [x] Создать Next/Sanity клиент.
- [x] Добавить typed GROQ queries для map, strategy и grenadePack.
- [x] Добавить безопасный helper для Sanity images.
- [x] Добавить allowlist YouTube/Vimeo.
- [x] Нормализовать optional arrays и radar points.
- [x] Добавить unit-тесты для normalization и video URLs.
- [ ] Получить исходники deployed Studio schemas.
- [ ] Настроить TypeGen из локального Studio schema.
- [ ] Добавить production revalidation webhook.

Результат фазы: основной read-only слой готов; schema source и webhook остаются для следующего data/studio этапа.

## Фаза 2 — главная и каталог карт

- [x] Реализовать `/` с опубликованным каталогом карт.
- [x] Добавить честное empty state для пустого каталога.
- [x] Добавить CMS error state без demo-fallback.
- [x] Реализовать стабильные `/map/[slug]` routes.
- [x] Добавить breadcrumb и map header.
- [x] Реализовать T / CT / Both фильтр через `?side=`.
- [x] Добавить browser Back-compatible navigation.
- [x] Реализовать priority grouping через pure-функцию.
- [ ] Реализовать закреплённую/последнюю выбранную карту.
- [ ] Добавить командную палитру `Ctrl/Cmd+K`.
- [ ] Провести финальный mobile/desktop UX audit.

Результат фазы: карта и side filtering готова; быстрый поиск и persisted active map остаются.

## Фаза 3 — карточки и модалки контента

- [x] Реализовать карточки round strategies.
- [x] Реализовать карточки grenade packs.
- [x] Реализовать базовую URL-модалку `?strat=[slug]`.
- [x] Реализовать linked grenade packs внутри strategy-модалки.
- [x] Реализовать Prev/Next по priority sequence strategies.
- [x] Реализовать Copy link и close через URL.
- [x] Реализовать URL-модалку `?pack=[slug]`.
- [x] Реализовать desktop/mobile layout модалки.
- [x] Добавить lazy YouTube/Vimeo embed или Sanity file fallback.
- [x] Добавить безопасную проверку video host.
- [x] Добавить aim images и пустые placeholder states.
- [x] Добавить Copy link и Studio-independent навигацию.
- [ ] Реализовать вложенную модалку pack поверх strategy.
- [ ] Реализовать полноценный Browser Back для вложенных модалок.
- [ ] Добавить focus trap/Esc/backdrop тесты.
- [ ] Реализовать доступный lightbox для изображений.

Результат фазы: pack-модалка и базовая strategy-модалка работают; полноценное вложенное поведение модалок и lightbox ещё не готовы.

## Фаза 4 — Practice

- [x] Реализовать `/practice`.
- [x] Сохранять study flags в `localStorage`.
- [x] Добавить «Study» на карточки карты.
- [x] Добавить filters по map, side, type и label.
- [x] Добавить session viewer.
- [x] Добавить Previous/Next и Escape.
- [x] Добавить «Mastered» с undo.
- [x] Добавить пустое состояние и ссылку обратно к maps.
- [x] Исключить export/import по продуктовому решению.
- [ ] Добавить random/recently repeated/oldest sorting.
- [ ] Добавить shuffle session.
- [ ] Добавить swipe и keyboard navigation вне session preview.
- [ ] Предзагружать только ближайшее preview image.
- [ ] Добавить Playwright-тесты practice session.

Результат фазы: основной browser-local Practice MVP готов.

## Фаза 5 — Radar viewer

- [x] Создать `/map/[slug]/lineups`.
- [x] Добавить ссылку «Lineups Map» со страницы карты.
- [x] Добавить URL-фильтры side/type/throw/label/focus.
- [x] Добавить pan и zoom controls.
- [x] Добавить reset view.
- [x] Добавить Esc-сброс focus.
- [x] Добавить явный placeholder для отсутствующего radar image.
- [x] Не создавать фальшивые markers без endPoint.
- [x] Масштабировать radar image и lineup markers одной scene transform.
- [x] Реализовать hover tooltip для lineup markers.
- [x] Реализовать рабочие Zoom in / Zoom out buttons и zoom indicator.
- [x] Блокировать page scroll колесом внутри radar viewport.
- [x] Закрепить markers на normalized 0–1 координатах без zoom pixel-offsets.
- [x] Показать start→end direction arrow при radar focus.
- [x] Загрузить Mirage radar image в Sanity и привязать к map.radarImage.
- [ ] Реализовать normalized marker positions относительно реального radar image.
- [ ] Развести перекрывающиеся markers.
- [ ] Показать start point и направление стрелкой в focus.
- [ ] Добавить touch preview → Focus flow.
- [ ] Добавить hover tooltip с delayed lazy video.
- [ ] Добавить back to all и mobile panel.
- [ ] Оптимизировать для 100+ markers.
- [ ] Добавить тесты missing image/touch/focus/overlap.

Результат фазы: Mirage radar image подключён; navigation, filters и базовые controls готовы. Полноценный overlap/touch/focus-polish и реальные game coordinates требуют дальнейшей проверки.

## Фаза 6 — Owner gate и Studio

- [ ] Получить owner решение: passphrase или OAuth.
- [ ] Создать owner passphrase hash и session secret только локально/в env.
- [ ] Реализовать server-side owner login.
- [ ] Добавить подписанную HttpOnly cookie, logout и expiry.
- [ ] Добавить rate limiting.
- [ ] Скрывать owner UI для guest/expired/поддельной сессии.
- [ ] Добавить Studio create/edit/delete intents.
- [ ] Не раскрывать Sanity write token браузеру.
- [ ] Убедиться, что direct write endpoint отсутствует.
- [ ] Получить локальные/официальные schema source для Studio.
- [ ] Развернуть или поддерживать отдельный hosted/local Sanity Studio.
- [ ] Добавить Studio structure и validation rules.

Результат фазы: не начата.

## Фаза 7 — Контент и Production readiness

- [ ] Заполнить реальные карты, стратегии и grenade packs.
- [ ] Добавить реальные radar images.
- [ ] Заполнить startPoint/endPoint.
- [ ] Добавить реальные preview, aim images и video.
- [ ] Проверить права/источники медиа.
- [ ] Решить production video-hosting.
- [ ] Настроить Sanity CORS.
- [ ] Настроить Vercel Preview/Production env.
- [ ] Настроить OG/meta для map и lineup.
- [ ] Проверить production cache/revalidation.
- [ ] Провести mobile/keyboard/accessibility audit.
- [ ] Добавить Privacy/Valve disclaimer.
- [ ] Выполнить production deploy.

Результат фазы: не начата.

## Фаза 8 — улучшения после MVP

- [ ] PWA install и offline cache.
- [ ] Сохранённая active map и быстрый матчевый возврат.
- [ ] Owner quick notes через Studio.
- [ ] Owner coordinate prep flow в Studio.
- [ ] Аналитика с минимальными данными.
- [ ] Сохранённые наборы practice — только после отдельного решения.

Результат фазы: не начата.

## Приоритетная последовательность следующего этапа

Следующий рекомендуемый этап: завершить owner-independent продуктовый контентный vertical:

1. Реализовать strategy-модалку `?strat=`.
2. Реализовать search palette.
3. Добавить полноценные базовые Playwright E2E.
4. Затем реализовать owner gate.
5. Затем восстановить и развернуть Studio schema source.

## Текущий прогресс

Оценка реализации по крупным фазам:

- Фаза 0: 100%
- Фаза 1: 70%
- Фаза 2: 75%
- Фаза 3: 70%
- Фаза 4: 75%
- Фаза 5: 35%
- Фаза 6: 0%
- Фаза 7: 0%
- Фаза 8: 0%

Без учёта текущего объёма контента и production deployment проект находится примерно на **P0/P1 MVP-уровне, частично готовом к product validation**.
