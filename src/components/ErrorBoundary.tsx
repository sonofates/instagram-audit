import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCcw, ShieldAlert } from 'lucide-react';
import { clearAppStorage } from '../storage/localStorage';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Following Audit render failure', error.name, info.componentStack);
  }

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="fatal-screen">
        <ShieldAlert aria-hidden="true" size={32} />
        <h1>The interface could not recover</h1>
        <p>
          No network action was started. Reload the page, or reset only this app’s local settings.
        </p>
        <div className="button-row">
          <button
            type="button"
            className="button secondary"
            onClick={() => window.location.reload()}
          >
            Reload
          </button>
          <button
            type="button"
            className="button danger"
            onClick={() => {
              clearAppStorage();
              window.location.reload();
            }}
          >
            <RotateCcw size={16} aria-hidden="true" /> Reset local data
          </button>
        </div>
      </main>
    );
  }
}
