import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { InstagramApi } from '../types/api';
import type { AppSettings, UnfollowQueueItem } from '../types/domain';
import { isAbortError, toWorkflowError } from '../api/errors';
import { PauseController } from '../state/pauseController';
import { INITIAL_WORKFLOW_STATE, workflowReducer } from '../state/machine';
import { runScanWorkflow } from './scanWorkflow';
import { runUnfollowWorkflow } from './unfollowWorkflow';

interface UseWorkflowOptions {
  createApi: (settings: AppSettings) => InstagramApi;
  onScanRestart: () => void;
}

export function useWorkflow({ createApi, onScanRestart }: UseWorkflowOptions) {
  const [state, dispatch] = useReducer(workflowReducer, INITIAL_WORKFLOW_STATE);
  const activeController = useRef<AbortController | null>(null);
  const pauseController = useRef<PauseController | null>(null);

  const abortActive = useCallback(() => {
    activeController.current?.abort();
    activeController.current = null;
    pauseController.current?.resume();
    pauseController.current = null;
  }, []);

  useEffect(() => abortActive, [abortActive]);

  const startScan = useCallback(
    async (settings: AppSettings) => {
      abortActive();
      onScanRestart();
      const controller = new AbortController();
      const pause = new PauseController();
      activeController.current = controller;
      pauseController.current = pause;
      dispatch({ type: 'START_SCAN' });

      try {
        await runScanWorkflow({
          api: createApi(settings),
          settings: { ...settings },
          signal: controller.signal,
          pauseController: pause,
          onProgress: (users, progress) => dispatch({ type: 'SCAN_PROGRESS', users, progress }),
        });
        if (!controller.signal.aborted) dispatch({ type: 'COMPLETE_SCAN' });
      } catch (error) {
        if (!isAbortError(error)) dispatch({ type: 'FAIL', error: toWorkflowError(error) });
      } finally {
        if (activeController.current === controller) activeController.current = null;
      }
    },
    [abortActive, createApi, onScanRestart],
  );

  const pauseScan = useCallback(() => {
    pauseController.current?.pause();
    dispatch({ type: 'PAUSE_SCAN' });
  }, []);

  const resumeScan = useCallback(() => {
    pauseController.current?.resume();
    dispatch({ type: 'RESUME_SCAN' });
  }, []);

  const cancelScan = useCallback(() => {
    abortActive();
    dispatch({ type: 'CANCEL_SCAN' });
  }, [abortActive]);

  const startUnfollow = useCallback(
    async (queue: UnfollowQueueItem[], settings: AppSettings) => {
      if (state.status !== 'scan_complete' || queue.length === 0) return;
      abortActive();
      const controller = new AbortController();
      activeController.current = controller;
      dispatch({ type: 'START_UNFOLLOW' });
      try {
        await runUnfollowWorkflow({
          api: createApi(settings),
          queue,
          settings: { ...settings },
          signal: controller.signal,
          onResult: (result) => dispatch({ type: 'UNFOLLOW_RESULT', result }),
        });
        if (!controller.signal.aborted) dispatch({ type: 'COMPLETE_UNFOLLOW' });
      } catch (error) {
        if (!isAbortError(error)) dispatch({ type: 'FAIL', error: toWorkflowError(error) });
      } finally {
        if (activeController.current === controller) activeController.current = null;
      }
    },
    [abortActive, createApi, state.status],
  );

  const cancelUnfollow = useCallback(() => {
    activeController.current?.abort();
    activeController.current = null;
    dispatch({ type: 'CANCEL_UNFOLLOW' });
  }, []);

  const reset = useCallback(() => {
    abortActive();
    dispatch({ type: 'RESET' });
  }, [abortActive]);

  return {
    state,
    startScan,
    pauseScan,
    resumeScan,
    cancelScan,
    startUnfollow,
    cancelUnfollow,
    reset,
  };
}
