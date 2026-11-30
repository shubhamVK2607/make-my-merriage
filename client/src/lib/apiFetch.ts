// The one function that calls the API (API document 16.1). It sends and reads JSON with the
// session cookie, and turns every error answer into an ApiError with code, message, details and requestId.
// Screens act on `code`, never on `message`.
import { isErrorCode, type ApiErrorBody, type ErrorCode } from '@mmm/shared';

export class ApiError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details: ApiErrorBody['error']['details'];
  readonly requestId: string | undefined;
  /** Seconds to wait, from the `Retry-After` header of a RATE_LIMITED answer. */
  readonly retryAfterSeconds: number | undefined;

  constructor(status: number, body: ApiErrorBody['error'], retryAfterSeconds?: number) {
    super(body.message);
    this.name = 'ApiError';
    this.status = status;
    this.code = body.code;
    this.details = body.details;
    this.requestId = body.requestId;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/** Reads `Retry-After` as whole seconds. Missing or not a number gives undefined. */
function readRetryAfter(response: Response): number | undefined {
  const seconds = Number(response.headers.get('Retry-After'));
  return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds) : undefined;
}

export interface ApiFetchOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { method = 'GET', body, signal } = options;

  let response: Response;
  try {
    response = await fetch(path, {
      method,
      signal,
      credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    // No connection: the screen shows the same "try again" message as a server error.
    throw new ApiError(0, { code: 'SERVER_ERROR', message: 'No connection. Please try again.' });
  }

  if (response.status === 204) return undefined as T;

  const data: unknown = await response.json().catch(() => undefined);

  if (!response.ok) {
    const error = (data as Partial<ApiErrorBody> | undefined)?.error;
    if (error && isErrorCode(error.code)) {
      throw new ApiError(response.status, error, readRetryAfter(response));
    }
    throw new ApiError(response.status, {
      code: 'SERVER_ERROR',
      message: 'Something went wrong. Please try again.',
    });
  }

  return data as T;
}
