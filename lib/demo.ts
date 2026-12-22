/**
 * Demo mode (APP.md `demo.mode: sample-data`). The Live demo on agentskills.co.il runs with
 * NEXT_PUBLIC_DEMO_MODE=1: it opens on Israeli sample data, shows a banner saying so, stores
 * nothing and calls no paid service. Every App built from this template keeps this switch.
 */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === '1';

export type Person = { id: string; name: string; paid: number };

/** Sample data for the demo. Invented names and amounts, never real people. */
export const SAMPLE_TITLE = 'ארוחת שישי בחיפה';
export const SAMPLE_PEOPLE: Person[] = [
  { id: 'p1', name: 'נועה', paid: 420 },
  { id: 'p2', name: 'איתי', paid: 0 },
  { id: 'p3', name: 'מאיה', paid: 180 },
  { id: 'p4', name: 'יוסי', paid: 0 },
];
