export type ApiErrorType =
  | 'aborted'
  | 'timeout'
  | 'network'
  | 'bad_request'
  | 'authentication'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'rate_limited'
  | 'server'
  | 'invalid_json'
  | 'contract_changed'
  | 'challenge'
  | 'unknown';

export class ApiError extends Error {
  readonly errorType: ApiErrorType;
  readonly status: number | undefined;
  readonly retryable: boolean;

  constructor(
    message: string,
    options: { errorType: ApiErrorType; status?: number; retryable?: boolean; cause?: unknown },
  ) {
    super(message, { cause: options.cause });
    this.name = 'ApiError';
    this.errorType = options.errorType;
    this.status = options.status;
    this.retryable = options.retryable ?? false;
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export function toWorkflowError(error: unknown): {
  errorType: string;
  message: string;
  status?: number;
  timestamp: string;
} {
  const timestamp = new Date().toISOString();
  if (error instanceof ApiError) {
    return error.status === undefined
      ? { errorType: error.errorType, message: error.message, timestamp }
      : { errorType: error.errorType, message: error.message, status: error.status, timestamp };
  }
  if (error instanceof Error) {
    return {
      errorType: isAbortError(error) ? 'aborted' : 'unknown',
      message: error.message,
      timestamp,
    };
  }
  return { errorType: 'unknown', message: 'An unknown error occurred.', timestamp };
}
