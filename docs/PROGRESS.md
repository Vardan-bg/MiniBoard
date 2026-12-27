# Прогресс обучения MiniBoard

Обновляется по итогам валидации. Этап считается завершённым только после успешной проверки.
Последнее обновление: 2026-12-27

## Сводка этапов

| #   | Этап                      | Статус   | Завершён |
| --- | ------------------------- | -------- | -------- |
| 1   | Подготовка проекта        | В работе | —        |
| 2   | React и Next.js           | Ожидает  | —        |
| 3   | Fastify Backend           | Ожидает  | —        |
| 4   | PostgreSQL                | Ожидает  | —        |
| 5   | Authentication и Security | Ожидает  | —        |
| 6   | TanStack Query            | Ожидает  | —        |
| 7   | Zustand                   | Ожидает  | —        |
| 8   | Redis и Cache             | Ожидает  | —        |
| 9   | React Native и Expo       | Ожидает  | —        |
| 10  | Background Jobs           | Ожидает  | —        |
| 11  | Testing                   | Ожидает  | —        |
| 12  | Docker и Load Balancing   | Ожидает  | —        |
| 13  | CI/CD                     | Ожидает  | —        |
| 14  | AWS                       | Ожидает  | —        |
| 15  | Production Readiness      | Ожидает  | —        |

## Текущий этап: 1. Подготовка проекта

### Сделано

- T1.0 Инициализация: проект вне OneDrive, docs, git init, базовые файлы, первый коммит (`2e8498f`)
- T1.1 pnpm workspace: `package.json` (`private`, `engines`, `packageManager: pnpm@12.31.0`), `pnpm-workspace.yaml` (`apps/*`, `packages/*`), lockfile, установка через pnpm 12
- T1.2 `packages/config`: `@miniboard/config` с subpath exports (`eslint`, `prettier`, `tsconfig/base.json`), ESLint 10 flat config + typescript-eslint, Prettier 3, TS 6 strict preset; подключён к root; husky + lint-staged
- T1.3 Пакеты-заготовки `@miniboard/contracts` и `@miniboard/api-client` (tsconfig extends `@miniboard/config`, `typecheck`), root-скрипты `lint`, `typecheck`, `format`, `format:check`; workspace protocol `workspace:*`
- T1.4 Конвенции env: `.env.example` (только имена переменных, публичные `NEXT_PUBLIC_*`/`EXPO_PUBLIC_*`, серверные без префикса, секреты только в локальном `.env`), `.env` и `.env.*` игнорируются; добавлен `.husky/pre-push`

### Задачи этапа

- [x] T1.0 Инициализация: перенос вне OneDrive, docs, git init, базовые файлы, первый коммит
- [x] T1.1 pnpm workspace: корневой package.json, pnpm-workspace.yaml, pnpm install
- [x] T1.2 packages/config: tsconfig preset, ESLint (flat config), Prettier
- [x] T1.3 Пакеты-заготовки packages/contracts и packages/api-client, общие скрипты
- [x] T1.4 Конвенции env: .env.example, .gitignore для .env
- [ ] T1.5 GitHub, feature-ветка + PR, минимальный CI (install, lint, typecheck)
- [ ] Валидация этапа

### Следующая задача

T1.5 — GitHub Actions: workflow на PR (install, lint, typecheck), feature-ветка, зелёный CI, merge в `main`.

## Проблемы и открытые вопросы

- Тип cookie topology — до этапа 5 (ADR-014).
- Фоновая задача — до этапа 10.
- Volume или MinIO — до этапа 12.
- AWS: ALB/CloudFront/HTTPS — только по согласованию, этап 14.

## Журнал

| Дата       | Событие                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------- |
| 2026-12-27 | Старт. Аудит программы, созданы документы, этап 1, задача T1.0                              |
| 2026-12-27 | T1.0 принята: репозиторий, docs, LF, Node 26 LTS. Выдана T1.1                               |
| 2026-12-27 | T1.1 принята: pnpm 12.31.0, workspace, `private`/`engines`. Выдана T1.2                     |
| 2026-12-27 | T1.2 принята: `@miniboard/config`, ESLint/Prettier/tsconfig, husky. Выдана T1.3             |
| 2026-12-27 | T1.3 принята: `contracts` + `api-client`, root-скрипты, workspace protocol. Выдана T1.4     |
| 2026-12-27 | T1.4 принята: `.env.example`, префиксы, `.env` ignored, GitHub remote настроен. Выдана T1.5 |
