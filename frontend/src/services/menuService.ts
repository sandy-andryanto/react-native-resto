import { Endpoints } from '@/constants';
import { ApiResult, apiFailure, apiSuccess } from '@/types/api';
import { MenuItem, menuFromJson } from '@/types/menu';
import { apiClient } from './apiClient';

export const menuService = {
  /** The backend caps `limit` at 1000; the menu is small, so load it in one go and filter locally. */
  async list(): Promise<ApiResult<MenuItem[]>> {
    const res = await apiClient.get(Endpoints.menuList, { query: { page: 1, limit: 1000 } });
    if (!res.success) return apiFailure(res.message, res.statusCode);
    return apiSuccess((Array.isArray(res.data) ? res.data : []).map(menuFromJson));
  },
};
