'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const PAGES = [['/', 'היומן'], ['/summary', 'סיכום שנתי'], ['/backup', 'גיבוי והגדרות']] as const;

export function Nav() {
  const here = usePathname();
  return (
    <nav aria-label="ראשי" className="nav">
      <ul>
        {PAGES.map(([href, label]) => (
          <li key={href}><Link href={href} aria-current={here === href ? 'page' : undefined}>{label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}
