# SPEC

What this App does, for the people who read it before installing and for the agent that changes
it. Keep it current: the Skills IL reviewer reads it next to the code.

## Purpose

Split a shared bill between friends and list who transfers how much to whom, with as few
transfers as possible.

## Users

Anyone sharing an expense. No account, no sign-in.

## Behaviour

- Each participant has a name and the amount they already paid (0 when nothing).
- The share is the total divided by the number of named participants. Amounts are handled in
  agorot, so the transfers add up exactly; an uneven remainder goes to the first participants.
- Debtors pay the largest creditor first, which keeps the list short.
- The result updates as you type and is announced to screen readers.

## Data

Nothing is stored or sent anywhere. Closing the page clears it (APP.md `data.stored_in: none`).

## Demo mode

`NEXT_PUBLIC_DEMO_MODE=1` opens with invented sample data and shows a banner saying so.

## Out of scope

Currencies other than the shekel, saving a split, sharing a link to it.
