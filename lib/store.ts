import type { Ledger } from './ledger';

/** Why the log is not open. The screens for these are in components/ledger-gate.tsx. */
export type Closed =
  | { why: 'loading' | 'sign-in' | 'create-owner' | 'not-member' | 'unreachable' | 'not-configured' }
  | { why: 'damaged'; raw: string };

/**
 * What every way of keeping the log gives the screens. There are three: lib/use-demo-log.ts,
 * lib/use-browser-log.ts and lib/use-database-log.ts. To keep the log somewhere else, write a
 * fourth one and choose it in components/ledger-provider.tsx. No screen has to change.
 */
export type Store = {
  /** The open log, or null while `closed` says why not. */
  ledger: Ledger | null;
  closed: Closed | null;
  update: (change: (l: Ledger) => Ledger) => void;
  /** Puts this log in place of everything, also of what another device added meanwhile. */
  replace: (log: Ledger) => void;
  /** True when what is on the screen could not be saved. */
  unsaved: boolean;
  /** Tries again to read or to save. */
  retry: () => void;
  /** Only with a database. */
  account?: {
    email: string;
    signOut: () => Promise<void>;
    /** A log left in this browser from before the database was connected. */
    inBrowser: Ledger | null;
    /** Adds that log to the account, then removes it from this browser. */
    copyFromBrowser: () => void;
  };
};
