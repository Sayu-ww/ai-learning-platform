# Quick Start (без Docker)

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

## MinIO (опционально для файлов)

Скачайте с https://min.io/download

```bash
minio.exe server C:\minio-data --console-address ":9001"
```

## Запуск проекта

### Backend
```bash
cd backend
pnpm install
# Отредактируйте .env для локальных подключений
pnpm db:generate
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
