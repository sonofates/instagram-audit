import { DEFAULT_SETTINGS } from '../constants/settings';
import type { AppSettings, WhitelistEntry } from '../types/domain';
import { isRecord } from '../utils/guards';
import { validateSettings } from '../utils/settings';
import { parseWhitelistDocument } from './schema';

const WHITELIST_KEY = 'following-audit:whitelist';
const SETTINGS_KEY = 'following-audit:settings';

export interface StorageRead<T> {
  value: T;
  recovered: boolean;
  message?: string;
}

export function loadWhitelist(
  storage: Storage = window.localStorage,
): StorageRead<WhitelistEntry[]> {
  try {
    const stored = storage.getItem(WHITELIST_KEY);
    if (stored === null) return { value: [], recovered: false };
    const raw = JSON.parse(stored) as unknown;
    return { value: parseWhitelistDocument(raw), recovered: false };
  } catch {
    return {
      value: [],
      recovered: true,
      message: 'Saved whitelist data was invalid and has been ignored.',
    };
  }
}

export function saveWhitelist(
  entries: WhitelistEntry[],
  storage: Storage = window.localStorage,
): void {
  storage.setItem(WHITELIST_KEY, JSON.stringify({ version: 1, users: entries }));
}

export function loadSettings(storage: Storage = window.localStorage): StorageRead<AppSettings> {
  try {
    const stored = storage.getItem(SETTINGS_KEY);
    if (stored === null) return { value: DEFAULT_SETTINGS, recovered: false };
    const raw = JSON.parse(stored) as unknown;
    if (!isRecord(raw) || raw.version !== 1) throw new Error('Unsupported settings version');
    const result = validateSettings(raw.settings);
    if (result.errors.length) throw new Error('Invalid settings');
    return { value: result.value, recovered: false };
  } catch {
    return {
      value: DEFAULT_SETTINGS,
      recovered: true,
      message: 'Saved pacing settings were invalid. Safe defaults were restored.',
    };
  }
}

export function saveSettings(settings: AppSettings, storage: Storage = window.localStorage): void {
  storage.setItem(SETTINGS_KEY, JSON.stringify({ version: 1, settings }));
}

export function clearAppStorage(storage: Storage = window.localStorage): void {
  storage.removeItem(WHITELIST_KEY);
  storage.removeItem(SETTINGS_KEY);
}
