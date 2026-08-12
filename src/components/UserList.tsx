import { useState } from 'react';
import { BadgeCheck, Lock, ShieldCheck, UserMinus } from 'lucide-react';
import type { InstagramUser, ScanStatus } from '../types/domain';

interface UserListProps {
  users: InstagramUser[];
  selectedIds: ReadonlySet<string>;
  status: ScanStatus;
  actionsDisabled: boolean;
  onToggle: (user: InstagramUser) => void;
  onWhitelist: (user: InstagramUser) => void;
}

function initials(user: InstagramUser): string {
  return (user.fullName || user.username)
    .split(/\s|\./)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

function ProfileAvatar({ user }: { user: InstagramUser }) {
  const [imageFailed, setImageFailed] = useState(false);
  const demoMatch = user.profilePictureUrl?.match(/^demo-avatar:(\d+)$/);

  if (demoMatch) {
    const index = Number(demoMatch[1]);
    const column = index % 5;
    const row = Math.floor(index / 5);
    return (
      <span className="avatar" aria-label={`${user.username} demo profile photo`}>
        <span
          className="demo-avatar"
          aria-hidden="true"
          style={{ backgroundPosition: `${column * 25}% ${row * 25}%` }}
        />
      </span>
    );
  }

  return (
    <span className="avatar">
      {user.profilePictureUrl && !imageFailed ? (
        <img
          src={user.profilePictureUrl}
          alt={`${user.username} profile photo`}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{initials(user)}</span>
      )}
    </span>
  );
}

export function UserList({
  users,
  selectedIds,
  status,
  actionsDisabled,
  onToggle,
  onWhitelist,
}: UserListProps) {
  if (users.length === 0) {
    return (
      <div className="empty-state">
        <ShieldCheck size={24} aria-hidden="true" />
        <h3>No matching accounts</h3>
        <p>Run a scan or adjust the current search and filters.</p>
      </div>
    );
  }

  return (
    <ul className="user-list" aria-label="Scanned accounts">
      {users.map((user) => {
        const eligible = status === 'scan_complete' && user.relationship === 'not_following_you';
        const selected = selectedIds.has(user.id);
        return (
          <li key={user.id} data-selected={selected}>
            <div className="user-select">
              <label className="select-control">
                <input
                  type="checkbox"
                  checked={selected}
                  disabled={!eligible}
                  onChange={() => onToggle(user)}
                  aria-label={`Select ${user.username}`}
                />
              </label>
              <a
                className="profile-link"
                href={`https://www.instagram.com/${encodeURIComponent(user.username)}/`}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open @${user.username} on Instagram`}
              >
                <ProfileAvatar user={user} />
                <span className="identity">
                  <strong>
                    @{user.username}
                    {user.isVerified && <BadgeCheck size={14} aria-label="Verified" />}
                  </strong>
                  <span>{user.fullName || 'Name unavailable'}</span>
                </span>
              </a>
            </div>
            <span className={`relationship ${user.relationship}`}>
              {user.relationship === 'not_following_you'
                ? 'Not following you'
                : user.relationship === 'follows_you'
                  ? 'Follows you'
                  : 'Unknown - protected'}
            </span>
            {user.isPrivate && (
              <Lock className="privacy-icon" size={14} aria-label="Private account" />
            )}
            <button
              type="button"
              className="icon-button"
              disabled={actionsDisabled}
              onClick={() => onWhitelist(user)}
              aria-label={`Add ${user.username} to whitelist`}
              title="Add to whitelist"
            >
              <UserMinus size={16} aria-hidden="true" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
