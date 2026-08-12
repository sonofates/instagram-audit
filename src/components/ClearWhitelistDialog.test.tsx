import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ClearWhitelistDialog } from './ClearWhitelistDialog';

describe('clear whitelist confirmation', () => {
  it('does nothing destructive when cancelled', async () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    render(<ClearWhitelistDialog count={2} onCancel={onCancel} onConfirm={onConfirm} />);
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
