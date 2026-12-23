'use client';

import { useState } from 'react';
import { AddButton } from './add-button';
import { EntryForm } from './entry-form';
import { useLedger } from './ledger-provider';
import { YearPicker, yearsOf } from './year-picker';
import { YearStatus } from './year-status';
import { byDate, money, monthTotals, yearOf, type Entry } from '@/lib/ledger';
import { MONTHS } from '@/lib/months';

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

  const add = () => {
    setEditing(null);
    // After the form for a new entry has replaced the one that was open.
    requestAnimationFrame(() => {
      document.getElementById('entry-form')?.scrollIntoView();
      document.getElementById('amount')?.focus({ preventScroll: true });
    });
  };

  return (
    <>
      <YearStatus ledger={ledger} year={year} today={today} picker={<YearPicker years={yearsOf(ledger.entries, today)} year={year} onChange={setYear} />} />
      <div className="work">
        <EntryForm key={editing?.id ?? 'new'} today={today} editing={editing} clients={clients} onSave={save} onCancel={() => setEditing(null)} />
        <section className="book" aria-labelledby="list-title">
          <h2 id="list-title">ההכנסות של {year}</h2>
          <div className="message">
            <p role="status">{message}</p>
            {removed && <button type="button" className="secondary" onClick={undo}>ביטול המחיקה</button>}
          </div>
          {mine.length === 0 && <p className="hint">עוד לא רשמתם הכנסות ב-{year}. הוסיפו את הראשונה בטופס, והיומן יראה כמה נשאר עד התקרה.</p>}
          {months.map((m) => {
            const list = mine.filter((e) => Number(e.date.slice(5, 7)) === m);
            return (
              <div key={m} className="month">
                <h3><span>{MONTHS[m - 1]}</span> {list.filter((e) => !e.equipment).length > 1 && <span className="fig">סה״כ {money(totals[m - 1])}</span>}</h3>
                <ul>
                  {list.map((e) => (
                    <li key={e.id} data-equipment={e.equipment || undefined}>
                      <time dateTime={e.date}>{shortDate(e.date)}</time>
                      <span className="what">
                        <bdi>{e.client || e.note || 'בלי פירוט'}</bdi>
                        {e.client && e.note && <span className="hint"><bdi>{e.note}</bdi></span>}
                        {e.equipment && <span className="hint">ציוד, לא נספר</span>}
                      </span>
                      <span className="fig">{money(e.agorot)}</span>
                      <span className="row-actions">
                        <button type="button" className="icon" title="עריכה" onClick={() => { setEditing(e); setMessage(''); }} aria-label={`עריכה, ${money(e.agorot)} מ-${shortDate(e.date)}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" /></svg></button>
                        <button type="button" className="icon" title="מחיקה" onClick={() => remove(e)} aria-label={`מחיקה, ${money(e.agorot)} מ-${shortDate(e.date)}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" /></svg></button>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </section>
      </div>
      <AddButton key={editing?.id ?? 'new'} onAdd={add} />
    </>
  );
}
