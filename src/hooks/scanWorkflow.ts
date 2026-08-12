import { ApiError } from '../api/errors';
import { MAX_SCAN_PAGES, REQUEST_BATCH_SIZE } from '../constants/settings';
import type { InstagramApi } from '../types/api';
import type { AppSettings, InstagramUser, ScanProgress } from '../types/domain';
import { sleep } from '../utils/sleep';
import type { PauseController } from '../state/pauseController';

interface ScanWorkflowOptions {
  api: InstagramApi;
  settings: AppSettings;
  signal: AbortSignal;
  pauseController: PauseController;
  onProgress: (users: InstagramUser[], progress: ScanProgress) => void;
}

export async function runScanWorkflow({
  api,
  settings,
  signal,
  pauseController,
  onProgress,
}: ScanWorkflowOptions): Promise<InstagramUser[]> {
  const currentUser = await api.getCurrentUser(signal);
  const usersById = new Map<string, InstagramUser>();
  const seenCursors = new Set<string>();
  let cursor: string | null = null;
  let pagesScanned = 0;

  while (pagesScanned < MAX_SCAN_PAGES) {
    await pauseController.wait(signal);
    const page = await api.getFollowingPage(currentUser.id, cursor, signal);
    pagesScanned += 1;
    for (const user of page.users) usersById.set(user.id, user);

    const users = [...usersById.values()];
    const expected = page.totalCount;
    onProgress(users, {
      pagesScanned,
      accountsScanned: users.length,
      expectedAccounts: expected,
      percentage:
        expected && expected > 0 ? Math.min(99, Math.round((users.length / expected) * 100)) : null,
    });

    if (page.nextCursor === null) return users;
    if (seenCursors.has(page.nextCursor)) {
      throw new ApiError(
        'Instagram returned a repeated pagination cursor. Scanning stopped safely.',
        {
          errorType: 'contract_changed',
        },
      );
    }
    seenCursors.add(page.nextCursor);
    cursor = page.nextCursor;

    await sleep(settings.scanDelayMs, signal);
    if (pagesScanned % REQUEST_BATCH_SIZE === 0) {
      await sleep(settings.scanBatchPauseMs, signal);
    }
  }

  throw new ApiError('The scan exceeded its safety page limit and was stopped.', {
    errorType: 'contract_changed',
  });
}
