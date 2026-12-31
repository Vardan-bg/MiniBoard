# MiniBoard — программа обучения и разработки

Учебный проект: небольшой менеджер личных задач. Цель — самостоятельно пройти полный цикл
разработки full-stack приложения и закрепить технологии для собеседований Middle/Senior
Frontend + Node.js.

Роли: владелец репозитория пишет весь код, конфигурации, миграции, инфраструктуру и выполняет команды.
Ментор объясняет, ставит задачи, проверяет и не пишет код за владельца.

## 1. Функциональность

- Регистрация, вход, выход, управление профилем, аватар.
- Задачи: создание, редактирование, удаление, статус (todo / in_progress / done), приоритет, срок.
- Список: фильтрация, поиск, сортировка, пагинация.
- Статистика: всего / выполнено / активные / просроченные.

## 2. Стек

| Слой            | Технологии                                                    |
| --------------- | ------------------------------------------------------------- |
| Web             | Next.js (App Router), React, TypeScript, Tailwind CSS         |
| Mobile          | React Native, Expo, Expo Router, NativeWind, EAS Build        |
| Server state    | TanStack Query                                                |
| Client/UI state | Zustand (только UI; фильтры списка — в URL)                   |
| Backend         | Node.js, Fastify, TypeScript, Zod, Pino, OpenAPI из Zod       |
| DB              | PostgreSQL, Drizzle ORM, SQL, миграции                        |
| Cache / queues  | Redis, BullMQ                                                 |
| Storage         | Интерфейс FileStorage: local disk (dev) → S3 (AWS)            |
| Monorepo        | pnpm workspaces, TypeScript, ESLint, Prettier                 |
| Tests           | Vitest, React Testing Library, fastify.inject, Playwright, k6 |
| Infra           | Docker, Docker Compose, Nginx                                 |
| CI/CD           | GitHub Actions, ECR, IAM OIDC                                 |
| Cloud           | EC2, S3, ECR, IAM, CloudWatch; опционально CloudFront / ALB   |

Актуальные версии пакетов фиксируются в lockfile и package.json по мере подключения.

## 3. Целевая архитектура

- Next.js Web ─┐
- Expo Mobile ─┴─> Nginx (reverse proxy, round robin) → Fastify API (2 реплики, stateless)
- Fastify API → PostgreSQL (источник истины), Redis (кеш, rate limit, очереди), FileStorage
- apps/worker → BullMQ (Redis), PostgreSQL, FileStorage
- Образы Docker: локально и в AWS — одни и те же; различия только конфигурацией и env.

## 4. Принципы

- Модульный монолит Fastify, без микросервисов.
- API stateless; критичное состояние не хранится в памяти процесса.
- PostgreSQL — источник истины; Redis — вспомогательное хранилище.
- Каждая операция с задачей проверяет владельца (ownership).
- Одно хранилище пользователей для web и mobile; различается только способ передачи токенов.
- Локальная среда полностью работоспособна без AWS.
- AWS подключается к готовому проекту без переписывания бизнес-логики.
- Бюджет: платные ресурсы — только после проверки тарифов, Budgets-алертов и явного согласия.

## 5. Структура репозитория

    apps/
      web/        Next.js
      mobile/     Expo
      api/        Fastify API
      worker/     BullMQ worker
    packages/
      contracts/  Zod-схемы и типы, общие для api/web/mobile
      api-client/ общий HTTP-клиент (без React)
      config/     общие tsconfig / eslint / prettier пресеты
    infra/
      docker/     Dockerfile, compose
      nginx/      конфигурация Nginx
      aws/        вспомогательные скрипты/заметки AWS
    docs/
      PROJECT_MENTORING_PLAN.md
      ARCHITECTURE.md
      DECISIONS.md
      PROGRESS.md

Правила: приложения не импортируют друг друга; общее выносится в packages только при реальной необходимости.
Пустые каталоги в git не храним: `apps/*` появляются в своих этапах.

## 6. Этапы

Формат: Цель / Темы / Результат / Критерии готовности. Переход к следующему этапу — только после валидации.

### Этап 1. Подготовка проекта

Цель: пустой, правильно организованный monorepo с едиными правилами качества.
Темы: pnpm workspaces, workspace protocol, TypeScript presets, ESLint (flat config), Prettier, git flow,
.env и .env.example, `.gitattributes`/LF, `.editorconfig`, базовый CI.
Результат: monorepo без приложений, с рабочими install / lint / typecheck и зелёным CI на PR.
Статус этапа: завершён (2026-12-27).

Критерии:

- [x] Репозиторий git, ветка main; работа через feature-ветки и осмысленные коммиты.
- [x] `pnpm-workspace.yaml` покрывает `apps/*` и `packages/*`; корневой `package.json`: private, packageManager, engines; `.nvmrc` с актуальной LTS.
- [x] `.gitignore` исключает node_modules, артефакты сборки, .env*, coverage, MENTOR.md; `.env.example` содержит только имена переменных; секретов в истории нет.
- [x] `.gitattributes` задаёт LF, `.editorconfig` задаёт charset/indent/final newline.
- [x] `packages/config` экспортирует общий tsconfig и конфиг ESLint/Prettier, используемые пакетами.
- [x] `packages/contracts` и `packages/api-client` заведены как workspace-пакеты с typecheck (наполняются на этапах 3 и 6).
- [x] `pnpm install && pnpm lint && pnpm typecheck` проходят с чистого клона.
- [x] GitHub Actions: workflow на PR — install, lint, typecheck.
- [x] Четыре документа в docs/ актуальны.

### Этап 2. React и Next.js (Web на mock-данных)

Цель: web-интерфейс со всеми основными экранами, без обращения к реальному API.
Темы: App Router, layouts и route groups, Server vs Client Components, props/state, hooks,
формы, Suspense, loading/error/not-found, Tailwind, адаптивность, базовая доступность.
Результат: `apps/web` на Next.js + TS + Tailwind, данные из локального mock-модуля.
Статус этапа: завершён (2026-12-29).

Критерии:

- [x] Маршруты: /login, /register, /(app)/tasks, /(app)/tasks/[id] или модалка, /(app)/stats, /(app)/profile; общий layout с навигацией.
- [x] Есть loading.tsx, error.tsx, not-found.tsx; Suspense используется осознанно.
- [x] Server Components по умолчанию; `'use client'` только при необходимости, в каждом случае умеешь объяснить.
- [x] Формы логина, регистрации, задачи: валидация, состояние отправки, ошибки.
- [x] Список задач: фильтр, поиск, сортировка, пагинация на mock-данных; состояние списка — в URL.
- [x] Адаптивность (mobile-first), семантика, label у полей, видимый focus.
- [x] Нет обращений к реальному API; mock-модуль изолирован для последующей замены.

### Этап 3. Fastify Backend

Цель: работающий REST API с OpenAPI, логированием и валидацией.
Темы: buildApp/server разделение, плагины, инкапсуляция, hooks/lifecycle, REST, Zod, type provider,
единый формат ошибок, request id, Pino, CORS, fastify.inject.
Результат: `apps/api` с in-memory репозиторием, Swagger UI, /health и тестом.
Статус этапа: завершён (2026-12-31).

Критерии:

- [x] `buildApp()` отделён от `listen()`; корректное закрытие.
- [x] Модульная структура (health, tasks), маршруты как плагины.
- [x] Zod-схемы params/query/body и типобезопасные хендлеры; OpenAPI в /docs генерируется из схем.
- [x] REST задач: список (пагинация, фильтр, сортировка), create, get by id, patch, delete; корректные статусы 200/201/204/400/404/422.
- [x] Единый обработчик ошибок и 404; в ответе код, сообщение, requestId; stack trace наружу не уходит.
- [x] Pino: JSON-логи с request id, уровень по env, redact для authorization/cookie.
- [x] CORS через allowlist из env.
- [x] Минимум один тест через fastify.inject.

### Этап 4. PostgreSQL

Цель: API работает с настоящей БД через Drizzle, миграции хранятся в репозитории.
Темы: связи таблиц, constraints, FK, enum/check, индексы, Drizzle schema/query, миграции drizzle-kit,
транзакции, EXPLAIN ANALYZE, пул соединений.
Результат: посты/tasks в PostgreSQL, чистая БД поднимается миграциями.
Критерии:

- [ ] Postgres для разработки (docker compose или локально), DATABASE_URL в env, инструкция запуска.
- [ ] Drizzle-схема users, tasks: NOT NULL, UNIQUE, CHECK/enum статуса и приоритета, FK tasks.user_id → users.id ON DELETE CASCADE.
- [ ] Индексы под реальные запросы списка (user_id; комбинации со status/due_date), каждый умеешь обосновать.
- [ ] Миграции закоммичены; накатываются на пустую БД.
- [ ] In-memory репозиторий заменён Drizzle-репозиторием; доступ к данным отделён от маршрутов.
- [ ] Многошаговые операции (когда появятся) выполняются в транзакции.
- [ ] Пул настроен (лимиты/таймауты), один на процесс, закрывается при shutdown.
- [ ] Снят и объяснён EXPLAIN ANALYZE запроса списка с фильтром, сортировкой и пагинацией.

### Этап 5. Authentication и Security

Цель: защищённые регистрация/вход/обновление/выход, задачи привязаны к владельцу.
Темы: Argon2id, access JWT, opaque refresh с ротацией и reuse detection, сессии в БД,
HttpOnly/Secure/SameSite cookies, CSRF, CORS с credentials, SecureStore (реализация на этапе 9),
ownership, rate limiting, XSS, загрузка файлов.
Результат: полноценная авторизация для web, единая модель пользователя для обоих клиентов.
Критерии:

- [ ] users: email нормализован и уникален, password_hash (Argon2id, параметры обоснованы).
- [ ] Эндпоинты: POST /auth/register, /auth/login, /auth/refresh, /auth/logout; отзыв и просмотр сессий.
- [ ] Access — JWT с коротким TTL (sub, sid); refresh — случайный opaque, в БД хэш; при refresh ротация; повторное использование старого → отзыв семейства.
- [ ] Сессии — таблица в БД (id, user_id, refresh_hash, expires_at, revoked_at, ...).
- [ ] Web: refresh в HttpOnly SameSite cookie с ограниченным Path; CSRF-защита согласована с cookie topology (ADR-014).
- [ ] CORS: точный origin из env + credentials: true; чужие origin отклоняются.
- [ ] Все маршруты задач требуют аутентификацию; ownership проверяется в запросе к БД (WHERE user_id); чужие/несуществующие → 404.
- [ ] Rate limiting на /auth/* (in-memory, помечен как временный до этапа 8); ограничение размера тела; базовые security headers.
- [ ] Пароли и токены не попадают в логи; password_hash не отдаётся API.
- [ ] Тесты: register → login → refresh rotation → reuse detection → logout; ownership A/B.
- [ ] Аватар: интерфейс FileStorage + local disk драйвер, проверка размера и типа, безопасное имя файла, выдача через контролируемый endpoint.

### Этап 6. TanStack Query

Цель: web работает с настоящим API через общий api-client; серверные данные живут только в TanStack Query.
Темы: QueryClient, query keys, queries, mutations, инвалидация, оптимистичные обновления, retry,
staleTime, gcTime, пагинация, SSR/hydration, обработка 401.
Результат: mock-слой удалён; все экраны берут данные из API.
Критерии:

- [ ] packages/contracts: Zod-схемы и типы задач, auth, статистики, параметров списка; используются в api и web.
- [ ] packages/api-client: fetch-обёртка (baseUrl, credentials, нормализация ошибок) без React.
- [ ] QueryClientProvider; решение по server prefetch/HydrationBoundary принято и объяснено.
- [ ] Фабрика query keys; queries: список, деталь, статистика, текущий пользователь.
- [ ] Loading/error/empty состояния на всех экранах.
- [ ] Mutations create/update/delete/status: точная инвалидация; оптимистичный статус с rollback.
- [ ] 4xx не ретраятся; 5xx — ограниченный retry.
- [ ] Пагинация без мигания (placeholderData); при желании prefetch следующей страницы.
- [ ] staleTime выбран и объяснён для каждого типа данных.
- [ ] 401: обновление сессии или редирект на /login без циклов.
- [ ] Серверные данные не дублируются в Zustand.

### Этап 7. Zustand

Цель: осознанное разделение server state, client state и URL state.
Темы: store, селекторы, actions, persist, version/migrate, URL как состояние.
Результат: UI-состояние в Zustand, фильтры списка в URL.
Критерии:

- [ ] Zustand только для UI: модалки, sidebar, toast-очередь, тема, черновики.
- [ ] Фильтры/поиск/сортировка/страница — в searchParams, парсятся Zod-схемой из contracts; смена фильтра сбрасывает страницу на 1; работают back/forward и ссылки.
- [ ] Селекторы не вызывают лишних ререндеров.
- [ ] persist только для нечувствительного состояния (тема/sidebar), partialize + version/migrate.
- [ ] В localStorage/persist нет токенов и персональных данных.
- [ ] Умеешь на примере MiniBoard разложить состояние по трём категориям: server / client / URL.

### Этап 8. Redis и Cache

Цель: кеширование с проверяемым эффектом, контролируемой инвалидацией и распределённый rate limit.
Темы: ioredis, cache-aside, TTL + jitter, инвалидация, ключи и неймспейсы, user-scoped кеш,
cache stampede и single-flight, negative caching, eviction, distributed rate limiting.
Результат: статистика кешируется в Redis, лимиты общие для всех инстансов API.
Критерии:

- [ ] Redis в dev-инфраструктуре; подключение через env; graceful close.
- [ ] Cache-aside для GET /stats (и при необходимости task detail); ключ включает userId; TTL с jitter.
- [ ] Инвалидация при create/update/delete/смене статуса; после мутации старое значение не возвращается.
- [ ] Демонстрация hit/miss (лог/заголовок/замер), зафиксирована разница во времени.
- [ ] Защита от stampede: single-flight lock (SET NX PX) или обоснованный минимум.
- [ ] Negative caching: реализовано или осознанно отклонено с обоснованием.
- [ ] Проверено: кеш пользователя A не отдаётся пользователю B.
- [ ] Политика maxmemory/eviction выбрана; ключи кеша и очередей не конфликтуют.
- [ ] Rate limiting перенесён в Redis (атомарные операции, при необходимости Lua); два процесса API делят лимит.

### Этап 9. React Native и Expo

Цель: мобильное приложение с основными сценариями на том же backend и контрактах.
Темы: Expo, Expo Router, NativeWind, SecureStore, переиспользование packages, TanStack Query, списки, EAS Build.
Результат: `apps/mobile` с login/register, списком и формой задачи, профилем и статистикой.
Критерии:

- [ ] Expo + TS + Expo Router + NativeWind; запускается в dev build / Expo Go.
- [ ] Экраны: login, register, список (фильтр, поиск, пагинация, pull-to-refresh), форма задачи, профиль/статистика.
- [ ] Токены только в SecureStore; обновление на 401; ничего не хранится в AsyncStorage.
- [ ] Используются packages/contracts и packages/api-client; дублей типов нет.
- [ ] TanStack Query настроен; loading/error/empty обработаны.
- [ ] EAS Build собирает Android (профиль dev/preview); приложение ходит в API; умеешь объяснить выбор адреса для эмулятора/устройства.
- [ ] Объясняешь разницу авторизации web (cookies) и mobile (Bearer) при едином хранилище пользователей.

### Этап 10. Background Jobs

Цель: отдельный worker выполняет фоновую задачу через BullMQ.
Темы: Queue/Worker, Redis-соединение воркера, retry/backoff, идемпотентность, статус задания, graceful shutdown.
Результат: `apps/worker` обрабатывает задание, API отдаёт его статус.
Критерии:

- [ ] Выбранная задача согласована (отчёт по задачам, сводка, пересчёт кеша и т.п.).
- [ ] `apps/worker` — отдельный процесс; корректное завершение по SIGTERM.
- [ ] Задание ставится из API, jobId возвращается клиенту, статус читается через API.
- [ ] Retry с exponential backoff и лимитом попыток; ошибки логируются с jobId.
- [ ] Идемпотентность: повторная обработка не создаёт дублей.
- [ ] Результат сохраняется через FileStorage.
- [ ] Проверено поведение при ошибке задания и падении воркера.
- [ ] Ключи очередей не вытесняются кешем (этап 8).

### Этап 11. Testing

Цель: ключевые сценарии покрыты тестами и прогоняются в CI.
Темы: Vitest, RTL, fastify.inject, тесты с реальными PG/Redis, изоляция, Playwright, моки на границах.
Результат: unit, integration и E2E тесты.
Критерии:

- [ ] Unit: сервисы/утилиты/схемы.
- [ ] Integration API на реальных PG и Redis; миграции; изоляция между тестами.
- [ ] Web: RTL для форм и ключевых компонентов.
- [ ] Playwright: register → login → create → status → filter/search → logout.
- [ ] Мокаются только внешние границы; своя БД не мокается.
- [ ] Нет sleep вместо ожиданий; тесты стабильны и запускаются в CI.

### Этап 12. Docker и Load Balancing

Цель: локальный prod-like стенд с Nginx и двумя репликами API.
Темы: multi-stage builds, non-root, compose networks/volumes/healthcheck, Nginx upstream round robin,
liveness/readiness, graceful shutdown, отказ реплики, перегрузка.
Результат: `docker compose up` поднимает nginx, 2×api, web, worker, postgres, redis, storage.
Критерии:

- [ ] Dockerfile для api, worker, web: multi-stage, non-root, только prod-зависимости, Next standalone.
- [ ] compose: postgres, redis, api×2 из одного образа, worker, web, nginx, storage (volume или MinIO).
- [ ] Nginx: /api → upstream из двух api (round robin), X-Forwarded-*, таймауты, лимит тела запроса.
- [ ] /health (liveness) и /ready (PG/Redis) различаются; используются в healthcheck.
- [ ] Graceful shutdown по SIGTERM проверен под нагрузкой.
- [ ] Round robin подтверждён (id инстанса в логе/заголовке).
- [ ] Отказ реплики не ломает запросы; вернувшаяся реплика снова получает трафик.
- [ ] Общие PG, Redis, файлы; кеш и сессии видны обеим репликам.
- [ ] Миграции выполняются один раз (job/entrypoint), не каждой репликой.
- [ ] Секреты не попадают в образы; конфигурация через env.
- [ ] При перегрузке — таймауты/503 без падения приложения.

### Этап 13. CI/CD

Цель: merge в main автоматически публикует образы и деплоит с возможностью rollback.
Темы: один развивающийся pipeline, gates, Docker layer caching, ECR, immutable tag/digest,
IAM OIDC, deploy, health check, rollback, expand/contract миграции.
Результат: автоматизированные build → push → deploy.
Критерии:

- [ ] PR: lint, typecheck, unit+integration, build, e2e.
- [ ] main: сборка и push образов с immutable тегом (git sha) и фиксацией digest; latest не источник деплоя.
- [ ] Кеширование слоёв Docker в CI.
- [ ] AWS-доступ через GitHub OIDC, роль с минимальными правами; долгоживущих ключей нет.
- [ ] Deploy на EC2: pull по тегу, миграции, up -d, health check; при провале — rollback на предыдущий тег.
- [ ] Секреты в GitHub Secrets/Environments, не печатаются в логах.
- [ ] Порядок миграций по expand/contract описан.

### Этап 14. AWS

Цель: тот же проект развёрнут на AWS из тех же образов.
Темы: Budgets, EC2, Security Groups, IAM instance role, S3 + presigned URL, ECR, CloudWatch,
CloudFront и ALB (опционально), стоимость и удаление ресурсов.
Результат: приложение доступно на EC2, файлы в S3, логи в CloudWatch.
Критерии:

- [ ] До создания ресурсов: Budgets и алерты, проверены актуальные условия Free Tier, известен план удаления.
- [ ] EC2 с Docker, swap и лимитами памяти; те же compose/образы из ECR.
- [ ] FileStorage S3-драйвер: приватный бакет, доступ через presigned URL или API; IAM instance role least privilege; переключение только env.
- [ ] ECR с lifecycle policy.
- [ ] CloudWatch: логи приложения/контейнеров, retention настроен.
- [ ] Опционально и по согласованию: HTTPS/домен, CloudFront, ALB вместо Nginx (только одна внешняя балансировка).
- [ ] Инструкция: как остановить и удалить всё и прекратить тарификацию.

### Этап 15. Production Readiness

Цель: базовая проверка готовности к production.
Темы: структурированные логи и request id, Sentry, метрики, k6, профилирование, БД и Redis,
сценарии восстановления, security review.
Критерии:

- [ ] Request id сквозной (web → api → worker); логи JSON без секретов и PII.
- [ ] Sentry в api (web/mobile опционально): release/env, scrubbing.
- [ ] k6-сценарий нагрузки; результаты (RPS, p95, cache hit) и найденное узкое место.
- [ ] Анализ памяти, БД, Redis; хотя бы одно исправление по итогам нагрузки.
- [ ] Сценарии восстановления: падение реплики, перезапуск Redis, перезапуск Postgres; поведение описано.
- [ ] Security review по чек-листу: cookies, CSRF, CORS, rate limits, ownership, пароли, headers, зависимости, upload.

## 7. Порядок и правила

- Этапы 1 → 15 строго последовательно; переход — только после успешной валидации.
- Одна задача за раз; этап не выдаётся целиком.
- Кнопка «проверь» / «валидация» запускает полноценный review.
- С этапа 3 минимальные тесты обязательны; с этапа 11 — полный набор.
- Документы docs/* обновляются при значимых изменениях.

## 8. Не используем без необходимости

Kubernetes, Terraform, Kafka, микросервисы, сложный DDD, event-driven архитектуру, service mesh,
RDS, ElastiCache, ECS Fargate, EKS, NAT Gateway, сложную облачную инфраструктуру.
