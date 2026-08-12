import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../constants/settings';
import { loadSettings, loadWhitelist, saveSettings, saveWhitelist } from './localStorage';

describe('local storage recovery', () => {
  let storage: Storage;

  beforeEach(() => {
    const values = new Map<string, string>();
    storage = {
      get length() {
        return values.size;
      },
      clear: () => values.clear(),
      getItem: (key) => values.get(key) ?? null,
      key: (index) => [...values.keys()][index] ?? null,
      removeItem: (key) => {
        values.delete(key);
      },
      setItem: (key, value) => {
        values.set(key, value);
      },
    };
  });

  it('recovers from corrupted JSON without throwing', () => {
    storage.setItem('following-audit:whitelist', '{broken');
    storage.setItem('following-audit:settings', 'null');
    expect(loadWhitelist(storage)).toMatchObject({ value: [], recovered: true });
    expect(loadSettings(storage)).toMatchObject({ value: DEFAULT_SETTINGS, recovered: true });
  });

  it('round trips versioned settings and whitelist data', () => {
    saveSettings(DEFAULT_SETTINGS, storage);
    saveWhitelist([{ id: '1', username: 'alpha' }], storage);
    expect(loadSettings(storage)).toEqual({ value: DEFAULT_SETTINGS, recovered: false });
    expect(loadWhitelist(storage)).toEqual({
      value: [{ id: '1', username: 'alpha' }],
      recovered: false,
    });
  });
});
