import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../constants/settings';
import { validateSettings } from './settings';

describe('settings validation', () => {
  it('accepts safe values', () => {
    expect(validateSettings(DEFAULT_SETTINGS)).toEqual({ value: DEFAULT_SETTINGS, errors: [] });
  });

  it.each([NaN, Infinity, -1, 1.5])('rejects invalid numeric value %s', (value) => {
    const result = validateSettings({ ...DEFAULT_SETTINGS, scanDelayMs: value });
    expect(result.errors).not.toHaveLength(0);
    expect(result.value).toEqual(DEFAULT_SETTINGS);
  });
});
