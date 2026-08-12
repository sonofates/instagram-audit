import { Check, Circle, LoaderCircle, Pause, X } from 'lucide-react';
import type { ScanStatus } from '../types/domain';

const steps = [
  { key: 'scan', label: 'Scan following' },
  { key: 'review', label: 'Review safely' },
  { key: 'action', label: 'Confirm actions' },
] as const;

function stepState(status: ScanStatus, key: (typeof steps)[number]['key']) {
  const scanDone = ['scan_complete', 'unfollowing', 'unfollow_complete'].includes(status);
  if (status === 'error') return key === 'scan' ? 'error' : 'pending';
  if (key === 'scan') {
    if (scanDone) return 'done';
    if (status === 'scan_paused') return 'paused';
    if (status === 'scanning') return 'active';
  }
  if (key === 'review') {
    if (status === 'scan_complete') return 'active';
    if (['unfollowing', 'unfollow_complete'].includes(status)) return 'done';
  }
  if (key === 'action') {
    if (status === 'unfollowing') return 'active';
    if (status === 'unfollow_complete') return 'done';
  }
  return 'pending';
}

export function StatusRail({ status }: { status: ScanStatus }) {
  return (
    <ol className="status-rail" aria-label="Audit workflow">
      {steps.map((step) => {
        const state = stepState(status, step.key);
        const Icon =
          state === 'done'
            ? Check
            : state === 'active'
              ? LoaderCircle
              : state === 'paused'
                ? Pause
                : state === 'error'
                  ? X
                  : Circle;
        return (
          <li key={step.key} data-state={state}>
            <span className="rail-icon">
              <Icon size={14} aria-hidden="true" />
            </span>
            <span>{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
