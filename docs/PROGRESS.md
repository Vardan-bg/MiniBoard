# Прогресс обучения MiniBoard

Обновляется по итогам валидации. Этап считается завершённым только после успешной проверки.
Последнее обновление: 2026-12-31

## Сводка этапов

| #   | Этап                      | Статус   | Завершён   |
| --- | ------------------------- | -------- | ---------- |
| 1   | Подготовка проекта        | Завершён | 2026-12-27 |
| 2   | React и Next.js           | Завершён | 2026-12-29 |
| 3   | Fastify Backend           | Завершён | 2026-12-31 |
| 4   | PostgreSQL                | В работе | —          |
| 5   | Authentication и Security | Ожидает  | —          |
| 6   | TanStack Query            | Ожидает  | —          |
| 7   | Zustand                   | Ожидает  | —          |
| 8   | Redis и Cache             | Ожидает  | —          |
| 9   | React Native и Expo       | Ожидает  | —          |
| 10  | Background Jobs           | Ожидает  | —          |
| 11  | Testing                   | Ожидает  | —          |
| 12  | Docker и Load Balancing   | Ожидает  | —          |
| 13  | CI/CD                     | Ожидает  | —          |
| 14  | AWS                       | Ожидает  | —          |
| 15  | Production Readiness      | Ожидает  | —          |

## Этап 1. Подготовка проекта — завершён (2026-12-27)

### Сделано

- T1.0 Инициализация: проект вне OneDrive, docs, git init, базовые файлы, первый коммит (`2e8498f`)
- T1.1 pnpm workspace: `package.json` (`private`, `engines`, `packageManager: pnpm@12.31.0`), `pnpm-workspace.yaml` (`apps/*`, `packages/*`), lockfile, установка через pnpm 12
- T1.2 `packages/config`: `@miniboard/config` с subpath exports (`eslint`, `prettier`, `tsconfig/base.json`), ESLint 10 flat config + typescript-eslint, Prettier 3, TS 6 strict preset; подключён к root; husky + lint-staged
- T1.3 Пакеты-заготовки `@miniboard/contracts` и `@miniboard/api-client` (tsconfig extends `@miniboard/config`, `typecheck`), root-скрипты `lint`, `typecheck`, `format`, `format:check`; workspace protocol `workspace:*`
- T1.4 Конвенции env: `.env.example` (только имена переменных, публичные `NEXT_PUBLIC_*`/`EXPO_PUBLIC_*`, серверные без префикса, секреты только в локальном `.env`), `.env` и `.env.*` игнорируются; добавлен `.husky/pre-push`
- T1.5 GitHub Actions: PR #1 (`ci/github-actions`) — workflow `CI` на `pull_request`: `pnpm install --frozen-lockfile`, `lint`, `typecheck`, `format:check`; CI зелёный, merge в `main` (`9b16f01`). Публичный репозиторий `Vardan-bg/MiniBoard`

### Задачи этапа

- [x] T1.0 Инициализация: перенос вне OneDrive, docs, git init, базовые файлы, первый коммит
- [x] T1.1 pnpm workspace: корневой package.json, pnpm-workspace.yaml, pnpm install
- [x] T1.2 packages/config: tsconfig preset, ESLint (flat config), Prettier
- [x] T1.3 Пакеты-заготовки packages/contracts и packages/api-client, общие скрипты
- [x] T1.4 Конвенции env: .env.example, .gitignore для .env
- [x] T1.5 GitHub, feature-ветка + PR, минимальный CI (install, lint, typecheck)
- [x] Валидация этапа

### Итог

Этап 1 завершён и провалидирован. Переход к этапу 2.

## Этап 2. React и Next.js (Web на mock-данных) — завершён (2026-12-29)

### Сделано

- T2.0 Каркас apps/web: Next.js 16.5.3 (App Router, Turbopack, Cache Components), React 19.3.1, Tailwind CSS 4.3.5, TypeScript 6.0.3; `@miniboard/web` в workspace, tsconfig extends `@miniboard/config`, ESLint Next, скрипт typecheck (`next typegen && tsc --noEmit`); `pnpm lint` / `typecheck` / `format:check`, `next build` и `dev` (HTTP 200) зелёные; PR #2, CI зелёный (merge `8571b1f`). Хвосты T2.0 (в начале T2.1): убрать `"packageManager": "pnpm@10.22.0"` из `apps/web/package.json` и вложенный `apps/web/pnpm-workspace.yaml`
- T2.1 Маршруты и shell: route groups `(app)`/`(auth)`, общий layout с навигацией (`AppNav` — client component с `usePathname` под `Suspense`), заглушки `/tasks`, `/tasks/[id]` (`PageProps` + `Suspense` для `params`), `/stats`, `/profile`, `/login`, `/register`, redirect `/` → `/tasks`; хвосты T2.0 закрыты; `pnpm install`/`lint`/`typecheck`/`format:check`, `next build` и `dev` зелёные; PR #3 (`34c2b84`) merged. Хвосты T2.1 (в начале T2.2): перенести `login`/`register` внутрь `(auth)` и оформить `AuthLayout`; `<h1>` на `/tasks/[id]`; `description` метаданных (task manager, не message board); удалить локальную ветку `feat/t2.1-routes-shell`
- T2.2 Tailwind v4 токены и темы: семантические CSS-переменные (`:root`/`.dark`) + `@theme inline` в `globals.css`, class-стратегия `@custom-variant dark`, `body` из токенов (Geist); inline-скрипт в `<head>` + `suppressHydrationWarning` (без FOUC), `ThemeToggle` (client, localStorage + `prefers-color-scheme`, плавный переход с `prefers-reduced-motion`), токены в shell/auth/app-nav; хвосты T2.1 закрыты (`login`/`register` в `(auth)`, `AuthLayout`, `<h1>` на `/tasks/[id]`, `description`); PR #4 (`5b3af3a`), CI зелёный; в браузере проверено: темы переключаются и сохраняются, 0 ошибок/предупреждений в консоли. Хвосты T2.2 (в начале T2.3): убрать дубль `localStorage.setItem` в `theme-toggle.tsx`, обернуть `setItem` в try/catch, `<h1>Task {id}</h1>`, `outline-2` у бренд-ссылки
- T2.3 loading/error/not-found: `(app)/loading.tsx` и `(app)/error.tsx` (client boundary: `error: unknown`, `retry()`, `useEffect`-лог, `Try again`) — загрузка и ошибка внутри shell; root `not-found.tsx` (`section`, токены, 404); fallback навигации и `/tasks/[id]` в виде скелетонов; хвосты T2.2 закрыты; PR #5 (`e890e39`), CI зелёный; `lint`/`typecheck`/`format:check`/`build` зелёные; `/does-not-exist` → 404 в теме, `/tasks/42` → `<h1>Task 42</h1>`. Мелочь: ссылка в root not-found ведёт на `/` (через редирект) вместо `/tasks`
- T2.4 Mock-слой: локальные типы (`Task`, `User`, `TaskStats`; ISO-строки; `TASK_STATUSES`/`TASK_PRIORITIES` `as const`), 27 детерминированных задач (декабрь 2026 — январь 2027), async `repository` с задержкой 300 мс (`getTasks`, `getTaskById`, `getTaskStats`, `getCurrentUser`), `formatDate` через `Intl` (UTC); `/tasks`, `/tasks/[id]` (`notFound()` → in-shell 404), `/stats` (27/7/20/7), `/profile` — Server Components с Suspense-скелетонами; `'use client'` только `app-nav`, `theme-toggle`, `error`, `(app)/not-found`; `.playwright-mcp/` в ignore; `lint`/`typecheck`/`format:check`/`build` зелёные, браузерная проверка без ошибок
- T2.5 Task list URL state: search (`q`), status/priority filters, whitelisted sort (`newest`/`dueDate`/`priority`/`title`; stable tie-breaker by `id`, nulls last for `dueDate`), pagination (`PAGE_SIZE = 10`, page clamped to `totalPages`, invalid params fall back safely); `parseTaskListParams` + `getTasksPage` in the mock repository; `/tasks` keeps the header static and awaits `searchParams` inside `<Suspense>`; browser-verified (27 tasks, 3 pages, search/filters/sort, empty state, filter-preserving pagination, back/forward, 0 console errors); `lint`/`typecheck`/`format:check`/`build` green. T2.5 tails (start of T2.6): remove the unused `compareTasks` + `Task` import from `list-params.ts` (lint warning); convert `TaskFilters` to a Server Component GET form with `defaultValue` (no `'use client'`, no `useState`/`useRouter`/key remount hack), Reset as plain `<a href="/tasks">`
- T2.6 Forms: mock Server Actions in `src/lib/mock/actions.ts` (login/register/create/update) with server-side validation (email/password, title 1–120, description ≤1000, status/priority whitelist, ISO due date), `useActionState` forms (`LoginForm`, `RegisterForm`, `TaskForm`) with pending (disabled + `aria-busy`), field errors + form-level errors, preserved values; routes `/tasks/new` and `/tasks/[id]/edit` with `New task`/`Edit` links; shared form state types in `src/lib/forms/state.ts`; mutation invalidation via `revalidatePath('/(app)/tasks', 'layout')` + `revalidatePath('/stats')` (route group included for typed paths per Next 16 docs); T2.5 tails completed (dead `compareTasks` removed, `TaskFilters` is a Server Component using `next/form`); `lint`/`typecheck`/`format:check`/`build` green; browser-verified login/register validation/error/redirect, create/edit flow, in-shell 404 for missing edit, 0 console errors
- T2.7 Accessibility and responsiveness: skip link (`#main-content`, focusable `<main>`), `aria-labelledby` on error/not-found sections, `aria-label="Task filters"`, higher-contrast border/danger tokens, `motion-safe` transitions, mobile fields `text-base sm:text-sm` (16px at 360px), explicit `focus-visible` rings on all links/buttons, root `not-found` → `/tasks`, `/` redirect moved to `next.config.ts`; verified 360/768/1280 across all routes (no horizontal overflow, single `<h1>`, all controls labeled, keyboard Tab walkthrough with visible rings, skip link moves focus to `main`, 0 console errors); `lint`/`typecheck`/`format:check`/`build` green; branch `feat/t2.7-a11y-responsive` (`1a3f283`)

### Задачи этапа

- [x] T2.0 create-next-app в apps/web (TS, Tailwind, App Router), подключение к workspace, pnpm dev
- [x] T2.1 Маршруты/route groups: (auth)/login, (auth)/register, (app)/tasks, (app)/tasks/[id], (app)/stats, (app)/profile; общий shell с навигацией
- [x] T2.2 Tailwind v4: дизайн-токены в `globals.css` (`@theme inline`), светлая/тёмная темы (класс `.dark`, переключатель, без вспышки)
- [x] T2.3 loading.tsx, error.tsx, not-found.tsx, Suspense; Server Components по умолчанию, объяснение каждого 'use client'
- [x] T2.4 mock-слой данных + локальные типы (задачи, пользователь, статистика), подключение к экранам без фильтров и форм
- [x] T2.5 Task list: search, status/priority filters, sorting, pagination via URL search params
- [x] T2.6 Forms: login/register and create/edit task — validation, pending state, errors
- [x] T2.7 Accessibility and responsiveness: mobile-first layouts, labels, focus, semantics, contrast, reduced motion
- [x] Stage validation

### Итог

Stage 2 completed and validated (2026-12-29). PR #8 merged (`52e2d95`), CI green; all seven stage criteria verified.

## Этап 3. Fastify Backend — завершён (2026-12-31)

### Сделано

- T3.0 API scaffold: workspace package `@miniboard/api` (Fastify 5.12, Zod 4.6, tsx), NodeNext tsconfig + `tsconfig.build.json` (dist); Zod env config with empty-string defaults and readable validation errors; `buildApp()` separated from `listen()`, UUID `genReqId`, JSON Pino logger with redact (`authorization`, `cookie`, `set-cookie`, censor `[redacted]`), `/health` route plugin (`src/routes/health.ts`); `server.ts` graceful SIGINT/SIGTERM shutdown; `node:test` + `fastify.inject` health test; root `test` script + CI `Run tests` step; ESLint node globals split for API; `.env.example` adds `HOST`/`LOG_LEVEL`; `lint`/`typecheck`/`format:check`/`test`/`build` green; smoke: `/health` 200, JSON logs with UUID reqId, invalid `PORT` exits 1
- T3.1 Type provider & errors: `fastify-type-provider-zod` 7 with `withTypeProvider<ZodTypeProvider>()` + validator/serializer compilers, typed health route with response schema; `AppError`; global plugin `src/plugins/error-handler.ts` (fastify-plugin) with unified envelope `{ error: { code, message, requestId, details? } }` for 400 validation (`hasZodFastifySchemaValidationErrors`, path/message details), `AppError` (422 tested), Fastify 4xx client errors, 404 not-found handler, sanitized 500 `INTERNAL_ERROR`; `requestId` = UUID; 5 inject tests (health, 404, 400, 422, 500) green; `lint`/`typecheck`/`format:check`/`test`/`build` green
- T3.2 Tasks REST: module `src/tasks/` with Zod schemas (`schemas.ts`), `TaskRepository` interface + `createInMemoryTaskRepository(seed)` cloning 7 deterministic seed tasks, `createTasksRoutes(repository)` plugin under `/tasks` injected via `buildAppOptions.taskRepository`; endpoints `GET /tasks` (q/status/priority/sort/page/pageSize, stable sort, page clamp, total/totalPages), `POST /tasks` (201 + `Location`, defaults, trimming, date validation), `GET/PATCH/DELETE /tasks/:id` (200, 404 `TASK_NOT_FOUND`, 422 `EMPTY_PATCH`, 204 empty body), strict query validation → 400 `VALIDATION_ERROR`; 19 inject tests total (incl. malformed JSON 400) green; `lint`/`typecheck`/`format:check`/`test`/`build` green
- T3.3 OpenAPI + Swagger UI: `@fastify/swagger` (OpenAPI 3, info, tags) with `jsonSchemaTransform`, canonical `/tasks` path via trailing-slash-stripping transform, `@fastify/swagger-ui` at `/docs` (theme title); route metadata (`tags`, `summary`, `description`, Zod `.describe()`) on health/tasks; pure `/docs/json` and `/docs/yaml` specs plus HTML UI, docs routes excluded from spec; 22 inject tests green (spec paths/methods/params/bodies/responses, UI, YAML); `lint`/`typecheck`/`format:check`/`test`/`build` green
- T3.4 CORS: `CORS_ORIGINS` parsed/validated in `loadConfig` (comma-separated exact origins, empty list allowed, wildcard `*` and non-origin values rejected → startup error), `corsOrigins` added to `Config`; `@fastify/cors` registered with allowlist and explicit methods `GET/HEAD/POST/PATCH/DELETE/OPTIONS` (credentials deferred to Stage 5); inject tests for config parsing/validation, allowed/foreign/no-Origin requests, PATCH/DELETE preflight; 25 tests green; `lint`/`typecheck`/`format:check`/`test`/`build` green

### Задачи этапа

- [x] T3.0 API scaffold: Fastify, config, Pino logger, `buildApp()` / `listen()`, graceful shutdown, `/health` plugin, `fastify.inject` test
- [x] T3.1 Plugins structure + Zod type provider + unified error/404 handler + request id in errors
- [x] T3.2 Tasks REST + in-memory repository (list/create/get/patch/delete, statuses 200/201/204/400/404/422)
- [x] T3.3 OpenAPI + Swagger UI at `/docs` generated from Zod schemas
- [x] T3.4 CORS allowlist from env + fastify.inject tests
- [x] Stage validation

### Итог

Stage 3 completed and validated (2026-12-31). PR #13 merged (`10433b8`), CI green; all eight stage criteria verified (25 inject tests).

## Текущий этап: 4. PostgreSQL

### Сделано

- (nothing yet)

### Задачи этапа

- [ ] T4.0 Dev PostgreSQL + Drizzle connection: compose service (healthcheck/volume), startup instructions, validated `DATABASE_URL`, `pg` pool (limits/timeouts) + Drizzle client, pool closes on shutdown, connection smoke check
- [ ] T4.1 Drizzle schema + migrations: `users`, `tasks` (NOT NULL, UNIQUE email, CHECK/enum status & priority, FK `tasks.user_id` → `users.id` ON DELETE CASCADE), justified list indexes, committed migrations applied to empty DB
- [ ] T4.2 Replace in-memory tasks repository with Drizzle repository (list/filter/search/sort/paginate SQL, CRUD, user scope) behind the same `TaskRepository` interface; tests against Postgres
- [ ] T4.3 Transactions for multi-step ops, `EXPLAIN ANALYZE` of filtered/sorted/paginated list query with explanation, stage validation

### Следующая задача

T4.0 — dev PostgreSQL in Docker Compose + `DATABASE_URL` validation + `pg` pool/Drizzle client wired into `apps/api` and closed on shutdown (no schema/tables yet).

## Проблемы и открытые вопросы

- Тип cookie topology — до этапа 5 (ADR-014).
- Фоновая задача — до этапа 10.
- Volume или MinIO — до этапа 12.
- AWS: ALB/CloudFront/HTTPS — только по согласованию, этап 14.

## Журнал

| Дата       | Событие                                                                                                                                                                                                                                                                |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-27 | Старт. Аудит программы, созданы документы, этап 1, задача T1.0                                                                                                                                                                                                         |
| 2026-12-27 | T1.0 принята: репозиторий, docs, LF, Node 26 LTS. Выдана T1.1                                                                                                                                                                                                          |
| 2026-12-27 | T1.1 принята: pnpm 12.31.0, workspace, `private`/`engines`. Выдана T1.2                                                                                                                                                                                                |
| 2026-12-27 | T1.2 принята: `@miniboard/config`, ESLint/Prettier/tsconfig, husky. Выдана T1.3                                                                                                                                                                                        |
| 2026-12-27 | T1.3 принята: `contracts` + `api-client`, root-скрипты, workspace protocol. Выдана T1.4                                                                                                                                                                                |
| 2026-12-27 | T1.4 принята: `.env.example`, префиксы, `.env` ignored, GitHub remote настроен. Выдана T1.5                                                                                                                                                                            |
| 2026-12-27 | T1.5 принята: PR #1, CI зелёный (install/lint/typecheck/format), merge в main. Этап 1 завершён                                                                                                                                                                         |
| 2026-12-27 | Документы этапа 1 обновлены. Старт этапа 2, выдана T2.0 (Next.js scaffold)                                                                                                                                                                                             |
| 2026-12-27 | T2.0 принята: apps/web (Next.js 16.5.3, React 19.3.1, Tailwind 4.3.5), PR #2, CI и build зелёные. Выдана T2.1; хвосты pnpm-конфига — в T2.1                                                                                                                            |
| 2026-12-28 | T2.1 принята с хвостами (login/register в (auth), h1 на /tasks/[id], description) — фикс первым коммитом T2.2. Выдана T2.2: Tailwind-токены и светлая/тёмная темы                                                                                                      |
| 2026-12-28 | T2.2 принята: Tailwind-токены, светлая/тёмная тема, переключатель без FOUC; PR #4, CI и браузерная проверка зелёные. Выдана T2.3; хвосты — в T2.3                                                                                                                      |
| 2026-12-28 | T2.3 принята: loading/error/not-found, Suspense-аудит; PR #5 (e890e39), CI и проверки зелёные. Выдана T2.4: mock-слой и локальные типы                                                                                                                                 |
| 2026-12-28 | T2.4 принята: mock-слой, типы, async repository, formatDate, in-shell 404; lint/typecheck/format/build и браузер зелёные. Выдана T2.5: список задач и URL-состояние                                                                                                    |
| 2026-12-28 | T2.5 accepted: URL-driven task list (search/filters/sort/pagination); PR pending. Tails (remove dead `compareTasks`, server GET filter form) go into T2.6. Issued T2.6: forms                                                                                          |
| 2026-12-29 | T2.6 accepted: mock Server Actions + `useActionState` forms (auth, create/edit task), validation/pending/errors, `revalidatePath`; checks and browser flows green. Issued T2.7: responsive + a11y audit                                                                |
| 2026-12-29 | T2.7 accepted: skip link, focus rings, 16px mobile inputs, contrast tokens, no overflow 360/768/1280, keyboard walkthrough; checks green. Local Stage 2 validation: all criteria met; awaiting T2.7 PR merge                                                           |
| 2026-12-29 | T2.7 merged (PR #8, 52e2d95), CI green; Stage 2 validated and closed. Stage 3 started, issued T3.0: `apps/api` Fastify scaffold                                                                                                                                        |
| 2026-12-30 | T3.0 accepted: `apps/api` scaffold (config, Pino JSON + UUID reqId + redact, buildApp/listen, shutdown, `/health` plugin, inject test, CI tests); smoke green. Issued T3.1: type provider + unified errors                                                             |
| 2026-12-30 | T3.1 accepted: Zod type provider, AppError, global error/404 plugin, unified envelope with requestId, 5 inject tests green; checks/build green. Issued T3.2: tasks REST + in-memory repository                                                                         |
| 2026-12-30 | T3.2 accepted: tasks module with Zod schemas, in-memory repository (DI), REST CRUD + list query, unified errors; 19 inject tests green; lint/typecheck/format/build green. Issued T3.3: OpenAPI + Swagger UI at /docs                                                  |
| 2026-12-30 | T3.3 accepted: OpenAPI 3 + Swagger UI at /docs generated via jsonSchemaTransform, route metadata, /docs/json + /docs/yaml tests; 22 tests green; lint/typecheck/format/build green. Issued T3.4: CORS allowlist + stage 3 validation                                   |
| 2026-12-31 | T3.4 accepted: CORS allowlist from CORS_ORIGINS (exact origins, wildcard rejected), @fastify/cors with explicit methods, inject tests for config/preflight/allowed-foreign origins; 25 tests green. Local Stage 3 validation: all criteria met; awaiting T3.4 PR merge |
