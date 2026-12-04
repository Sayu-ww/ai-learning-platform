import { apiClient } from '@shared/api';
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  CurrentUserResponse,
  Profile,
  UpdateProfileRequest,
  GuestEntryRequest,
  LinkGuestAccountRequest,
} from '../type/auth.type';

export const authApi = {
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/register', data);
    return response.data;
  },

  guestEntry: async (data: GuestEntryRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/guest-entry', data);
    return response.data;
  },

  linkGuest: async (data: LinkGuestAccountRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/link-guest', data);
    return response.data;
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/login', data);
    return response.data;
  },

  refresh: async (refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> => {
    const response = await apiClient.post('/auth/refresh', { refreshToken });
    return response.data;
  },

  logout: async (refreshToken: string): Promise<void> => {
    await apiClient.post('/auth/logout', { refreshToken });
  },

  getCurrentUser: async (): Promise<CurrentUserResponse> => {
    const response = await apiClient.get('/users/me');
    return response.data;
  },

  updateProfile: async (data: Partial<UpdateProfileRequest>): Promise<Profile> => {
    const response = await apiClient.put('/users/me/profile', data);
    return response.data;
  },
};
