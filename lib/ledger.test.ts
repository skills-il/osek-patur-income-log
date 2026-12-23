import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  type Entry, climb, crossingMonth, emptyLedger, yearlyBasis, level, monthTotals, parseAmount, parseBackup, projection, toCsv, yearElapsed, yearTotals,
} from './ledger.ts';

const entry = (date: string, shekels: number, more: Partial<Entry> = {}): Entry => ({
  id: `${date}-${shekels}`, date, agorot: Math.round(shekels * 100), client: '', note: '', equipment: false, ...more,
});

test('amounts are read the way people type them, and kept in agorot', () => {
  assert.equal(parseAmount('1,234.50'), 123450);
  assert.equal(parseAmount(' ₪ 800 '), 80000);
  assert.equal(parseAmount('0.1'), 10);
  for (const bad of ['', '0', '-5', 'abc', '1.234', '1e5', '12,34']) assert.equal(parseAmount(bad), null, bad);
});

test('a year counts its own entries, and keeps equipment sales apart', () => {
  const list = [entry('2025-12-31', 500), entry('2026-01-01', 0.1), entry('2026-12-31', 0.2), entry('2026-05-05', 3000, { equipment: true })];
  assert.deepEqual(yearTotals(list, 2026), { counted: 30, equipment: 300000, count: 3 });
});

test('month totals have twelve months and leave equipment out', () => {
  const m = monthTotals([entry('2026-01-10', 10), entry('2026-01-20', 5), entry('2026-12-01', 7), entry('2026-02-01', 9, { equipment: true })], 2026);
  assert.equal(m.length, 12);
  assert.deepEqual([m[0], m[1], m[11]], [1500, 0, 700]);
});

test('the level is over only above the ceiling, not at it', () => {
  assert.equal(level(7999, 10000), 'ok');
  assert.equal(level(8000, 10000), 'near');
  assert.equal(level(10000, 10000), 'near');
  assert.equal(level(10001, 10000), 'over');
});

test('how much of the year has passed, counting today, from the start date when it is this year', () => {
  assert.equal(yearElapsed(2026, '2026-12-31', null), 1);
  assert.equal(yearElapsed(2025, '2026-03-01', null), 1);
  assert.equal(yearElapsed(2027, '2026-03-01', null), 0);
  assert.equal(yearElapsed(2026, '2026-01-01', null), 1 / 365);
  assert.equal(yearElapsed(2026, '2026-07-01', '2026-07-01'), 1 / 184);
  assert.equal(yearElapsed(2026, '2026-06-30', '2026-07-01'), 0);
});

test('a projection needs sixty days, and only exists for the running year', () => {
  const list = [entry('2026-01-05', 5000), entry('2026-02-05', 5000)];
  assert.equal(projection(list, 2026, '2026-02-28', null), null);
  // 14 March is day 73, a fifth of 365.
  assert.equal(projection(list, 2026, '2026-03-14', null), 5000000);
  assert.equal(projection(list, 2025, '2026-03-14', null), null);
});

test('the climb adds up month by month, and its pace ends where the projection does', () => {
  const list = [entry('2026-01-05', 5000), entry('2026-02-05', 5000), entry('2026-02-06', 900, { equipment: true })];
  const steps = climb(list, 2026, '2026-03-14', null);
  assert.equal(steps.length, 12);
  assert.deepEqual(steps.slice(0, 3).map((s) => s.recorded), [500000, 1000000, 1000000]);
  assert.deepEqual(steps.slice(0, 2).map((s) => s.expected), [null, null]);
  // 31 March is day 90, at 10,000 in 73 days.
  assert.equal(steps[2].expected, Math.round((1000000 / 73) * 90));
  assert.equal(steps[11].expected, projection(list, 2026, '2026-03-14', null));
});

test('the climb has no pace before sixty days, in another year, or below what is recorded ahead', () => {
  const list = [entry('2026-01-05', 100), entry('2026-11-05', 90000)];
  assert.ok(climb(list, 2026, '2026-02-10', null).every((s) => s.expected === null));
  assert.ok(climb(list, 2026, '2027-03-14', null).every((s) => s.expected === null));
  assert.equal(climb(list, 2026, '2026-03-14', null)[10].expected, 9010000);
});

test('the climb of a business opened mid-year counts days from its opening', () => {
  const list = [entry('2026-07-10', 9200)];
  // 1 July to 30 September is 92 days, and to 31 October 123.
  const steps = climb(list, 2026, '2026-09-30', '2026-07-01');
  assert.equal(steps[8].expected, 920000);
  assert.equal(steps[9].expected, 1230000);
});

test('the month the pace passes the ceiling, and none when it only reaches it', () => {
  const steps = climb([entry('2026-01-05', 7300)], 2026, '2026-03-14', null);
  // 100 a day: 31 August is day 243, 30 September day 273.
  assert.equal(crossingMonth(steps, 2430000), 8);
  assert.equal(crossingMonth(steps, 2429999), 7);
  assert.equal(crossingMonth(steps, 3650000), null);
});

test('entries dated later than today do not inflate the projection', () => {
  const list = [entry('2026-01-05', 10000), entry('2026-11-05', 10000)];
  assert.equal(projection(list, 2026, '2026-03-14', null), 5000000);
});

test('the projection is never below what is already recorded', () => {
  const list = [entry('2026-01-05', 100), entry('2026-11-05', 90000)];
  assert.equal(projection(list, 2026, '2026-03-14', null), 9010000);
});

test('opening mid-year: the monthly average times twelve, whole months of activity', () => {
  const list = [entry('2026-07-10', 30000), entry('2026-12-10', 30000)];
  assert.equal(yearlyBasis(list, 2026, '2026-12-31', '2026-07-01'), 12000000);
  assert.equal(yearlyBasis(list, 2026, '2027-01-10', '2026-07-01'), 12000000);
  assert.equal(yearlyBasis(list, 2026, '2026-12-31', '2025-07-01'), null);
  assert.equal(yearlyBasis(list, 2026, '2026-12-31', '2026-01-01'), null);
  assert.equal(yearlyBasis(list, 2026, '2026-12-31', null), null);
});

test('mid-year basis ignores entries dated after today, whose months have not passed', () => {
  const list = [entry('2026-07-10', 30000), entry('2026-12-10', 30000)];
  assert.equal(yearlyBasis(list, 2026, '2026-08-31', '2026-07-01'), 18000000);
});

test('the spreadsheet file is Hebrew-safe and cannot run a formula', () => {
  const csv = toCsv([entry('2026-02-01', 12.5, { client: '=HYPERLINK("x")', note: 'שורה, עם "גרש"' }), entry('2025-02-01', 1), entry('2026-01-01', 3, { client: ' +1' })], 2026);
  assert.ok(csv.startsWith('\uFEFF'));
  const lines = csv.trim().split('\r\n');
  assert.equal(lines.length, 3);
  assert.ok(lines[1].startsWith('2026-01-01'));
  assert.ok(lines[1].includes("' +1"));
  assert.equal(lines[2], `2026-02-01,"'=HYPERLINK(""x"")","שורה, עם ""גרש""",12.50,כן`);
});

test('a backup reads back exactly', () => {
  const ledger = { ...emptyLedger(), startDate: '2026-07-01', entries: [entry('2026-07-10', 30, { client: 'נועה' })] };
  assert.deepEqual(parseBackup(JSON.stringify(ledger)), ledger);
});

test('a file that is not a backup is refused whole', () => {
  const good = { ...emptyLedger(), entries: [entry('2026-07-10', 30)] };
  const first = good.entries[0];
  const bad = [
    'nope', '[]', '{}', 'null',
    JSON.stringify({ ...good, version: 2 }),
    JSON.stringify({ ...good, startDate: 'soon' }),
    JSON.stringify({ ...good, entries: [{ ...first, agorot: -1 }] }),
    JSON.stringify({ ...good, entries: [{ ...first, agorot: 1.5 }] }),
    JSON.stringify({ ...good, entries: [{ ...first, date: '2026-02-30' }] }),
    JSON.stringify({ ...good, entries: [first, first] }),
    JSON.stringify({ ...good, entries: [{ ...first, client: 5 }] }),
  ];
  for (const b of bad) assert.equal(parseBackup(b), null, b);
});
