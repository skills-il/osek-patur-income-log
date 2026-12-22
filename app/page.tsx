import { BillSplitter } from '@/components/bill-splitter';
import { DataLabel } from '@/components/data-label';

// This example App is `legal_domain: general`, so it needs no legal notice. An App in a regulated
// domain renders <LegalNotice> here, above the result (see AGENTS.md).
export default function Home() {
  return (
    <>
      <header className="page-header">
        <h1>מחלקים חשבון</h1>
        <p>רושמים מי שילם כמה, ומקבלים מי מעביר למי, בכמה שפחות העברות.</p>
      </header>
      <BillSplitter />
      <DataLabel personal={[]} storedIn="none" />
    </>
  );
}
