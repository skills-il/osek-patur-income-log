'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { DEMO_MODE, DEMO_TODAY, demoLedger } from '@/lib/demo';
import { emptyLedger, localToday, parseBackup, type Ledger } from '@/lib/ledger';

const KEY = 'osek-patur-income-log';

type State = {
  ledger: Ledger | null;
  today: string;
  /** False when the browser refused to save; what is on screen will be lost on closing. */
  saved: boolean;
  /** What was found in the browser when it could not be read. Nothing is written while this is set. */
  damaged: string | null;
  update: (change: (l: Ledger) => Ledger) => void;
};

const Context = createContext<State | null>(null);

/** The open log. Only for components inside <LedgerGate>. */
export function useLedger() {
  const state = useContext(Context);
  if (!state?.ledger) throw new Error('useLedger outside LedgerGate');
  return { ledger: state.ledger, today: state.today, update: state.update };
}

/** Holds the log for every screen and keeps it in this browser. In demo mode it stays in memory. */
export function LedgerProvider({ children }: { children: ReactNode }) {
  const [ledger, setLedger] = useState<Ledger | null>(null);
  const [today, setToday] = useState('');
  const [saved, setSaved] = useState(true);
  const [damaged, setDamaged] = useState<string | null>(null);

  const load = useCallback(() => {
    if (DEMO_MODE) return setLedger(demoLedger());
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(KEY);
    } catch {
      setSaved(false);
    }
    const read = raw === null ? emptyLedger() : parseBackup(raw);
    // Never write over something we could not read: it may be the only copy.
    setDamaged(read ? null : raw);
    if (read) setLedger(read);
  }, []);

  useEffect(() => {
    // Read after mount: the page is built once, long before the user's day and data are known.
    const day = () => setToday(DEMO_MODE ? DEMO_TODAY : localToday());
    day();
    load();
    const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) load(); };
    if (!DEMO_MODE) window.addEventListener('storage', onStorage);
    document.addEventListener('visibilitychange', day);
    return () => {
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('visibilitychange', day);
    };
  }, [load]);

  const update = useCallback((change: (l: Ledger) => Ledger) => {
    if (!ledger || damaged !== null) return;
    const next = change(ledger);
    setLedger(next);
    if (DEMO_MODE) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }, [ledger, damaged]);

  return <Context.Provider value={{ ledger, today, saved, damaged, update }}>{children}</Context.Provider>;
}

/** Shows its children once the log is open. The page's title and legal notice stay outside it. */
export function LedgerGate({ children }: { children: ReactNode }) {
  const state = useContext(Context);
  if (state?.damaged) {
    return (
      <section className="card" role="alert">
        <h2>לא הצלחנו לקרוא את היומן</h2>
        <p>הנתונים בדפדפן נפגעו, ולכן לא שינינו בהם כלום. העתיקו אותם לפני שמנסים משהו אחר.</p>
        <label htmlFor="damaged">הנתונים כפי שנשמרו</label>
        <textarea id="damaged" readOnly dir="ltr" rows={8} value={state.damaged} />
      </section>
    );
  }
  if (!state?.ledger || !state.today) return <p className="hint" role="status">פותחים את היומן…</p>;
  return (
    <>
      {!state.saved && (
        <p className="alert" role="alert">
          הדפדפן לא מאפשר לשמור, אז מה שתרשמו יימחק כשתסגרו את הדף. הורידו גיבוי, או צאו ממצב גלישה פרטית.
        </p>
      )}
      {children}
    </>
  );
}
