import type { ReactNode } from 'react';

/**
 * Required on the main page of any App whose APP.md declares a `legal_domain` other than
 * `general`, and placed ABOVE the result, never after it. Israeli consumer regulations require
 * such a notice to be at least 30% of the size of the largest text on the page, so this component
 * sets its own size: do not shrink it.
 */
export function LegalNotice({ title = 'הבהרה', children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="legal-notice" aria-label={title}>
      <h2>{title}</h2>
      <div>{children}</div>
    </aside>
  );
}
