import { afterEach, describe, expect, it, vi } from 'vitest';
import { getCorsOrigins } from './cors-origins.util';

describe('getCorsOrigins', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('parses configured origins and includes the desktop origin once', () => {
    vi.stubEnv('CORS_ORIGINS', ' https://web.example, https://admin.example, ');
    vi.stubEnv('DESKTOP_APP_ORIGIN', 'app://desktop');

    expect(getCorsOrigins()).toEqual([
      'https://web.example',
      'https://admin.example',
      'app://desktop',
    ]);
  });
});
