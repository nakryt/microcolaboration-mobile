export type ApiSuccess<T> = { ok: true; data: T; status: number };
export type ApiError = { ok: false; error: string; status: number; raw?: unknown };
export type ApiResult<T> = ApiSuccess<T> | ApiError;
