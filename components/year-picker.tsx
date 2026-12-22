'use client';

import { yearOf, type Entry } from '@/lib/ledger';

/** This year, last year (its declaration is due in January), and any other year with entries. */
export function yearsOf(entries: Entry[], today: string): number[] {
  const now = yearOf(today);
  return [...new Set([now, now - 1, ...entries.map((e) => yearOf(e.date))])].sort((a, b) => b - a);
}

export function YearPicker({ years, year, onChange }: { years: number[]; year: number; onChange: (y: number) => void }) {
  return (
    <div className="year-picker">
      <label htmlFor="year">שנה</label>
      <select id="year" value={year} onChange={(e) => onChange(Number(e.target.value))}>
        {years.map((y) => <option key={y} value={y}>{y}</option>)}
      </select>
    </div>
  );
}
