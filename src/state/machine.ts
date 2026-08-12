import { EMPTY_PROGRESS } from '../constants/settings';
import type { InstagramUser, ScanState, UnfollowResult, WorkflowError } from '../types/domain';

export interface AppWorkflowState extends ScanState {
  unfollowResults: UnfollowResult[];
}

export type WorkflowEvent =
  | { type: 'START_SCAN' }
  | { type: 'SCAN_PROGRESS'; users: InstagramUser[]; progress: ScanState['progress'] }
  | { type: 'PAUSE_SCAN' }
  | { type: 'RESUME_SCAN' }
  | { type: 'COMPLETE_SCAN' }
  | { type: 'CANCEL_SCAN' }
  | { type: 'START_UNFOLLOW' }
  | { type: 'UNFOLLOW_RESULT'; result: UnfollowResult }
  | { type: 'COMPLETE_UNFOLLOW' }
  | { type: 'CANCEL_UNFOLLOW' }
  | { type: 'FAIL'; error: WorkflowError }
  | { type: 'RESET' };

export const INITIAL_WORKFLOW_STATE: AppWorkflowState = {
  status: 'idle',
  users: [],
  progress: EMPTY_PROGRESS,
  error: null,
  unfollowResults: [],
};

function invalidTransition(state: AppWorkflowState, event: WorkflowEvent): never {
  throw new Error(`Invalid workflow transition: ${state.status} -> ${event.type}`);
}

export function workflowReducer(state: AppWorkflowState, event: WorkflowEvent): AppWorkflowState {
  switch (event.type) {
    case 'START_SCAN':
      if (!['idle', 'scan_complete', 'unfollow_complete', 'error'].includes(state.status))
        return invalidTransition(state, event);
      return { ...INITIAL_WORKFLOW_STATE, status: 'scanning' };
    case 'SCAN_PROGRESS':
      if (!['scanning', 'scan_paused'].includes(state.status))
        return invalidTransition(state, event);
      return { ...state, users: event.users, progress: event.progress };
    case 'PAUSE_SCAN':
      if (state.status !== 'scanning') return invalidTransition(state, event);
      return { ...state, status: 'scan_paused' };
    case 'RESUME_SCAN':
      if (state.status !== 'scan_paused') return invalidTransition(state, event);
      return { ...state, status: 'scanning' };
    case 'COMPLETE_SCAN':
      if (!['scanning', 'scan_paused'].includes(state.status))
        return invalidTransition(state, event);
      return {
        ...state,
        status: 'scan_complete',
        progress: { ...state.progress, percentage: 100 },
      };
    case 'CANCEL_SCAN':
      if (!['scanning', 'scan_paused'].includes(state.status))
        return invalidTransition(state, event);
      return { ...INITIAL_WORKFLOW_STATE };
    case 'START_UNFOLLOW':
      if (state.status !== 'scan_complete') return invalidTransition(state, event);
      return { ...state, status: 'unfollowing', unfollowResults: [], error: null };
    case 'UNFOLLOW_RESULT':
      if (state.status !== 'unfollowing') return invalidTransition(state, event);
      return { ...state, unfollowResults: [...state.unfollowResults, event.result] };
    case 'COMPLETE_UNFOLLOW':
      if (state.status !== 'unfollowing') return invalidTransition(state, event);
      return { ...state, status: 'unfollow_complete' };
    case 'CANCEL_UNFOLLOW':
      if (state.status !== 'unfollowing') return invalidTransition(state, event);
      return { ...state, status: 'unfollow_complete' };
    case 'FAIL':
      if (!['scanning', 'scan_paused', 'unfollowing'].includes(state.status))
        return invalidTransition(state, event);
      return { ...state, status: 'error', error: event.error };
    case 'RESET':
      return { ...INITIAL_WORKFLOW_STATE };
  }
}
