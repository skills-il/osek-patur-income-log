import type { Entry, Ledger } from './ledger';

/** What the database function save_log() takes. */
export type Changes = {
  /** First delete everything this person has, also what this device never saw. */
  replace?: true;
  upsert: Entry[];
  remove: string[];
  /** Left out when unchanged, so that a tab that is behind does not undo another device's change. */
  startDate?: string | null;
  lastBackup?: string | null;
};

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
  const changes: Changes = { upsert, remove };
  if (before.startDate !== after.startDate) changes.startDate = after.startDate;
  if (before.lastBackup !== after.lastBackup) changes.lastBackup = after.lastBackup;
  return upsert.length === 0 && remove.length === 0 && Object.keys(changes).length === 2 ? null : changes;
}

/** Makes the database hold exactly this log. For restoring a backup and for deleting everything. */
export const replaceWith = (log: Ledger): Changes =>
  ({ replace: true, upsert: log.entries, remove: [], startDate: log.startDate, lastBackup: log.lastBackup });
