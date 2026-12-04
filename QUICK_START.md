# Quick Start (без Docker)

Для пошагового запуска desktop-копии, включая Docker и Electron, используйте [RUN_GUIDE.md](./RUN_GUIDE.md).

Если Docker недоступен, можно установить сервисы локально:

## Установка PostgreSQL

### Windows (через Chocolatey)

```bash
choco install postgresql
```

### Или скачайте installer:

https://www.postgresql.org/download/windows/

После установки создайте базу:

```bash
createdb -U postgres learning_platform
```

## Установка Redis

### Windows (через Chocolatey)

```bash
choco install redis
```

### Или используйте WSL

```bash
wsl
sudo apt update
sudo apt install redis-server
redis-server
```

## MinIO (для работы backend и файлов)

MinIO можно запустить через Docker Compose из корня проекта либо установить отдельно.
Для самостоятельной установки скачайте MinIO и запустите:

```bash
minio server /path/to/minio-data --console-address ":9001"
```

Настройте `MINIO_*` в `backend/.env`. Backend создаст bucket автоматически.

## Запуск проекта

### Backend

```bash
cd backend
pnpm install
# Отредактируйте .env для локальных подключений
# Проверьте DATABASE_URL и MINIO_* перед миграцией
pnpm db:migrate
pnpm start:dev
```

### Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

## Альтернатива - используйте online PostgreSQL

Можно использовать бесплатные сервисы:

- Supabase (https://supabase.com)
- Neon (https://neon.tech)
- ElephantSQL (https://elephantsql.com)

Создайте базу там и используйте connection string в .env
