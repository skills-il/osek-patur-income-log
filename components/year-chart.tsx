import type { CSSProperties } from 'react';
import { MONTHS } from '@/lib/months';
import { money, type Step } from '@/lib/ledger';

type Props = { steps: Step[]; ceiling: number; year: number; now: number; label: string };

/**
 * The year climbing to its ceiling. A picture of what the text beside it says, so it is hidden from
 * screen readers. `now` is the current month, 0 to 11; 11 for a past year and -1 for a future one.
 */
export function YearChart({ steps, ceiling, year, now, label }: Props) {
  const bars = steps.map(({ recorded, expected }, i) => {
    // After the current month, only what was already entered ahead is worth a solid bar.
    const done = i <= now || recorded > (steps[now]?.recorded ?? 0) ? recorded : 0;
    return { done, top: Math.max(done, expected ?? 0) };
  });
  const highest = Math.max(...bars.map((b) => b.top));
  // Room above the ceiling: a little for a small excess, never more than the room below it.
  const above = highest > ceiling ? Math.min(ceiling, Math.max(highest - ceiling, ceiling * 0.03)) : 0;
  const share = (amount: number) => amount / (ceiling + above);
  const labelled = now >= 0 && now < 11 && bars[now].done > 0 && bars[now].top < ceiling * 0.85;
  const height = (amount: number, slab = false): CSSProperties =>
    ({ blockSize: `calc((100% - var(--slab)) * ${share(amount).toFixed(4)}${slab ? ' + var(--slab)' : ''})` });

  return (
    <div className="gauge" aria-hidden="true">
      <div className="room">
        <div className="slab" style={{ insetBlockEnd: `calc((100% - var(--slab)) * ${share(ceiling).toFixed(4)})` }}>
          <span>התקרה של {year}: <span className="fig">{money(ceiling)}</span></span>
        </div>
        {bars.map(({ done, top }, i) => {
          const over = Math.min(above, Math.max(0, top - ceiling));
          const solid = Math.min(done, ceiling);
          return (
            <div key={i} className="bar" data-now={i === now || undefined}>
              {labelled && i === now && <span className="here fig" data-early={i < 2 || undefined} style={{ insetBlockEnd: `calc((100% - var(--slab)) * ${share(top).toFixed(4)} + 0.25rem)` }}>{label}</span>}
              {over > 0 && <i className="over" style={height(over, true)} />}
              {top > done && done < ceiling && <i className="ahead" style={height(Math.min(top, ceiling) - solid)} />}
              {solid > 0 && <i className="done" style={height(solid)} />}
            </div>
          );
        })}
      </div>
      <div className="months">{MONTHS.map((m, i) => <span key={m}>{i + 1}</span>)}</div>
      <div className="key">
        <span className="done">מה שרשמתם</span>
        {bars.some((b) => b.top > b.done) && <span className="ahead">אם הקצב יימשך</span>}
        {above > 0 && <span className="over">מעל התקרה</span>}
      </div>
    </div>
  );
}
