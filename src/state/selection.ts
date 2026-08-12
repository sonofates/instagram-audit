import type { InstagramUser, WhitelistEntry } from '../types/domain';
import { isUnfollowCandidate } from './selectors';

export function reconcileSelection(
  selectedIds: ReadonlySet<string>,
  visibleUsers: InstagramUser[],
  whitelist: WhitelistEntry[],
): Set<string> {
  const visibleIds = new Set(visibleUsers.map((user) => user.id));
  const whitelistedIds = new Set(whitelist.map((entry) => entry.id));
  return new Set([...selectedIds].filter((id) => visibleIds.has(id) && !whitelistedIds.has(id)));
}

export function selectableUsers(
  users: InstagramUser[],
  whitelist: WhitelistEntry[],
): InstagramUser[] {
  const whitelistedIds = new Set(whitelist.map((entry) => entry.id));
  return users.filter((user) => isUnfollowCandidate(user) && !whitelistedIds.has(user.id));
}
