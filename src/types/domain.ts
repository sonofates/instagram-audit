export type Relationship = 'follows_you' | 'not_following_you' | 'unknown';

export interface InstagramUser {
  id: string;
  username: string;
  fullName: string;
  profilePictureUrl: string | null;
  isPrivate: boolean;
  isVerified: boolean;
  relationship: Relationship;
}

export type ScanStatus =
  | 'idle'
  | 'scanning'
  | 'scan_paused'
  | 'scan_complete'
  | 'unfollowing'
  | 'unfollow_complete'
  | 'error';

export interface ScanProgress {
  pagesScanned: number;
  accountsScanned: number;
  expectedAccounts: number | null;
  percentage: number | null;
}

export interface WorkflowError {
  errorType: string;
  message: string;
  status?: number;
  timestamp: string;
}

export interface ScanState {
  status: ScanStatus;
  users: InstagramUser[];
  progress: ScanProgress;
  error: WorkflowError | null;
}

export type UnfollowOutcome = 'success' | 'failed' | 'skipped';

export interface UnfollowResult {
  outcome: UnfollowOutcome;
  username: string;
  userId: string;
  timestamp: string;
  status?: number;
  errorType?: string;
  message: string;
}

export interface UnfollowQueueItem {
  userId: string;
  username: string;
}

export interface WhitelistEntry {
  id: string;
  username: string;
  fullName?: string;
}

export interface AppSettings {
  scanDelayMs: number;
  scanBatchPauseMs: number;
  unfollowDelayMs: number;
  unfollowBatchPauseMs: number;
  requestTimeoutMs: number;
  maxRetries: number;
}

export interface FilterState {
  relationship: 'non_followers' | 'followers' | 'unknown' | 'all';
  privacy: 'all' | 'public' | 'private';
  verifiedOnly: boolean;
}

export type ResultTab = 'review' | 'whitelist' | 'activity';
