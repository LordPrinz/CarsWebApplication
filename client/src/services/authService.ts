import type { AuthUser, LoginValues, RegisterValues } from '../models/auth';
import { http } from './http';

export const authService = {
  login: (values: LoginValues) =>
    http.post<AuthUser>('/api/account/login', values).then((r) => r.data),

  register: (values: RegisterValues) =>
    http.post<void>('/api/account/register', values).then(() => undefined),

  confirmEmail: (userId: string, token: string) =>
    http.post<void>('/api/account/confirm-email', { userId, token }).then(() => undefined),

  forgotPassword: (email: string) =>
    http.post<void>('/api/account/forgot-password', { email }).then(() => undefined),

  resetPassword: (email: string, token: string, newPassword: string) =>
    http
      .post<void>('/api/account/reset-password', { email, token, newPassword })
      .then(() => undefined),
};
