'use client';

import { useState } from 'react';
import { EntryForm } from './entry-form';
import { useLedger } from './ledger-provider';
import { YearPicker, yearsOf } from './year-picker';
import { YearStatus } from './year-status';
import { byDate, money, monthTotals, yearOf, type Entry } from '@/lib/ledger';

export const MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
const shortDate = (d: string) => `${Number(d.slice(8))}.${Number(d.slice(5, 7))}`;

export function Log() {
  const { ledger, today, update } = useLedger();
  const [year, setYear] = useState(yearOf(today));
  const [editing, setEditing] = useState<Entry | null>(null);
  const [removed, setRemoved] = useState<Entry | null>(null);
  const [message, setMessage] = useState('');

  const mine = ledger.entries.filter((e) => yearOf(e.date) === year).sort(byDate).reverse();
  const totals = monthTotals(ledger.entries, year);
  const months = [...new Set(mine.map((e) => Number(e.date.slice(5, 7))))];
  const clients = [...new Set(ledger.entries.map((e) => e.client).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'he'));

  const save = (entry: Entry) => {
    update((l) => ({ ...l, entries: [...l.entries.filter((e) => e.id !== entry.id), entry] }));
    setMessage(editing ? 'השינוי נשמר.' : `נוספו ${money(entry.agorot)}.`);
    setEditing(null);
    setRemoved(null);
    setYear(yearOf(entry.date));
  };
  const remove = (entry: Entry) => {
    update((l) => ({ ...l, entries: l.entries.filter((e) => e.id !== entry.id) }));
    setRemoved(entry);
    setMessage(`ההכנסה של ${money(entry.agorot)} נמחקה.`);
    if (editing?.id === entry.id) setEditing(null);
  };
  const undo = () => {
    if (!removed) return;
    update((l) => ({ ...l, entries: [...l.entries, removed] }));
    setMessage('ההכנסה חזרה ליומן.');
    setRemoved(null);
  };

  return (
    <>
      <YearPicker years={yearsOf(ledger.entries, today)} year={year} onChange={setYear} />
      <YearStatus ledger={ledger} year={year} today={today} />
      <EntryForm key={editing?.id ?? 'new'} today={today} editing={editing} clients={clients} onSave={save} onCancel={() => setEditing(null)} />
      <div className="message">
        <p role="status">{message}</p>
        {removed && <button type="button" className="secondary" onClick={undo}>ביטול המחיקה</button>}
      </div>

      <section aria-labelledby="list-title">
        <h2 id="list-title">ההכנסות של {year}</h2>
        {mine.length === 0 && <p className="hint">עוד לא רשמתם הכנסות ב-{year}. הוסיפו את הראשונה למעלה, והיומן יראה כמה נשאר עד התקרה.</p>}
        {months.map((m) => (
          <div key={m} className="month">
            <h3><span>{MONTHS[m - 1]}</span> <span className="num">{money(totals[m - 1])}</span></h3>
            <ul>
              {mine.filter((e) => Number(e.date.slice(5, 7)) === m).map((e) => (
                <li key={e.id}>
                  <time dateTime={e.date}>{shortDate(e.date)}</time>
                  <span className="what">
                    <bdi>{e.client || e.note || 'בלי פירוט'}</bdi>
                    {e.client && e.note && <span className="hint"><bdi>{e.note}</bdi></span>}
                    {e.equipment && <span className="hint">ציוד, לא נספר</span>}
                  </span>
                  <span className="num">{money(e.agorot)}</span>
                  <span className="row-actions">
                    <button type="button" className="quiet" onClick={() => { setEditing(e); setMessage(''); }} aria-label={`עריכה, ${money(e.agorot)} מ-${shortDate(e.date)}`}>עריכה</button>
                    <button type="button" className="quiet" onClick={() => remove(e)} aria-label={`מחיקה, ${money(e.agorot)} מ-${shortDate(e.date)}`}>מחיקה</button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
