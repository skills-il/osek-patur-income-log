'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { HAS_DATABASE } from '@/lib/database';
import { DEMO_MODE, DEMO_TODAY } from '@/lib/demo';
import { localToday } from '@/lib/ledger';
import type { Store } from '@/lib/store';
import { useBrowserLog } from '@/lib/use-browser-log';
import { useDatabaseLog } from '@/lib/use-database-log';
import { useDemoLog } from '@/lib/use-demo-log';

// Decided once, when the App is built. This is the line to change to keep the log somewhere else.
const useLog: () => Store = DEMO_MODE ? useDemoLog : HAS_DATABASE ? useDatabaseLog : useBrowserLog;

const Context = createContext<(Store & { today: string }) | null>(null);

/** Holds the log for every screen. */
export function LedgerProvider({ children }: { children: ReactNode }) {
  const store = useLog();
  const [today, setToday] = useState('');

  useEffect(() => {
    // Read after mount: the page is built once, long before the user's day is known.
    const day = () => setToday(DEMO_MODE ? DEMO_TODAY : localToday());
    day();
    document.addEventListener('visibilitychange', day);
    return () => document.removeEventListener('visibilitychange', day);
  }, []);

  return <Context.Provider value={{ ...store, today }}>{children}</Context.Provider>;
}

export function useStore() {
  const state = useContext(Context);
  if (!state) throw new Error('useStore outside LedgerProvider');
  return state;
}

/** The open log. Only for components inside <LedgerGate>. */
export function useLedger() {
  const { ledger, today, update, replace } = useStore();
  if (!ledger) throw new Error('useLedger outside LedgerGate');
  return { ledger, today, update, replace };
}
