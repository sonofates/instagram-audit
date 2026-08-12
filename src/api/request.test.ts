import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from './errors';
import { requestJson } from './request';

describe('safe request layer', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    [403, 'forbidden'],
    [429, 'rate_limited'],
  ] as const)('maps HTTP %s and does not retry it', async (status, errorType) => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(requestJson('/test', { timeoutMs: 1_000, maxRetries: 3 })).rejects.toMatchObject({
      errorType,
      status,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('rejects unexpected JSON and challenge signals', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response('html', { status: 200 })));
    await expect(requestJson('/test', { timeoutMs: 1_000 })).rejects.toMatchObject({
      errorType: 'invalid_json',
    });

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce(
        new Response(JSON.stringify({ message: 'challenge_required' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      ),
    );
    await expect(requestJson('/test', { timeoutMs: 1_000 })).rejects.toMatchObject({
      errorType: 'challenge',
    });
  });

  it('retries only bounded transient failures', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response('{}', { status: 500 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(
      requestJson<{ ok: boolean }>('/test', { timeoutMs: 1_000, maxRetries: 1 }),
    ).resolves.toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('uses structured ApiError values', () => {
    expect(new ApiError('message', { errorType: 'network', retryable: true })).toMatchObject({
      retryable: true,
    });
  });
});
