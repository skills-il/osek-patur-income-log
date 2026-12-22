import { DataLabel } from '@/components/data-label';
import { LedgerGate } from '@/components/ledger-gate';
import { LegalNotice } from '@/components/legal-notice';
import { Log } from '@/components/log';
import { HAS_DATABASE, STORED_IN } from '@/lib/database';

export default function Home() {
  return (
    <>
      <header className="page-header">
        <h1>יומן הכנסות לעוסק פטור</h1>
        <p>רושמים כל הכנסה כשהיא מגיעה, ורואים לאורך השנה כמה נשאר עד התקרה.</p>
      </header>
      <LegalNotice>
        <p>
          זה יומן אישי. הוא אינו ייעוץ מס ואינו דוח שהוגש, והוא מסכם רק את מה שרשמתם, בלי בדיקה של יועץ מס או רואה חשבון.
          האחריות לדיווח ולתשלום המס היא שלכם, והחישוב המחייב הוא של רשות המסים.
          היומן אינו מהווה תחליף לייעוץ המתחשב בנתונים ובצרכים המיוחדים של כל אדם.
        </p>
      </LegalNotice>
      <LedgerGate><Log /></LedgerGate>
      <DataLabel personal={['income', 'client_name', ...(HAS_DATABASE ? ['email'] : [])]} storedIn={STORED_IN} />
    </>
  );
}
