import { MAX_WHITELIST_IMPORT } from '../constants/settings';
import type { WhitelistEntry } from '../types/domain';
import { isNonEmptyString, isRecord } from '../utils/guards';

export interface VersionedWhitelist {
  version: 1;
  users: WhitelistEntry[];
}

export interface VersionedSettings {
  version: 1;
  settings: unknown;
}

export function normalizeWhitelistEntry(value: unknown): WhitelistEntry | null {
  if (!isRecord(value) || !isNonEmptyString(value.id) || !isNonEmptyString(value.username))
    return null;
  const entry: WhitelistEntry = {
    id: value.id.trim(),
    username: value.username.trim(),
  };
  if (typeof value.fullName === 'string' && value.fullName.trim())
    entry.fullName = value.fullName.trim();
  return entry;
}

export function parseWhitelistDocument(value: unknown): WhitelistEntry[] {
  const rawUsers = Array.isArray(value)
    ? value
    : isRecord(value) && value.version === 1 && Array.isArray(value.users)
      ? value.users
      : null;
  if (rawUsers === null) throw new Error('Expected an array or a version 1 whitelist document.');
  if (rawUsers.length > MAX_WHITELIST_IMPORT)
    throw new Error(`Whitelist exceeds the ${MAX_WHITELIST_IMPORT.toLocaleString()} entry limit.`);

  const entries = rawUsers.map(normalizeWhitelistEntry);
  if (entries.some((entry) => entry === null)) {
    throw new Error('Every whitelist entry needs a non-empty string id and username.');
  }
  return mergeWhitelists([], entries as WhitelistEntry[]);
}

export function mergeWhitelists(
  current: WhitelistEntry[],
  incoming: WhitelistEntry[],
): WhitelistEntry[] {
  const byId = new Map(current.map((entry) => [entry.id, entry]));
  for (const entry of incoming) byId.set(entry.id, entry);
  return [...byId.values()].sort((a, b) => a.username.localeCompare(b.username));
}
