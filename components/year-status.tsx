'use client';

import { ceilingFor } from '@/lib/ceiling';
import { DEMO_MODE } from '@/lib/demo';
import { level, money, projection, roughMoney, yearElapsed, yearlyBasis, yearOf, yearTotals, type Ledger } from '@/lib/ledger';

/** How much was recorded this year, against the ceiling and against the calendar. */
export function YearStatus({ ledger, year, today }: { ledger: Ledger; year: number; today: string }) {
  const { entries, startDate } = ledger;
  const { counted, equipment } = yearTotals(entries, year);
  const ceiling = ceilingFor(year);
  const running = yearOf(today) === year;
  const expected = projection(entries, year, today, startDate);
  const basis = yearlyBasis(entries, year, today, startDate);
  const state = ceiling ? level(counted, ceiling.agorot) : 'ok';
  const expectedOver = ceiling !== null && expected !== null && expected > ceiling.agorot;
  const share = ceiling ? Math.min(1, counted / ceiling.agorot) : 0;
  const elapsed = yearElapsed(year, today, startDate);

  return (
    <section className="status" data-level={state === 'ok' && expectedOver ? 'near' : state} aria-labelledby="status-title">
      <div className="status-head">
        <h2 id="status-title">המחזור שרשמתם ב-{year}</h2>
        {DEMO_MODE && <span className="sample">נתונים לדוגמה</span>}
      </div>
      <p className="total">{money(counted)}</p>

      {ceiling ? (
        <>
          <div className="gauge" aria-hidden="true">
            <span className="fill" style={{ inlineSize: `${share * 100}%` }} />
            {running && <span className="now" style={{ insetInlineStart: `${elapsed * 100}%` }} />}
          </div>
          <div className="gauge-labels">
            {running && <span>הקו מסמן כמה מהשנה עבר</span>}
            <span>התקרה {money(ceiling.agorot)}</span>
          </div>
          <p className="verdict">
            {state === 'over'
              ? <>לפי מה שרשמתם, עברתם את התקרה ב-<strong>{money(counted - ceiling.agorot)}</strong>.</>
              : <>נשארו <strong>{money(ceiling.agorot - counted)}</strong> עד התקרה.</>}
            {state !== 'over' && expected !== null && (
              <> אם הקצב יימשך, השנה תסתיים בערך ב-<strong>{roughMoney(expected)}</strong>{expectedOver ? ', מעל התקרה.' : ', מתחת לתקרה.'}</>
            )}
          </p>
        </>
      ) : (
        <p className="verdict">
          תקרת {year} עוד לא מופיעה באפליקציה, ולכן אין כאן השוואה. הסכום מתעדכן בכל 1 בינואר. בדקו אותו באתר רשות המסים.
          העתק שהקמתם לא מתעדכן לבד: <a href="https://github.com/skills-il/osek-patur-income-log/blob/main/docs/updating.md">איך מעדכנים עותק</a>.
        </p>
      )}

      {ceiling && (state !== 'ok' || expectedOver) && (
        <div className="next-step">
          <h3>מה כדאי לעשות</h3>
          <p>
            {state === 'over'
              ? 'פנו עכשיו למשרד מע״מ האזורי או למי שמייצג אתכם, ובקשו לשנות את הסיווג לעוסק מורשה.'
              : 'כשצופים שההכנסות יעברו את התקרה עד סוף השנה, מודיעים לרשות המסים ומבקשים לשנות את הסיווג לעוסק מורשה. עדיף לפני התשלום שחוצה את התקרה.'}{' '}
            <a href="https://www.kolzchut.org.il/he/עוסק_פטור">איך זה עובד, בכל זכות</a>
          </p>
        </div>
      )}

      {basis !== null && (
        <p className="detail">
          פתחתם את העסק באמצע {year}. התקרה לא קטנה בגלל זה, אבל כשקובעים את הסיווג לשנה הבאה מחשבים ממוצע חודשי כפול 12.
          לפי מה שרשמתם: <strong>{roughMoney(basis)}</strong>.
        </p>
      )}
      {equipment > 0 && <p className="detail">בנוסף רשמתם {money(equipment)} ממכירת ציוד של העסק. הסכום הזה לא נספר במחזור.</p>}
      {ceiling && <p className="detail"><a href={ceiling.source}>המקור לתקרה של {year}</a></p>}
    </section>
  );
}
