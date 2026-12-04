export interface User {
  id: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  isGuest?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Profile {
  id: string;
  userId: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  language: 'en' | 'ru';
}

export interface UpdateProfileRequest {
  displayName?: string;
  avatarUrl?: string;
  bio?: string;
  language?: 'en' | 'ru';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  displayName: string;
}

export interface GuestEntryRequest {
  code: string;
  displayName: string;
}

export interface LinkGuestAccountRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  profile: Profile;
  accessToken: string;
  refreshToken: string;
  membership?: {
    status: 'pending' | 'active';
    organization: { id: string; name: string };
    branch: { id: string; name: string };
  };
}

export interface CurrentUserResponse {
  user: User;
  profile: Profile;
}
