import type { Entry, Ledger } from './ledger';

/**
 * Demo mode (APP.md `demo.mode: sample-data`). The Live demo on agentskills.co.il runs with
 * NEXT_PUBLIC_DEMO_MODE=1: it opens on invented data, says so in a banner, and stores nothing.
 */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === '1';

/** The demo is always this day, so its numbers make sense whenever it is opened. */
export const DEMO_TODAY = '2026-09-14';

// Invented clients and amounts, in shekels.
const ROWS: Array<[string, number, string, string, boolean?]> = [
  ['2026-01-12', 6800, 'סטודיו גל', 'עיצוב לוגו'],
  ['2026-01-28', 3200, 'קפה הפינה', 'תפריט חדש'],
  ['2026-02-16', 9400, 'משפחת אדרי', 'הזמנות לחתונה'],
  ['2026-03-09', 7500, 'סטודיו גל', 'עמוד נחיתה'],
  ['2026-03-25', 4100, 'גן שקד', 'שילוט'],
  ['2026-04-19', 8900, 'נגריית אורן', 'קטלוג מוצרים'],
  ['2026-05-11', 10200, 'קפה הפינה', 'מיתוג סניף שני'],
  ['2026-05-20', 2600, '', 'מכירת מסך ישן של העסק', true],
  ['2026-06-08', 7600, 'נגריית אורן', 'עדכון אתר'],
  ['2026-06-30', 5300, 'מאיה לוי', 'כרטיסי ביקור ונייר מכתבים'],
  ['2026-07-21', 9800, 'סטודיו גל', 'חבילת עיצוב לרשתות'],
  ['2026-08-13', 8700, 'גן שקד', 'ספר מחזור'],
  ['2026-09-07', 7900, 'נגריית אורן', 'עלון לחגים'],
];

export const demoLedger = (): Ledger => ({
  version: 1,
  startDate: null,
  lastBackup: null,
  entries: ROWS.map(([date, amount, client, note, equipment = false], i): Entry => ({
    id: `demo-${i}`, date, agorot: amount * 100, client, note, equipment,
  })),
});
