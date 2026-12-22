import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { DemoBanner } from '@/components/demo-banner';
import './globals.css';

export const metadata: Metadata = {
  title: 'מחלקים חשבון',
  description: 'מחלקים חשבון משותף בין חברים, ורואים מי מעביר כמה למי.',
};

// Hebrew, right to left, by default. The Skills IL validator requires this exact <html> tag.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body>
        <a className="skip-link" href="#main">דילוג לתוכן</a>
        <DemoBanner />
        <main id="main">{children}</main>
        <footer className="site-footer">
          <Link href="/accessibility">הצהרת נגישות</Link>
        </footer>
      </body>
    </html>
  );
}
