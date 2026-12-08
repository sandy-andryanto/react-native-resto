import { Endpoints } from '@/constants';
import { ApiResult, apiFailure, apiSuccess } from '@/types/api';
import { User, userFromJson } from '@/types/user';
import { apiClient } from './apiClient';
import { storage } from './storage';

export const profileService = {
  async getProfile(): Promise<ApiResult<User>> {
    const res = await apiClient.get(Endpoints.profile);
    if (!res.success) return apiFailure(res.message, res.statusCode);
    const user = userFromJson(res.data);
    await storage.saveUser(user);
    return apiSuccess(user);
  },

  /** Backend field names: name, email, phone, gender, address. */
  async update(input: {
    name: string;
    email: string;
    phone: string;
    gender: string;
    address: string;
  }): Promise<ApiResult<User>> {
    const res = await apiClient.post(Endpoints.profileUpdate, {
      body: { ...input, gender: input.gender.toLowerCase() },
    });
    if (!res.success) return apiFailure(res.message, res.statusCode);

    const fresh = await this.getProfile();
    if (!fresh.success) return apiFailure(fresh.message, fresh.statusCode);
    return apiSuccess(fresh.data, res.message ?? 'Your profile has been changed');
  },

  async changePassword(input: {
    currentPassword: string;
    password: string;
    confirmPassword: string;
  }): Promise<ApiResult<void>> {
    const res = await apiClient.post(Endpoints.profilePassword, { body: input });
    return res.success
      ? apiSuccess(undefined, res.message ?? 'Your current password has been changed!!')
      : apiFailure(res.message, res.statusCode);
  },
};
