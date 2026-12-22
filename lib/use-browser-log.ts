import { useCallback, useEffect, useState } from 'react';
import { emptyLedger, parseBackup, type Ledger } from './ledger';
import type { Store } from './store';

const KEY = 'osek-patur-income-log';

/** The log this browser holds, or null when there is none, it is empty, or it can not be read. */
export function logInBrowser(): Ledger | null {
  try {
    const read = parseBackup(localStorage.getItem(KEY) ?? '');
    return read && read.entries.length > 0 ? read : null;
  } catch {
    return null;
  }
}

/** After it was copied to an account, or everything was deleted. */
export function forgetLogInBrowser() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage is blocked, so there is nothing in it.
  }
}

/** Keeps the log in this browser only. Works with nothing to set up. */
export function useBrowserLog(): Store {
  const [ledger, setLedger] = useState<Ledger | null>(null);
  const [unsaved, setUnsaved] = useState(false);
  /** What was found when it could not be read. Nothing is written while this is set. */
  const [damaged, setDamaged] = useState<string | null>(null);

  const load = useCallback(() => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(KEY);
    } catch {
      setUnsaved(true);
    }
    const read = raw === null ? emptyLedger() : parseBackup(raw);
    // Never write over something we could not read: it may be the only copy.
    setDamaged(read ? null : raw);
    if (read) setLedger(read);
  }, []);

  useEffect(() => {
    // Read after mount: the page is built once, long before the user's data is known.
    load();
    const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) load(); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [load]);

  const save = (next: Ledger) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setUnsaved(false);
    } catch {
      setUnsaved(true);
    }
  };
  const update = (change: (l: Ledger) => Ledger) => {
    if (!ledger || damaged !== null) return;
    const next = change(ledger);
    setLedger(next);
    save(next);
  };

  return {
    ledger: damaged === null ? ledger : null,
    closed: damaged !== null ? { why: 'damaged', raw: damaged } : ledger ? null : { why: 'loading' },
    update,
    replace: (log) => update(() => log),
    unsaved,
    retry: () => { if (ledger) save(ledger); },
  };
}
