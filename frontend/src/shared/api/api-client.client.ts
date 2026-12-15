import axios, { type AxiosError } from 'axios';

const apiClient = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV ? '/api' : 'http://localhost:3000/api'),
  headers: {
    'Content-Type': 'application/json',
  },
});

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface ApiAuthBridge {
  getAccessToken: () => string | null;
  getRefreshToken: () => string | null;
  setTokens: (accessToken: string, refreshToken: string) => void;
  clearSession: () => void;
}

declare module 'axios' {
  interface AxiosRequestConfig {
    _retry?: boolean;
    _skipAuth?: boolean;
  }
}

let authBridge: ApiAuthBridge | null = null;
let refreshRequest: Promise<string> | null = null;

export const configureApiAuth = (bridge: ApiAuthBridge) => {
  authBridge = bridge;
};

apiClient.interceptors.request.use(
  (config) => {
    if (config._skipAuth) {
      return config;
    }

    const token = authBridge?.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: unknown) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;
    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      !authBridge
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    try {
      if (!refreshRequest) {
        const refreshToken = authBridge.getRefreshToken();
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        refreshRequest = apiClient
          .post<AuthTokens>(
            '/auth/refresh',
            { refreshToken },
            { _skipAuth: true },
          )
          .then(({ data }) => {
            authBridge?.setTokens(data.accessToken, data.refreshToken);
            return data.accessToken;
          });
      }

      const accessToken = await refreshRequest;
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      authBridge.clearSession();
      return Promise.reject(refreshError);
    } finally {
      refreshRequest = null;
    }
  },
);

export default apiClient;
