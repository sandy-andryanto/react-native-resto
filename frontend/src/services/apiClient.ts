import { API_BASE_URL, API_TIMEOUT_MS } from '@/constants';
import { ApiResult, apiFailure, apiSuccess } from '@/types/api';
import { extractMessage } from '@/utils/errors';
import { storage } from './storage';

export { extractMessage };

type Query = Record<string, string | number | undefined | null>;
type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

/** Registered by AuthProvider: called when an authenticated request gets a 401. */
let unauthorizedHandler: (() => void) | null = null;
export function setUnauthorizedHandler(fn: (() => void) | null) {
  unauthorizedHandler = fn;
}

function buildUrl(path: string, query?: Query) {
  const qs = query
    ? Object.entries(query)
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join('&')
    : '';
  return `${API_BASE_URL}${path}${qs ? `?${qs}` : ''}`;
}

async function request(
  method: Method,
  path: string,
  opts: { body?: unknown; query?: Query; auth?: boolean } = {},
): Promise<ApiResult<any>> {
  const { body, query, auth = true } = opts;

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };

  let hadToken = false;
  if (auth) {
    const token = await storage.getToken();
    if (token) {
      hadToken = true;
      // NOTE: header name must be exactly "Authorization" (the old code sent "Authorization " with a
      // trailing space, so the server never saw the token and every call came back 401).
      headers.Authorization = `Bearer ${token}`;
    }
  }

  // The timeout only works if the signal is actually handed to fetch.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const res = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    let data: any = {};
    try {
      const text = await res.text();
      if (text) data = JSON.parse(text);
    } catch {
      /* non-JSON body */
    }

    if (res.ok) return apiSuccess(data, typeof data?.message === 'string' ? data.message : undefined);

    if (res.status === 401 && auth && hadToken) unauthorizedHandler?.();
    return apiFailure(extractMessage(data, `Request failed (${res.status})`), res.status);
  } catch (err: any) {
    if (err?.name === 'AbortError') return apiFailure('Request timed out. Please try again.');
    if (err instanceof TypeError) {
      return apiFailure('Cannot reach the server. Check your connection and API URL.');
    }
    return apiFailure(`Something went wrong: ${err?.message ?? err}`);
  } finally {
    clearTimeout(timer);
  }
}

export const apiClient = {
  get: (path: string, opts?: { query?: Query; auth?: boolean }) => request('GET', path, opts),
  post: (path: string, opts?: { body?: unknown; auth?: boolean }) => request('POST', path, opts),
  put: (path: string, opts?: { body?: unknown; auth?: boolean }) => request('PUT', path, opts),
  delete: (path: string, opts?: { auth?: boolean }) => request('DELETE', path, opts),
};
