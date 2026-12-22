import type { Entry, Ledger } from './ledger';

/** What the database function save_log() takes. */
export type Changes = { upsert: Entry[]; remove: string[]; startDate: string | null; lastBackup: string | null };

const same = (a: Entry, b: Entry) =>
  a.date === b.date && a.agorot === b.agorot && a.client === b.client && a.note === b.note && a.equipment === b.equipment;

/**
 * What to send so that the database, last seen as `before`, holds `after`. Null when they match.
 * Sending only the difference is what lets a phone and a computer add entries on the same day.
 */
export function changesBetween(before: Ledger, after: Ledger): Changes | null {
  const old = new Map(before.entries.map((e) => [e.id, e]));
  const kept = new Set(after.entries.map((e) => e.id));
  const upsert = after.entries.filter((e) => {
    const was = old.get(e.id);
    return !was || !same(was, e);
  });
  const remove = before.entries.filter((e) => !kept.has(e.id)).map((e) => e.id);
  const settings = before.startDate !== after.startDate || before.lastBackup !== after.lastBackup;
  if (upsert.length === 0 && remove.length === 0 && !settings) return null;
  return { upsert, remove, startDate: after.startDate, lastBackup: after.lastBackup };
}
