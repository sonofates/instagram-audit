import type { InstagramUser, UnfollowResult, WhitelistEntry } from '../types/domain';

function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function csvCell(value: string | boolean | number | null | undefined): string {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function usersToCsv(users: InstagramUser[]): string {
  const rows = users.map((user) => [
    user.id,
    user.username,
    user.fullName,
    user.relationship,
    user.isPrivate,
    user.isVerified,
  ]);
  return [['id', 'username', 'full_name', 'relationship', 'is_private', 'is_verified'], ...rows]
    .map((row) => row.map(csvCell).join(','))
    .join('\r\n');
}

export function exportUsersJson(users: InstagramUser[]): void {
  downloadBlob(
    `following-audit-${new Date().toISOString().slice(0, 10)}.json`,
    new Blob(
      [JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), users }, null, 2)],
      {
        type: 'application/json;charset=utf-8',
      },
    ),
  );
}

export function exportUsersCsv(users: InstagramUser[]): void {
  downloadBlob(
    `following-audit-${new Date().toISOString().slice(0, 10)}.csv`,
    new Blob([`\uFEFF${usersToCsv(users)}`], { type: 'text/csv;charset=utf-8' }),
  );
}

export function exportWhitelist(entries: WhitelistEntry[]): void {
  downloadBlob(
    `following-audit-whitelist-${new Date().toISOString().slice(0, 10)}.json`,
    new Blob([JSON.stringify({ version: 1, users: entries }, null, 2)], {
      type: 'application/json;charset=utf-8',
    }),
  );
}

export function exportUnfollowResults(results: UnfollowResult[]): void {
  downloadBlob(
    `following-audit-activity-${new Date().toISOString().slice(0, 10)}.json`,
    new Blob([JSON.stringify({ version: 1, results }, null, 2)], {
      type: 'application/json;charset=utf-8',
    }),
  );
}
