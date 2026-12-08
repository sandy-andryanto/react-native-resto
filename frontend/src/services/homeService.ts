import { Endpoints } from '@/constants';
import { ApiResult, apiFailure, apiSuccess } from '@/types/api';
import { MenuItem, TableInfo, menuFromJson, tableFromJson, toNumber } from '@/types/menu';
import { apiClient } from './apiClient';

export interface HomeSummary {
  totalSales: number;
  totalOrders: number;
  totalDineIn: number;
  totalTakeAway: number;
  tables: TableInfo[];
  products: MenuItem[];
}

export const homeService = {
  async summary(): Promise<ApiResult<HomeSummary>> {
    const res = await apiClient.get(Endpoints.homeSummary);
    if (!res.success) return apiFailure(res.message, res.statusCode);
    const d = res.data ?? {};
    return apiSuccess({
      totalSales: toNumber(d.total_sales),
      totalOrders: Number(d.total_orders ?? 0),
      totalDineIn: Number(d.total_dine_in ?? 0),
      totalTakeAway: Number(d.total_take_away ?? 0),
      tables: (d.tables ?? []).map(tableFromJson),
      products: (d.products ?? []).map(menuFromJson),
    });
  },
};
