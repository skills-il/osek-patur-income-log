'use client';

import { useState, type ChangeEvent } from 'react';
import { useLedger, useStore } from './ledger-provider';
import { HAS_DATABASE } from '@/lib/database';
import { DEMO_MODE } from '@/lib/demo';
import { download } from '@/lib/download';
import { emptyLedger, isDate, parseBackup, type Ledger } from '@/lib/ledger';

const heDate = (d: string) => d.split('-').reverse().map(Number).join('.');

export function Backup() {
  const { ledger, today, update, replace: replaceLog } = useLedger();
  const { account, unsaved } = useStore();
  const [incoming, setIncoming] = useState<Ledger | null>(null);
  const [clearing, setClearing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [start, setStart] = useState(ledger.startDate ?? '');

  const save = () => {
    const next = { ...ledger, lastBackup: today };
    download(`osek-patur-backup-${today}.json`, JSON.stringify(next, null, 2), 'application/json');
    update((l) => ({ ...l, lastBackup: today }));
    setMessage('הגיבוי ירד למכשיר שלכם.');
  };
  const read = async (ev: ChangeEvent<HTMLInputElement>) => {
    const picked = ev.target.files?.[0];
    ev.target.value = '';
    if (!picked) return;
    const parsed = parseBackup(await picked.text());
    setIncoming(parsed);
    setMessage('');
    setError(parsed ? '' : 'הקובץ הזה אינו גיבוי של היומן. בחרו קובץ שהורדתם מכאן, ששמו מתחיל ב-osek-patur-backup.');
  };
  const replace = () => {
    if (!incoming) return;
    replaceLog(incoming);
    setStart(incoming.startDate ?? '');
    setMessage(`היומן שוחזר, עם ${incoming.entries.length} הכנסות.`);
    setIncoming(null);
  };
  const clear = () => {
    replaceLog(emptyLedger());
    setStart('');
    setClearing(false);
    setMessage('היומן נמחק.');
  };

  return (
    <>
      <p role="status" className="message">{message}</p>
      <div className="panels">
        <section className="card" aria-labelledby="save-title">
          <h2 id="save-title">גיבוי</h2>
          <p>
            {HAS_DATABASE
              ? 'היומן שמור במסד הנתונים שלכם. במסלול החינמי Supabase לא נותן גיבויים להורדה, אז הורידו גיבוי מכאן פעם בחודש.'
              : 'היומן נמצא רק בדפדפן הזה. אם תמחקו את נתוני הגלישה או תחליפו מכשיר, הוא ייעלם. הורידו גיבוי פעם בחודש ושמרו אותו במקום אחר.'}
          </p>
          <p className="hint">{ledger.lastBackup ? `הגיבוי האחרון ירד ב-${heDate(ledger.lastBackup)}.` : 'עוד לא הורדתם גיבוי.'}</p>
          <button type="button" className="primary" onClick={save}>הורדת גיבוי</button>
        </section>

        <section className="card" aria-labelledby="load-title">
          <h2 id="load-title">שחזור מגיבוי</h2>
          <p>הקובץ יחליף את כל מה שרשום עכשיו ביומן.</p>
          <input id="file" type="file" className="file" accept="application/json,.json" onChange={read} aria-describedby={error ? 'file-error' : undefined} />
          <label htmlFor="file" className="file-button">בחירת קובץ גיבוי</label>
          {error && <p id="file-error" className="error" role="alert">{error}</p>}
          {incoming && (
            <div className="confirm" role="group" aria-label="אישור שחזור">
              <p>בקובץ יש {incoming.entries.length} הכנסות. ביומן יש עכשיו {ledger.entries.length}, והן יימחקו.</p>
              <div className="actions">
                <button type="button" className="danger" onClick={replace}>החלפת היומן</button>
                <button type="button" className="secondary" onClick={() => setIncoming(null)}>ביטול</button>
              </div>
            </div>
          )}
        </section>

        <section className="card" aria-labelledby="start-title">
          <h2 id="start-title">פתחתם את העסק השנה?</h2>
          <div className="field">
            <label htmlFor="start">תאריך פתיחת התיק</label>
            <input
              id="start" type="date" max={today} value={start}
              onChange={(e) => {
                setStart(e.target.value);
                if (e.target.value === '' || isDate(e.target.value)) update((l) => ({ ...l, startDate: e.target.value || null }));
              }}
            />
          </div>
          <p className="hint">התאריך משמש לחישוב הקצב, ולממוצע החודשי בשנה הראשונה.</p>
        </section>

        <section className="card" aria-labelledby="clear-title">
          <h2 id="clear-title">מחיקת היומן</h2>
          {clearing ? (
            <div className="confirm" role="group" aria-label="אישור מחיקה">
              <p>כל {ledger.entries.length} ההכנסות יימחקו {HAS_DATABASE ? 'ממסד הנתונים, בכל המכשירים' : 'מהדפדפן הזה'}. אי אפשר לבטל.</p>
              <div className="actions">
                <button type="button" className="danger" onClick={clear}>מחיקת הכול</button>
                <button type="button" className="secondary" onClick={() => setClearing(false)}>ביטול</button>
              </div>
            </div>
          ) : (
            <button type="button" className="secondary" disabled={ledger.entries.length === 0} onClick={() => setClearing(true)}>מחיקת כל ההכנסות</button>
          )}
          {DEMO_MODE && <p className="hint">בגרסת ההדגמה הנתונים לדוגמה חוזרים כשטוענים את הדף מחדש.</p>}
        </section>

        {account && (
          <section className="card" aria-labelledby="account-title">
            <h2 id="account-title">החשבון</h2>
            <p>נכנסתם עם <bdi>{account.email}</bdi>.</p>
            <button type="button" className="secondary" disabled={unsaved} onClick={account.signOut}>יציאה</button>
            {unsaved && <p className="hint">אפשר לצאת אחרי שהשינוי האחרון יישמר.</p>}
          </section>
        )}
      </div>
    </>
  );
}
