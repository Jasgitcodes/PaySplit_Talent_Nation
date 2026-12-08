import axios from 'axios';

/**
 * Shape of every error body returned by the PaySplit API (NestJS default):
 *   { statusCode: 401, error: 'Unauthorized', message: 'Invalid email or password' }
 *   { statusCode: 400, error: 'Bad Request', message: ['email must be an email', ...] }
 * Some business errors add a machine-readable `code`, e.g. ACCOUNT_SETUP_INCOMPLETE.
 */
interface ApiErrorBody {
  statusCode?: number;
  message?: string | string[];
  error?: string;
  code?: string;
}

const NETWORK_ERROR_MESSAGE = 'Unable to reach PaySplit servers. Please check your internet connection.';
const TIMEOUT_MESSAGE = 'Request timed out. Please check your connection and try again.';
const DEFAULT_MESSAGE = 'Something went wrong. Please try again.';

/** Every failed API call rejects with this, so callers never need to inspect Axios internals. */
export class ApiError extends Error {
  /** HTTP status, or 0 when the request never got a response (offline, timeout, CORS). */
  readonly status: number;
  /** Backend business error code, when one is sent (e.g. ACCOUNT_SETUP_INCOMPLETE). */
  readonly code?: string;
  /** All messages from the server; validation errors can return several. */
  readonly messages: string[];

  constructor(params: { message: string; status: number; code?: string; messages?: string[]; cause?: unknown }) {
    super(params.message, { cause: params.cause });
    this.name = 'ApiError';
    this.status = params.status;
    this.code = params.code;
    this.messages = params.messages ?? [params.message];
  }

  get isNetworkError(): boolean {
    return this.status === 0;
  }
}

function toMessages(message: ApiErrorBody['message']): string[] {
  if (Array.isArray(message)) return message.filter((m) => typeof m === 'string' && m.trim().length > 0);
  if (typeof message === 'string' && message.trim().length > 0) return [message];
  return [];
}

/** Converts anything thrown by Axios (or elsewhere) into an ApiError. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) {
      const message = error.code === 'ECONNABORTED' ? TIMEOUT_MESSAGE : NETWORK_ERROR_MESSAGE;
      return new ApiError({ message, status: 0, cause: error });
    }

    const body = error.response.data;
    const messages = toMessages(body?.message);
    const fallback = typeof body?.error === 'string' && body.error.trim() ? body.error : DEFAULT_MESSAGE;

    return new ApiError({
      message: messages[0] ?? fallback,
      messages: messages.length > 0 ? messages : [fallback],
      status: error.response.status,
      code: body?.code,
      cause: error,
    });
  }

  if (error instanceof Error && error.message) {
    return new ApiError({ message: error.message, status: 0, cause: error });
  }

  return new ApiError({ message: DEFAULT_MESSAGE, status: 0, cause: error });
}

/** User-facing message for any error; use `fallback` when the server gave nothing useful. */
export function getErrorMessage(error: unknown, fallback = DEFAULT_MESSAGE): string {
  if (!error) return fallback;
  const apiError = toApiError(error);
  return apiError.message === DEFAULT_MESSAGE ? fallback : apiError.message;
}

export function isApiError(error: unknown, status?: number): error is ApiError {
  return error instanceof ApiError && (status === undefined || error.status === status);
}
