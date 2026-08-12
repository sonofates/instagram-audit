import type { InstagramUser } from '../types/domain';

export function user(
  id: string,
  relationship: InstagramUser['relationship'] = 'not_following_you',
  overrides: Partial<InstagramUser> = {},
): InstagramUser {
  return {
    id,
    username: `user${id}`,
    fullName: `Person ${id}`,
    profilePictureUrl: null,
    isPrivate: false,
    isVerified: false,
    relationship,
    ...overrides,
  };
}
