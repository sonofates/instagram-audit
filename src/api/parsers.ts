import { ApiError } from './errors';
import type { FollowingPage } from '../types/api';
import type { InstagramUser, Relationship } from '../types/domain';
import { isNonEmptyString, isRecord } from '../utils/guards';

function relationshipFromNode(node: Record<string, unknown>): Relationship {
  if (typeof node.follows_viewer !== 'boolean') return 'unknown';
  return node.follows_viewer ? 'follows_you' : 'not_following_you';
}

function profilePictureFromNode(node: Record<string, unknown>): string | null {
  if (isNonEmptyString(node.profile_pic_url)) return node.profile_pic_url;
  if (isRecord(node.reel) && isRecord(node.reel.owner)) {
    const nestedUrl = node.reel.owner.profile_pic_url;
    if (isNonEmptyString(nestedUrl)) return nestedUrl;
  }
  if (isRecord(node.hd_profile_pic_url_info)) {
    const hdUrl = node.hd_profile_pic_url_info.url;
    if (isNonEmptyString(hdUrl)) return hdUrl;
  }
  return null;
}

export function parseInstagramUser(value: unknown): InstagramUser {
  if (!isRecord(value) || !isNonEmptyString(value.id) || !isNonEmptyString(value.username)) {
    throw new ApiError("Instagram's account data no longer matches the expected format.", {
      errorType: 'contract_changed',
    });
  }

  return {
    id: value.id,
    username: value.username,
    fullName: typeof value.full_name === 'string' ? value.full_name : '',
    profilePictureUrl: profilePictureFromNode(value),
    isPrivate: typeof value.is_private === 'boolean' ? value.is_private : false,
    isVerified: typeof value.is_verified === 'boolean' ? value.is_verified : false,
    relationship: relationshipFromNode(value),
  };
}

export function parseFollowingPage(value: unknown): FollowingPage {
  if (!isRecord(value) || !isRecord(value.data) || !isRecord(value.data.user)) {
    throw new ApiError(
      "Instagram's web API response has changed. The scanner cannot safely continue.",
      {
        errorType: 'contract_changed',
      },
    );
  }
  const edgeFollow = value.data.user.edge_follow;
  if (
    !isRecord(edgeFollow) ||
    !Array.isArray(edgeFollow.edges) ||
    !isRecord(edgeFollow.page_info)
  ) {
    throw new ApiError(
      "Instagram's web API response has changed. The scanner cannot safely continue.",
      {
        errorType: 'contract_changed',
      },
    );
  }

  const users = edgeFollow.edges.map((edge) => {
    if (!isRecord(edge) || !('node' in edge)) {
      throw new ApiError("Instagram's account list no longer matches the expected format.", {
        errorType: 'contract_changed',
      });
    }
    return parseInstagramUser(edge.node);
  });

  const hasNextPage = edgeFollow.page_info.has_next_page === true;
  const cursor = edgeFollow.page_info.end_cursor;
  if (hasNextPage && !isNonEmptyString(cursor)) {
    throw new ApiError(
      "Instagram's pagination data is incomplete. The scanner cannot safely continue.",
      {
        errorType: 'contract_changed',
      },
    );
  }

  return {
    users,
    nextCursor: hasNextPage && typeof cursor === 'string' ? cursor : null,
    totalCount:
      typeof edgeFollow.count === 'number' && Number.isFinite(edgeFollow.count)
        ? edgeFollow.count
        : null,
  };
}

export function parseUnfollowSuccess(value: unknown): { success: true } {
  if (!isRecord(value) || value.status !== 'ok') {
    throw new ApiError('Instagram did not confirm that the account was unfollowed.', {
      errorType: 'contract_changed',
    });
  }
  const friendship = value.friendship_status;
  if (!isRecord(friendship) || friendship.following !== false) {
    throw new ApiError('Instagram returned a response but did not verify the unfollow.', {
      errorType: 'contract_changed',
    });
  }
  return { success: true };
}
