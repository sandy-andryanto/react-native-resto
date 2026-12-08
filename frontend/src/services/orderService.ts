import { Endpoints, HISTORY_PAGE_SIZE } from '@/constants';
import { ApiResult, apiFailure, apiSuccess } from '@/types/api';
import { MenuItem, TableInfo, menuFromJson, tableFromJson } from '@/types/menu';
import { CartRow, Order, cartRowFromJson, orderFromJson } from '@/types/order';
import { apiClient } from './apiClient';

export interface SaveOrderPayload {
  order_number: string;
  customer_name: string;
  order_type: 'Dine In' | 'Take Away';
  table_number: string;
  /** 0 = keep open (table stays reserved), 1 = completed */
  status: 0 | 1;
  /** Final bill — the backend stores it as the order total. */
  total_paid: number;
  /** true when the order is being paid; the backend bumps menu ratings on checkout. */
  checkout: boolean;
  cart: { name: string; qty: number; price: number }[];
}

export interface OrderDetail {
  order: Order;
  cart: CartRow[];
  tables: TableInfo[];
  menus: MenuItem[];
}

export const orderService = {
  async pending(): Promise<ApiResult<Order[]>> {
    const res = await apiClient.get(Endpoints.orderPending);
    if (!res.success) return apiFailure(res.message, res.statusCode);
    return apiSuccess((Array.isArray(res.data) ? res.data : []).map(orderFromJson));
  },

  /** Free tables + active menu for the "create order" screen. */
  async items(): Promise<ApiResult<{ tables: TableInfo[]; menus: MenuItem[] }>> {
    const res = await apiClient.get(Endpoints.orderItems);
    if (!res.success) return apiFailure(res.message, res.statusCode);
    return apiSuccess({
      tables: (res.data?.tables ?? []).map(tableFromJson),
      menus: (res.data?.menus ?? []).map(menuFromJson),
    });
  },

  async detail(id: string | number): Promise<ApiResult<OrderDetail>> {
    const res = await apiClient.get(Endpoints.orderDetail(id));
    if (!res.success) return apiFailure(res.message, res.statusCode);
    const d = res.data ?? {};
    return apiSuccess({
      order: orderFromJson(d.order),
      cart: (d.cart ?? []).map(cartRowFromJson),
      tables: (d.tables ?? []).map(tableFromJson),
      menus: (d.menus ?? d.additional ?? []).map(menuFromJson),
    });
  },

  async save(payload: SaveOrderPayload): Promise<ApiResult<void>> {
    const res = await apiClient.post(Endpoints.orderSave, { body: payload });
    return res.success
      ? apiSuccess(undefined, res.message)
      : apiFailure(res.message, res.statusCode);
  },
};

export const historyService = {
  async list(params: { page: number; search?: string }): Promise<ApiResult<Order[]>> {
    const res = await apiClient.get(Endpoints.historyList, {
      query: { page: params.page, limit: HISTORY_PAGE_SIZE, search: params.search?.trim() || undefined },
    });
    if (!res.success) return apiFailure(res.message, res.statusCode);
    return apiSuccess((Array.isArray(res.data) ? res.data : []).map(orderFromJson));
  },

  async detail(id: string | number): Promise<ApiResult<{ order: Order; cart: CartRow[] }>> {
    const res = await apiClient.get(`/history/detail/${encodeURIComponent(String(id))}`);
    if (!res.success) return apiFailure(res.message, res.statusCode);
    return apiSuccess({
      order: orderFromJson(res.data?.order),
      cart: (res.data?.cart ?? []).map(cartRowFromJson),
    });
  },
};
