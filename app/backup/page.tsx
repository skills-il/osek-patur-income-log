import type { Metadata } from 'next';
import { LedgerGate } from '@/components/ledger-provider';
import { Backup } from '@/components/backup';

export const metadata: Metadata = { title: 'גיבוי והגדרות, יומן הכנסות לעוסק פטור' };

export default function BackupPage() {
  return (
    <>
      <header className="page-header">
        <h1>גיבוי והגדרות</h1>
      </header>
      <LedgerGate><Backup /></LedgerGate>
    </>
  );
}
