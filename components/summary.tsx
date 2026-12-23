'use client';

import { useState } from 'react';
import { useLedger } from './ledger-provider';
import { YearPicker, yearsOf } from './year-picker';
import { download } from '@/lib/download';
import { money, monthTotals, toCsv, yearOf, yearTotals } from '@/lib/ledger';
import { MONTHS } from '@/lib/months';

export function Summary() {
  const { ledger, today } = useLedger();
  // In January people come here for the year that just ended.
  const [year, setYear] = useState(today.slice(5, 7) === '01' ? yearOf(today) - 1 : yearOf(today));
  const months = monthTotals(ledger.entries, year);
  const { counted, equipment, count } = yearTotals(ledger.entries, year);
  let running = 0;

  return (
    <>
      <YearPicker years={yearsOf(ledger.entries, today)} year={year} onChange={setYear} />
      <div className="work">
        <section className="card" aria-labelledby="summary-title">
          <h2 id="summary-title">המחזור שרשמתם ב-{year}</h2>
          <p className="total">{money(counted)}</p>
          <p>
            עוסק פטור מצהיר על המחזור של השנה שעברה עד 31 בינואר. לפני שמצהירים, השוו את הסכום לקבלות שהוצאתם.
          </p>
          <div className="actions no-print">
            <button type="button" className="primary" disabled={count === 0} onClick={() => download(`income-${year}.csv`, toCsv(ledger.entries, year), 'text/csv;charset=utf-8')}>הורדה לאקסל</button>
            <button type="button" className="secondary" onClick={() => window.print()}>הדפסה</button>
          </div>
        </section>
        <div className="sheet">
          <table>
            <caption>לפי חודשים</caption>
            <thead><tr><th scope="col">חודש</th><th scope="col">בחודש</th><th scope="col">מתחילת השנה</th></tr></thead>
            <tbody>
              {months.map((m, i) => {
                running += m;
                return <tr key={MONTHS[i]}><th scope="row">{MONTHS[i]}</th><td>{money(m)}</td><td>{money(running)}</td></tr>;
              })}
            </tbody>
          </table>
          {equipment > 0 && <p className="hint">מכירות ציוד של העסק, {money(equipment)}, לא נכללות בטבלה.</p>}
        </div>
      </div>
    </>
  );
}
