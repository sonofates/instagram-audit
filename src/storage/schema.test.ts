import { describe, expect, it } from 'vitest';
import { mergeWhitelists, parseWhitelistDocument } from './schema';

describe('whitelist schema', () => {
  it('validates, normalizes, and deduplicates imported entries', () => {
    expect(
      parseWhitelistDocument({
        version: 1,
        users: [
          { id: '1', username: ' alpha ', ignored: true },
          { id: '1', username: 'alpha-new' },
        ],
      }),
    ).toEqual([{ id: '1', username: 'alpha-new' }]);
    expect(() => parseWhitelistDocument([{ id: 1, username: 'bad' }])).toThrow(
      /every whitelist entry/i,
    );
  });

  it('merges by stable user id', () => {
    expect(mergeWhitelists([{ id: '1', username: 'old' }], [{ id: '1', username: 'new' }])).toEqual(
      [{ id: '1', username: 'new' }],
    );
  });
});
