# Collaborative Learning Platform

**Веб-платформа для совместного обучения в комнатах**

> Проект находится в разработке. Наличие кода для функции не означает, что весь её сценарий проверен end-to-end. Актуальный статус приведён ниже.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-red)](https://nestjs.com/)
[![React](https://img.shields.io/badge/React-18-61dafb)](https://react.dev/)
[![Status](https://img.shields.io/badge/Status-in%20development-orange)](<>)

---

## Возможности проекта

- Аутентификация с JWT и обновлением токенов.
- Публичные и приватные комнаты с ролями и управлением участниками.
- YouTube-плеер с независимым режимом и командами синхронизации.
- Голосовой чат на WebRTC.
- Личная файловая библиотека на MinIO и приватные проекты для учебных материалов.
- Backend-модули для пользователей, комнат, видео, друзей, файлов и проектов; Socket.IO для комнат, доски и голоса.

Этот список описывает назначение и код проекта, а не процент готовности. Статус проверенных сценариев указан в разделе [Статус функций](#статус-функций).

---

## 🏗️ Архитектура

```
┌─────────────────────────────────────────────────────┐
│                   Frontend (React)                  │
│  FSD: app / pages / widgets / units / shared        │
│  Zustand (auth) · TanStack Query (server state)     │
│  Socket.IO Client · Axios                           │
└──────────────────────┼──────────────────────────────┘
                       │
                  WebSocket
                       │
┌──────────────────────┼──────────────────────────────┐
│              NestJS Backend                         │
│  ┌──────────────────┴───────────────────────┐      │
│  │  WebSocket Gateways                      │      │
│  │  - Rooms Gateway                         │      │
│  │  - Video Sync Gateway                   │      │
│  └──────────────────┬───────────────────────┘      │
│                     │                               │
│  ┌──────────────────┴───────────────────────┐      │
│  │  REST API Modules                        │      │
│  │  - Auth  - Rooms  - Videos               │      │
│  │  - Users - Friends - Files - Projects    │      │
│  └──────────────────┬───────────────────────┘      │
│                     │                               │
│              Drizzle ORM                            │
└──────────────────────┼──────────────────────────────┘
                       │
           PostgreSQL · MinIO (private files)
```

---

## Сценарий синхронизации YouTube-видео

Код предусматривает два режима: независимое воспроизведение и синхронизированное управление модератором. Фактический статус проверки см. в разделе «Статус функций».

```typescript
// По умолчанию - каждый смотрит сам
MODE: independent
├─ Студент А на 05:00
├─ Студент Б на 12:30
└─ Студент В на 03:15

// Преподаватель нажимает "Gather All на 10:00"
MODE: synchronized
├─ Все перематываются на 10:00
├─ Синхронный режим включен
└─ Управление у преподавателя

// После важного момента
MODE: independent
├─ Снова каждый сам
└─ Студенты продолжают в своём темпе
```

**WebSocket события:**

```typescript
// Admin commands
video:gather-all    // Sync everyone to timestamp
video:pause-all     // Pause for everyone
video:sync-disable  // Return to independent mode

// State sync
video:play / video:pause / video:seek
video:state-changed // Broadcast to all
```

---

## 📦 Технологический стек

### Backend

```json
{
  "framework": "NestJS 10",
  "language": "TypeScript 5",
  "database": "PostgreSQL 16",
  "orm": "Drizzle ORM",
  "cache": "Redis 7",
  "realtime": "Socket.IO",
  "auth": "JWT + Passport",
  "validation": "class-validator",
  "docs": "OpenAPI/Swagger"
}
```

### Frontend

```json
{
  "framework": "React 18",
  "language": "TypeScript 5",
  "bundler": "Vite 5",
  "styling": "Tailwind CSS v4",
  "state": "Zustand",
  "server-state": "TanStack Query",
  "routing": "React Router v6",
  "realtime": "Socket.IO Client",
  "i18n": "i18next"
}
```

---

## 🚀 Быстрый старт

### Требования

- Node.js >= 20
- PostgreSQL 16 (или Docker)
- MinIO (через Docker Compose или самостоятельную установку)
- pnpm

### Установка

```bash
# Клонируйте репозиторий и перейдите в его корень
git clone <repo-url>
cd ai-learning-platform

# Остальные команды выполняйте из корня репозитория
pnpm install
pnpm --dir backend install
pnpm --dir frontend install
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Укажите DATABASE_URL в backend/.env
```

### С Docker (опционально)

```bash
# Из корня репозитория
pnpm docker:up
# Дождитесь готовности PostgreSQL, затем примените уже созданные миграции
pnpm db:migrate
```

Без Docker запустите PostgreSQL 16 самостоятельно и настройте `DATABASE_URL` в `backend/.env`.
Для файлов и вложений также должен быть доступен MinIO; параметры `MINIO_*` находятся в `backend/.env`.
Bucket из `MINIO_BUCKET` создаётся backend автоматически. Миграции уже включены в репозиторий —
после проверки `DATABASE_URL` примените их командой `pnpm db:migrate`. Не запускайте миграцию,
пока не убедитесь, что подключаетесь к нужной базе.

Файлы хранятся приватно в MinIO, метаданные — в PostgreSQL. Максимум — 100 МБ на файл и 10
вложений в одном сообщении. Вложения доступны в чатах комнаты и с ИИ; ИИ передаёт провайдеру
изображения до 5 МБ (не более трёх) и текстовые файлы в пределах 256 КБ суммарно. Другие файлы
можно хранить и скачивать, но ИИ их не анализирует. Файлы, добавленные к сообщению комнаты,
попадают в личную библиотеку отправителя; участник комнаты может сохранить доступное вложение
в свою библиотеку. Проекты приватны и поддерживают файлы, заметки, сообщения комнаты, ответы ИИ
и ссылки на курсы/уроки.

Запустите backend и frontend из корня репозитория:

```bash
pnpm dev
```

- Backend: http://localhost:3000
- API Docs: http://localhost:3000/api/docs
- Frontend: http://localhost:5173

---

## Статус функций

| Функция                          | Состояние                                                     |
| -------------------------------- | ------------------------------------------------------------- |
| Голосовой чат                    | Работает (подтверждено пользователем)                         |
| Синхронизация YouTube-видео      | Исправления внесены; нужна проверка с несколькими участниками |
| Приглашения и выход из комнаты   | Исправления внесены; нужна проверка полного сценария          |
| Вложения, личные файлы и проекты | Реализованы; миграция и ручная проверка ещё не выполнены      |
| Остальные модули                 | Статус не подтверждён                                         |

---

## 📚 Документация

- [ARCHITECTURE.md](./ARCHITECTURE.md) - Детальная архитектура системы
- [DEVELOPMENT.md](./DEVELOPMENT.md) - Руководство разработчика
- [STATUS.md](./STATUS.md) - Исторический снимок статуса (устарел)
- [QUICK_START.md](./QUICK_START.md) - Быстрый старт без Docker

---

## 🔐 Безопасность

- ✅ JWT с Refresh tokens
- ✅ Bcrypt для паролей
- ✅ Rate limiting
- ✅ Input validation (class-validator)
- ✅ WebSocket аутентификация
- ✅ Role-based access control
- ✅ CORS protection

---

## 🌍 Интернационализация

Поддержка языков:

- 🇬🇧 English
- 🇷🇺 Русский

---

## Основные API endpoints

<details>
<summary>Развернуть список</summary>

**Authentication**

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout
```

**Users**

```
GET    /api/users/me
GET    /api/users/search
GET    /api/users/:id
PUT    /api/users/me/profile
```

**Rooms**

```
POST   /api/rooms
GET    /api/rooms/public
GET    /api/rooms/my
GET    /api/rooms/:id
PUT    /api/rooms/:id
DELETE /api/rooms/:id
POST   /api/rooms/:id/join
GET    /api/rooms/:id/participants
POST   /api/rooms/:id/participants/:userId
DELETE /api/rooms/:id/participants/:userId
PUT    /api/rooms/:id/participants/:userId/role
POST   /api/rooms/:id/invites/:userId
GET    /api/rooms/invites/my
POST   /api/rooms/invites/:inviteId/accept
DELETE /api/rooms/invites/:inviteId
POST   /api/rooms/:id/video
GET    /api/rooms/:id/video
POST   /api/rooms/:id/messages
GET    /api/rooms/:id/messages
POST   /api/rooms/:id/video/progress
GET    /api/rooms/:id/video/:videoId/progress
```

**Files and projects**

```
POST   /api/files/upload
GET    /api/files/my
GET    /api/files/:fileId/download
POST   /api/files/:fileId/save
DELETE /api/files/:fileId
GET    /api/projects/resources/courses
GET    /api/projects
POST   /api/projects
GET    /api/projects/:projectId
POST   /api/projects/:projectId/items
DELETE /api/projects/:projectId/items/:itemId
DELETE /api/projects/:projectId
```

**Videos**

```
POST   /api/videos
GET    /api/videos/:id
GET    /api/videos/room/:roomId/sync-state
```

**Friends**

```
GET    /api/friends
GET    /api/friends/requests
POST   /api/friends/:friendId
PUT    /api/friends/requests/:id/accept
DELETE /api/friends/requests/:id
DELETE /api/friends/:friendId
```

</details>

---

## Основные WebSocket events

<details>
<summary>Развернуть список</summary>

**Rooms**

```text
room:join
room:leave
room:message
room:messages-updated
room:user-joined
room:user-left
room:video-changed
room:invite-created
```

**Video Sync**

```text
video:play
video:pause
video:seek
video:gather-all
video:pause-all
video:sync-disable
video:sync-enabled
video:sync-disabled
video:state-changed
video:seek-to
video:get-state
```

</details>

---

## 🧪 Тестирование

```bash
# Из корня репозитория
pnpm test:backend
pnpm test:frontend

# E2E и coverage backend
pnpm --dir backend test:e2e
pnpm --dir backend test:cov
```

---

## 🤝 Вклад в проект

1. Fork проекта
2. Создайте feature branch (`git checkout -b feature/amazing`)
3. Commit изменения (`git commit -m 'feat: add amazing feature'`)
4. Push в branch (`git push origin feature/amazing`)
5. Откройте Pull Request

---

## 📄 Лицензия

MIT

---

## 👨‍💻 Автор

Проект создаётся как образовательная full-stack платформа.

---

**⭐ Если проект вам понравился - поставьте звезду!**

**🐛 Нашли баг? Создайте Issue**

**💡 Есть идея? Создайте Discussion**

---

_Последнее обновление: 2026-11-13_
