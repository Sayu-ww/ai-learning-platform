# LearnTogether desktop client

The desktop client wraps the existing React Router frontend in Electron. The NestJS backend remains a separate service; the installer does not bundle PostgreSQL, Redis, MinIO, or backend secrets.

## Development

Run the backend in one terminal:

```bash
pnpm dev:backend
```

Run the Vite frontend and Electron shell in another:

```bash
pnpm desktop:dev
```

The Electron window loads `http://localhost:5173` in development. It uses the same Vite proxy and local backend defaults as the browser application.

If PostgreSQL, Redis, MinIO, and the backend are already running with `docker compose up -d`, keep them running and start only `pnpm desktop:dev` on the host. The Compose backend must allow `http://localhost:5173` through `CORS_ORIGINS`; the repository compose file includes this development origin.

## Production API configuration

Before creating an installer, configure the frontend build environment:

```env
VITE_API_URL=https://your-api.example/api
VITE_WS_URL=https://your-api.example
```

Set these in `frontend/.env` or the build environment. The values are public service URLs, not secrets. Never put API keys, JWT signing secrets, or provider administrative keys in `VITE_*` variables.

The backend must permit both the web frontend and the packaged app origin. Configure `CORS_ORIGINS` as a comma-separated list in `backend/.env`; `app://desktop` is added by default and can be changed with `DESKTOP_APP_ORIGIN`.

```env
FRONTEND_URL=https://your-web.example
CORS_ORIGINS=https://your-web.example
DESKTOP_APP_ORIGIN=app://desktop
```

The HTTP API and Socket.IO gateways use the same allowlist. If the deployed service has a reverse proxy, TLS termination, or a different API and WebSocket host, configure the matching public URLs before building the desktop client.

## Build and package

```bash
pnpm desktop:build   # package for the current host platform
pnpm desktop:dir     # unpacked app directory for smoke checks
pnpm desktop:linux   # Linux AppImage
pnpm desktop:win     # Windows NSIS installer
pnpm desktop:mac     # macOS dmg
```

Artifacts are written to `release/`. Build/sign/notarize each OS package on a supported runner; macOS signing and notarization require Apple credentials. Do not claim a platform is supported until its installer and critical flows have been tested.

## Security notes

- The renderer has context isolation, sandboxing, and Node integration disabled.
- The packaged frontend is served from the restricted `app://desktop` origin; unknown hosts and path traversal are rejected.
- External links open in the system browser only for HTTP(S) and mailto URLs.
- The preload exposes only a non-sensitive desktop marker; it does not expose filesystem, shell, or generic IPC access.
- Packaged microphone permission is limited to the application origin; development also permits the local Vite origin.
- Desktop downloads prompt for a save location; upload selection uses the browser's native file picker.
- The backend is never started implicitly by an installed client.

Personal AI can use a provider configured by the user or the backend-managed model catalog. Company rooms always use the managed backend route: organization administrators choose the allowed models and billing mode, while teachers can disable AI for a room or individual learner. Provider keys stay on the backend, are encrypted at rest, and are never included in the desktop build. Configure `AI_ALLOWED_MODELS`, request limits, and a unique 32-byte `AI_ENCRYPTION_KEY` in `backend/.env`; review and apply the generated database migrations separately.

The personal direct-provider option still connects from the frontend. If that provider enforces browser CORS, allow the packaged origin `app://desktop` there as well as the web origin. Do not put provider credentials into a desktop build.

## Current limitations

- Only Linux development/build packaging is being exercised in this environment; Windows/macOS packaging must be validated on their target runners.
- The client requires a reachable backend and does not provide offline learning.
- Runtime API URL editing, auto-update, application signing, and an in-app first-run company-code screen remain separate product work.
