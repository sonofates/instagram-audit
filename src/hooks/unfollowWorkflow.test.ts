import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/errors';
import { DEFAULT_SETTINGS } from '../constants/settings';
import { user } from '../test/fixtures';
import type { InstagramApi } from '../types/api';
import { buildSafeUnfollowQueue, runUnfollowWorkflow } from './unfollowWorkflow';

function api(unfollowUser: InstagramApi['unfollowUser']): InstagramApi {
  return {
    getCurrentUser: vi.fn().mockResolvedValue({ id: 'me' }),
    getFollowingPage: vi.fn(),
    unfollowUser,
  };
}

const fastSettings = { ...DEFAULT_SETTINGS, unfollowDelayMs: 1, unfollowBatchPauseMs: 1 };

describe('safe unfollow queue', () => {
  it('excludes unknown, follower, duplicate, missing, and whitelisted users', () => {
    const queue = buildSafeUnfollowQueue({
      selectedIds: new Set(['1', '2', '3', '4']),
      users: [
        user('1'),
        user('1'),
        user('2', 'unknown'),
        user('3', 'follows_you'),
        user('4', 'not_following_you', { username: '' }),
      ],
      whitelist: [{ id: '1', username: 'protected' }],
    });
    expect(queue).toEqual([]);
  });

  it('never sends a whitelisted user to the destructive API', async () => {
    const unfollow = vi.fn().mockResolvedValue({ success: true });
    const queue = buildSafeUnfollowQueue({
      selectedIds: new Set(['1', '2']),
      users: [user('1'), user('2')],
      whitelist: [{ id: '1', username: 'user1' }],
    });
    await runUnfollowWorkflow({
      api: api(unfollow),
      queue,
      settings: fastSettings,
      signal: new AbortController().signal,
      onResult: vi.fn(),
    });
    expect(unfollow).toHaveBeenCalledTimes(1);
    expect(unfollow).toHaveBeenCalledWith('2', expect.any(AbortSignal));
  });

  it('records ordinary partial failure truthfully and continues', async () => {
    const unfollow = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ success: true });
    const results: Array<{ outcome: string }> = [];
    await runUnfollowWorkflow({
      api: api(unfollow),
      queue: [
        { userId: '1', username: 'one' },
        { userId: '2', username: 'two' },
      ],
      settings: fastSettings,
      signal: new AbortController().signal,
      onResult: (result) => results.push(result),
    });
    expect(results.map((result) => result.outcome)).toEqual(['failed', 'success']);
  });

  it('stops immediately on rate limiting and never marks success', async () => {
    const unfollow = vi
      .fn()
      .mockRejectedValue(new ApiError('stop', { errorType: 'rate_limited', status: 429 }));
    const results: Array<{ outcome: string }> = [];
    await expect(
      runUnfollowWorkflow({
        api: api(unfollow),
        queue: [
          { userId: '1', username: 'one' },
          { userId: '2', username: 'two' },
        ],
        settings: fastSettings,
        signal: new AbortController().signal,
        onResult: (result) => results.push(result),
      }),
    ).rejects.toMatchObject({ errorType: 'rate_limited' });
    expect(unfollow).toHaveBeenCalledTimes(1);
    expect(results).toHaveLength(1);
    expect(results[0]).toMatchObject({ outcome: 'failed' });
  });
});
