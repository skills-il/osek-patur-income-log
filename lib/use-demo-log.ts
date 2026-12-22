import { useState } from 'react';
import { demoLedger } from './demo';
import type { Ledger } from './ledger';
import type { Store } from './store';

/** Sample data in memory. Reloading the page brings it back, and nothing is stored. */
export function useDemoLog(): Store {
  const [ledger, setLedger] = useState<Ledger>(demoLedger);
  return { ledger, closed: null, unsaved: false, retry: () => {}, update: (change) => setLedger(change), replace: setLedger };
}
