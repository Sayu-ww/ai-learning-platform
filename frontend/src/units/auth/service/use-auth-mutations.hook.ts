import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/auth.api';
import type {
  GuestEntryRequest,
  LinkGuestAccountRequest,
  LoginRequest,
  RegisterRequest,
} from '../type/auth.type';
import { useAuthStore } from './store/auth.store';

export const useLogin = () => {
  const setTokens = useAuthStore((state) => state.setTokens);
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: (data: LoginRequest) => authApi.login(data),
    onSuccess: (response) => {
      setTokens(response.accessToken, response.refreshToken);
      setUser(response.user);
    },
  });
};

export const useRegister = () => {
  const setTokens = useAuthStore((state) => state.setTokens);
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: (data: RegisterRequest) => authApi.register(data),
    onSuccess: (response) => {
      setTokens(response.accessToken, response.refreshToken);
      setUser(response.user);
    },
  });
};

export const useGuestEntry = () => {
  const setTokens = useAuthStore((state) => state.setTokens);
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: (data: GuestEntryRequest) => authApi.guestEntry(data),
    onSuccess: (response) => {
      setTokens(response.accessToken, response.refreshToken);
      setUser(response.user);
    },
  });
};

export const useLinkGuestAccount = () => {
  const queryClient = useQueryClient();
  const setTokens = useAuthStore((state) => state.setTokens);
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: (data: LinkGuestAccountRequest) => authApi.linkGuest(data),
    onSuccess: (response) => {
      setTokens(response.accessToken, response.refreshToken);
      setUser(response.user);
      void queryClient.invalidateQueries({ queryKey: ['current-user'] });
    },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const logout = useAuthStore((state) => state.logout);

  return useMutation({
    mutationFn: () => {
      if (!refreshToken) {
        return Promise.resolve();
      }
      return authApi.logout(refreshToken);
    },
    onSettled: () => {
      logout();
      queryClient.clear();
    },
  });
};
