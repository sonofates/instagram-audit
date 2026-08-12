import { RESULTS_PER_PAGE } from '../constants/settings';
import type { FilterState, InstagramUser, WhitelistEntry } from '../types/domain';

export function isUnfollowCandidate(user: InstagramUser): boolean {
  return user.relationship === 'not_following_you';
}

export function filterUsers(
  users: InstagramUser[],
  filters: FilterState,
  search: string,
): InstagramUser[] {
  const query = search.trim().toLocaleLowerCase();
  return users.filter((user) => {
    if (filters.relationship === 'non_followers' && user.relationship !== 'not_following_you')
      return false;
    if (filters.relationship === 'followers' && user.relationship !== 'follows_you') return false;
    if (filters.relationship === 'unknown' && user.relationship !== 'unknown') return false;
    if (filters.privacy === 'public' && user.isPrivate) return false;
    if (filters.privacy === 'private' && !user.isPrivate) return false;
    if (filters.verifiedOnly && !user.isVerified) return false;
    if (query && !`${user.username} ${user.fullName}`.toLocaleLowerCase().includes(query))
      return false;
    return true;
  });
}

export function paginateUsers(users: InstagramUser[], page: number): InstagramUser[] {
  const safePage = Math.max(1, page);
  return users.slice((safePage - 1) * RESULTS_PER_PAGE, safePage * RESULTS_PER_PAGE);
}

export function maxPageFor(users: InstagramUser[]): number {
  return Math.max(1, Math.ceil(users.length / RESULTS_PER_PAGE));
}

export function withoutWhitelisted(
  users: InstagramUser[],
  whitelist: WhitelistEntry[],
): InstagramUser[] {
  const ids = new Set(whitelist.map((entry) => entry.id));
  return users.filter((user) => !ids.has(user.id));
}
