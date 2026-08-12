import {
  FOLLOWING_PAGE_SIZE,
  INSTAGRAM_HOSTNAME,
  LEGACY_FOLLOWING_QUERY_HASH,
} from '../constants/api';
import type {
  CurrentInstagramUser,
  FollowingPage,
  InstagramApi,
  UnfollowApiSuccess,
} from '../types/api';
import { isNonEmptyString } from '../utils/guards';
import { ApiError } from './errors';
import { parseFollowingPage, parseUnfollowSuccess } from './parsers';
import { requestJson } from './request';

interface InstagramApiClientOptions {
  timeoutMs: number;
  maxRetries: number;
  location?: Location;
  cookieSource?: () => string;
}

function readCookie(name: string, cookieSource: () => string): string | null {
  const cookie = cookieSource()
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  return cookie ? decodeURIComponent(cookie.slice(name.length + 1)) : null;
}

export class InstagramApiClient implements InstagramApi {
  private readonly options: InstagramApiClientOptions;

  constructor(options: InstagramApiClientOptions) {
    this.options = options;
  }

  private assertInstagramOrigin(): void {
    const currentLocation = this.options.location ?? window.location;
    if (currentLocation.hostname !== INSTAGRAM_HOSTNAME) {
      throw new ApiError('Live scanning only runs on www.instagram.com.', {
        errorType: 'authentication',
      });
    }
  }

  private cookie(name: string): string | null {
    return readCookie(name, this.options.cookieSource ?? (() => document.cookie));
  }

  getCurrentUser(signal?: AbortSignal): Promise<CurrentInstagramUser> {
    try {
      signal?.throwIfAborted();
      this.assertInstagramOrigin();
      const id = this.cookie('ds_user_id');
      if (!isNonEmptyString(id)) {
        throw new ApiError('Instagram session information is missing. Sign in before scanning.', {
          errorType: 'authentication',
          status: 401,
        });
      }
      return Promise.resolve({ id });
    } catch (error) {
      return Promise.reject(error instanceof Error ? error : new Error('Authentication failed.'));
    }
  }

  async getFollowingPage(
    userId: string,
    cursor: string | null,
    signal?: AbortSignal,
  ): Promise<FollowingPage> {
    this.assertInstagramOrigin();
    if (!isNonEmptyString(userId)) {
      throw new ApiError('A valid Instagram user ID is required.', { errorType: 'authentication' });
    }
    const variables: Record<string, string | boolean | number> = {
      id: userId,
      include_reel: true,
      fetch_mutual: false,
      first: FOLLOWING_PAGE_SIZE,
    };
    if (cursor !== null) variables.after = cursor;
    const url = new URL('/graphql/query/', 'https://www.instagram.com');
    url.searchParams.set('query_hash', LEGACY_FOLLOWING_QUERY_HASH);
    url.searchParams.set('variables', JSON.stringify(variables));

    const body = await requestJson<unknown>(url, {
      method: 'GET',
      credentials: 'include',
      signal: signal ?? null,
      timeoutMs: this.options.timeoutMs,
      maxRetries: this.options.maxRetries,
    });
    return parseFollowingPage(body);
  }

  async unfollowUser(userId: string, signal?: AbortSignal): Promise<UnfollowApiSuccess> {
    this.assertInstagramOrigin();
    if (!isNonEmptyString(userId)) {
      throw new ApiError('A valid account ID is required to unfollow.', {
        errorType: 'bad_request',
      });
    }
    const csrfToken = this.cookie('csrftoken');
    if (!isNonEmptyString(csrfToken)) {
      throw new ApiError('Instagram CSRF session information is missing. Sign in again.', {
        errorType: 'authentication',
        status: 401,
      });
    }
    const body = await requestJson<unknown>(
      new URL(
        `/web/friendships/${encodeURIComponent(userId)}/unfollow/`,
        'https://www.instagram.com',
      ),
      {
        method: 'POST',
        credentials: 'include',
        headers: {
          'content-type': 'application/x-www-form-urlencoded',
          'x-csrftoken': csrfToken,
        },
        body: '',
        signal: signal ?? null,
        timeoutMs: this.options.timeoutMs,
        maxRetries: 0,
      },
    );
    return parseUnfollowSuccess(body);
  }
}
