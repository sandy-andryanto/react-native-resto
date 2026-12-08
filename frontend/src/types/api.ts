/** Either-style result so screens never deal with thrown exceptions. */
export type ApiResult<T> =
  | { success: true; data: T; message?: string }
  | { success: false; message: string; statusCode?: number };

export function apiSuccess<T>(data: T, message?: string): ApiResult<T> {
  return { success: true, data, message };
}

export function apiFailure<T = never>(message: string, statusCode?: number): ApiResult<T> {
  return { success: false, message, statusCode };
}
