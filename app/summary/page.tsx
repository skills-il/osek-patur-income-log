import type { Metadata } from 'next';
import { LedgerGate } from '@/components/ledger-provider';
import { LegalNotice } from '@/components/legal-notice';
import { Summary } from '@/components/summary';

export const metadata: Metadata = { title: 'סיכום שנתי, יומן הכנסות לעוסק פטור' };

export default function SummaryPage() {
  return (
    <>
      <header className="page-header">
        <h1>סיכום שנתי</h1>
        <p>הסכום להצהרה השנתית למע״מ, וקובץ לרואה החשבון.</p>
      </header>
      <LegalNotice>
        <p>הסיכום אינו ייעוץ מס ואינו דוח שהוגש. הוא מחבר רק את מה שרשמתם, והאחריות לדיווח היא שלכם.</p>
      </LegalNotice>
      <LedgerGate><Summary /></LedgerGate>
    </>
  );
}
