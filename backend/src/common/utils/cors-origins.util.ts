const DEFAULT_FRONTEND_ORIGIN = 'http://localhost:5173';
const DEFAULT_DESKTOP_ORIGIN = 'app://desktop';

export function getCorsOrigins(): string[] {
  const configuredOrigins =
    process.env.CORS_ORIGINS ?? process.env.FRONTEND_URL ?? DEFAULT_FRONTEND_ORIGIN;
  const desktopOrigin = process.env.DESKTOP_APP_ORIGIN ?? DEFAULT_DESKTOP_ORIGIN;
  const origins = configuredOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (desktopOrigin.trim()) origins.push(desktopOrigin.trim());

  return [...new Set(origins)];
}
