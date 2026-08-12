import { Trash2, X } from 'lucide-react';
import { useEffect, useRef } from 'react';

export function ClearWhitelistDialog({
  count,
  onCancel,
  onConfirm,
}: {
  count: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  return (
    <dialog ref={dialog} className="modal" onCancel={onCancel}>
      <div className="modal-heading">
        <span>
          <Trash2 size={20} aria-hidden="true" />
        </span>
        <div>
          <h2>Clear whitelist?</h2>
          <p>
            {count} protected {count === 1 ? 'account' : 'accounts'} will be removed.
          </p>
        </div>
        <button type="button" className="icon-button" onClick={onCancel} aria-label="Close dialog">
          <X size={18} />
        </button>
      </div>
      <div className="modal-body">
        <p>Cancel leaves the whitelist unchanged. This does not unfollow anyone.</p>
      </div>
      <div className="modal-actions">
        <button type="button" className="button secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="button danger" onClick={onConfirm}>
          Clear whitelist
        </button>
      </div>
    </dialog>
  );
}
