import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { user } from '../test/fixtures';
import { UserList } from './UserList';

describe('UserList profile photos', () => {
  const baseProps = {
    selectedIds: new Set<string>(),
    status: 'scan_complete' as const,
    actionsDisabled: false,
    onToggle: vi.fn(),
    onWhitelist: vi.fn(),
  };

  it('renders the profile photo URL returned by Instagram', () => {
    render(
      <UserList
        {...baseProps}
        users={[user('1', 'not_following_you', { profilePictureUrl: 'https://example.com/a.jpg' })]}
      />,
    );

    expect(screen.getByRole('img', { name: 'user1 profile photo' })).toHaveAttribute(
      'src',
      'https://example.com/a.jpg',
    );
    expect(screen.getByRole('img', { name: 'user1 profile photo' })).not.toHaveAttribute(
      'referrerpolicy',
    );
  });

  it('falls back to initials when a remote profile photo fails', () => {
    render(
      <UserList
        {...baseProps}
        users={[user('2', 'not_following_you', { profilePictureUrl: 'https://example.com/b.jpg' })]}
      />,
    );

    fireEvent.error(screen.getByRole('img', { name: 'user2 profile photo' }));
    expect(screen.queryByRole('img', { name: 'user2 profile photo' })).not.toBeInTheDocument();
    expect(screen.getByText('P2')).toBeInTheDocument();
  });

  it('links the profile photo and username to the Instagram profile', () => {
    render(<UserList {...baseProps} users={[user('3', 'not_following_you')]} />);

    const profileLink = screen.getByRole('link', { name: 'Open @user3 on Instagram' });
    expect(profileLink).toHaveAttribute('href', 'https://www.instagram.com/user3/');
    expect(profileLink).toHaveAttribute('target', '_blank');
    fireEvent.click(profileLink);
    expect(baseProps.onToggle).not.toHaveBeenCalled();
  });
});
