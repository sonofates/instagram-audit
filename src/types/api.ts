import type { InstagramUser } from './domain';

export interface FollowingPage {
  users: InstagramUser[];
  nextCursor: string | null;
  totalCount: number | null;
}

export interface CurrentInstagramUser {
  id: string;
}

export interface UnfollowApiSuccess {
  success: true;
}

export interface InstagramApi {
  getCurrentUser(signal?: AbortSignal): Promise<CurrentInstagramUser>;
  getFollowingPage(
    userId: string,
    cursor: string | null,
    signal?: AbortSignal,
  ): Promise<FollowingPage>;
  unfollowUser(userId: string, signal?: AbortSignal): Promise<UnfollowApiSuccess>;
}
