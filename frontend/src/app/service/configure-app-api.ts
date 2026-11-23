import { configureApiAuth } from '@shared/api';
import { useAuthStore } from '@units/auth';

export function configureAppApi() {
  configureApiAuth({
    getAccessToken: () => useAuthStore.getState().accessToken,
    getRefreshToken: () => useAuthStore.getState().refreshToken,
    setTokens: (accessToken, refreshToken) =>
      useAuthStore.getState().setTokens(accessToken, refreshToken),
    clearSession: () => useAuthStore.getState().logout(),
  });
}
