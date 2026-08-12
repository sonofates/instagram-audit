import { describe, expect, it } from 'vitest';
import { ApiError } from './errors';
import { parseFollowingPage, parseInstagramUser, parseUnfollowSuccess } from './parsers';

describe('Instagram response parsers', () => {
  it('classifies only explicit boolean follows_viewer values', () => {
    expect(
      parseInstagramUser({ id: '1', username: 'one', follows_viewer: true }).relationship,
    ).toBe('follows_you');
    expect(
      parseInstagramUser({ id: '2', username: 'two', follows_viewer: false }).relationship,
    ).toBe('not_following_you');
    expect(parseInstagramUser({ id: '3', username: 'three' }).relationship).toBe('unknown');
    expect(parseInstagramUser({ id: '4', username: 'four', follows_viewer: 0 }).relationship).toBe(
      'unknown',
    );
  });

  it('preserves profile photos from Instagram account nodes', () => {
    expect(
      parseInstagramUser({
        id: '1',
        username: 'one',
        profile_pic_url: 'https://cdninstagram.example/avatar.jpg',
      }).profilePictureUrl,
    ).toBe('https://cdninstagram.example/avatar.jpg');
  });

  it('recovers the profile photo from nested Instagram payload variants', () => {
    expect(
      parseInstagramUser({
        id: '2',
        username: 'two',
        reel: { owner: { profile_pic_url: 'https://cdninstagram.example/nested.jpg' } },
      }).profilePictureUrl,
    ).toBe('https://cdninstagram.example/nested.jpg');
    expect(
      parseInstagramUser({
        id: '3',
        username: 'three',
        hd_profile_pic_url_info: { url: 'https://cdninstagram.example/hd.jpg' },
      }).profilePictureUrl,
    ).toBe('https://cdninstagram.example/hd.jpg');
  });

  it('rejects malformed user and pagination contracts', () => {
    expect(() => parseInstagramUser({ username: 'missing-id' })).toThrow(ApiError);
    expect(() =>
      parseFollowingPage({
        data: { user: { edge_follow: { edges: [], page_info: { has_next_page: true } } } },
      }),
    ).toThrow(/pagination/i);
  });

  it('requires positive server verification for unfollow success', () => {
    expect(parseUnfollowSuccess({ status: 'ok', friendship_status: { following: false } })).toEqual(
      { success: true },
    );
    expect(() => parseUnfollowSuccess({ status: 'ok' })).toThrow(/did not verify/i);
    expect(() =>
      parseUnfollowSuccess({ status: 'fail', friendship_status: { following: false } }),
    ).toThrow(/did not confirm/i);
  });
});
