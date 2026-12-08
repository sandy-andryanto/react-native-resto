/**
 * API configuration. Set EXPO_PUBLIC_API_URL in `.env` (see `.env.example`).
 * NOTE: the previous version read `process.env.APP_BACKEND_URL`, which does not
 * exist at runtime in React Native -> every request went to "undefined/api/...".
 */
const RAW_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8000';

export const API_ORIGIN = RAW_URL.replace(/\/+$/, '');
export const API_BASE_URL = `${API_ORIGIN}/api`;
export const API_TIMEOUT_MS = 20000;
export const APP_TITLE = process.env.EXPO_PUBLIC_APP_TITLE ?? 'Resto';

export const Endpoints = {
  ping: '/ping',
  login: '/auth/login',
  forgot: '/auth/email/forgot',
  reset: (token: string) => `/auth/email/reset/${encodeURIComponent(token)}`,
  profile: '/profile/detail',
  profileUpdate: '/profile/update',
  profilePassword: '/profile/password',
  homeSummary: '/home/summary',
  menuList: '/menu/list',
  historyList: '/history/list',
  orderPending: '/order/pending',
  orderItems: '/order/items',
  orderSave: '/order/save',
  orderDetail: (id: string | number) => `/order/detail/${encodeURIComponent(String(id))}`,
} as const;

export const StorageKeys = {
  token: 'auth_token',
  user: 'auth_user',
} as const;

export const HISTORY_PAGE_SIZE = 10;
export const MENU_CATEGORIES = ['Appetizer', 'Main Course', 'Dessert'] as const;
export const ORDER_TYPES = ['Dine In', 'Take Away'] as const;
