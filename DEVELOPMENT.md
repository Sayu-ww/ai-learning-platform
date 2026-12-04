# Разработка LearnTogether

Полная инструкция первого запуска находится в [RUN_GUIDE.md](./RUN_GUIDE.md). Она описывает браузерный режим, Electron, Docker и переменные окружения.

## Краткий сценарий разработки

Из корня репозитория установите зависимости и создайте локальные конфиги:

```bash
corepack enable
corepack prepare pnpm@10 --activate
pnpm install --frozen-lockfile
pnpm --dir backend install --frozen-lockfile
pnpm --dir frontend install --frozen-lockfile
cp -n backend/.env.example backend/.env
cp -n frontend/.env.example frontend/.env
docker compose up -d postgres redis minio
```

Убедитесь, что `backend/.env` указывает на нужную локальную базу. Для новой пустой базы примените миграции и запустите web-приложение:

```bash
pnpm db:migrate
pnpm dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- Swagger: http://localhost:3000/api/docs

Для разработки Electron откройте два терминала:

```bash
# Терминал 1
pnpm dev:backend

# Терминал 2
pnpm desktop:dev
```

## Миграции базы данных

`pnpm db:migrate` применяет все новые миграции к базе из `backend/.env`. Перед запуском проверьте `DATABASE_URL`; на непустой базе сначала сделайте резервную копию и просмотрите неприменённые SQL-файлы.

После изменения схемы Drizzle создайте новую миграцию:

```bash
pnpm db:generate
```

Сгенерированный SQL необходимо просмотреть до применения. Не используйте `db:generate` для обычного запуска приложения.

## Проверки

```bash
pnpm test:backend
pnpm test:frontend
pnpm build
pnpm lint:backend
pnpm lint:frontend
```

## Electron-сборка

```bash
pnpm desktop:dir
pnpm desktop:linux
pnpm desktop:win
pnpm desktop:mac
```

Unpacked-сборка создаётся в `release/`. Сборки и установщики для Windows/macOS проверяйте на целевых системах. Подробнее — [desktop/README.md](./desktop/README.md).
