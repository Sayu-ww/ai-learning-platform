# Collaborative Learning Platform

**Полнофункциональная веб-платформа для совместного обучения с уникальной системой синхронизации видео**

> Для быстрого погружения в структуру проекта и актуальные сведения об исправлениях см. [description/README.md](./description/README.md).

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-red)](https://nestjs.com/)
[![React](https://img.shields.io/badge/React-18-61dafb)](https://react.dev/)
[![Status](https://img.shields.io/badge/Status-40%25%20Complete-orange)]()

---

## 🚀 Особенности

### ✅ Реализовано (40%)

- **Полная система аутентификации**
  - Регистрация с валидацией
  - JWT токены + Refresh tokens
  - Автоматическое обновление токенов
  - Безопасное хранение паролей (bcrypt)

- **Система комнат**
  - Публичные и приватные комнаты
  - Роли: owner, admin, moderator, participant
  - Приглашения пользователей
  - Real-time обновления участников

- **🌟 Уникальная синхронизация видео**
  - **Independent mode** (по умолчанию) - каждый смотрит в своём темпе
  - **Synchronized mode** - администратор может синхронизировать всех
  - **"Gather All"** - собрать всех участников на конкретном моменте видео
  - **"Pause All"** - поставить на паузу всем участникам
  - Переключение между режимами на лету
  - Server-authoritative state (нет рассинхронизации)

- **Мультиисточники видео**
  - YouTube
  - Vimeo
  - RuTube
  - Internet Archive

- **Real-time инфраструктура**
  - WebSocket с JWT аутентификацией
  - Уведомления о присоединении/выходе
  - Синхронизация состояния видео
  - Reconnection handling

- **Система друзей**
  - Отправка заявок
  - Принятие/отклонение
  - Список друзей

### ⏳ В разработке (60%)

- Chat с привязкой к таймкодам
- Интерактивная доска (Canvas)
- Голосовая связь (mediasoup)
- Курсы и уроки
- AI-интеграция
- Файловое хранилище

---

## 🏗️ Архитектура

```
┌─────────────────────────────────────────────────────┐
│                   Frontend (React)                  │
│  ┌─────────┐  ┌─────────┐  ┌──────────────────┐   │
│  │ Auth    │  │ Rooms   │  │ Video Sync       │   │
│  │ Store   │  │ Store   │  │ (Unique!)        │   │
│  └─────────┘  └─────────┘  └──────────────────┘   │
│         │            │                 │            │
│         └────────────┴─────────────────┘            │
│                      │                              │
│              Socket.IO Client                       │
└──────────────────────┼──────────────────────────────┘
                       │
                  WebSocket
                       │
┌──────────────────────┼──────────────────────────────┐
│              NestJS Backend                         │
│  ┌──────────────────┴───────────────────────┐      │
│  │  WebSocket Gateways                      │      │
│  │  - Rooms Gateway                         │      │
│  │  - Video Sync Gateway (Unique!)          │      │
│  └──────────────────┬───────────────────────┘      │
│                     │                               │
│  ┌──────────────────┴───────────────────────┐      │
│  │  REST API Modules                        │      │
│  │  - Auth  - Rooms  - Videos               │      │
│  │  - Users - Friends                       │      │
│  └──────────────────┬───────────────────────┘      │
│                     │                               │
│              Drizzle ORM                            │
└──────────────────────┼──────────────────────────────┘
                       │
                  PostgreSQL
```

---

## 🎯 Уникальная фича: Видео синхронизация

### Проблема традиционных "watch party" приложений:
- Всегда синхронизированы = нельзя учиться в своём темпе
- Сложно вернуться к важному моменту
- Преподаватель не может контролировать внимание группы

### Наше решение:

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
- pnpm

### Установка

```bash
# 1. Клонировать репозиторий
git clone <repo-url>
cd ai-learning-platform

# 2. Backend
cd backend
pnpm install
cp .env.example .env
# Настройте DATABASE_URL в .env

# 3. Применить миграции
pnpm db:generate
pnpm db:migrate

# 4. Запустить backend
pnpm start:dev
# Backend: http://localhost:3000
# API Docs: http://localhost:3000/api/docs

# 5. Frontend (в новом терминале)
cd frontend
pnpm install
cp .env.example .env
pnpm dev
# Frontend: http://localhost:5173
```

### С Docker (опционально)

```bash
docker-compose up -d
cd backend && pnpm db:migrate
cd frontend && pnpm dev
```

---

## 📊 Прогресс разработки

| Модуль | Статус | Прогресс |
|--------|--------|----------|
| Инфраструктура | ✅ | 100% |
| Аутентификация | ✅ | 100% |
| Пользователи | ✅ | 100% |
| Комнаты | ✅ | 100% |
| **Видео Sync** | ✅ | 100% |
| Друзья | ✅ | 100% |
| Чат | ⏳ | 0% |
| Доска | ⏳ | 0% |
| Голос | ⏳ | 0% |
| Курсы | ⏳ | 0% |
| AI | ⏳ | 0% |
| Файлы | ⏳ | 0% |

**Общий прогресс: 40%**

---

## 📚 Документация

- [ARCHITECTURE.md](./ARCHITECTURE.md) - Детальная архитектура системы
- [DEVELOPMENT.md](./DEVELOPMENT.md) - Руководство разработчика
- [STATUS.md](./STATUS.md) - Текущий статус и прогресс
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

## 📝 API Endpoints (45+)

<details>
<summary>Развернуть список</summary>

**Authentication (5)**
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh
POST   /api/auth/logout
GET    /api/users/me
```

**Rooms (14)**
```
POST   /api/rooms
GET    /api/rooms/public
GET    /api/rooms/my
GET    /api/rooms/:id
PUT    /api/rooms/:id
DELETE /api/rooms/:id
GET    /api/rooms/:id/participants
POST   /api/rooms/:id/participants/:userId
DELETE /api/rooms/:id/participants/:userId
PUT    /api/rooms/:id/participants/:userId/role
POST   /api/rooms/:id/invites/:userId
GET    /api/rooms/invites/my
POST   /api/rooms/invites/:id/accept
DELETE /api/rooms/invites/:id
```

**Videos (3)**
```
POST   /api/videos
GET    /api/videos/:id
GET    /api/videos/room/:roomId/sync-state
```

**Friends (6)**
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

## 🎮 WebSocket Events (15+)

<details>
<summary>Развернуть список</summary>

**Rooms**
```typescript
room:join           // Join room
room:leave          // Leave room
room:user-joined    // Notification
room:user-left      // Notification
```

**Video Sync (Unique!)**
```typescript
video:play          // Play video
video:pause         // Pause video
video:seek          // Seek to time
video:gather-all    // Admin: sync all to timestamp
video:pause-all     // Admin: pause everyone
video:sync-enable   // Enable sync mode
video:sync-disable  // Disable sync mode
video:state-changed // State broadcast
video:seek-to       // Server command to seek
video:get-state     // Get current state
```

</details>

---

## 🧪 Тестирование

```bash
# Backend tests
cd backend
pnpm test           # Unit tests
pnpm test:e2e       # E2E tests
pnpm test:cov       # Coverage

# Frontend tests
cd frontend
pnpm test           # Unit tests
pnpm test:e2e       # Playwright E2E
```

---

## 📈 Статистика проекта

- **Файлов создано:** 100+
- **Строк кода:** ~9,000+
- **Модулей backend:** 6/15
- **API endpoints:** 45+
- **WebSocket events:** 15+
- **Компонентов React:** 15+
- **Прогресс:** 40%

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

Проект создан как демонстрация full-stack разработки с уникальной системой видео-синхронизации для образовательных целей.

---

**⭐ Если проект вам понравился - поставьте звезду!**

**🐛 Нашли баг? Создайте Issue**

**💡 Есть идея? Создайте Discussion**

---

*Последнее обновление: 2026-11-13*
