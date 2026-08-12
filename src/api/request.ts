import { ApiError, isAbortError } from './errors';
import { sleep } from '../utils/sleep';

interface RequestOptions extends RequestInit {
  timeoutMs: number;
  maxRetries?: number;
}

const PROTECTED_STATUSES = new Set([401, 403, 429]);

function mapStatus(status: number): ApiError {
  const details: Record<number, [string, ConstructorParameters<typeof ApiError>[1]['errorType']]> =
    {
      400: ['Instagram rejected the request.', 'bad_request'],
      401: ['Your Instagram session has expired. Sign in again before retrying.', 'authentication'],
      403: [
        'Instagram blocked this operation. Stop and review your account in Instagram.',
        'forbidden',
      ],
      404: ['The requested Instagram resource was not found.', 'not_found'],
      409: ['Instagram reported a conflicting account state.', 'conflict'],
      429: ['Instagram is rate limiting requests. The operation has been stopped.', 'rate_limited'],
    };
  const mapped = details[status];
  if (mapped) return new ApiError(mapped[0], { errorType: mapped[1], status });
  if (status >= 500)
    return new ApiError('Instagram is temporarily unavailable.', {
      errorType: 'server',
      status,
      retryable: true,
    });
  return new ApiError(`Instagram returned HTTP ${status}.`, { errorType: 'unknown', status });
}

function containsProtectionSignal(value: unknown): boolean {
  let text: string;
  try {
    text = JSON.stringify(value).toLowerCase();
  } catch {
    return false;
  }
  return ['checkpoint', 'challenge_required', 'challenge_url', 'login_required'].some((signal) =>
    text.includes(signal),
  );
}

async function fetchOnce<T>(url: string | URL, options: RequestOptions): Promise<T> {
  const timeoutController = new AbortController();
  const timeout = window.setTimeout(() => timeoutController.abort(), options.timeoutMs);
  const onAbort = (): void => timeoutController.abort();
  options.signal?.addEventListener('abort', onAbort, { once: true });

  try {
    const response = await fetch(url, { ...options, signal: timeoutController.signal });
    if (!response.ok) throw mapStatus(response.status);

    let body: unknown;
    try {
      body = await response.json();
    } catch (cause) {
      throw new ApiError("Instagram's response was not valid JSON.", {
        errorType: 'invalid_json',
        status: response.status,
        cause,
      });
    }

    if (containsProtectionSignal(body)) {
      throw new ApiError(
        'Instagram requested a security checkpoint. The operation has been stopped.',
        {
          errorType: 'challenge',
          status: response.status,
        },
      );
    }
    return body as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (isAbortError(error)) {
      if (options.signal?.aborted) throw error;
      throw new ApiError('The Instagram request timed out.', {
        errorType: 'timeout',
        cause: error,
      });
    }
    throw new ApiError('A network error interrupted the Instagram request.', {
      errorType: 'network',
      retryable: true,
      cause: error,
    });
  } finally {
    window.clearTimeout(timeout);
    options.signal?.removeEventListener('abort', onAbort);
  }
}

export async function requestJson<T>(url: string | URL, options: RequestOptions): Promise<T> {
  const retries = Math.max(0, Math.min(options.maxRetries ?? 0, 3));
  let attempt = 0;

  while (attempt <= retries) {
    try {
      return await fetchOnce<T>(url, options);
    } catch (error) {
      if (
        !(error instanceof ApiError) ||
        !error.retryable ||
        PROTECTED_STATUSES.has(error.status ?? 0)
      ) {
        throw error;
      }
      if (attempt === retries) throw error;
      await sleep(500 * 2 ** attempt, options.signal);
      attempt += 1;
    }
  }

  throw new ApiError('Request failed after limited retries.', { errorType: 'network' });
}
