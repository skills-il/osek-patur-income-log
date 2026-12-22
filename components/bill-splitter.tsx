'use client';

import { useId, useState } from 'react';
import { DEMO_MODE, SAMPLE_PEOPLE, SAMPLE_TITLE, type Person } from '@/lib/demo';
import { formatShekels, settle } from '@/lib/split';

let next = 100;
const newPerson = (): Person => ({ id: `p${next++}`, name: '', paid: 0 });

/** The example App: split a shared bill and see who transfers what to whom. Nothing is stored. */
export function BillSplitter() {
  const titleId = useId();
  const [title, setTitle] = useState(DEMO_MODE ? SAMPLE_TITLE : '');
  const [people, setPeople] = useState<Person[]>(DEMO_MODE ? SAMPLE_PEOPLE : [newPerson(), newPerson()]);

  const named = people.filter((p) => p.name.trim());
  const { share, transfers } = settle(named);
  const total = named.reduce((a, p) => a + Math.max(0, p.paid), 0);

  const update = (id: string, patch: Partial<Person>) =>
    setPeople((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  return (
    <div className="splitter">
      <form className="card" onSubmit={(e) => e.preventDefault()} aria-describedby="splitter-help">
        <div className="field">
          <label htmlFor={titleId}>על מה החשבון?</label>
          <input id={titleId} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="למשל: ארוחה, חופשה, מתנה" />
        </div>
        <p id="splitter-help" className="hint">הוסיפו את כל מי שמשתתף, וכמה כל אחד כבר שילם. מי שלא שילם רושם 0.</p>
        <fieldset>
          <legend>משתתפים</legend>
          <ul className="people">
            {people.map((p, i) => (
              <li key={p.id} className="person">
                <div className="field">
                  <label htmlFor={`${p.id}-name`}>שם</label>
                  <input id={`${p.id}-name`} value={p.name} autoComplete="off" onChange={(e) => update(p.id, { name: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor={`${p.id}-paid`}>שילם (₪)</label>
                  <input
                    id={`${p.id}-paid`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    dir="ltr"
                    value={Number.isFinite(p.paid) ? p.paid : 0}
                    onChange={(e) => update(p.id, { paid: Number(e.target.value) || 0 })}
                  />
                </div>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={`הסרת ${p.name || `משתתף ${i + 1}`}`}
                  onClick={() => setPeople((list) => list.filter((x) => x.id !== p.id))}
                  disabled={people.length <= 2}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="secondary" onClick={() => setPeople((list) => [...list, newPerson()])}>
            הוספת משתתף
          </button>
        </fieldset>
      </form>

      <section className="card result" aria-live="polite" aria-labelledby="result-title">
        <h2 id="result-title">{title.trim() ? `סיכום: ${title}` : 'סיכום'}</h2>
        {named.length < 2 ? (
          <p className="hint">הזינו לפחות שני משתתפים עם שם כדי לראות את החלוקה.</p>
        ) : (
          <>
            <p className="totals">
              סך הכול <strong>{formatShekels(total)}</strong>, כלומר <strong>{formatShekels(share)}</strong> לכל אחד.
            </p>
            {transfers.length === 0 ? (
              <p>כולם שילמו את חלקם. אין צורך בהעברות.</p>
            ) : (
              <ol className="transfers">
                {transfers.map((t, i) => (
                  <li key={i}>
                    <span>{t.from}</span> מעביר/ה ל<span>{t.to}</span> <strong>{formatShekels(t.amount)}</strong>
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
      </section>
    </div>
  );
}
