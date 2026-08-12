import { DEFAULT_SETTINGS, SETTINGS_LIMITS } from '../constants/settings';
import type { AppSettings } from '../types/domain';
import { isRecord } from './guards';

type SettingsKey = keyof AppSettings;

export function validateSettings(value: unknown): { value: AppSettings; errors: string[] } {
  if (!isRecord(value)) return { value: DEFAULT_SETTINGS, errors: ['Settings must be an object.'] };

  const errors: string[] = [];
  const validated = { ...DEFAULT_SETTINGS };

  for (const key of Object.keys(DEFAULT_SETTINGS) as SettingsKey[]) {
    const candidate = value[key];
    const limits = SETTINGS_LIMITS[key];
    if (
      typeof candidate !== 'number' ||
      !Number.isFinite(candidate) ||
      !Number.isInteger(candidate) ||
      candidate < limits.min ||
      candidate > limits.max
    ) {
      errors.push(`${key} must be an integer between ${limits.min} and ${limits.max}.`);
    } else {
      validated[key] = candidate;
    }
  }

  return { value: errors.length === 0 ? validated : DEFAULT_SETTINGS, errors };
}
