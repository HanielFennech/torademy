export type UserRole = 'admin' | 'public_user';

export interface User {
  id: string;
  email: string;
  name: string;
  roles: UserRole[];
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}