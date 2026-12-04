export { authApi } from './api/auth.api';
export {
  useGuestEntry,
  useLinkGuestAccount,
  useLogin,
  useLogout,
  useRegister,
} from './service/use-auth-mutations.hook';
export { useAuthSocket } from './service/use-auth-socket.hook';
export { useAuthStore } from './service/store/auth.store';
export { authQueryKeys, useCurrentUserQuery } from './service/query/current-user.query';
export { useUpdateProfileMutation } from './service/mutation/update-profile.mutation';
export type {
  AuthResponse,
  CurrentUserResponse,
  LoginRequest,
  Profile,
  RegisterRequest,
  User,
  UpdateProfileRequest,
  GuestEntryRequest,
  LinkGuestAccountRequest,
} from './type/auth.type';
