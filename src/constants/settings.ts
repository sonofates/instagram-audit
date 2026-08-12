import type { AppSettings, FilterState, ScanProgress } from '../types/domain';

export const SETTINGS_LIMITS = {
  scanDelayMs: { min: 250, max: 60_000 },
  scanBatchPauseMs: { min: 1_000, max: 15 * 60_000 },
  unfollowDelayMs: { min: 1_000, max: 5 * 60_000 },
  unfollowBatchPauseMs: { min: 5_000, max: 30 * 60_000 },
  requestTimeoutMs: { min: 3_000, max: 60_000 },
  maxRetries: { min: 0, max: 3 },
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  scanDelayMs: 1_500,
  scanBatchPauseMs: 30_000,
  unfollowDelayMs: 15_000,
  unfollowBatchPauseMs: 120_000,
  requestTimeoutMs: 15_000,
  maxRetries: 2,
};

export const DEFAULT_FILTERS: FilterState = {
  relationship: 'non_followers',
  privacy: 'all',
  verifiedOnly: false,
};

export const EMPTY_PROGRESS: ScanProgress = {
  pagesScanned: 0,
  accountsScanned: 0,
  expectedAccounts: null,
  percentage: null,
};

export const RESULTS_PER_PAGE = 24;
export const REQUEST_BATCH_SIZE = 5;
export const MAX_SCAN_PAGES = 10_000;
export const MAX_WHITELIST_IMPORT = 10_000;
