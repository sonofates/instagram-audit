import { Save, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { SETTINGS_LIMITS } from '../constants/settings';
import type { AppSettings } from '../types/domain';
import { validateSettings } from '../utils/settings';

interface SettingsDialogProps {
  settings: AppSettings;
  onCancel: () => void;
  onSave: (settings: AppSettings) => void;
}

const fields: Array<{ key: keyof AppSettings; label: string; help: string }> = [
  {
    key: 'scanDelayMs',
    label: 'Delay between scan pages',
    help: 'Milliseconds. Affects future operations.',
  },
  { key: 'scanBatchPauseMs', label: 'Pause after five scan pages', help: 'Milliseconds.' },
  { key: 'unfollowDelayMs', label: 'Delay between unfollows', help: 'Milliseconds.' },
  { key: 'unfollowBatchPauseMs', label: 'Pause after five unfollows', help: 'Milliseconds.' },
  { key: 'requestTimeoutMs', label: 'Request timeout', help: 'Milliseconds.' },
  {
    key: 'maxRetries',
    label: 'Transient scan retries',
    help: '0–3. Never used for auth, blocks, or rate limits.',
  },
];

export function SettingsDialog({ settings, onCancel, onSave }: SettingsDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Record<keyof AppSettings, string>>(
    () =>
      Object.fromEntries(
        Object.entries(settings).map(([key, value]) => [key, String(value)]),
      ) as Record<keyof AppSettings, string>,
  );
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  function submit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const candidate = Object.fromEntries(
      Object.entries(draft).map(([key, value]) => [key, Number(value)]),
    );
    const result = validateSettings(candidate);
    if (result.errors.length) {
      setErrors(result.errors);
      return;
    }
    onSave(result.value);
  }

  return (
    <dialog ref={dialog} className="modal settings-modal" onCancel={onCancel}>
      <form onSubmit={submit}>
        <div className="modal-heading">
          <span>
            <Save size={20} aria-hidden="true" />
          </span>
          <div>
            <h2>Request pacing</h2>
            <p>Saved changes apply only to future operations.</p>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onCancel}
            aria-label="Close settings"
          >
            <X size={18} />
          </button>
        </div>
        <div className="settings-fields">
          {fields.map(({ key, label, help }) => (
            <label key={key}>
              <span>{label}</span>
              <input
                type="number"
                required
                step="1"
                min={SETTINGS_LIMITS[key].min}
                max={SETTINGS_LIMITS[key].max}
                value={draft[key]}
                onChange={(event) => setDraft({ ...draft, [key]: event.currentTarget.value })}
              />
              <small>
                {help} Allowed: {SETTINGS_LIMITS[key].min}–{SETTINGS_LIMITS[key].max}.
              </small>
            </label>
          ))}
          {errors.length > 0 && (
            <div className="form-errors" role="alert">
              {errors.map((error) => (
                <p key={error}>{error}</p>
              ))}
            </div>
          )}
          <p className="settings-warning">
            Pacing does not prevent restrictions. Instagram may limit automated activity at any
            speed.
          </p>
        </div>
        <div className="modal-actions">
          <button type="button" className="button secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="button primary">
            Save settings
          </button>
        </div>
      </form>
    </dialog>
  );
}
