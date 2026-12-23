'use client';

import { useRef, useState, type FormEvent } from 'react';
import { isDate, parseAmount, type Entry } from '@/lib/ledger';

type Props = { today: string; editing: Entry | null; clients: string[]; onSave: (e: Entry) => void; onCancel: () => void };

/** Adds an entry, or edits one. Remount with a new `key` to load another entry. */
export function EntryForm({ today, editing, clients, onSave, onCancel }: Props) {
  const [amount, setAmount] = useState(editing ? String(editing.agorot / 100) : '');
  const [date, setDate] = useState(editing?.date ?? today);
  const [client, setClient] = useState(editing?.client ?? '');
  const [note, setNote] = useState(editing?.note ?? '');
  const [equipment, setEquipment] = useState(editing?.equipment ?? false);
  const [errors, setErrors] = useState<{ amount?: string; date?: string }>({});
  const amountRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const agorot = parseAmount(amount);
    const found = {
      amount: agorot === null ? 'כתבו סכום גדול מאפס, למשל 1,200 או 1200.50' : undefined,
      date: isDate(date) ? undefined : 'בחרו תאריך',
    };
    setErrors(found);
    if (agorot === null) return amountRef.current?.focus();
    if (found.date) return dateRef.current?.focus();
    onSave({ id: editing?.id ?? crypto.randomUUID(), date, agorot, client: client.trim(), note: note.trim(), equipment });
    if (!editing) {
      setAmount('');
      setClient('');
      setNote('');
      setEquipment(false);
      amountRef.current?.focus();
    }
  };

  return (
    <form id="entry-form" className="slip" onSubmit={submit} noValidate aria-labelledby="form-title">
      <h2 id="form-title">{editing ? 'עריכת הכנסה' : 'הוספת הכנסה'}</h2>
      <div className="fields">
        <div className="field amount">
          <label htmlFor="amount">סכום בשקלים</label>
          <input
            id="amount" ref={amountRef} inputMode="decimal" autoComplete="off" dir="ltr" value={amount} autoFocus={editing !== null}
            aria-invalid={errors.amount ? true : undefined} aria-describedby={errors.amount ? 'amount-error' : undefined}
            onChange={(e) => setAmount(e.target.value)}
          />
          <span className="shekel" aria-hidden="true">₪</span>
          {errors.amount && <p id="amount-error" className="error">{errors.amount}</p>}
        </div>
        <div className="field">
          <label htmlFor="date">תאריך העסקה</label>
          <input
            id="date" ref={dateRef} type="date" value={date}
            aria-invalid={errors.date ? true : undefined} aria-describedby={errors.date ? 'date-error' : undefined}
            onChange={(e) => setDate(e.target.value)}
          />
          {errors.date && <p id="date-error" className="error">{errors.date}</p>}
        </div>
        <div className="field">
          <label htmlFor="client">לקוח <span className="optional">(לא חובה)</span></label>
          <input id="client" maxLength={200} list="clients" autoComplete="off" value={client} onChange={(e) => setClient(e.target.value)} />
          <datalist id="clients">{clients.map((c) => <option key={c} value={c} />)}</datalist>
        </div>
        <div className="field">
          <label htmlFor="note">על מה <span className="optional">(לא חובה)</span></label>
          <input id="note" maxLength={500} autoComplete="off" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
      </div>
      <label className="check">
        <input type="checkbox" checked={equipment} onChange={(e) => setEquipment(e.target.checked)} />
        <span>מכרתי ציוד של העסק, כמו מחשב ישן (לא נספר במחזור)</span>
      </label>
      <div className="actions">
        <button type="submit" className="primary">{editing ? 'שמירת השינוי' : 'הוספה ליומן'}</button>
        {editing && <button type="button" className="secondary" onClick={onCancel}>ביטול</button>}
      </div>
    </form>
  );
}
