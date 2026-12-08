import { toNumber } from './menu';

export type OrderType = 'Dine In' | 'Take Away';

export interface Order {
  id: number;
  orderNumber: string;
  tableNumber: string;
  orderType: string;
  customerName: string;
  cashierName: string;
  totalItem: number;
  totalPaid: number;
  status: number; // 0 = pending/draft, 1 = completed
  createdAt: string;
}

export function orderFromJson(json: any): Order {
  return {
    id: Number(json?.id ?? json?._id ?? 0),
    orderNumber: String(json?.order_number ?? ''),
    tableNumber: String(json?.table_number ?? ''),
    orderType: String(json?.order_type ?? ''),
    customerName: String(json?.customer_name ?? ''),
    cashierName: String(json?.cashier_name ?? ''),
    totalItem: Number(json?.total_item ?? 0),
    totalPaid: toNumber(json?.total_paid),
    status: Number(json?.status ?? 0),
    createdAt: String(json?.created_at ?? json?.createdAt ?? ''),
  };
}

/** A saved cart row (`/history/detail`, `/order/detail`). */
export interface CartRow {
  id: number;
  menuName: string;
  menuImage: string | null;
  qty: number;
  price: number;
  total: number;
}

export function cartRowFromJson(json: any): CartRow {
  return {
    id: Number(json?.id ?? json?._id ?? 0),
    menuName: String(json?.menu_name ?? ''),
    menuImage: json?.menu_image ?? null,
    qty: Number(json?.qty ?? 0),
    price: toNumber(json?.price),
    total: toNumber(json?.total),
  };
}
