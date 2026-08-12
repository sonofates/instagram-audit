import { describe, expect, it } from 'vitest';
import { INITIAL_WORKFLOW_STATE, workflowReducer } from './machine';

describe('workflow state machine', () => {
  it('allows intentional scan and unfollow transitions', () => {
    const scanning = workflowReducer(INITIAL_WORKFLOW_STATE, { type: 'START_SCAN' });
    const complete = workflowReducer(scanning, { type: 'COMPLETE_SCAN' });
    expect(workflowReducer(complete, { type: 'START_UNFOLLOW' }).status).toBe('unfollowing');
  });

  it('rejects scanning directly into unfollowing', () => {
    const scanning = workflowReducer(INITIAL_WORKFLOW_STATE, { type: 'START_SCAN' });
    expect(() => workflowReducer(scanning, { type: 'START_UNFOLLOW' })).toThrow(
      /invalid workflow transition/i,
    );
  });

  it('accepts a completed in-flight page while paused', () => {
    const scanning = workflowReducer(INITIAL_WORKFLOW_STATE, { type: 'START_SCAN' });
    const paused = workflowReducer(scanning, { type: 'PAUSE_SCAN' });
    expect(workflowReducer(paused, { type: 'COMPLETE_SCAN' }).status).toBe('scan_complete');
  });

  it('leaves the active state when an unfollow run is cancelled', () => {
    const scanning = workflowReducer(INITIAL_WORKFLOW_STATE, { type: 'START_SCAN' });
    const complete = workflowReducer(scanning, { type: 'COMPLETE_SCAN' });
    const unfollowing = workflowReducer(complete, { type: 'START_UNFOLLOW' });
    expect(workflowReducer(unfollowing, { type: 'CANCEL_UNFOLLOW' }).status).toBe(
      'unfollow_complete',
    );
  });
});
