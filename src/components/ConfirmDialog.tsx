import { AlertTriangle, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { UnfollowQueueItem } from '../types/domain';

interface ConfirmDialogProps {
  queue: UnfollowQueueItem[];
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({ queue, onCancel, onConfirm }: ConfirmDialogProps) {
  const [acknowledged, setAcknowledged] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog ref={dialog} className="modal" onCancel={onCancel}>
      <div className="modal-heading danger-heading">
        <span>
          <AlertTriangle size={20} aria-hidden="true" />
        </span>
        <div>
          <h2>Confirm unfollow actions</h2>
          <p>This will change your Instagram account.</p>
        </div>
        <button
          type="button"
          className="icon-button"
          onClick={onCancel}
          aria-label="Close confirmation"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="modal-body">
        <p>
          You selected{' '}
          <strong>
            {queue.length} {queue.length === 1 ? 'account' : 'accounts'}
          </strong>
          . Each request runs individually and may be stopped by Instagram.
        </p>
        <ul className="preview-usernames">
          {queue.slice(0, 5).map((item) => (
            <li key={item.userId}>@{item.username}</li>
          ))}
          {queue.length > 5 && <li>and {queue.length - 5} more</li>}
        </ul>
        <label className="confirmation-check">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(event) => setAcknowledged(event.currentTarget.checked)}
          />
          I understand that this is a destructive account action.
        </label>
      </div>
      <div className="modal-actions">
        <button type="button" className="button secondary" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="button danger"
          disabled={!acknowledged}
          onClick={onConfirm}
        >
          Unfollow {queue.length} {queue.length === 1 ? 'account' : 'accounts'}
        </button>
      </div>
    </dialog>
  );
}
