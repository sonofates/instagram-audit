import { describe, expect, it } from 'vitest';
import { DEFAULT_FILTERS, RESULTS_PER_PAGE } from '../constants/settings';
import { user } from '../test/fixtures';
import { filterUsers, maxPageFor, paginateUsers, withoutWhitelisted } from './selectors';

describe('account selectors', () => {
  const users = [
    user('1', 'not_following_you', { username: 'alpha', isPrivate: true }),
    user('2', 'follows_you', { username: 'beta', isVerified: true }),
    user('3', 'unknown', { fullName: 'Gamma Name' }),
  ];

  it('filters relationship, search, privacy, and verification explicitly', () => {
    expect(filterUsers(users, DEFAULT_FILTERS, '')).toEqual([users[0]]);
    expect(filterUsers(users, { ...DEFAULT_FILTERS, relationship: 'all' }, 'gamma')).toEqual([
      users[2],
    ]);
    expect(
      filterUsers(users, { relationship: 'all', privacy: 'public', verifiedOnly: true }, ''),
    ).toEqual([users[1]]);
  });

  it('paginates without mutating data', () => {
    const many = Array.from({ length: RESULTS_PER_PAGE + 1 }, (_, index) => user(String(index)));
    expect(paginateUsers(many, 2)).toHaveLength(1);
    expect(maxPageFor(many)).toBe(2);
    expect(many).toHaveLength(RESULTS_PER_PAGE + 1);
  });

  it('excludes whitelisted accounts', () => {
    expect(withoutWhitelisted(users, [{ id: '1', username: 'alpha' }])).toEqual(users.slice(1));
  });
});
