import { Endpoints } from '@/constants';
import { ApiResult, apiFailure, apiSuccess } from '@/types/api';
import { User, userFromJson } from '@/types/user';
import { apiClient } from './apiClient';
import { storage } from './storage';

export const authService = {
  /** Backend answers with the user fields and `token` side by side (no nested `user`). */
  async login(email: string, password: string): Promise<ApiResult<User>> {
    const res = await apiClient.post(Endpoints.login, { auth: false, body: { email, password } });
    if (!res.success) return apiFailure(res.message, res.statusCode);

    const token = res.data?.token;
    if (!token) return apiFailure('Unexpected response from server.');

    const user = userFromJson(res.data);
    await storage.saveToken(token);
    await storage.saveUser(user);
    return apiSuccess(user);
  },

  async forgot(email: string): Promise<ApiResult<{ token: string; message: string }>> {
    const res = await apiClient.post(Endpoints.forgot, { auth: false, body: { email } });
    if (!res.success) return apiFailure(res.message, res.statusCode);
    return apiSuccess(
      { token: String(res.data?.token ?? ''), message: String(res.data?.message ?? '') },
      res.message,
    );
  },

  async reset(
    token: string,
    input: { email: string; password: string; confirmPassword: string },
  ): Promise<ApiResult<void>> {
    const res = await apiClient.post(Endpoints.reset(token), {
      auth: false,
      body: { email: input.email, password: input.password, confirmPassword: input.confirmPassword },
    });
    return res.success
      ? apiSuccess(undefined, res.message ?? 'Your password has been reset!')
      : apiFailure(res.message, res.statusCode);
  },

  async logout() {
    await storage.clearAll();
  },
};
