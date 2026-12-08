import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';
import { ApiError, getErrorMessage, isApiError, toApiError } from './api-error';

function axiosErrorWith(status: number, data: unknown): AxiosError {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, null, {
    status,
    statusText: '',
    headers: {},
    config,
    data,
  });
}

describe('toApiError', () => {
  it('reads a NestJS string message and business code', () => {
    const error = toApiError(
      axiosErrorWith(403, { statusCode: 403, message: 'Finish setup first', code: 'ACCOUNT_SETUP_INCOMPLETE' }),
    );
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(403);
    expect(error.message).toBe('Finish setup first');
    expect(error.code).toBe('ACCOUNT_SETUP_INCOMPLETE');
  });

  it('keeps every validation message and uses the first as the message', () => {
    const error = toApiError(axiosErrorWith(400, { message: ['email must be an email', 'name is required', ' '] }));
    expect(error.messages).toEqual(['email must be an email', 'name is required']);
    expect(error.message).toBe('email must be an email');
  });

  it('falls back to the `error` field when there is no message', () => {
    expect(toApiError(axiosErrorWith(500, { error: 'Internal Server Error' })).message).toBe('Internal Server Error');
  });

  it('maps missing responses to status 0 with a network or timeout message', () => {
    const offline = toApiError(new AxiosError('Network Error', 'ERR_NETWORK'));
    expect(offline.status).toBe(0);
    expect(offline.isNetworkError).toBe(true);
    expect(offline.message).toMatch(/internet connection/i);

    const timeout = toApiError(new AxiosError('timeout', 'ECONNABORTED'));
    expect(timeout.message).toMatch(/timed out/i);
  });

  it('wraps plain errors and unknown values', () => {
    expect(toApiError(new Error('boom')).message).toBe('boom');
    expect(toApiError('???').message).toBe('Something went wrong. Please try again.');
  });

  it('returns ApiError instances unchanged', () => {
    const original = new ApiError({ message: 'x', status: 418 });
    expect(toApiError(original)).toBe(original);
  });
});

describe('getErrorMessage / isApiError', () => {
  it('uses the fallback only when the server gave nothing useful', () => {
    expect(getErrorMessage(axiosErrorWith(500, {}), 'Could not save.')).toBe('Could not save.');
    expect(getErrorMessage(axiosErrorWith(400, { message: 'Bad amount' }), 'Could not save.')).toBe('Bad amount');
    expect(getErrorMessage(null, 'Fallback')).toBe('Fallback');
  });

  it('matches by status', () => {
    const error = new ApiError({ message: 'x', status: 401 });
    expect(isApiError(error)).toBe(true);
    expect(isApiError(error, 401)).toBe(true);
    expect(isApiError(error, 403)).toBe(false);
    expect(isApiError(new Error('x'))).toBe(false);
  });
});
