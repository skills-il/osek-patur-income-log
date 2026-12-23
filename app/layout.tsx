import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { DemoBanner } from '@/components/demo-banner';
import { LedgerProvider } from '@/components/ledger-provider';
import { Nav } from '@/components/nav';
import '@fontsource-variable/assistant';
import '@fontsource/miriam-libre/700.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'יומן הכנסות לעוסק פטור',
  description: 'רושמים הכנסות לאורך השנה, ורואים כמה נשאר עד תקרת העוסק הפטור.',
};

// Hebrew, right to left, by default. The Skills IL validator requires this exact <html> tag.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body>
        <a className="skip-link" href="#main">דילוג לתוכן</a>
        <DemoBanner />
        <Nav />
        <main id="main"><LedgerProvider>{children}</LedgerProvider></main>
        <footer className="site-footer">
          <Link href="/accessibility">הצהרת נגישות</Link>
        </footer>
      </body>
    </html>
  );
}
