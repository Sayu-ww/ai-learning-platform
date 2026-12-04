# Как запустить LearnTogether

Для разработки рекомендуемый вариант — запускать PostgreSQL, Redis и MinIO через Docker, а backend и frontend локально. Так проще смотреть логи и менять код.

## Что понадобится

- Node.js 22.12.x, 24.x или 26+ (рекомендуется Node 22 LTS; см. `frontend/package.json`).
- pnpm 10 через Corepack.
- Docker с Docker Compose v2.
- Для Electron — Linux/Windows/macOS с графической средой.

В командах ниже предполагается, что терминал открыт в корне репозитория `ai-learning-platform-desktop`.

## Вариант 1: локальная разработка в браузере

### 1. Установить зависимости

```bash
corepack enable
corepack prepare pnpm@10 --activate
pnpm install --frozen-lockfile
pnpm --dir backend install --frozen-lockfile
pnpm --dir frontend install --frozen-lockfile
```

### 2. Создать локальные конфиги

```bash
cp -n backend/.env.example backend/.env
cp -n frontend/.env.example frontend/.env
```

Параметры из примеров рассчитаны на локальную разработку. `cp -n` не перезаписывает уже существующие `.env`. Проверьте `DATABASE_URL`, `REDIS_URL` и `MINIO_*` в `backend/.env`, прежде чем продолжать.

### 3. Запустить PostgreSQL, Redis и MinIO

```bash
docker compose up -d postgres redis minio
docker compose ps
```

Используются локальные порты PostgreSQL `5432`, Redis `6379`, MinIO `9000` и MinIO Console `9001`.
Перед миграцией дождитесь состояния `healthy` у PostgreSQL.

### 4. Подготовить базу

Перед запуском миграций убедитесь, что `DATABASE_URL` указывает именно на вашу локальную базу:

```bash
pnpm db:migrate
```

Для пустой локальной базы это создаст все таблицы. Для существующей базы сначала сделайте резервную копию и просмотрите неприменённые SQL-файлы в `backend/src/database/migrations/`: миграции меняют схему и могут затронуть данные.

### 5. Запустить приложение

Из корня репозитория:

```bash
pnpm dev
```

Откройте **http://localhost:5173**. Backend работает на **http://localhost:3000**, документация API — **http://localhost:3000/api/docs**. Создайте аккаунт или войдите через интерфейс.

Остановить серверы разработки можно сочетанием `Ctrl+C`. Остановить только локальные сервисы Docker:

```bash
docker compose stop postgres redis minio
```

## Вариант 2: запустить Electron

Сначала выполните шаги 1–4 из предыдущего раздела. Затем откройте два терминала в корне репозитория.

**Терминал 1 — backend:**

```bash
pnpm dev:backend
```

**Терминал 2 — Electron и frontend:**

```bash
pnpm desktop:dev
```

Electron откроет окно приложения с frontend разработки. Этот режим всё равно требует доступных PostgreSQL, Redis и MinIO. Чтобы собрать unpacked-приложение для Linux:

```bash
pnpm desktop:dir
```

Готовый каталог появится в `release/linux-unpacked/`. Запустить его на Linux можно командой:

```bash
./release/linux-unpacked/LearnTogether
```

Команды сборки установщиков есть в `desktop/README.md`. Сборки для Windows и macOS проверяйте на соответствующих системах.

### Если все сервисы уже запущены через Docker Compose

Compose запускает backend и frontend в контейнерах. Backend слушает порт `3000`; не запускайте второй backend командой `pnpm dev:backend`. Пересоздайте backend-контейнер, чтобы он разрешал локальный Electron dev-origin `5173`:

```bash
docker compose up -d backend
```

В корне репозитория установите локальные desktop/frontend зависимости один раз, затем запустите Electron:

```bash
pnpm install --frozen-lockfile
pnpm --dir frontend install --frozen-lockfile
pnpm desktop:dev
```

Контейнерный web frontend на `5174` может оставаться включённым; Electron загрузит локальный dev frontend на `5173`, который обращается к backend-контейнеру.

## Вариант 3: всё приложение через Docker

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f backend
```

Откройте **http://localhost:5174**. В этом режиме backend-контейнер автоматически запускает неприменённые миграции при старте. Используйте его только с отдельной локальной базой, которую разрешено менять. Compose задаёт development credentials и не предназначен для production.

Compose-файл использует фиксированные имена контейнеров `learning-platform-*`. Если вы уже запускаете другую копию проекта с таким же compose-файлом, контейнеры могут конфликтовать. Не останавливайте и не удаляйте чужие контейнеры/volumes вслепую.

## Управляемый ИИ (необязательно)

Личный режим с собственным provider настраивается в интерфейсе. Для платформенного каталога и корпоративного ИИ backend нужны значения в `backend/.env`:

- `AI_API_KEY` — ключ платформы; он нужен для получения каталога и оплаты platform-запросов.
- `AI_ALLOWED_MODELS` — список разрешённых ID моделей через запятую.
- `AI_ENCRYPTION_KEY` — секрет из 32 случайных байт в hex для шифрования OpenRouter key организации. Сгенерируйте командой `openssl rand -hex 32` и вставьте результат в `.env`.

Даже при BYOK-оплате организации каталог моделей загружается backend с помощью платформенной конфигурации `AI_API_KEY`. Не добавляйте настоящие ключи в репозиторий или `VITE_*` переменные. При запуске backend через Docker Compose текущий compose-файл не передаёт `AI_*` переменные контейнеру; для managed AI используйте локальный backend или отдельно настройте передачу секретов через окружение.

## Если запуск не удался

- **`ECONNREFUSED` к PostgreSQL/Redis/MinIO:** проверьте `docker compose ps` и адреса в `backend/.env`.
- **Миграция подключилась не к той базе:** остановитесь; проверьте `DATABASE_URL`, не повторяйте команду до подтверждения адреса.
- **Порт уже занят:** проверьте процессы на портах `3000`, `5173`, `5174`, `5432`, `6379`, `9000` и `9001`.
- **Electron не открыл окно:** убедитесь, что работает графическая среда, зависимости установлены в корне и frontend доступен на `5173`.
- **Не работает ИИ:** managed AI требует backend-конфигурации и доступного провайдера; обычный direct-provider режим настраивается отдельно в приложении.

Первый экран Electron с отдельным вводом кода компании пока не реализован: приложение открывает текущий интерфейс, а вступление в компанию выполняется из него.
