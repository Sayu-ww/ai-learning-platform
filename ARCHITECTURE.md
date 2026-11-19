# Архитектура платформы для совместного обучения

## 1. Общая архитектура системы

### 1.1 Структура репозиториев

Проект разделён на два независимых репозитория:

- **frontend** - React-приложение
- **backend** - NestJS API-сервер

Взаимодействие через REST API и WebSocket, с контрактом, описанным через OpenAPI.

### 1.2 Технологический стек

#### Frontend
- React 18
- TypeScript 5
- Tailwind CSS v4
- shadcn/ui + Radix UI
- React Router v6
- TanStack Query v5
- Zustand (управление состоянием)
- Socket.IO Client
- i18next (интернационализация)
- React Hook Form + Zod (формы и валидация)

#### Backend
- Node.js 20 LTS
- NestJS 10
- TypeScript 5
- Socket.IO
- Drizzle ORM
- PostgreSQL 16
- Redis 7
- MinIO
- BullMQ (фоновые задачи)
- Passport + JWT (авторизация)
- OpenAPI/Swagger

#### Инфраструктура
- Docker + Docker Compose
- mediasoup (голосовая связь)
- PostgreSQL (основная БД)
- Redis (кэш, pub/sub, очереди)
- MinIO (S3-совместимое хранилище)

## 2. Архитектура backend

### 2.1 Модульная структура

```
backend/
├── src/
│   ├── modules/
│   │   ├── auth/              # Аутентификация и авторизация
│   │   ├── users/             # Управление пользователями
│   │   ├── profiles/          # Профили пользователей
│   │   ├── friends/           # Система друзей
│   │   ├── rooms/             # Учебные комнаты
│   │   ├── courses/           # Курсы
│   │   ├── lessons/           # Уроки
│   │   ├── video/             # Видеоматериалы
│   │   ├── video-sync/        # Синхронизация видео
│   │   ├── chat/              # Чат и сообщения
│   │   ├── board/             # Интерактивная доска
│   │   ├── voice/             # Голосовая связь (mediasoup)
│   │   ├── ai/                # AI-интеграции
│   │   ├── notifications/     # Уведомления
│   │   ├── files/             # Файловое хранилище
│   │   ├── search/            # Поиск
│   │   └── admin/             # Администрирование
│   ├── common/
│   │   ├── guards/
│   │   ├── decorators/
│   │   ├── filters/
│   │   ├── interceptors/
│   │   ├── pipes/
│   │   └── utils/
│   ├── database/
│   │   ├── schemas/           # Drizzle схемы
│   │   └── migrations/
│   ├── config/
│   └── gateways/              # WebSocket gateways
├── drizzle.config.ts
├── package.json
└── docker-compose.yml
```

### 2.2 Доменные модули

#### Auth Module
- Регистрация (email + пароль)
- Логин
- JWT Access Token (15 мин) + Refresh Token (7 дней)
- Хеширование паролей через bcrypt/argon2
- Rate limiting для защиты от брутфорса
- Восстановление пароля через email token
- Отзыв сессий

#### Users & Profiles Module
- CRUD операции пользователей
- Управление профилем
- Аватары (через Files Module)
- Роли: student, teacher, admin
- Поиск пользователей
- Просмотр чужих профилей

#### Friends Module
- Отправка заявок в друзья
- Принятие/отклонение заявок
- Удаление из друзей
- Список друзей
- Статусы: pending, accepted, blocked

#### Rooms Module
- Создание комнат (публичные/приватные)
- Управление участниками
- Права: owner, admin, moderator, participant
- Привязка к курсам/урокам
- Постоянные и временные комнаты
- Приглашения пользователей
- Исключение участников

#### Courses & Lessons Module
- CRUD курсов
- Структура уроков
- Порядок уроков (drag-and-drop)
- Привязка видеоматериалов
- Дополнительные материалы
- Задания
- Прогресс пользователя
- AI-генерация курсов

#### Video Module
- Адаптеры источников (YouTube, Vimeo, RuTube, Internet Archive)
- Получение метаданных
- Поддержка iframe-плееров
- Извлечение субтитров/транскрипций
- Кэширование метаданных

#### Video Sync Module
**Ключевая особенность проекта**

Режимы:
1. **Independent** (по умолчанию) - каждый смотрит самостоятельно
2. **Synchronized** - все синхронизированы

Возможности администратора:
- Pause All (общая пауза)
- Gather All (собрать всех на таймкоде)
- Enable/Disable Sync

События через WebSocket:
- `video:play`
- `video:pause`
- `video:seek`
- `video:sync-enable`
- `video:sync-disable`
- `video:gather-all`

Сервер - авторитетный источник состояния синхронизации.

#### Chat Module
- Личные сообщения (1-to-1)
- Групповые чаты
- Сообщения в комнатах
- Привязка к таймкодам видео
- Реакции
- Ответы на сообщения
- Вложения
- История сообщений

#### Board Module
- Canvas/SVG рендеринг на клиенте
- Типы объектов: path, rectangle, circle, line, arrow, text, image, sticky, formula
- Операции: create, update, move, resize, delete
- Множественное выделение
- Несколько страниц
- Привязка объектов к таймкодам
- Real-time синхронизация через WebSocket
- Событийная модель (не отправляем всю доску)
- Сохранение в PostgreSQL (JSONB)
- История изменений

#### Voice Module
- mediasoup SFU (Selective Forwarding Unit)
- WebRTC signaling через WebSocket
- Управление микрофоном
- Индикация активного говорящего (voice activity detection)
- Список участников голосового канала

**Почему mediasoup:**
- Open-source, самохостинг
- SFU архитектура (эффективнее P2P mesh для групп)
- Низкая задержка
- Хорошая интеграция с Node.js
- Активная поддержка

#### AI Module
- AI Gateway паттерн
- Абстракция Provider (OpenRouter, OpenAI, Anthropic, etc.)
- Абстракция Model
- Функции:
  - Поиск видеоматериалов
  - Генерация курсов
  - Анализ видео (метаданные + субтитры)
  - Объяснение тем
  - Создание заданий
  - Ответы на вопросы
- Конфигурация через env
- Обработка лимитов и ошибок

#### Files Module
- Storage Provider абстракция
- MinIO (S3-compatible) по умолчанию
- Аватары, вложения, изображения на доске
- Проверка MIME-типов
- Ограничение размеров
- Presigned URLs для безопасного доступа

#### Notifications Module
- Real-time через WebSocket
- Типы: new_message, room_invite, friend_request
- Хранение в БД
- Статусы: unread, read

#### Search Module
- Поиск пользователей
- Поиск комнат
- Поиск курсов
- Поиск материалов
- AI-поиск (естественный язык)

### 2.3 Real-time архитектура

#### WebSocket Gateway Structure

```typescript
// Namespaces
/rooms/:roomId     // События комнат
/chat              // Сообщения
/board/:boardId    // Доска
/notifications     // Уведомления
/voice/:roomId     // Голосовая сигнализация
```

#### Безопасность WebSocket
- JWT аутентификация при подключении
- Проверка прав на каждое действие
- Socket.IO rooms для изоляции
- Rate limiting

#### Redis Adapter
- Socket.IO Redis Adapter для горизонтального масштабирования
- Pub/Sub между серверными инстансами

## 3. Архитектура frontend

### 3.1 Структура проекта

```
frontend/
├── src/
│   ├── app/                   # React Router routes
│   ├── components/
│   │   ├── ui/               # shadcn/ui компоненты
│   │   ├── layout/           # Layout компоненты
│   │   ├── features/         # Feature-специфичные компоненты
│   │   └── shared/           # Общие переиспользуемые компоненты
│   ├── features/
│   │   ├── auth/
│   │   ├── rooms/
│   │   ├── video/
│   │   ├── board/
│   │   ├── chat/
│   │   ├── voice/
│   │   ├── courses/
│   │   └── ai/
│   ├── hooks/                # Custom hooks
│   ├── lib/
│   │   ├── api/              # API client (OpenAPI generated)
│   │   ├── socket/           # Socket.IO client
│   │   ├── storage/          # LocalStorage wrapper
│   │   └── utils/
│   ├── stores/               # Zustand stores
│   ├── i18n/                 # Переводы
│   ├── types/                # TypeScript types
│   └── main.tsx
├── public/
├── tailwind.config.ts
└── package.json
```

### 3.2 Управление состоянием

#### Zustand Stores
- `authStore` - токены, текущий пользователь
- `roomStore` - текущая комната, участники
- `videoStore` - состояние видео, синхронизация
- `boardStore` - объекты доски, выделение
- `chatStore` - сообщения, непрочитанные
- `voiceStore` - состояние голосового подключения
- `notificationsStore` - уведомления
- `uiStore` - темы, язык, layout preferences

#### TanStack Query
- Кэширование REST API ответов
- Автоматическая ре-валидация
- Оптимистичные обновления
- Пагинация

### 3.3 Ключевые компоненты

#### Room Workspace
Главное рабочее пространство комнаты с настраиваемым layout:

```
┌─────────────────────────────────────────────┐
│ Header: Room name, participants, controls   │
├──────────────┬──────────────────────────────┤
│              │                              │
│   Video      │      Board                   │
│   Player     │                              │
│              │                              │
├──────────────┼──────────────────────────────┤
│              │                              │
│   Chat       │   Voice Participants         │
│              │                              │
└──────────────┴──────────────────────────────┘
```

Панели можно:
- Перемещать
- Изменять размер
- Сворачивать/разворачивать
- Открывать в отдельном окне (Picture-in-Picture для видео)

#### Video Player Component
- Адаптеры для разных источников (YouTube IFrame API, Vimeo, RuTube)
- Единый интерфейс управления
- Обработка событий для синхронизации
- Привязка к таймкодам из чата/доски
- Custom controls overlay

#### Board Component
- Canvas/SVG рендеринг
- Инструменты: select, pen, shapes, text, image, eraser
- Слои и z-index
- Zoom и pan
- Collaborative cursors
- Real-time updates через WebSocket
- Undo/Redo stack
- Страницы доски

#### Voice Component
- Список участников с индикацией говорящего
- Mute/Unmute toggle
- Volume control
- WebRTC connection status

## 4. База данных

### 4.1 Основные сущности (Drizzle schemas)

```typescript
// users
- id (uuid)
- email (unique)
- password_hash
- role (enum: student, teacher, admin)
- created_at
- updated_at

// profiles
- id (uuid)
- user_id (fk -> users)
- display_name
- avatar_url
- bio
- language (en, ru)

// friends
- id (uuid)
- user_id (fk -> users)
- friend_id (fk -> users)
- status (pending, accepted, blocked)
- created_at

// rooms
- id (uuid)
- name
- description
- type (public, private)
- is_permanent (boolean)
- owner_id (fk -> users)
- course_id (fk -> courses, nullable)
- lesson_id (fk -> lessons, nullable)
- created_at

// room_participants
- id (uuid)
- room_id (fk -> rooms)
- user_id (fk -> users)
- role (owner, admin, moderator, participant)
- joined_at

// courses
- id (uuid)
- title
- description
- creator_id (fk -> users)
- is_ai_generated (boolean)
- created_at

// lessons
- id (uuid)
- course_id (fk -> courses)
- title
- description
- order (integer)
- video_id (fk -> videos, nullable)

// videos
- id (uuid)
- source (youtube, vimeo, rutube, archive)
- external_id (video ID на платформе)
- title
- description
- duration (seconds)
- thumbnail_url
- metadata (jsonb)
- added_by (fk -> users)
- created_at

// video_sync_state
- id (uuid)
- room_id (fk -> rooms, unique)
- is_synchronized (boolean)
- current_time (float)
- is_playing (boolean)
- last_updated_by (fk -> users)
- updated_at

// board_objects
- id (uuid)
- board_id (fk -> boards)
- type (path, rectangle, circle, text, image, etc.)
- data (jsonb) # координаты, стили, контент
- video_timestamp (float, nullable) # привязка к таймкоду
- layer_index (integer)
- created_by (fk -> users)
- created_at
- updated_at

// boards
- id (uuid)
- room_id (fk -> rooms, unique)
- current_page (integer)
- created_at

// messages
- id (uuid)
- room_id (fk -> rooms, nullable) # для комнат
- chat_id (fk -> chats, nullable) # для личных/групповых чатов
- sender_id (fk -> users)
- content (text)
- video_timestamp (float, nullable)
- reply_to (fk -> messages, nullable)
- created_at

// chats (личные и групповые)
- id (uuid)
- type (direct, group)
- name (nullable, для групповых)
- created_at

// chat_participants
- id (uuid)
- chat_id (fk -> chats)
- user_id (fk -> users)
- joined_at

// notifications
- id (uuid)
- user_id (fk -> users)
- type (new_message, room_invite, friend_request)
- content (jsonb)
- is_read (boolean)
- created_at

// files
- id (uuid)
- filename
- mime_type
- size (bytes)
- storage_path
- uploaded_by (fk -> users)
- created_at

// ai_requests (логирование)
- id (uuid)
- user_id (fk -> users)
- provider
- model
- prompt_tokens
- completion_tokens
- cost (nullable)
- created_at
```

### 4.2 Индексы

```sql
-- Критические индексы для производительности
CREATE INDEX idx_rooms_owner ON rooms(owner_id);
CREATE INDEX idx_room_participants_room ON room_participants(room_id);
CREATE INDEX idx_room_participants_user ON room_participants(user_id);
CREATE INDEX idx_messages_room ON messages(room_id, created_at DESC);
CREATE INDEX idx_messages_chat ON messages(chat_id, created_at DESC);
CREATE INDEX idx_board_objects_board ON board_objects(board_id, layer_index);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);
CREATE INDEX idx_friends_user ON friends(user_id, status);
```

## 5. Real-time события

### 5.1 Room Events

```typescript
// Client -> Server
'room:join'
'room:leave'
'room:invite-user'

// Server -> Client
'room:user-joined'
'room:user-left'
'room:participants-updated'
```

### 5.2 Video Sync Events

```typescript
// Client -> Server
'video:play'
'video:pause'
'video:seek' { time: number }
'video:sync-enable' { time: number }
'video:sync-disable'
'video:gather-all' { time: number }
'video:pause-all'

// Server -> Client
'video:state-changed' { 
  isPlaying: boolean,
  currentTime: number,
  isSynchronized: boolean
}
'video:seek-to' { time: number }
'video:sync-enabled'
'video:sync-disabled'
```

### 5.3 Board Events

```typescript
// Client -> Server
'board:object-create' { object: BoardObject }
'board:object-update' { id: string, changes: Partial<BoardObject> }
'board:object-delete' { id: string }
'board:objects-move' { ids: string[], deltaX: number, deltaY: number }
'board:page-change' { page: number }

// Server -> Client
'board:object-created' { object: BoardObject }
'board:object-updated' { id: string, changes: Partial<BoardObject> }
'board:object-deleted' { id: string }
'board:cursor-move' { userId: string, x: number, y: number }
```

### 5.4 Chat Events

```typescript
// Client -> Server
'chat:send-message' { 
  chatId/roomId: string, 
  content: string,
  videoTimestamp?: number,
  replyTo?: string
}

// Server -> Client
'chat:message-received' { message: Message }
'chat:typing' { userId: string }
```

### 5.5 Voice Events

```typescript
// WebRTC signaling через Socket.IO
'voice:join-room'
'voice:leave-room'
'voice:offer'
'voice:answer'
'voice:ice-candidate'
'voice:speaking' { userId: string, isSpeaking: boolean }
```

## 6. Видеосинхронизация - детальная архитектура

### 6.1 Состояния системы

```typescript
enum SyncMode {
  INDEPENDENT = 'independent',
  SYNCHRONIZED = 'synchronized'
}

interface VideoSyncState {
  roomId: string;
  mode: SyncMode;
  currentTime: number; // актуально только в SYNCHRONIZED
  isPlaying: boolean;  // актуально только в SYNCHRONIZED
  lastUpdatedBy: string;
  lastUpdatedAt: Date;
}
```

### 6.2 Логика синхронизации

**INDEPENDENT режим (по умолчанию):**
- Каждый клиент отправляет своё состояние только для себя
- Сервер НЕ транслирует состояния между клиентами
- Каждый пользователь имеет независимый таймкод

**Переход в SYNCHRONIZED:**
1. Администратор вызывает `video:gather-all { time: T }`
2. Сервер устанавливает `mode = SYNCHRONIZED`, `currentTime = T`
3. Сервер отправляет всем `video:seek-to { time: T }` + `video:sync-enabled`
4. Клиенты переходят на указанный таймкод
5. Управление блокируется для обычных участников

**В SYNCHRONIZED режиме:**
- Только администратор может отправлять play/pause/seek
- Сервер транслирует команды всем участникам
- Обработка race conditions через timestamp + sequence number

**Возврат в INDEPENDENT:**
1. Администратор вызывает `video:sync-disable`
2. Сервер устанавливает `mode = INDEPENDENT`
3. Сервер отправляет всем `video:sync-disabled`
4. Клиенты возвращаются к независимому управлению

### 6.3 Обработка задержек и рассинхронизации

```typescript
// Клиентская логика
const SYNC_THRESHOLD = 0.5; // секунды
const CHECK_INTERVAL = 2000; // мс

setInterval(() => {
  if (syncMode === 'synchronized') {
    const serverTime = getServerTime();
    const localTime = videoPlayer.getCurrentTime();
    const diff = Math.abs(serverTime - localTime);
    
    if (diff > SYNC_THRESHOLD) {
      videoPlayer.seekTo(serverTime);
    }
  }
}, CHECK_INTERVAL);
```

## 7. Интерактивная доска - детальная архитектура

### 7.1 Объектная модель

```typescript
interface BoardObject {
  id: string;
  type: 'path' | 'rectangle' | 'circle' | 'line' | 'arrow' | 
        'text' | 'image' | 'sticky' | 'formula';
  x: number;
  y: number;
  width?: number;
  height?: number;
  rotation?: number;
  style: {
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    opacity?: number;
  };
  data: any; // специфичные для типа данные
  videoTimestamp?: number;
  layerIndex: number;
  locked?: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

// Примеры type-specific data
PathData {
  points: { x: number, y: number }[];
}

TextData {
  content: string;
  fontSize: number;
  fontFamily: string;
  color: string;
}

ImageData {
  url: string;
  originalWidth: number;
  originalHeight: number;
}
```

### 7.2 Операции

```typescript
// Create
POST /api/boards/:boardId/objects
{ object: BoardObject }

// Update
PATCH /api/boards/:boardId/objects/:objectId
{ changes: Partial<BoardObject> }

// Delete
DELETE /api/boards/:boardId/objects/:objectId

// Bulk operations
POST /api/boards/:boardId/objects/bulk-update
{ operations: Operation[] }
```

### 7.3 Real-time синхронизация

```typescript
// Operational Transformation (упрощённый подход)
interface BoardOperation {
  type: 'create' | 'update' | 'delete' | 'move';
  objectId: string;
  data: any;
  userId: string;
  timestamp: number;
  sequenceNumber: number;
}

// Клиент отправляет операцию
socket.emit('board:operation', operation);

// Сервер валидирует и транслирует
socket.broadcast.to(roomId).emit('board:operation', operation);

// Клиент применяет операцию
applyOperation(operation);
```

### 7.4 Collaborative cursors

```typescript
// Каждый клиент отправляет позицию курсора (throttled)
const throttledCursorUpdate = throttle((x, y) => {
  socket.emit('board:cursor-move', { x, y });
}, 50);

// Другие видят курсоры
socket.on('board:cursor-move', ({ userId, x, y }) => {
  renderCursor(userId, x, y);
});
```

## 8. Голосовая связь - mediasoup архитектура

### 8.1 Компоненты

```
┌─────────────┐
│   Client 1  │──┐
└─────────────┘  │
                 │    ┌──────────────────┐
┌─────────────┐  ├───→│  mediasoup SFU   │
│   Client 2  │──┤    │   (NestJS)       │
└─────────────┘  │    └──────────────────┘
                 │
┌─────────────┐  │
│   Client 3  │──┘
└─────────────┘
```

### 8.2 Поток подключения

1. Клиент подключается к WebSocket
2. Клиент запрашивает `voice:join-room { roomId }`
3. Сервер создаёт/получает mediasoup Transport
4. Сервер возвращает RTP capabilities
5. Клиент создаёт Device и загружает capabilities
6. Клиент создаёт WebRTC Producer (отправка аудио)
7. Сервер создаёт Consumer для каждого существующего Producer
8. Клиент получает аудио от других участников

### 8.3 Voice Activity Detection (VAD)

```typescript
// На клиенте через Web Audio API
const audioContext = new AudioContext();
const analyser = audioContext.createAnalyser();
const microphone = audioContext.createMediaStreamSource(stream);
microphone.connect(analyser);

function detectVoiceActivity() {
  const dataArray = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(dataArray);
  const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
  
  const isSpeaking = average > THRESHOLD;
  if (isSpeaking !== previousState) {
    socket.emit('voice:speaking', { isSpeaking });
  }
}
```

## 9. AI-интеграция

### 9.1 AI Gateway архитектура

```typescript
// Абстракция провайдера
interface AIProvider {
  name: string;
  chat(messages: Message[], model: string): Promise<string>;
  streamChat(messages: Message[], model: string): AsyncIterable<string>;
}

// Реализации
class OpenRouterProvider implements AIProvider { ... }
class OpenAIProvider implements AIProvider { ... }
class AnthropicProvider implements AIProvider { ... }

// Фабрика
class AIService {
  private providers: Map<string, AIProvider>;
  
  async complete(
    prompt: string, 
    options: { provider?: string, model?: string }
  ): Promise<string> {
    const provider = this.providers.get(options.provider || 'default');
    return provider.chat([{ role: 'user', content: prompt }], options.model);
  }
}
```

### 9.2 AI-функции

#### Поиск видеоматериалов

```typescript
async findEducationalVideos(query: string): Promise<Video[]> {
  // 1. AI понимает намерение
  const intent = await ai.complete(`
    User wants to learn: "${query}"
    Extract: topic, level, keywords, prerequisites
  `);
  
  // 2. Поиск через адаптеры источников
  const results = await Promise.all([
    youtubeAdapter.search(intent.keywords),
    vimeoAdapter.search(intent.keywords),
    // ...
  ]);
  
  // 3. AI анализирует метаданные и ранжирует
  const ranked = await ai.complete(`
    Rank these videos for learning "${query}":
    ${JSON.stringify(results)}
    Consider: relevance, quality indicators, prerequisites match
  `);
  
  return ranked;
}
```

#### Генерация курса

```typescript
async generateCourse(topic: string): Promise<Course> {
  const structure = await ai.complete(`
    Create a structured learning path for: "${topic}"
    Output JSON:
    {
      "title": "",
      "description": "",
      "lessons": [
        { "title": "", "description": "", "topics": [] }
      ]
    }
  `);
  
  // Сохранение в БД
  const course = await db.insert(courses).values({
    title: structure.title,
    description: structure.description,
    is_ai_generated: true
  });
  
  // Для каждого урока - поиск материалов
  for (const lesson of structure.lessons) {
    const videos = await this.findEducationalVideos(lesson.topics.join(' '));
    await db.insert(lessons).values({
      course_id: course.id,
      title: lesson.title,
      video_id: videos[0]?.id
    });
  }
  
  return course;
}
```

#### Анализ видео

```typescript
async analyzeVideo(videoId: string): Promise<VideoAnalysis> {
  const video = await db.query.videos.findFirst({ 
    where: eq(videos.id, videoId) 
  });
  
  // Собираем доступные данные
  const subtitles = await videoAdapter.getSubtitles(video.external_id);
  
  const analysis = await ai.complete(`
    Analyze educational content:
    Title: ${video.title}
    Description: ${video.description}
    Subtitles: ${subtitles?.slice(0, 5000)} // лимит токенов
    
    Extract:
    - Main topics covered
    - Difficulty level
    - Prerequisites
    - Key learning outcomes
    - Best for (audience)
  `);
  
  // Сохранение в metadata
  await db.update(videos)
    .set({ metadata: { ...video.metadata, ai_analysis: analysis } })
    .where(eq(videos.id, videoId));
  
  return analysis;
}
```

## 10. Безопасность

### 10.1 Аутентификация

```typescript
// JWT Strategy
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  async validate(payload: JwtPayload) {
    // Проверка токена в Redis blacklist (для отзыва)
    const isBlacklisted = await redis.get(`blacklist:${payload.jti}`);
    if (isBlacklisted) throw new UnauthorizedException();
    
    return { userId: payload.sub, role: payload.role };
  }
}

// Refresh Token
async refresh(refreshToken: string) {
  const payload = jwt.verify(refreshToken, REFRESH_SECRET);
  
  // Проверка в БД (одноразовый refresh token)
  const storedToken = await db.query.refreshTokens.findFirst({
    where: and(
      eq(refreshTokens.user_id, payload.sub),
      eq(refreshTokens.token, refreshToken)
    )
  });
  
  if (!storedToken) throw new UnauthorizedException();
  
  // Удаляем старый, создаём новый
  await db.delete(refreshTokens).where(eq(refreshTokens.id, storedToken.id));
  
  return this.generateTokenPair(payload.sub);
}
```

### 10.2 Авторизация (Guards)

```typescript
@Injectable()
export class RoomAccessGuard implements CanActivate {
  async canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const roomId = request.params.roomId;
    
    // Проверка участия в комнате
    const participant = await db.query.roomParticipants.findFirst({
      where: and(
        eq(roomParticipants.room_id, roomId),
        eq(roomParticipants.user_id, user.userId)
      )
    });
    
    return !!participant;
  }
}

@Injectable()
export class RoomAdminGuard implements CanActivate {
  async canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const roomId = request.params.roomId;
    
    const participant = await db.query.roomParticipants.findFirst({
      where: and(
        eq(roomParticipants.room_id, roomId),
        eq(roomParticipants.user_id, user.userId)
      )
    });
    
    return participant && ['owner', 'admin'].includes(participant.role);
  }
}
```

### 10.3 WebSocket аутентификация

```typescript
@WebSocketGateway()
export class RoomsGateway {
  @UseGuards(WsJwtGuard)
  handleConnection(client: Socket) {
    // JWT в handshake auth
    const token = client.handshake.auth.token;
    const payload = jwt.verify(token, JWT_SECRET);
    client.data.userId = payload.sub;
  }
  
  @SubscribeMessage('video:pause-all')
  async handlePauseAll(client: Socket, data: { roomId: string }) {
    // Проверка прав администратора
    const isAdmin = await this.checkRoomAdmin(
      client.data.userId, 
      data.roomId
    );
    
    if (!isAdmin) {
      return { error: 'Insufficient permissions' };
    }
    
    // Транслируем событие
    this.server.to(data.roomId).emit('video:pause');
  }
}
```

### 10.4 Rate Limiting

```typescript
// REST API
@UseGuards(ThrottlerGuard)
@Throttle(10, 60) // 10 запросов в минуту
@Post('login')
async login() { ... }

// WebSocket
@WebSocketGateway()
export class ChatGateway {
  private rateLimiter = new Map<string, number[]>();
  
  @SubscribeMessage('chat:send-message')
  async handleMessage(client: Socket, data: any) {
    const userId = client.data.userId;
    const now = Date.now();
    
    // Проверка: не более 5 сообщений в 10 секунд
    const timestamps = this.rateLimiter.get(userId) || [];
    const recentTimestamps = timestamps.filter(t => now - t < 10000);
    
    if (recentTimestamps.length >= 5) {
      return { error: 'Rate limit exceeded' };
    }
    
    recentTimestamps.push(now);
    this.rateLimiter.set(userId, recentTimestamps);
    
    // Обработка сообщения
  }
}
```

### 10.5 Файловая безопасность

```typescript
@Post('upload')
@UseInterceptors(FileInterceptor('file'))
async uploadFile(@UploadedFile() file: Express.Multer.File) {
  // Проверка MIME-типа
  const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
  if (!allowedTypes.includes(file.mimetype)) {
    throw new BadRequestException('Invalid file type');
  }
  
  // Проверка размера
  const maxSize = 10 * 1024 * 1024; // 10 MB
  if (file.size > maxSize) {
    throw new BadRequestException('File too large');
  }
  
  // Проверка содержимого (magic bytes)
  const fileType = await FileType.fromBuffer(file.buffer);
  if (fileType.mime !== file.mimetype) {
    throw new BadRequestException('File type mismatch');
  }
  
  // Загрузка в MinIO
  const filename = `${uuid()}-${file.originalname}`;
  await minioClient.putObject('uploads', filename, file.buffer);
  
  return { url: `/files/${filename}` };
}
```

## 11. Инфраструктура и DevOps

### 11.1 Docker Compose

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: learning_platform
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  minio:
    image: bitnamilegacy/minio:2025.7.23-debian-12-r5
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    ports:
      - "9000:9000"
      - "9001:9001"
    volumes:
      - minio_data:/bitnami/minio/data

  mediasoup:
    build: ./mediasoup
    ports:
      - "3001:3001"
      - "40000-40099:40000-40099/udp"
      - "40000-40099:40000-40099/tcp"
    environment:
      MEDIASOUP_LISTEN_IP: 0.0.0.0
      MEDIASOUP_ANNOUNCED_IP: 127.0.0.1

  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://user:password@postgres:5432/learning_platform
      REDIS_URL: redis://redis:6379
      MINIO_ENDPOINT: minio
      MINIO_PORT: 9000
    depends_on:
      - postgres
      - redis
      - minio

  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
    environment:
      VITE_API_URL: http://localhost:3000
      VITE_WS_URL: ws://localhost:3000

volumes:
  postgres_data:
  redis_data:
  minio_data:
```

### 11.2 Environment Variables

```bash
# Backend .env
DATABASE_URL=postgresql://user:password@localhost:5432/learning_platform
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=uploads

# AI
AI_PROVIDER=openrouter
AI_API_KEY=your-api-key
AI_DEFAULT_MODEL=anthropic/claude-3-sonnet

# mediasoup
MEDIASOUP_LISTEN_IP=0.0.0.0
MEDIASOUP_ANNOUNCED_IP=127.0.0.1
MEDIASOUP_MIN_PORT=40000
MEDIASOUP_MAX_PORT=40099

# Email (для восстановления пароля)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Frontend .env
VITE_API_URL=http://localhost:3000
VITE_WS_URL=ws://localhost:3000
```

## 12. Тестирование

### 12.1 Backend Tests

```typescript
// Unit tests (Vitest)
describe('AuthService', () => {
  it('should hash password correctly', async () => {
    const password = 'test123';
    const hash = await authService.hashPassword(password);
    expect(hash).not.toBe(password);
    expect(await authService.verifyPassword(password, hash)).toBe(true);
  });
});

// Integration tests
describe('RoomsController', () => {
  it('should create room and assign owner', async () => {
    const user = await createTestUser();
    const token = generateToken(user.id);
    
    const response = await request(app.getHttpServer())
      .post('/api/rooms')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Test Room', type: 'private' })
      .expect(201);
    
    expect(response.body.name).toBe('Test Room');
    
    // Проверка в БД
    const participant = await db.query.roomParticipants.findFirst({
      where: and(
        eq(roomParticipants.room_id, response.body.id),
        eq(roomParticipants.user_id, user.id)
      )
    });
    
    expect(participant.role).toBe('owner');
  });
});

// WebSocket tests
describe('VideoSyncGateway', () => {
  it('should synchronize video for all participants', async () => {
    const admin = await createTestUser();
    const user1 = await createTestUser();
    const user2 = await createTestUser();
    const room = await createTestRoom(admin.id);
    
    await addParticipant(room.id, user1.id, 'participant');
    await addParticipant(room.id, user2.id, 'participant');
    
    const adminSocket = await connectSocket(admin.id);
    const user1Socket = await connectSocket(user1.id);
    const user2Socket = await connectSocket(user2.id);
    
    await adminSocket.emit('room:join', { roomId: room.id });
    await user1Socket.emit('room:join', { roomId: room.id });
    await user2Socket.emit('room:join', { roomId: room.id });
    
    // Admin собирает всех на 30-й секунде
    const seekPromise1 = waitForEvent(user1Socket, 'video:seek-to');
    const seekPromise2 = waitForEvent(user2Socket, 'video:seek-to');
    
    await adminSocket.emit('video:gather-all', { time: 30 });
    
    const [seek1, seek2] = await Promise.all([seekPromise1, seekPromise2]);
    
    expect(seek1.time).toBe(30);
    expect(seek2.time).toBe(30);
  });
});
```

### 12.2 Frontend Tests

```typescript
// Component tests (Vitest + Testing Library)
describe('VideoPlayer', () => {
  it('should pause when sync pause event received', async () => {
    const mockSocket = createMockSocket();
    const { getByRole } = render(<VideoPlayer socket={mockSocket} />);
    
    const video = getByRole('video');
    
    // Симуляция события от сервера
    act(() => {
      mockSocket.emit('video:pause');
    });
    
    await waitFor(() => {
      expect(video.paused).toBe(true);
    });
  });
});

// E2E tests (Playwright)
test('full room workflow', async ({ page, context }) => {
  // Пользователь 1
  await page.goto('http://localhost:5173');
  await page.fill('[name="email"]', 'user1@test.com');
  await page.fill('[name="password"]', 'password123');
  await page.click('button[type="submit"]');
  
  // Создание комнаты
  await page.click('text=Create Room');
  await page.fill('[name="roomName"]', 'Math Study Group');
  await page.click('button:has-text("Create")');
  
  // Получение invite link
  const inviteLink = await page.locator('[data-testid="invite-link"]').innerText();
  
  // Пользователь 2 в новой вкладке
  const page2 = await context.newPage();
  await page2.goto(inviteLink);
  await page2.fill('[name="email"]', 'user2@test.com');
  await page2.fill('[name="password"]', 'password123');
  await page2.click('button[type="submit"]');
  
  // Проверка, что оба пользователя видят друг друга
  await expect(page.locator('text=user2@test.com')).toBeVisible();
  await expect(page2.locator('text=user1@test.com')).toBeVisible();
  
  // User1 добавляет видео
  await page.click('[data-testid="add-video"]');
  await page.fill('[name="videoUrl"]', 'https://youtube.com/watch?v=test');
  await page.click('button:has-text("Add")');
  
  // User2 видит видео
  await expect(page2.locator('[data-testid="video-player"]')).toBeVisible();
  
  // User1 собирает всех на 10-й секунде
  await page.click('[data-testid="video-controls-admin"]');
  await page.click('text=Gather All');
  await page.fill('[name="timestamp"]', '10');
  await page.click('button:has-text("Confirm")');
  
  // Проверка синхронизации
  const currentTime1 = await page.evaluate(() => {
    const video = document.querySelector('video');
    return video?.currentTime;
  });
  
  const currentTime2 = await page2.evaluate(() => {
    const video = document.querySelector('video');
    return video?.currentTime;
  });
  
  expect(Math.abs(currentTime1 - currentTime2)).toBeLessThan(0.5);
});
```

## 13. Производительность и масштабирование

### 13.1 Кэширование (Redis)

```typescript
// Кэширование метаданных видео
async getVideoMetadata(externalId: string, source: string) {
  const cacheKey = `video:${source}:${externalId}`;
  const cached = await redis.get(cacheKey);
  
  if (cached) {
    return JSON.parse(cached);
  }
  
  const adapter = this.getAdapter(source);
  const metadata = await adapter.getMetadata(externalId);
  
  // Кэширование на 24 часа
  await redis.setex(cacheKey, 86400, JSON.stringify(metadata));
  
  return metadata;
}

// Кэширование списка участников комнаты
async getRoomParticipants(roomId: string) {
  const cacheKey = `room:${roomId}:participants`;
  const cached = await redis.get(cacheKey);
  
  if (cached) {
    return JSON.parse(cached);
  }
  
  const participants = await db.query.roomParticipants.findMany({
    where: eq(roomParticipants.room_id, roomId),
    with: { user: true }
  });
  
  // Кэширование на 5 минут
  await redis.setex(cacheKey, 300, JSON.stringify(participants));
  
  return participants;
}

// Инвалидация кэша
async addParticipant(roomId: string, userId: string) {
  await db.insert(roomParticipants).values({ room_id: roomId, user_id: userId });
  
  // Инвалидация
  await redis.del(`room:${roomId}:participants`);
}
```

### 13.2 Пагинация

```typescript
// Курсорная пагинация для сообщений
async getMessages(chatId: string, cursor?: string, limit = 50) {
  const query = db
    .select()
    .from(messages)
    .where(eq(messages.chat_id, chatId))
    .orderBy(desc(messages.created_at))
    .limit(limit + 1);
  
  if (cursor) {
    query.where(lt(messages.created_at, new Date(cursor)));
  }
  
  const results = await query;
  const hasMore = results.length > limit;
  const items = hasMore ? results.slice(0, -1) : results;
  const nextCursor = hasMore ? items[items.length - 1].created_at.toISOString() : null;
  
  return { items, nextCursor, hasMore };
}
```

### 13.3 Оптимизация WebSocket

```typescript
// Throttling обновлений курсора на доске
const cursorUpdates = new Map<string, NodeJS.Timeout>();

@SubscribeMessage('board:cursor-move')
handleCursorMove(client: Socket, data: { x: number, y: number }) {
  const userId = client.data.userId;
  
  // Debounce: отправляем не чаще 1 раза в 50ms
  if (cursorUpdates.has(userId)) {
    clearTimeout(cursorUpdates.get(userId));
  }
  
  const timeout = setTimeout(() => {
    client.broadcast.to(data.boardId).emit('board:cursor-move', {
      userId,
      x: data.x,
      y: data.y
    });
    cursorUpdates.delete(userId);
  }, 50);
  
  cursorUpdates.set(userId, timeout);
}
```

### 13.4 Horizontal Scaling

```typescript
// Socket.IO Redis Adapter для нескольких серверов
import { createAdapter } from '@socket.io/redis-adapter';

const pubClient = createClient({ url: REDIS_URL });
const subClient = pubClient.duplicate();

await Promise.all([pubClient.connect(), subClient.connect()]);

io.adapter(createAdapter(pubClient, subClient));

// Теперь события транслируются между всеми серверными инстансами
```

## 14. Мониторинг и логирование

```typescript
// Winston logger
import winston from 'winston';

export const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Логирование WebSocket событий
@SubscribeMessage('video:sync-enable')
async handleSyncEnable(client: Socket, data: any) {
  logger.info('Video sync enabled', {
    userId: client.data.userId,
    roomId: data.roomId,
    timestamp: data.time
  });
  
  // ...
}

// Мониторинг производительности
import { performance } from 'perf_hooks';

async function measureAsync<T>(label: string, fn: () => Promise<T>): Promise<T> {
  const start = performance.now();
  try {
    return await fn();
  } finally {
    const duration = performance.now() - start;
    logger.info(`Performance: ${label}`, { duration });
  }
}
```

## 15. Технические риски и решения

### Риск 1: Сложность синхронизации видео
**Проблема:** Задержки сети, рассинхронизация плееров
**Решение:** 
- Сервер как единственный источник истины
- Периодическая проверка на клиенте (каждые 2 сек)
- Threshold 0.5 сек для корректировки
- Обработка повторного подключения

### Риск 2: Производительность доски при многих объектах
**Проблема:** Тысячи объектов замедляют рендеринг
**Решение:**
- Canvas-based rendering (быстрее DOM)
- Spatial indexing для viewport culling
- Виртуализация (рендерим только видимые объекты)
- Throttling WebSocket обновлений

### Риск 3: Масштабирование голосовой связи
**Проблема:** WebRTC требует много ресурсов
**Решение:**
- mediasoup SFU (эффективнее mesh)
- Ограничение максимального количества участников (20-30)
- Мониторинг CPU/bandwidth
- Graceful degradation (уменьшение quality при нагрузке)

### Риск 4: Стоимость AI
**Проблема:** Частые запросы к AI дорогие
**Решение:**
- Кэширование результатов анализа видео
- Rate limiting на пользователя
- Очередь запросов через BullMQ
- Поддержка бесплатных моделей
- Опциональные AI-функции

### Риск 5: Ограничения видеоплатформ
**Проблема:** Не все платформы разрешают программное управление
**Решение:**
- Явная документация ограничений
- Fallback на ручное управление
- Проверка capabilities для каждого источника
- Уведомления пользователю о недоступных функциях

## 16. План разработки (Этапы)

### Этап 1: Базовая инфраструктура (2-3 дня)
- ✅ Создание репозиториев frontend/backend
- ✅ Настройка Docker Compose (PostgreSQL, Redis, MinIO)
- ✅ Настройка Drizzle ORM + миграции
- ✅ Базовая структура NestJS модулей
- ✅ Базовая структура React приложения
- ✅ OpenAPI/Swagger setup

### Этап 2: Аутентификация и пользователи (2-3 дня)
- ✅ Auth Module (регистрация, логин, JWT)
- ✅ Users & Profiles Module
- ✅ Frontend: страницы auth, профиль
- ✅ Тесты аутентификации

### Этап 3: Комнаты и базовый WebSocket (3-4 дня)
- ✅ Rooms Module (CRUD, участники, права)
- ✅ WebSocket Gateway setup
- ✅ Room events (join, leave, participants)
- ✅ Frontend: создание/просмотр комнат, рабочее пространство
- ✅ Тесты комнат

### Этап 4: Видео и синхронизация (4-5 дней)
- ✅ Video Module (адаптеры источников)
- ✅ Video Sync Module (логика синхронизации)
- ✅ Video Sync Gateway (WebSocket события)
- ✅ Frontend: VideoPlayer component, управление синхронизацией
- ✅ Тесты синхронизации

### Этап 5: Голосовая связь (3-4 дня)
- ✅ mediasoup setup в Docker
- ✅ Voice Module (WebRTC signaling)
- ✅ Frontend: VoicePanel component
- ✅ Voice Activity Detection
- ✅ Тесты голосовой связи

### Этап 6: Интерактивная доска (5-6 дней)
- ✅ Board Module (объекты, страницы)
- ✅ Board Gateway (real-time events)
- ✅ Frontend: Board component (Canvas rendering)
- ✅ Инструменты рисования
- ✅ Collaborative cursors
- ✅ Привязка к таймкодам
- ✅ Тесты доски

### Этап 7: Чат и сообщения (2-3 дня)
- ✅ Chat Module (личные, групповые, комнат)
- ✅ Chat Gateway
- ✅ Frontend: Chat component
- ✅ Привязка к таймкодам
- ✅ Реакции, ответы
- ✅ Тесты чата

### Этап 8: Друзья и уведомления (2 дня)
- ✅ Friends Module
- ✅ Notifications Module + Gateway
- ✅ Frontend: друзья, уведомления
- ✅ Тесты

### Этап 9: Курсы и уроки (3 дня)
- ✅ Courses & Lessons Module
- ✅ Frontend: создание/редактирование курсов
- ✅ Прогресс пользователя
- ✅ Тесты

### Этап 10: Файлы и хранилище (2 дня)
- ✅ Files Module (MinIO integration)
- ✅ Загрузка аватаров, вложений
- ✅ Frontend: file upload components
- ✅ Тесты

### Этап 11: AI-интеграция (4-5 дней)
- ✅ AI Module (Gateway, провайдеры)
- ✅ Поиск видеоматериалов
- ✅ Генерация курсов
- ✅ Анализ видео
- ✅ Frontend: AI search, course generation
- ✅ Тесты

### Этап 12: Интернационализация (1-2 дня)
- ✅ i18next setup
- ✅ Перевод всех строк интерфейса (ru, en)
- ✅ Переключатель языка

### Этап 13: Полировка и UX (2-3 дня)
- ✅ Доработка дизайна
- ✅ Светлая/тёмная темы
- ✅ Адаптивный интерфейс
- ✅ Анимации и transitions
- ✅ Accessibility

### Этап 14: E2E тесты и документация (2-3 дня)
- ✅ Playwright E2E тесты
- ✅ DEVELOPMENT.md
- ✅ API.md
- ✅ DATABASE.md
- ✅ Обновление README

### Этап 15: Деплой и финальные тесты (1-2 дня)
- ✅ Production Docker Compose
- ✅ Environment configuration
- ✅ Smoke tests
- ✅ Performance testing

**Общая оценка: 40-50 дней разработки**

## 17. Следующие шаги

После утверждения этого архитектурного плана:

1. Создам структуру обоих репозиториев
2. Настрою Docker Compose с инфраструктурой
3. Создам базовые схемы БД и миграции
4. Реализую модули последовательно согласно плану
5. После каждого этапа - тестирование и демонстрация работающей функциональности

Готов ответить на вопросы и приступить к реализации.
