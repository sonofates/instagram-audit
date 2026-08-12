import { describe, expect, it } from 'vitest';
import { sleep } from './sleep';

describe('cancelable sleep', () => {
  it('rejects immediately when aborted', async () => {
    const controller = new AbortController();
    const waiting = sleep(60_000, controller.signal);
    controller.abort();
    await expect(waiting).rejects.toMatchObject({ name: 'AbortError' });
  });
});
