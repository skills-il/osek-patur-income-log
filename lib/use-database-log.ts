import { useCallback, useEffect, useRef, useState } from 'react';
import { ownerState } from '@/app/actions';
import { database } from './database';
import { parseBackup, type Ledger } from './ledger';
import type { Closed, Store } from './store';
import { changesBetween, replaceWith } from './sync';
import { forgetLogInBrowser, logInBrowser } from './use-browser-log';

/** A phone that lost its connection can leave a request hanging. After this it counts as failed. */
const patience = () => AbortSignal.timeout(15_000);

/**
 * Keeps the log in the owner's Supabase database, behind a sign-in. The screen changes at once and
 * the change is sent right after. Until the database confirms it, `shown` and `stored` differ, and
 * nothing read from the database may replace what is on the screen.
 */
export function useDatabaseLog(): Store {
  const [ledger, setLedger] = useState<Ledger | null>(null);
  const [closed, setClosed] = useState<Closed | null>({ why: 'loading' });
  const [unsaved, setUnsaved] = useState(false);
  const [email, setEmail] = useState('');
  const [inBrowser, setInBrowser] = useState<Ledger | null>(null);
  const shown = useRef<Ledger | null>(null);
  const stored = useRef<Ledger | null>(null);
  const user = useRef<string | null>(null);
  const sending = useRef(false);
  /** The next save must leave exactly what is shown, not only add the difference. */
  const replacing = useRef(false);
  /** Remove the browser's old log once the next save is confirmed. */
  const forgetting = useRef(false);

  const show = useCallback((next: Ledger | null) => {
    shown.current = next;
    setLedger(next);
  }, []);

  const send = useCallback(async () => {
    if (sending.current) return;
    sending.current = true;
    try {
      const db = await database();
      while (shown.current && stored.current && shown.current !== stored.current) {
        const target = shown.current;
        const whole = replacing.current;
        const forget = forgetting.current;
        const owner = user.current;
        const changes = whole ? replaceWith(target) : changesBetween(stored.current, target);
        if (changes) {
          // Sending the same changes twice does no harm, so a save with no answer can be repeated.
          const { error } = await db.rpc('save_log', { changes, owner }).abortSignal(patience());
          // Someone else signed in meanwhile: go on with what they changed, if anything.
          if (user.current !== owner) continue;
          if (error) return setUnsaved(true);
        }
        stored.current = target;
        if (whole && shown.current === target) replacing.current = false;
        if (forget) {
          forgetLogInBrowser();
          forgetting.current = false;
        }
        setUnsaved(false);
      }
    } catch {
      setUnsaved(true);
    } finally {
      sending.current = false;
    }
  }, []);

  const read = useCallback(async () => {
    if (shown.current !== stored.current) return send();
    const before = shown.current;
    const owner = user.current;
    try {
      const db = await database();
      const { data, error } = await db.rpc('read_log').abortSignal(patience());
      // Something was entered, or someone else signed in, while this was on its way.
      if (shown.current !== before || user.current !== owner) return;
      if (error) throw error;
      if (data === null) return setClosed({ why: 'not-member' });
      // Answered for another account. Its own sign-in event is about to read again.
      if (data.owner !== owner) return;
      const log = parseBackup(JSON.stringify(data));
      if (!log) throw new Error('unexpected shape');
      stored.current = log;
      show(log);
      setInBrowser(log.entries.length === 0 ? logInBrowser() : null);
      setClosed(null);
    } catch {
      // Keep an open log on the screen; only a log that never opened needs an explanation.
      if (!before && user.current === owner) setClosed({ why: 'unreachable' });
    }
  }, [send, show]);

  const signedOut = useCallback(async () => {
    try {
      const state = await ownerState();
      setClosed({ why: state === 'none' ? 'create-owner' : state === 'exists' ? 'sign-in' : state });
    } catch {
      setClosed({ why: 'unreachable' });
    }
  }, []);

  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let stop = () => {};
    let gone = false;
    database().then((db) => {
      if (gone) return;
      const { data } = db.auth.onAuthStateChange((event, session) => {
        if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') return;
        // Supabase waits for this callback, so the next request has to start after it returns.
        setTimeout(() => {
          const next = session?.user.id ?? null;
          setEmail(session?.user.email ?? '');
          if (next === null) {
            // Signed out with something unsaved: keep it, in case the same person signs back in.
            if (shown.current === stored.current) {
              user.current = null;
              stored.current = null;
              show(null);
            }
            return void signedOut();
          }
          if (user.current !== null && user.current !== next) {
            // Someone else. Nothing of the last person's log may stay, not even an unsaved change.
            stored.current = null;
            replacing.current = false;
            forgetting.current = false;
            setUnsaved(false);
            show(null);
          }
          user.current = next;
          if (shown.current) setClosed(null);
          void read();
        }, 0);
      });
      stop = () => data.subscription.unsubscribe();
    }).catch(() => setClosed({ why: 'unreachable' }));
    return () => { gone = true; stop(); };
  }, [attempt, read, show, signedOut]);

  useEffect(() => {
    const again = () => { if (document.visibilityState === 'visible' && user.current) void read(); };
    const leaving = (e: BeforeUnloadEvent) => { if (shown.current !== stored.current) e.preventDefault(); };
    document.addEventListener('visibilitychange', again);
    window.addEventListener('online', again);
    window.addEventListener('beforeunload', leaving);
    return () => {
      document.removeEventListener('visibilitychange', again);
      window.removeEventListener('online', again);
      window.removeEventListener('beforeunload', leaving);
    };
  }, [read]);

  const update = (change: (l: Ledger) => Ledger) => {
    if (!shown.current || closed) return;
    show(change(shown.current));
    setInBrowser(null);
    void send();
  };

  return {
    ledger: closed ? null : ledger,
    closed,
    update,
    replace: (log) => {
      replacing.current = true;
      if (log.entries.length === 0) forgetting.current = true;
      update(() => ({ ...log }));
    },
    unsaved,
    retry: () => {
      if (!closed) return void send();
      setClosed({ why: 'loading' });
      setAttempt((n) => n + 1);
    },
    account: {
      email,
      inBrowser,
      copyFromBrowser: () => {
        if (!inBrowser) return;
        forgetting.current = true;
        const ids = new Set(inBrowser.entries.map((e) => e.id));
        update((l) => ({ ...l, startDate: l.startDate ?? inBrowser.startDate, entries: [...l.entries.filter((e) => !ids.has(e.id)), ...inBrowser.entries] }));
      },
      signOut: async () => { await (await database()).auth.signOut({ scope: 'local' }); },
    },
  };
}
