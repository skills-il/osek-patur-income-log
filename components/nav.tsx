'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const PAGES = [['/', 'היומן'], ['/summary', 'סיכום שנתי'], ['/backup', 'גיבוי והגדרות']] as const;

const NAME = 'יומן הכנסות לעוסק פטור';

/** The App's name, which is also the title of the main page, and the way to the other pages. */
export function Nav() {
  const here = usePathname();
  return (
    <header className="site-header">
      {here === '/' ? <h1 className="app-name">{NAME}</h1> : <p className="app-name">{NAME}</p>}
      <nav aria-label="ראשי" className="nav">
        <ul>
          {PAGES.map(([href, label]) => (
            <li key={href}><Link href={href} aria-current={here === href ? 'page' : undefined}>{label}</Link></li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
