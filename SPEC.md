# SPEC

## Purpose

A year-long income log for an Israeli VAT-exempt dealer (osek patur). It keeps what was entered and
shows, at any point in the year, how much is left before the yearly turnover ceiling.

## Users

An osek patur who wants to see a problem coming, not find out in January. Each person runs their own
copy, on their own accounts.

## Behaviour

- **Log**: amount, transaction date, and optionally a client and what it was for. Entries can be
  edited, deleted and brought back. Several tabs or devices stay in step.
- **Status**: the year's total against that year's ceiling. The page says what to do from 80%
  of the ceiling, or when the pace points past it. Red only above it, not at it. A chart shows the
  year climbing month by month to the ceiling; the text beside it says the same.
- **Pace**: income up to today, spread over the days that passed, extended to 31 December, with
  the first month that ends above the ceiling at that pace. Shown only after 60 days, and not once the
  ceiling is passed. It is never lower than what is already recorded.
- **Equipment sales** are recorded but not counted (VAT Law section 1, definition of turnover).
- **Opened mid-year**: the ceiling is not reduced. The App also shows the average month times
  twelve, which is how a partial year is measured when classifying the next one (Registration
  Regulations, regulation 14(a)). Months are whole calendar months, the opening month included.
- **Yearly summary**: month by month, for the turnover declaration due on 31 January (regulation
  15), with a CSV file and printing.

## Rules

The ceiling comes from `rules.json`, one entry per year, each with its source. A year with no entry
is shown without a comparison. The 2027 amount was not published when this version was written.

## Not settled by the sources

Whether an amount billed in one year and paid in the next belongs to the first or the second. The
law speaks of the transactions of the tax year, so the field asks for the transaction date. The App
does not decide the question.

## Data

Chosen when the copy is built:

- **With Supabase connected**: in the owner's own Postgres database, behind an email and password.
  Whoever has the setup code, chosen when the copy was deployed, creates the owner's account; after
  that nobody can sign up.
  Others can be added by the owner, each with a separate log. A change shows at once and is sent
  right after; if it could not be saved the page says so, keeps it and tries again. When the same
  entry is edited on two devices, the later save wins.
- **Without a database**: in `localStorage` under `osek-patur-income-log`, in that browser only.
  Data that cannot be read is shown and never overwritten.

APP.md declares the first, which is what the Deploy button sets up. The Data label on the page says
which one that copy uses. Nothing is sent to Skills IL in either case. The user can download a
backup, restore it and delete everything. There is no password reset by email: a new Supabase
project can not send email to everyone.

## Demo mode

`NEXT_PUBLIC_DEMO_MODE=1` opens on an invented designer's 2026, always on 14 September 2026, and
stores nothing.

## Out of scope

Issuing receipts, expenses and profit, income tax, National Insurance, osek murshe, filing anything.
