import { AlertTriangle, CircleCheck, Pause, Radar, ShieldX } from 'lucide-react';
import type { ScanState, UnfollowResult } from '../types/domain';

function statusCopy(state: ScanState, results: UnfollowResult[]): [string, string] {
  switch (state.status) {
    case 'idle':
      return ['Ready for a local audit', 'No requests run until you start the scan.'];
    case 'scanning':
      return ['Scanning following', 'New requests can be paused or stopped at any time.'];
    case 'scan_paused':
      return ['Scan paused', 'No new page request will begin until you resume.'];
    case 'scan_complete':
      return ['Scan complete', 'Review and explicitly select non-followers before any action.'];
    case 'unfollowing':
      return ['Applying confirmed actions', `${results.length} operation results recorded.`];
    case 'unfollow_complete':
      return ['Action run complete', 'Success and failure results are listed separately.'];
    case 'error':
      return ['Operation stopped safely', state.error?.message ?? 'An unexpected error occurred.'];
  }
}

export function ProgressPanel({ state, results }: { state: ScanState; results: UnfollowResult[] }) {
  const [title, description] = statusCopy(state, results);
  const Icon =
    state.status === 'error'
      ? ShieldX
      : state.status === 'scan_paused'
        ? Pause
        : ['scan_complete', 'unfollow_complete'].includes(state.status)
          ? CircleCheck
          : state.status === 'idle'
            ? AlertTriangle
            : Radar;
  const knownPercentage = state.progress.percentage ?? (state.status === 'idle' ? 0 : null);
  const barWidth = knownPercentage ?? 8;
  return (
    <section className="progress-panel" aria-live="polite">
      <div className="progress-copy">
        <span className="progress-symbol" data-status={state.status}>
          <Icon size={20} aria-hidden="true" />
        </span>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      <div
        className="progress-track"
        aria-label="Scan progress"
        aria-valuenow={knownPercentage ?? undefined}
        role="progressbar"
      >
        <span style={{ width: `${barWidth}%` }} />
      </div>
      <dl className="scan-metrics">
        <div>
          <dt>Accounts read</dt>
          <dd>{state.progress.accountsScanned}</dd>
        </div>
        <div>
          <dt>Pages</dt>
          <dd>{state.progress.pagesScanned}</dd>
        </div>
        <div>
          <dt>Expected</dt>
          <dd>{state.progress.expectedAccounts ?? '-'}</dd>
        </div>
      </dl>
    </section>
  );
}
