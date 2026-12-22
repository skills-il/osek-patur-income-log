/**
 * The Data label: what personal data the App uses and where it is kept. It must say the same as
 * the `data` block in APP.md; the Skills IL listing shows that block next to the App.
 */
export type DataLabelProps = {
  personal: string[];
  storedIn: 'user-database' | 'browser' | 'none';
};

const WHERE: Record<DataLabelProps['storedIn'], string> = {
  'user-database': 'במסד נתונים של מי שמפעיל את האפליקציה',
  browser: 'בדפדפן שלכם בלבד. שום דבר לא נשלח אלינו או לאף אחד אחר',
  none: 'בשום מקום. מה שתזינו נמחק כשתסגרו את הדף',
};

const NAMES: Record<string, string> = { income: 'סכומי ההכנסות', client_name: 'שמות לקוחות, אם רשמתם' };

export function DataLabel({ personal, storedIn }: DataLabelProps) {
  return (
    <section className="data-label" aria-labelledby="data-label-title">
      <h2 id="data-label-title">אילו נתונים האפליקציה שומרת</h2>
      <dl>
        <dt>מידע אישי</dt>
        <dd>{personal.length ? personal.map((p) => NAMES[p] ?? p).join(', ') : 'אין. האפליקציה לא מבקשת מידע אישי.'}</dd>
        <dt>היכן נשמר</dt>
        <dd>{WHERE[storedIn]}</dd>
      </dl>
    </section>
  );
}
