'use client';

import type { ReactNode } from 'react';
import { YearChart } from './year-chart';
import { ceilingFor } from '@/lib/ceiling';
import { DEMO_MODE } from '@/lib/demo';
import { climb, crossingMonth, level, money, projection, roughMoney, yearlyBasis, yearOf, yearTotals, type Ledger } from '@/lib/ledger';
import { MONTHS } from '@/lib/months';

/** How much is left to the ceiling, and where the year is heading. */
export function YearStatus({ ledger, year, today, picker }: { ledger: Ledger; year: number; today: string; picker: ReactNode }) {
  const { entries, startDate } = ledger;
  const { counted, equipment } = yearTotals(entries, year);
  const ceiling = ceilingFor(year);
  const running = yearOf(today) === year;
  const expected = projection(entries, year, today, startDate);
  const basis = yearlyBasis(entries, year, today, startDate);
  const state = ceiling ? level(counted, ceiling.agorot) : 'ok';
  const pace = climb(entries, year, today, startDate);
  // Once the ceiling is passed, where the pace leads no longer matters.
  const steps = state === 'over' ? pace.map((s) => ({ ...s, expected: null })) : pace;
  const crossing = ceiling && crossingMonth(steps, ceiling.agorot);
  const now = running ? Number(today.slice(5, 7)) - 1 : year < yearOf(today) ? 11 : -1;
  const total = <strong className="total">{money(counted)}</strong>;
  const when = running ? 'השנה' : `ב-${year}`;
  const advise = ceiling !== null && (state !== 'ok' || crossing !== null);

  return (
    <section className="status" data-level={state === 'ok' && crossing !== null ? 'near' : state} aria-labelledby="status-title">
      <div className="answer">
        <div className="status-head">
          {picker}
          {DEMO_MODE && <span className="sample">נתונים לדוגמה</span>}
        </div>
        {!ceiling ? (
          <>
            <h2 id="status-title">היומן של {year}</h2>
            <p className="verdict">רשמתם {when} {total}.</p>
            <p>
              תקרת {year} עוד לא מופיעה באפליקציה, ולכן אין כאן השוואה. הסכום מתעדכן בכל 1 בינואר. בדקו אותו באתר רשות המסים.
              העתק שהקמתם לא מתעדכן לבד: <a href="https://github.com/skills-il/osek-patur-income-log/blob/main/docs/updating.md">איך מעדכנים עותק</a>.
            </p>
          </>
        ) : state === 'over' ? (
          <>
            <h2 id="status-title">עברתם את התקרה ב-{money(counted - ceiling.agorot)}</h2>
            <p className="verdict">לפי מה שרשמתם {when}, בסך הכול {total}.</p>
          </>
        ) : (
          <>
            <h2 id="status-title">נשארו {money(ceiling.agorot - counted)} עד התקרה</h2>
            <p className="verdict">
              רשמתם {when} {total}.
              {expected !== null && (
                <> אם הקצב יימשך, השנה תסתיים בערך ב-<strong>{roughMoney(expected)}</strong>, {crossing === null
                  ? 'מתחת לתקרה.'
                  : <><mark>ותעברו את התקרה ב{MONTHS[crossing]}</mark>.</>}</>
              )}
            </p>
          </>
        )}
      </div>

      {ceiling && <YearChart steps={steps} ceiling={ceiling.agorot} year={year} now={now} label={money(counted)} />}

      {(advise || basis !== null || equipment > 0 || ceiling) && (
        <div className="more">
          {advise && (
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
        </div>
      )}
    </section>
  );
}
