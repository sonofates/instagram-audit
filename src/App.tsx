import {
  Download,
  FileJson,
  Pause,
  Play,
  ScanSearch,
  Settings2,
  ShieldCheck,
  Square,
  UserMinus,
  X,
} from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { InstagramApiClient } from './api/InstagramApiClient';
import { ActivityPanel } from './components/ActivityPanel';
import { ClearWhitelistDialog } from './components/ClearWhitelistDialog';
import { ConfirmDialog } from './components/ConfirmDialog';
import { FilterBar } from './components/FilterBar';
import { ProgressPanel } from './components/ProgressPanel';
import { SettingsDialog } from './components/SettingsDialog';
import { StatusRail } from './components/StatusRail';
import { UserList } from './components/UserList';
import { WhitelistPanel } from './components/WhitelistPanel';
import { DEMO_HOSTS, INSTAGRAM_HOSTNAME } from './constants/api';
import { DEFAULT_FILTERS, RESULTS_PER_PAGE } from './constants/settings';
import { useWorkflow } from './hooks/useWorkflow';
import { buildSafeUnfollowQueue } from './hooks/unfollowWorkflow';
import { DemoInstagramApiClient } from './mocks/DemoInstagramApiClient';
import { filterUsers, maxPageFor, paginateUsers, withoutWhitelisted } from './state/selectors';
import { mergeWhitelists } from './storage/schema';
import { loadSettings, loadWhitelist, saveSettings, saveWhitelist } from './storage/localStorage';
import type {
  AppSettings,
  FilterState,
  InstagramUser,
  ResultTab,
  UnfollowQueueItem,
  WhitelistEntry,
} from './types/domain';
import {
  exportUnfollowResults,
  exportUsersCsv,
  exportUsersJson,
  exportWhitelist,
} from './utils/export';
import { importWhitelistFile } from './utils/import';

function initialNotice(): string | null {
  return loadWhitelist().message ?? loadSettings().message ?? null;
}

export default function App({ onClose }: { onClose?: () => void }) {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings().value);
  const [whitelist, setWhitelist] = useState<WhitelistEntry[]>(() => loadWhitelist().value);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState<ResultTab>('review');
  const [notice, setNotice] = useState<string | null>(initialNotice);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmQueue, setConfirmQueue] = useState<UnfollowQueueItem[] | null>(null);
  const [clearWhitelistOpen, setClearWhitelistOpen] = useState(false);

  const isDemo = DEMO_HOSTS.has(window.location.hostname);
  const isInstagram = window.location.hostname === INSTAGRAM_HOSTNAME;

  const createApi = useCallback(
    (operationSettings: AppSettings) =>
      isDemo
        ? new DemoInstagramApiClient()
        : new InstagramApiClient({
            timeoutMs: operationSettings.requestTimeoutMs,
            maxRetries: operationSettings.maxRetries,
          }),
    [isDemo],
  );

  const clearReviewState = useCallback(() => {
    setSelectedIds(new Set());
    setPage(1);
    setTab('review');
  }, []);
  const workflow = useWorkflow({ createApi, onScanRestart: clearReviewState });

  const reviewUsers = useMemo(
    () => withoutWhitelisted(workflow.state.users, whitelist),
    [workflow.state.users, whitelist],
  );
  const filteredUsers = useMemo(
    () => filterUsers(reviewUsers, filters, search),
    [reviewUsers, filters, search],
  );
  const pageCount = maxPageFor(filteredUsers);
  const pageUsers = useMemo(() => paginateUsers(filteredUsers, page), [filteredUsers, page]);
  const active = ['scanning', 'scan_paused', 'unfollowing'].includes(workflow.state.status);
  const scanComplete = workflow.state.status === 'scan_complete';

  const updateWhitelist = useCallback((entries: WhitelistEntry[]) => {
    try {
      saveWhitelist(entries);
      setWhitelist(entries);
      setSelectedIds(new Set());
    } catch {
      setNotice('The browser could not save the whitelist. No destructive action was started.');
    }
  }, []);

  function changeFilters(next: FilterState): void {
    setFilters(next);
    setPage(1);
    setSelectedIds(new Set());
  }

  function changeSearch(next: string): void {
    setSearch(next);
    setPage(1);
    setSelectedIds(new Set());
  }

  function changeTab(next: ResultTab): void {
    setTab(next);
    setSelectedIds(new Set());
  }

  function toggleUser(user: InstagramUser): void {
    if (!scanComplete || user.relationship !== 'not_following_you') return;
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(user.id)) next.delete(user.id);
      else next.add(user.id);
      return next;
    });
  }

  function addToWhitelist(user: InstagramUser): void {
    updateWhitelist(
      mergeWhitelists(whitelist, [
        { id: user.id, username: user.username, fullName: user.fullName },
      ]),
    );
    setNotice(`@${user.username} is now protected.`);
  }

  function selectPage(): void {
    if (!scanComplete) return;
    const eligibleIds = pageUsers
      .filter((user) => user.relationship === 'not_following_you')
      .map((user) => user.id);
    setSelectedIds((current) => new Set([...current, ...eligibleIds]));
  }

  function prepareUnfollow(): void {
    const queue = buildSafeUnfollowQueue({ selectedIds, users: workflow.state.users, whitelist });
    if (queue.length === 0) {
      setNotice('No currently eligible, non-whitelisted accounts are selected.');
      return;
    }
    setConfirmQueue(queue);
  }

  function confirmUnfollow(): void {
    const queue = buildSafeUnfollowQueue({ selectedIds, users: workflow.state.users, whitelist });
    setConfirmQueue(null);
    if (queue.length === 0) {
      setNotice('The selection changed. Nothing was unfollowed.');
      return;
    }
    setSelectedIds(new Set());
    setTab('activity');
    void workflow.startUnfollow(queue, settings);
  }

  async function importWhitelist(file: File): Promise<void> {
    try {
      const entries = await importWhitelistFile(file);
      updateWhitelist(mergeWhitelists(whitelist, entries));
      setNotice(`${entries.length} validated whitelist entries imported.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Whitelist import failed.');
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark">
            <ShieldCheck size={17} aria-hidden="true" />
          </span>
          <span>Following Audit</span>
        </div>
        <div className="environment-badge" data-demo={isDemo}>
          {isDemo
            ? 'Local preview · no real account'
            : isInstagram
              ? 'Instagram origin'
              : 'Unsupported origin'}
        </div>
        <button
          type="button"
          className="icon-button settings-button"
          onClick={() => setSettingsOpen(true)}
          aria-label="Open settings"
        >
          <Settings2 size={18} aria-hidden="true" />
        </button>
        {onClose && (
          <button
            type="button"
            className="icon-button close-button"
            onClick={onClose}
            aria-label="Close Following Audit"
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </header>

      <main id="main" className="app-main">
        <aside className="workflow-sidebar">
          <div className="sidebar-heading">
            <p className="kicker">Local browser workflow</p>
            <h1>Know the state before you act.</h1>
            <p>Unknown relationships stay protected. Failed requests never become success.</p>
          </div>
          <StatusRail status={workflow.state.status} />
          <div className="privacy-note">
            <ShieldCheck size={16} aria-hidden="true" />
            <p>
              <strong>Private by design</strong>
              <span>No telemetry, external backend, or stored session secrets.</span>
            </p>
          </div>
        </aside>

        <div className="workspace">
          {notice && (
            <div className="notice" role="status">
              <span>{notice}</span>
              <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss notice">
                Dismiss
              </button>
            </div>
          )}
          {!isDemo && !isInstagram && (
            <div className="notice warning" role="alert">
              Live mode only runs on www.instagram.com. Use localhost for the isolated preview.
            </div>
          )}

          <ProgressPanel state={workflow.state} results={workflow.state.unfollowResults} />

          <div className="primary-actions" aria-label="Workflow controls">
            {workflow.state.status === 'idle' && (
              <button
                type="button"
                className="button primary"
                disabled={!isDemo && !isInstagram}
                onClick={() => void workflow.startScan(settings)}
              >
                <ScanSearch size={16} /> Start scan
              </button>
            )}
            {workflow.state.status === 'scanning' && (
              <>
                <button type="button" className="button secondary" onClick={workflow.pauseScan}>
                  <Pause size={16} /> Pause
                </button>
                <button type="button" className="button danger-quiet" onClick={workflow.cancelScan}>
                  <Square size={15} /> Stop scan
                </button>
              </>
            )}
            {workflow.state.status === 'scan_paused' && (
              <>
                <button type="button" className="button primary" onClick={workflow.resumeScan}>
                  <Play size={16} /> Resume
                </button>
                <button type="button" className="button danger-quiet" onClick={workflow.cancelScan}>
                  <Square size={15} /> Stop scan
                </button>
              </>
            )}
            {['scan_complete', 'unfollow_complete', 'error'].includes(workflow.state.status) && (
              <button
                type="button"
                className="button secondary"
                onClick={() => void workflow.startScan(settings)}
              >
                <ScanSearch size={16} /> New scan
              </button>
            )}
            {workflow.state.status === 'unfollowing' && (
              <button
                type="button"
                className="button danger-quiet"
                onClick={workflow.cancelUnfollow}
              >
                <Square size={15} /> Stop after current request
              </button>
            )}
            <span className="settings-snapshot">
              Settings are snapshotted when an operation starts.
            </span>
          </div>

          <nav className="tabs" aria-label="Audit views">
            <button
              type="button"
              aria-current={tab === 'review' ? 'page' : undefined}
              onClick={() => changeTab('review')}
            >
              Review <span>{reviewUsers.length}</span>
            </button>
            <button
              type="button"
              aria-current={tab === 'whitelist' ? 'page' : undefined}
              onClick={() => changeTab('whitelist')}
            >
              Whitelist <span>{whitelist.length}</span>
            </button>
            <button
              type="button"
              aria-current={tab === 'activity' ? 'page' : undefined}
              onClick={() => changeTab('activity')}
            >
              Activity <span>{workflow.state.unfollowResults.length}</span>
            </button>
          </nav>

          {tab === 'review' && (
            <section className="review-panel">
              <div className="review-toolbar">
                <FilterBar
                  filters={filters}
                  search={search}
                  disabled={workflow.state.users.length === 0}
                  onFiltersChange={changeFilters}
                  onSearchChange={changeSearch}
                />
                <div className="export-actions">
                  <button
                    type="button"
                    className="button secondary"
                    disabled={!filteredUsers.length}
                    onClick={() => exportUsersJson(filteredUsers)}
                  >
                    <FileJson size={15} /> JSON
                  </button>
                  <button
                    type="button"
                    className="button secondary"
                    disabled={!filteredUsers.length}
                    onClick={() => exportUsersCsv(filteredUsers)}
                  >
                    <Download size={15} /> CSV
                  </button>
                </div>
              </div>
              <div className="selection-bar">
                <p>
                  <strong>{selectedIds.size}</strong> selected · only visible, eligible accounts
                  remain queued
                </p>
                <div className="button-row">
                  <button
                    type="button"
                    className="button tertiary"
                    disabled={!scanComplete || !pageUsers.length}
                    onClick={selectPage}
                  >
                    Select page
                  </button>
                  <button
                    type="button"
                    className="button tertiary"
                    disabled={!selectedIds.size}
                    onClick={() => setSelectedIds(new Set())}
                  >
                    Clear selection
                  </button>
                </div>
              </div>
              <UserList
                users={pageUsers}
                selectedIds={selectedIds}
                status={workflow.state.status}
                actionsDisabled={workflow.state.status === 'unfollowing'}
                onToggle={toggleUser}
                onWhitelist={addToWhitelist}
              />
              <div className="pagination" aria-label="Pagination">
                <button
                  type="button"
                  className="button tertiary"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Previous
                </button>
                <span>
                  Page {Math.min(page, pageCount)} of {pageCount} · {RESULTS_PER_PAGE} per page
                </span>
                <button
                  type="button"
                  className="button tertiary"
                  disabled={page >= pageCount}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </button>
              </div>
              <div className="destructive-bar">
                <div>
                  <UserMinus size={18} aria-hidden="true" />
                  <p>
                    <strong>Unfollow selected accounts</strong>
                    <span>Available only after a completed scan and explicit confirmation.</span>
                  </p>
                </div>
                <button
                  type="button"
                  className="button danger"
                  disabled={!scanComplete || selectedIds.size === 0 || active}
                  onClick={prepareUnfollow}
                >
                  Review {selectedIds.size} selected
                </button>
              </div>
            </section>
          )}

          {tab === 'whitelist' && (
            <WhitelistPanel
              entries={whitelist}
              disabled={workflow.state.status === 'unfollowing'}
              onRemove={(id) => updateWhitelist(whitelist.filter((entry) => entry.id !== id))}
              onImport={(file) => void importWhitelist(file)}
              onExport={() => exportWhitelist(whitelist)}
              onClear={() => setClearWhitelistOpen(true)}
            />
          )}
          {tab === 'activity' && (
            <ActivityPanel
              results={workflow.state.unfollowResults}
              onExport={() => exportUnfollowResults(workflow.state.unfollowResults)}
            />
          )}
        </div>
      </main>

      <footer className="app-footer">
        This project uses Instagram’s private web APIs, which may change without notice. Automated
        account actions may trigger restrictions regardless of pacing.
      </footer>

      {settingsOpen && (
        <SettingsDialog
          settings={settings}
          onCancel={() => setSettingsOpen(false)}
          onSave={(next) => {
            try {
              saveSettings(next);
              setSettings(next);
              setSettingsOpen(false);
              setNotice('Pacing settings saved for future operations.');
            } catch {
              setNotice('The browser could not save settings.');
            }
          }}
        />
      )}
      {confirmQueue && (
        <ConfirmDialog
          queue={confirmQueue}
          onCancel={() => setConfirmQueue(null)}
          onConfirm={confirmUnfollow}
        />
      )}
      {clearWhitelistOpen && (
        <ClearWhitelistDialog
          count={whitelist.length}
          onCancel={() => setClearWhitelistOpen(false)}
          onConfirm={() => {
            updateWhitelist([]);
            setClearWhitelistOpen(false);
            setNotice('Whitelist cleared. No accounts were unfollowed.');
          }}
        />
      )}
    </div>
  );
}
