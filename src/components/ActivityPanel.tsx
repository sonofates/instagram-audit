import { CheckCircle2, Download, XCircle } from 'lucide-react';
import type { UnfollowResult } from '../types/domain';

export function ActivityPanel({
  results,
  onExport,
}: {
  results: UnfollowResult[];
  onExport: () => void;
}) {
  const successes = results.filter((result) => result.outcome === 'success').length;
  const failures = results.filter((result) => result.outcome === 'failed').length;
  return (
    <section className="activity-panel">
      <div className="panel-intro">
        <div>
          <h2>Operation results</h2>
          <p>
            {successes} verified succeeded · {failures} failed
          </p>
        </div>
        <button
          type="button"
          className="button secondary"
          disabled={!results.length}
          onClick={onExport}
        >
          <Download size={15} /> Export log
        </button>
      </div>
      {results.length === 0 ? (
        <div className="empty-state">
          <CheckCircle2 size={24} />
          <h3>No action results</h3>
          <p>Results appear here only after a confirmed unfollow run.</p>
        </div>
      ) : (
        <ul className="activity-list">
          {results.map((result, index) => (
            <li key={`${result.userId}-${result.timestamp}-${index}`} data-outcome={result.outcome}>
              {result.outcome === 'success' ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
              <span>
                <strong>@{result.username}</strong>
                <small>{result.message}</small>
              </span>
              <time dateTime={result.timestamp}>
                {new Date(result.timestamp).toLocaleTimeString()}
              </time>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
