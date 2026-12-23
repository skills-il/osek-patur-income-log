/** The income log: pure functions, amounts in agorot, dates as YYYY-MM-DD. */
export type Entry = {
  id: string;
  date: string;
  agorot: number;
  client: string;
  note: string;
  /** Selling the business's own equipment. Recorded, but not part of the yearly turnover. */
  equipment: boolean;
};

export type Ledger = { version: 1; startDate: string | null; lastBackup: string | null; entries: Entry[] };

export const emptyLedger = (): Ledger => ({ version: 1, startDate: null, lastBackup: null, entries: [] });

const DAY = 86_400_000;
const MIN_DAYS_TO_PROJECT = 60;
const NEAR = 0.8;

const utc = (d: string) => Date.parse(`${d}T00:00:00Z`);
export const yearOf = (d: string) => Number(d.slice(0, 4));

export function isDate(d: unknown): d is string {
  if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const t = utc(d);
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === d;
}

/** Today where the user is, not in UTC. */
export function localToday(now = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return [now.getFullYear(), two(now.getMonth() + 1), two(now.getDate())].join('-');
}

/** "1,234.50" to agorot; null for anything that is not a positive amount. */
export function parseAmount(text: string): number | null {
  const s = text.replace(/[₪\s]/g, '');
  if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(s)) return null;
  const agorot = Math.round(Number(s.replaceAll(',', '')) * 100);
  return agorot > 0 && Number.isSafeInteger(agorot) ? agorot : null;
}

const inYear = (entries: Entry[], year: number) => entries.filter((e) => yearOf(e.date) === year);
const sum = (entries: Entry[]) => entries.reduce((a, e) => a + e.agorot, 0);

export function yearTotals(entries: Entry[], year: number) {
  const mine = inYear(entries, year);
  return { counted: sum(mine.filter((e) => !e.equipment)), equipment: sum(mine.filter((e) => e.equipment)), count: mine.length };
}

export function monthTotals(entries: Entry[], year: number): number[] {
  const months = Array<number>(12).fill(0);
  for (const e of inYear(entries, year)) if (!e.equipment) months[Number(e.date.slice(5, 7)) - 1] += e.agorot;
  return months;
}

export type Level = 'ok' | 'near' | 'over';
export function level(total: number, ceiling: number): Level {
  if (total > ceiling) return 'over';
  return total >= ceiling * NEAR ? 'near' : 'ok';
}

function activity(year: number, today: string, startDate: string | null) {
  const from = utc(startDate && yearOf(startDate) === year ? startDate : `${year}-01-01`);
  const days = (utc(`${year}-12-31`) - from) / DAY + 1;
  const passed = Math.min(days, Math.max(0, (utc(today) - from) / DAY + 1));
  return { from, days, passed };
}

/** The share of the year that has passed, today included, counted from the opening date. */
export function yearElapsed(year: number, today: string, startDate: string | null): number {
  const { days, passed } = activity(year, today, startDate);
  return passed / days;
}

/** Where the year ends if income keeps the pace so far. Null when it is too early to say. */
export function projection(entries: Entry[], year: number, today: string, startDate: string | null): number | null {
  const { days, passed } = activity(year, today, startDate);
  if (yearOf(today) !== year || passed < MIN_DAYS_TO_PROJECT) return null;
  const mine = inYear(entries, year).filter((e) => !e.equipment);
  const soFar = sum(mine.filter((e) => e.date <= today));
  return Math.max(Math.round((soFar / passed) * days), sum(mine));
}

export type Step = { recorded: number; expected: number | null };

/**
 * The year as it climbs: for each month, what was recorded from January to its end, and, from the
 * current month on, where the same pace would bring it. December's `expected` is `projection`.
 */
export function climb(entries: Entry[], year: number, today: string, startDate: string | null): Step[] {
  const { from, passed } = activity(year, today, startDate);
  const paced = projection(entries, year, today, startDate) !== null;
  const soFar = sum(inYear(entries, year).filter((e) => !e.equipment && e.date <= today));
  let recorded = 0;
  return monthTotals(entries, year).map((total, i) => {
    recorded += total;
    if (!paced || i + 1 < Number(today.slice(5, 7))) return { recorded, expected: null };
    const days = (Date.UTC(year, i + 1, 0) - from) / DAY + 1;
    return { recorded, expected: Math.max(Math.round((soFar / passed) * days), recorded) };
  });
}

/** The first month, 0 to 11, whose pace ends above the ceiling. Null when none does. */
export function crossingMonth(steps: Step[], ceiling: number): number | null {
  const i = steps.findIndex((s) => s.expected !== null && s.expected > ceiling);
  return i === -1 ? null : i;
}

/**
 * For a business that opened after January: the average month of activity times twelve. This is how
 * its first, partial year is measured when it is classified for the next one (regulation 14(a) of
 * the registration regulations). The yearly ceiling itself is not reduced.
 */
export function yearlyBasis(entries: Entry[], year: number, today: string, startDate: string | null): number | null {
  if (!startDate || yearOf(startDate) !== year || startDate.slice(5, 7) === '01' || today < startDate) return null;
  const last = yearOf(today) === year ? Number(today.slice(5, 7)) : 12;
  const months = last - Number(startDate.slice(5, 7)) + 1;
  const soFar = inYear(entries, year).filter((e) => !e.equipment && e.date <= today);
  return Math.round((sum(soFar) / months) * 12);
}

/** A cell a spreadsheet will show as text, never run as a formula. */
function cell(text: string): string {
  const safe = /^\s*[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

export const byDate = (a: Entry, b: Entry) => a.date.localeCompare(b.date);

export function toCsv(entries: Entry[], year: number): string {
  const rows = inYear(entries, year).sort(byDate).map((e) =>
    [e.date, cell(e.client), cell(e.note), (e.agorot / 100).toFixed(2), e.equipment ? 'לא' : 'כן'].join(','));
  return `\uFEFF${['תאריך,לקוח,פירוט,סכום,נספר במחזור', ...rows].join('\r\n')}\r\n`;
}

function isEntry(e: unknown): e is Entry {
  if (typeof e !== 'object' || e === null) return false;
  const x = e as Record<string, unknown>;
  return typeof x.id === 'string' && x.id !== '' && isDate(x.date) && Number.isSafeInteger(x.agorot) && (x.agorot as number) > 0
    && typeof x.client === 'string' && typeof x.note === 'string' && typeof x.equipment === 'boolean';
}

/** Reads a backup file, or null. All or nothing: a half-read log would hide missing income. */
export function parseBackup(raw: string): Ledger | null {
  let d: Record<string, unknown>;
  try {
    d = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof d !== 'object' || d === null || d.version !== 1 || !Array.isArray(d.entries) || !d.entries.every(isEntry)) return null;
  const optionalDate = (v: unknown) => v === null || isDate(v);
  if (!optionalDate(d.startDate) || !optionalDate(d.lastBackup)) return null;
  if (new Set(d.entries.map((e) => e.id)).size !== d.entries.length) return null;
  const entries = d.entries.map(({ id, date, agorot, client, note, equipment }) => ({ id, date, agorot, client, note, equipment }));
  return { version: 1, startDate: d.startDate as string | null, lastBackup: d.lastBackup as string | null, entries };
}

const shekels = new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', minimumFractionDigits: 0, maximumFractionDigits: 2 });
export const money = (agorot: number) => shekels.format(agorot / 100);
/** Rounded to the shekel, for estimates that should not look exact. */
export const roughMoney = (agorot: number) => shekels.format(Math.round(agorot / 100));
