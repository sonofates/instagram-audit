import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '../constants/settings';
import { PauseController } from '../state/pauseController';
import { user } from '../test/fixtures';
import type { InstagramApi } from '../types/api';
import { runScanWorkflow } from './scanWorkflow';

function api(): InstagramApi {
  return {
    getCurrentUser: vi.fn().mockResolvedValue({ id: 'me' }),
    getFollowingPage: vi
      .fn()
      .mockResolvedValue({ users: [user('1')], nextCursor: null, totalCount: 1 }),
    unfollowUser: vi.fn().mockResolvedValue({ success: true }),
  };
}

describe('scan workflow', () => {
  it('actually pauses before a new request and resumes cleanly', async () => {
    const client = api();
    const pause = new PauseController();
    pause.pause();
    const controller = new AbortController();
    const promise = runScanWorkflow({
      api: client,
      settings: DEFAULT_SETTINGS,
      signal: controller.signal,
      pauseController: pause,
      onProgress: vi.fn(),
    });
    await Promise.resolve();
    expect(client.getFollowingPage).not.toHaveBeenCalled();
    pause.resume();
    await expect(promise).resolves.toEqual([user('1')]);
  });

  it('cancels a paused scan without a zombie loop', async () => {
    const client = api();
    const pause = new PauseController();
    pause.pause();
    const controller = new AbortController();
    const promise = runScanWorkflow({
      api: client,
      settings: DEFAULT_SETTINGS,
      signal: controller.signal,
      pauseController: pause,
      onProgress: vi.fn(),
    });
    controller.abort();
    await expect(promise).rejects.toMatchObject({ name: 'AbortError' });
    expect(client.getFollowingPage).not.toHaveBeenCalled();
  });

  it('rejects repeated cursors instead of looping forever', async () => {
    const client = api();
    vi.mocked(client.getFollowingPage).mockResolvedValue({
      users: [],
      nextCursor: 'same',
      totalCount: 3,
    });
    const controller = new AbortController();
    await expect(
      runScanWorkflow({
        api: client,
        settings: { ...DEFAULT_SETTINGS, scanDelayMs: 250 },
        signal: controller.signal,
        pauseController: new PauseController(),
        onProgress: vi.fn(),
      }),
    ).rejects.toMatchObject({ errorType: 'contract_changed' });
    expect(client.getFollowingPage).toHaveBeenCalledTimes(2);
  });
});
