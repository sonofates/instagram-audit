import { createAbortError } from '../utils/sleep';

export class PauseController {
  private paused = false;
  private waiters = new Set<() => void>();

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
    for (const resolve of this.waiters) resolve();
    this.waiters.clear();
  }

  async wait(signal: AbortSignal): Promise<void> {
    if (!this.paused) return;
    if (signal.aborted) throw createAbortError();

    await new Promise<void>((resolve, reject) => {
      const onAbort = (): void => {
        this.waiters.delete(onResume);
        reject(createAbortError());
      };
      const onResume = (): void => {
        signal.removeEventListener('abort', onAbort);
        resolve();
      };
      this.waiters.add(onResume);
      signal.addEventListener('abort', onAbort, { once: true });
    });
  }
}
