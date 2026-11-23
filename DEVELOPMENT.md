# Development Guide

Руководство по локальной разработке платформы для совместного обучения.

## Требования

- Node.js >= 20.0.0
- Docker & Docker Compose
- pnpm (рекомендуется) или npm
- Git

## Быстрый старт

### 1. Клонирование репозиториев

Проект состоит из двух репозиториев. Для локальной разработки:

```bash
cd ai-learning-platform
```

### 2. Запуск инфраструктуры

Запустите PostgreSQL, Redis и MinIO через Docker Compose:

```bash
docker-compose up -d
```

Для локальной разработки Compose использует закреплённый образ `bitnamilegacy/minio:2025.7.23-debian-12-r5`: актуальные готовые образы MinIO больше не публикуются в Docker Hub. Образ Bitnami Legacy не получает обновлений и не предназначен для production.

Проверьте что все сервисы запущены:

```bash
docker-compose ps
```

Должны быть активны:

- `learning-platform-postgres` на порту 5432
- `learning-platform-redis` на порту 6379
- `learning-platform-minio` на портах 9000/9001

### 3. Настройка Backend

```bash
cd backend
pnpm install
cp .env.example .env
```

Отредактируйте `.env` при необходимости.

Сгенерируйте и примените миграции:

```bash
pnpm db:migrate
```

`db:migrate` применяет включённые в репозиторий миграции. Перед запуском проверьте `DATABASE_URL`
в `.env`, чтобы не применить изменения к другой базе. `pnpm db:generate` используйте только
после изменения Drizzle-схемы и проверки созданной миграции.

Запустите backend:

```bash
pnpm start:dev
```

Backend доступен на http://localhost:3000

API документация: http://localhost:3000/api/docs

### 4. Настройка Frontend

В новом терминале:

```bash
cd frontend
pnpm install
cp .env.example .env
```

Запустите frontend:

```bash
pnpm dev
```

Frontend доступен на http://localhost:5173

## Структура проекта

```
ai-learning-platform/
├── backend/              # NestJS API
├── frontend/             # React приложение
├── docker-compose.yml    # Инфраструктура
├── ARCHITECTURE.md       # Архитектурная документация
└── DEVELOPMENT.md        # Это руководство
```

## Работа с базой данных

### Создание новой миграции

После изменения схем в `backend/src/database/schemas/`:

```bash
cd backend
pnpm db:generate
```

Это создаст новый файл миграции в `src/database/migrations/`.

### Применение миграций

```bash
pnpm db:migrate
```

### Drizzle Studio (GUI для БД)

```bash
pnpm db:studio
```

Откроется веб-интерфейс на https://local.drizzle.studio

## MinIO (файловое хранилище)

MinIO нужен для запуска backend и работы с файлами. Console доступен на http://localhost:9001.

Локальные credentials Compose (`minioadmin` / `minioadmin123`) предназначены только для
разработки. Укажите `MINIO_ENDPOINT`, `MINIO_PORT`, credentials и `MINIO_BUCKET` в
`backend/.env`; backend создаёт bucket автоматически. Для production задайте отдельные секреты.
Размер файла ограничен 100 МБ. ИИ анализирует изображения и текстовые файлы; остальные типы
хранятся и передаются как вложения без разбора содержимого.

## Тестирование

### Backend тесты

```bash
cd backend

# Unit тесты
pnpm test

# Watch mode
pnpm test:watch

# Coverage
pnpm test:cov

# E2E тесты
pnpm test:e2e
```

### Frontend тесты

```bash
cd frontend

# Unit тесты
pnpm test

# Watch mode
pnpm test:watch

# E2E тесты
pnpm test:e2e
```

## Отладка

### Backend отладка (VS Code)

Создайте `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug NestJS",
      "runtimeExecutable": "pnpm",
      "runtimeArgs": ["start:debug"],
      "cwd": "${workspaceFolder}/backend",
      "console": "integratedTerminal",
      "restart": true,
      "protocol": "inspector"
    }
  ]
}
```

### Логи Docker сервисов

```bash
# Все логи
docker-compose logs -f

# Конкретный сервис
docker-compose logs -f postgres
docker-compose logs -f redis
docker-compose logs -f minio
```

## Переменные окружения

### Backend (.env)

Ключевые переменные:

- `DATABASE_URL` - подключение к PostgreSQL
- `REDIS_URL` - подключение к Redis
- `JWT_SECRET` - секрет для JWT токенов
- `MINIO_*` - настройки MinIO
- `AI_API_KEY` - ключ для AI провайдера

### Frontend (.env)

- `VITE_API_URL` - URL backend API (обычно http://localhost:3000/api)
- `VITE_WS_URL` - URL WebSocket (обычно ws://localhost:3000)

## Частые проблемы

### Порты заняты

Если порты 3000, 5173, 5432, 6379 или 9000 заняты:

1. Остановите конфликтующие сервисы
2. Или измените порты в `docker-compose.yml` и `.env` файлах

### Ошибки подключения к БД

```bash
# Проверьте что PostgreSQL запущен
docker-compose ps postgres

# Перезапустите контейнер
docker-compose restart postgres

# Проверьте логи
docker-compose logs postgres
```

### Ошибки миграций

```bash
# Сбросьте БД (удалит все данные!)
docker-compose down -v
docker-compose up -d
cd backend
pnpm db:migrate
```

### Проблемы с node_modules

```bash
# Backend
cd backend
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Frontend
cd frontend
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

## Горячая перезагрузка

Оба проекта поддерживают hot reload:

- **Backend**: автоматически перезапускается при изменениях в `src/`
- **Frontend**: Vite HMR обновляет браузер мгновенно

## Линтинг и форматирование

### Backend

```bash
cd backend
pnpm lint          # Проверка
pnpm lint --fix    # Автоисправление
pnpm format        # Prettier
```

### Frontend

```bash
cd frontend
pnpm lint          # Проверка
pnpm lint --fix    # Автоисправление
pnpm format        # Prettier
```

## Git workflow

```bash
# Создайте ветку для фичи
git checkout -b feature/your-feature-name

# Коммиты
git add .
git commit -m "feat: your feature description"

# Push
git push origin feature/your-feature-name
```

Используйте conventional commits:

- `feat:` - новая функция
- `fix:` - исправление бага
- `docs:` - документация
- `refactor:` - рефакторинг
- `test:` - тесты
- `chore:` - рутинные задачи

## Полезные команды

### Очистка всего

```bash
# Остановить и удалить всё
docker-compose down -v

# Удалить node_modules
cd backend && rm -rf node_modules
cd ../frontend && rm -rf node_modules

# Удалить dist/build
cd backend && rm -rf dist
cd ../frontend && rm -rf dist
```

### Перезапуск всего

```bash
docker-compose restart
cd backend && pnpm start:dev
cd ../frontend && pnpm dev
```

## Дополнительная информация

- [ARCHITECTURE.md](./ARCHITECTURE.md) - детальная архитектура
- [backend/README.md](./backend/README.md) - backend документация
- [frontend/README.md](./frontend/README.md) - frontend документация
