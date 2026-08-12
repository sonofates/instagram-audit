import { describe, expect, it } from 'vitest';
import { user } from '../test/fixtures';
import { usersToCsv } from './export';

describe('CSV export', () => {
  it('escapes quotes, commas, newlines, and preserves unicode', () => {
    const csv = usersToCsv([
      user('1', 'not_following_you', { username: 'çağrı', fullName: 'Ada "A",\nİstanbul' }),
    ]);
    expect(csv).toContain('çağrı');
    expect(csv).toContain('"Ada ""A"",\nİstanbul"');
    expect(csv.split('\r\n')).toHaveLength(2);
  });
});
