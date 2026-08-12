import { ApiError, isAbortError } from '../api/errors';
import { REQUEST_BATCH_SIZE } from '../constants/settings';
import { isUnfollowCandidate } from '../state/selectors';
import type { InstagramApi } from '../types/api';
import type {
  AppSettings,
  InstagramUser,
  UnfollowQueueItem,
  UnfollowResult,
  WhitelistEntry,
} from '../types/domain';
import { sleep } from '../utils/sleep';

interface QueueValidationInput {
  selectedIds: ReadonlySet<string>;
  users: InstagramUser[];
  whitelist: WhitelistEntry[];
}

export function buildSafeUnfollowQueue({
  selectedIds,
  users,
  whitelist,
}: QueueValidationInput): UnfollowQueueItem[] {
  const whitelistedIds = new Set(whitelist.map((entry) => entry.id));
  const selected = new Set(selectedIds);
  const queue: UnfollowQueueItem[] = [];
  const queuedIds = new Set<string>();

  for (const user of users) {
    if (!selected.has(user.id)) continue;
    if (!user.id.trim() || !user.username.trim()) continue;
    if (!isUnfollowCandidate(user)) continue;
    if (whitelistedIds.has(user.id) || queuedIds.has(user.id)) continue;
    queue.push({ userId: user.id, username: user.username });
    queuedIds.add(user.id);
  }
  return queue;
}

interface UnfollowWorkflowOptions {
  api: InstagramApi;
  queue: UnfollowQueueItem[];
  settings: AppSettings;
  signal: AbortSignal;
  onResult: (result: UnfollowResult) => void;
}

function failureResult(item: UnfollowQueueItem, error: unknown): UnfollowResult {
  const base = {
    outcome: 'failed' as const,
    userId: item.userId,
    username: item.username,
    timestamp: new Date().toISOString(),
  };
  if (error instanceof ApiError) {
    return error.status === undefined
      ? { ...base, errorType: error.errorType, message: error.message }
      : { ...base, status: error.status, errorType: error.errorType, message: error.message };
  }
  return {
    ...base,
    errorType: 'unknown',
    message: error instanceof Error ? error.message : 'Unknown error',
  };
}

export async function runUnfollowWorkflow({
  api,
  queue,
  settings,
  signal,
  onResult,
}: UnfollowWorkflowOptions): Promise<void> {
  for (let index = 0; index < queue.length; index += 1) {
    const item = queue[index];
    if (!item) continue;
    try {
      await api.unfollowUser(item.userId, signal);
      onResult({
        outcome: 'success',
        userId: item.userId,
        username: item.username,
        timestamp: new Date().toISOString(),
        message: 'Instagram verified that this account was unfollowed.',
      });
    } catch (error) {
      if (isAbortError(error)) throw error;
      onResult(failureResult(item, error));
      if (
        error instanceof ApiError &&
        ['authentication', 'forbidden', 'rate_limited', 'challenge', 'contract_changed'].includes(
          error.errorType,
        )
      ) {
        throw error;
      }
    }

    if (index === queue.length - 1) continue;
    await sleep(settings.unfollowDelayMs, signal);
    if ((index + 1) % REQUEST_BATCH_SIZE === 0) {
      await sleep(settings.unfollowBatchPauseMs, signal);
    }
  }
}
