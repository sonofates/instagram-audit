import { describe, expect, it } from 'vitest';
import { user } from '../test/fixtures';
import { reconcileSelection, selectableUsers } from './selection';

describe('selection safety', () => {
  it('removes invisible and whitelisted accounts from selection', () => {
    const visible = [user('1'), user('2')];
    const result = reconcileSelection(new Set(['1', '2', '3']), visible, [
      { id: '2', username: 'user2' },
    ]);
    expect([...result]).toEqual(['1']);
  });

  it('allows only known non-followers that are not whitelisted', () => {
    const users = [user('1'), user('2', 'unknown'), user('3', 'follows_you')];
    expect(selectableUsers(users, [{ id: '1', username: 'user1' }])).toEqual([]);
  });
});
