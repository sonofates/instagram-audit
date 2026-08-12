import type {
  CurrentInstagramUser,
  FollowingPage,
  InstagramApi,
  UnfollowApiSuccess,
} from '../types/api';
import { sleep } from '../utils/sleep';
import { DEMO_USERS } from './demoUsers';

const PAGE_SIZE = 8;

export class DemoInstagramApiClient implements InstagramApi {
  async getCurrentUser(signal?: AbortSignal): Promise<CurrentInstagramUser> {
    await sleep(120, signal);
    return { id: 'demo-user' };
  }

  async getFollowingPage(
    _userId: string,
    cursor: string | null,
    signal?: AbortSignal,
  ): Promise<FollowingPage> {
    await sleep(350, signal);
    const start = cursor === null ? 0 : Number(cursor);
    const users = DEMO_USERS.slice(start, start + PAGE_SIZE);
    const nextIndex = start + PAGE_SIZE;
    return {
      users,
      nextCursor: nextIndex < DEMO_USERS.length ? String(nextIndex) : null,
      totalCount: DEMO_USERS.length,
    };
  }

  async unfollowUser(userId: string, signal?: AbortSignal): Promise<UnfollowApiSuccess> {
    await sleep(250, signal);
    if (userId === '8') throw new Error('Demo partial failure');
    return { success: true };
  }
}
