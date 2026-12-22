import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyLedger, type Entry, type Ledger } from './ledger.ts';
import { changesBetween } from './sync.ts';

const entry = (id: string, agorot = 100): Entry => ({ id, date: '2026-01-05', agorot, client: '', note: '', equipment: false });
const log = (...entries: Entry[]): Ledger => ({ ...emptyLedger(), entries });

test('nothing changed: nothing to send', () => {
  assert.equal(changesBetween(log(entry('a')), log(entry('a'))), null);
});

test('only added and edited entries are sent, and removed ones by id', () => {
  const c = changesBetween(log(entry('a'), entry('b'), entry('c')), log(entry('a'), entry('b', 200), entry('d')));
  assert.deepEqual(c?.upsert.map((e) => e.id), ['b', 'd']);
  assert.deepEqual(c?.remove, ['c']);
});

test('a different order is not a change', () => {
  assert.equal(changesBetween(log(entry('a'), entry('b')), log(entry('b'), entry('a'))), null);
});

test('the opening date and last backup are sent only when they change', () => {
  assert.deepEqual(changesBetween(log(), { ...log(), startDate: '2026-03-01' }), { upsert: [], remove: [], startDate: '2026-03-01' });
  assert.deepEqual(changesBetween({ ...log(), lastBackup: '2026-03-01' }, log()), { upsert: [], remove: [], lastBackup: null });
  // Another device may have set them since: a save about something else must not touch them.
  assert.deepEqual(Object.keys(changesBetween(log(), log(entry('a')))!), ['upsert', 'remove']);
});

test('every field of an entry counts', () => {
  for (const change of [{ date: '2026-01-06' }, { client: 'x' }, { note: 'x' }, { equipment: true }]) {
    assert.equal(changesBetween(log(entry('a')), log({ ...entry('a'), ...change }))?.upsert.length, 1);
  }
});
