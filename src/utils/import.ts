import type { WhitelistEntry } from '../types/domain';
import { parseWhitelistDocument } from '../storage/schema';

export async function importWhitelistFile(file: File): Promise<WhitelistEntry[]> {
  if (file.size > 2 * 1024 * 1024) throw new Error('Whitelist file must be 2 MB or smaller.');
  let parsed: unknown;
  try {
    parsed = JSON.parse(await file.text()) as unknown;
  } catch {
    throw new Error('Whitelist file is not valid JSON.');
  }
  return parseWhitelistDocument(parsed);
}
