import { Download, ShieldCheck, Trash2, Upload, X } from 'lucide-react';
import { useRef } from 'react';
import type { WhitelistEntry } from '../types/domain';

interface WhitelistPanelProps {
  entries: WhitelistEntry[];
  disabled: boolean;
  onRemove: (id: string) => void;
  onImport: (file: File) => void;
  onExport: () => void;
  onClear: () => void;
}

export function WhitelistPanel({
  entries,
  disabled,
  onRemove,
  onImport,
  onExport,
  onClear,
}: WhitelistPanelProps) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <section className="whitelist-panel">
      <div className="panel-intro">
        <div>
          <h2>Protected accounts</h2>
          <p>Whitelist checks run again immediately before a destructive run starts.</p>
        </div>
        <div className="button-row">
          <input
            ref={input}
            className="sr-only"
            type="file"
            disabled={disabled}
            accept="application/json,.json"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file) onImport(file);
              event.currentTarget.value = '';
            }}
          />
          <button
            type="button"
            className="button secondary"
            disabled={disabled}
            onClick={() => input.current?.click()}
          >
            <Upload size={15} /> Import
          </button>
          <button
            type="button"
            className="button secondary"
            disabled={disabled || !entries.length}
            onClick={onExport}
          >
            <Download size={15} /> Export
          </button>
          <button
            type="button"
            className="button danger-quiet"
            disabled={disabled || !entries.length}
            onClick={onClear}
          >
            <Trash2 size={15} /> Clear
          </button>
        </div>
      </div>
      {entries.length === 0 ? (
        <div className="empty-state">
          <ShieldCheck size={24} />
          <h3>No protected accounts yet</h3>
          <p>Add accounts from scan results or import a validated JSON file.</p>
        </div>
      ) : (
        <ul className="whitelist-list">
          {entries.map((entry) => (
            <li key={entry.id}>
              <span>
                <strong>@{entry.username}</strong>
                <small>{entry.fullName ?? `ID ${entry.id}`}</small>
              </span>
              <button
                type="button"
                className="icon-button"
                disabled={disabled}
                onClick={() => onRemove(entry.id)}
                aria-label={`Remove ${entry.username} from whitelist`}
              >
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
