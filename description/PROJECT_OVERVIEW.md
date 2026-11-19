# Обзор проекта

## Назначение

Collaborative Learning Platform — веб-приложение для совместного обучения в комнатах. Основная отличительная функция — просмотр видео независимо друг от друга с возможностью включить синхронизацию комнаты командами администратора.

## Структура

```text
/
├── backend/          NestJS API, Drizzle ORM, WebSocket gateways
├── frontend/         React + TypeScript + Vite
├── description/      Контекст проекта и журнал исправлений
├── docker-compose.yml PostgreSQL, Redis и MinIO для разработки
└── package.json      Команды для запуска обоих приложений
```

### Backend

- `backend/src/modules/` — доменные модули: `auth`, `users`, `friends`, `rooms`, `videos`.
- `backend/src/gateways/` — Socket.IO gateways комнат, видео, доски и голосового чата.
- `backend/src/database/schemas/` и `backend/src/database/migrations/` — Drizzle-схемы и миграции.
- REST API и Swagger доступны по `/api` и `/api/docs` после запуска сервера.

### Frontend

- `frontend/src/pages/` — страницы приложения.
- `frontend/src/components/features/` — рабочее пространство комнаты: видео, чат, доска и голосовой чат.
- `frontend/src/stores/` — Zustand stores; `frontend/src/lib/api/` и `frontend/src/lib/socket/` — API и Socket.IO клиенты.
- `frontend/src/i18n/` — интернационализация.

## Основной стек

- Backend: Node.js 20+, NestJS 10, TypeScript, PostgreSQL, Drizzle ORM, Redis, Socket.IO.
- Frontend: React 18, TypeScript, Vite 5, Tailwind CSS, Zustand, TanStack Query, Socket.IO Client.
- Инфраструктура для локальной разработки: Docker Compose.

## Поток видео-синхронизации

1. Клиент подключается к API и WebSocket с авторизацией.
2. Видео по умолчанию воспроизводится независимо у каждого участника.
3. Администратор комнаты может собрать участников на текущем таймкоде, поставить видео всем на паузу или отключить синхронизацию.
4. Состояние комнаты и команды передаются через gateway видео-синхронизации.

Подробности и ограничения текущей реализации — в [FIXES.md](./FIXES.md). Поддержка источников видео в UI и backend может различаться; сверяйтесь с исходным кодом перед расширением.

## Запуск локально

Нужны Node.js 20+, pnpm и Docker Compose либо локальные PostgreSQL/Redis/MinIO.

```bash
# Из корня: установить зависимости проекта
cd backend
pnpm install
Copy-Item .env.example .env
pnpm db:generate
pnpm db:migrate
pnpm start:dev

# В другом терминале
cd frontend
pnpm install
Copy-Item .env.example .env
pnpm dev
```

Если запускаете инфраструктуру контейнерами, выполните `docker-compose up -d` из корня. Перед запуском проверьте значения в локальных `.env`. Не публикуйте их.

Основные адреса по умолчанию: frontend `http://localhost:5173`, backend `http://localhost:3000`, Swagger `http://localhost:3000/api/docs`.

## Полезные команды

Из корня:

```bash
pnpm dev
pnpm build
pnpm test:backend
pnpm test:frontend
pnpm lint:backend
pnpm lint:frontend
```

Команды сборки, тестов и линтинга также доступны через `pnpm` в `backend/` и `frontend/`. Миграции выполняйте из `backend/` после проверки конфигурации БД.

## Состояние документации

Старые отчёты могут содержать устаревшие проценты готовности, перечни модулей или утверждения о production-ready состоянии. Считайте их историческими заметками, а не контрактом. Текущие реализации определяются файлами в `backend/src/` и `frontend/src/`.
