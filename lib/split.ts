import type { Person } from './demo';

export type Transfer = { from: string; to: string; amount: number };

/** Amounts are kept in agorot so a split never drifts by a rounding error. */
const toAgorot = (shekels: number) => Math.round(shekels * 100);

/**
 * Who pays whom so that everyone ends up paying an equal share. Debtors pay the largest
 * creditor first, which keeps the number of transfers small. The remainder of an uneven split
 * (a few agorot) goes to the first people in the list.
 */
export function settle(people: Person[]): { share: number; transfers: Transfer[] } {
  if (people.length === 0) return { share: 0, transfers: [] };
  const paid = people.map((p) => toAgorot(Math.max(0, p.paid)));
  const total = paid.reduce((a, b) => a + b, 0);
  const base = Math.floor(total / people.length);
  let extra = total - base * people.length;
  const balance = people.map((p, i) => {
    const owes = base + (extra > 0 ? 1 : 0);
    if (extra > 0) extra--;
    return { name: p.name, value: paid[i] - owes };
  });

  const creditors = balance.filter((b) => b.value > 0).sort((a, b) => b.value - a.value);
  const debtors = balance.filter((b) => b.value < 0).sort((a, b) => a.value - b.value);
  const transfers: Transfer[] = [];
  let c = 0;
  for (const d of debtors) {
    let due = -d.value;
    while (due > 0 && c < creditors.length) {
      const amount = Math.min(due, creditors[c].value);
      transfers.push({ from: d.name, to: creditors[c].name, amount: amount / 100 });
      due -= amount;
      creditors[c].value -= amount;
      if (creditors[c].value === 0) c++;
    }
  }
  return { share: total / people.length / 100, transfers };
}

export const formatShekels = (n: number) =>
  new Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', maximumFractionDigits: 2 }).format(n);
