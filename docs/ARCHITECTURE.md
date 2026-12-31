# Архитектура MiniBoard

Статус: этап 1 завершён, этап 2 в работе. Описывает целевую архитектуру и текущее состояние.
Обновляется при каждом существенном архитектурном изменении.
Последнее обновление: 2026-12-28

Статусы: реализовано · в работе · запланировано

## 1. Обзор

MiniBoard — менеджер личных задач (web + mobile) с одним REST API.
Backend — модульный монолит Fastify. PostgreSQL — источник истины.
Redis — кеш, распределённый rate limiting, очередь фоновых заданий.
Файлы — через интерфейс FileStorage.

## 2. Целевая схема

    [Web: Next.js] ────┐
                       ├──> [Nginx / внешний LB] ──> [Fastify API реплика 1]
    [Mobile: Expo] ────┘                        └──> [Fastify API реплика 2]
                                                         │        │        │
                                                    [PostgreSQL] [Redis] [FileStorage]
                                                                  │
                                                             [Worker: BullMQ]

## 3. Компоненты

| Компонент           | Где                 | Назначение                           | Статус                              |
| ------------------- | ------------------- | ------------------------------------ | ----------------------------------- |
| docs                | docs/               | план, архитектура, решения, прогресс | в работе                            |
| packages/contracts  | packages/contracts  | Zod-схемы и типы для всех приложений | заготовка (реализация на этапе 6)   |
| packages/api-client | packages/api-client | HTTP-клиент без React                | заготовка (реализация на этапе 6)   |
| packages/config     | packages/config     | tsconfig / eslint / prettier пресеты | реализовано (этап 1)                |
| apps/web            | apps/web            | Next.js App Router                   | в работе (этап 2)                   |
| apps/api            | apps/api            | Fastify REST API                     | реализовано (этап 3; БД на этапе 4) |
| apps/mobile         | apps/mobile         | Expo приложение                      | запланировано (этап 9)              |
| apps/worker         | apps/worker         | BullMQ worker                        | запланировано (этап 10)             |

## 4. Границы пакетов

- contracts: только схемы/типы; без серверных и Node-only зависимостей.
- api-client: транспорт, нормализация ошибок; без React.
- config: общие конфигурации инструментов.
- apps не импортируют друг друга; общее выносится в packages только при реальной необходимости.

## 5. Потоки

- Web dev: браузер → Next.js (localhost:3000) → fetch к API (отдельный origin) с credentials; CORS allowlist.
- Web prod-like/AWS: браузер → Nginx: статика/SSR → web, /api → upstream из двух API.
- Mobile: приложение → API напрямую; токены в SecureStore; Authorization: Bearer.
- Auth-детали: ADR-004, ADR-005, ADR-014.

## 6. Модель данных (целевая, уточняется на этапе 4)

- users: id, email (unique, нормализован), password_hash, display_name, avatar_key, created_at, updated_at.
- sessions: id, user_id (FK cascade), refresh_token_hash, expires_at, revoked_at, created_at.
- tasks: id, user_id (FK cascade), title, description, status, priority, due_date, created_at, updated_at.
  Точные типы, enum/check и индексы фиксируются в миграциях этапа 4 и переносятся сюда.

## 7. Кеш, очереди, файлы (целевые)

- Cache-aside для статистики; ключи с userId; TTL + jitter; инвалидация на мутациях.
- Rate limiting в Redis.
- BullMQ: очередь фоновых заданий; worker — отдельный процесс.
- FileStorage: upload / getUrl / delete; драйверы local disk (dev, compose) и S3 (AWS).

## 8. Окружения

Одни образы и один код; различия только конфигурацией.

- local dev: процессы pnpm dev + контейнеры PostgreSQL/Redis.
- local prod-like: docker compose (nginx, api×2, web, worker, postgres, redis, storage).
- AWS: EC2 с теми же образами из ECR, S3, CloudWatch; внешняя точка входа — Nginx (или ALB по ADR-008).
  Переменные окружения перечисляются в .env.example по мере появления.

## 9. Текущее состояние

Этап 1 завершён (2026-12-27): pnpm 12.31.0 workspace на Node 26 LTS; `@miniboard/config` (strict tsconfig, ESLint 10 flat config, Prettier 3); заготовки `@miniboard/contracts` и `@miniboard/api-client`; env-конвенции; husky + lint-staged; GitHub Actions на PR (install --frozen-lockfile, lint, typecheck, format:check). Этап 2 в работе: каркас apps/web — Next.js 16.5.3 (App Router, Turbopack, Cache Components), React 19.3.1, Tailwind CSS 4.3.5, TypeScript 6.0.3; route groups `(auth)`/`(app)`, общий shell с навигацией, заглушки страниц, дизайн-токены Tailwind v4 и светлая/тёмная тема (класс `.dark`, без FOUC), loading/error/not-found и осознанные Suspense-границы; экраны `/tasks`, `/tasks/[id]`, `/stats`, `/profile` работают на изолированном mock-слое (`apps/web/src/lib/mock`, async `repository`, задержка 300 мс — временно до этапа 6); task list state lives in URL search params (`q`, `status`, `priority`, `sort`, `page`; `PAGE_SIZE = 10`) and is parsed/validated in `apps/web/src/lib/tasks/list-params.ts`; `/tasks` queries the mock repository. Forms (login/register, create/edit task) use mock Server Actions and `useActionState` with server-side validation, pending state and field/form errors; mutations revalidate `/(app)/tasks` (layout) and `/stats`. Accessibility and responsiveness pass done: skip link, focus-visible rings, labeled controls, 16px mobile inputs, higher-contrast border/danger tokens, no horizontal overflow at 360/768/1280; `/` redirect lives in `next.config.ts`. Stage 2 completed and validated (2026-12-29). Stage 3 in progress: Fastify backend (`apps/api`); T3.0 scaffold in place (Zod env config, Pino JSON logs with UUID request ids and header redaction, `buildApp()` / `listen()` split, `/health` route plugin, inject test in CI). T3.1 adds the Zod type provider (validator/serializer compilers), `AppError`, and a global error/404 plugin returning a unified `{ error: { code, message, requestId, details? } }` envelope without stack leaks. T3.2 adds the tasks module (`src/tasks/`): Zod request/response schemas, `TaskRepository` interface with an in-memory implementation (seed cloned per app instance, injected via `buildApp` options), and REST routes under `/tasks` (list/filter/search/sort/paginate, create, get, patch, delete). T3.3 adds schema-generated OpenAPI 3 docs (`@fastify/swagger` + `jsonSchemaTransform`) served by Swagger UI at `/docs` with spec endpoints `/docs/json` and `/docs/yaml`. T3.4 adds CORS with an exact-origin allowlist from `CORS_ORIGINS` (validated at startup, wildcard rejected) and explicit methods incl. PATCH/DELETE; credentials stay off until Stage 5. Stage 3 completed and validated (2026-12-31): `apps/api` Fastify 5 backend with Zod type provider, unified error envelope, tasks REST on an in-memory repository, schema-generated OpenAPI/Swagger UI at `/docs`, JSON Pino logs with UUID request ids/redaction, CORS allowlist, and 25 `fastify.inject` tests in CI. Stage 4 in progress: PostgreSQL with Drizzle ORM; the in-memory tasks repository will be replaced by a Drizzle repository behind the existing `TaskRepository` interface.
