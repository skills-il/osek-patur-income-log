# Changing the App

Written for you and for your coding agent. Read [AGENTS.md](../AGENTS.md) first for the rules.

## Where things are

| To change | Go to |
|---|---|
| What is counted, projections, the backup format | `lib/ledger.ts`, with its tests in `lib/ledger.test.ts` |
| The yearly ceiling | `rules.json`, with a link to the Tax Authority or Reshumot |
| Screens | `app/` for the pages, `components/` for what is on them |
| The chart of the year | `components/year-chart.tsx`, from `climb` in `lib/ledger.ts` |
| Colours, spacing, type | the variables at the top of `app/globals.css` |
| The tables, and who may read them | a new file in `supabase/migrations/` |
| Where the log is kept | `lib/store.ts`, then one line in `components/ledger-provider.tsx` |
| Sample data in the demo | `lib/demo.ts` |

## Three ways to keep the log

`components/ledger-provider.tsx` chooses one when the App is built:

1. **Demo** (`lib/use-demo-log.ts`) when `NEXT_PUBLIC_DEMO_MODE=1`. In memory, nothing is stored.
2. **Database** (`lib/use-database-log.ts`) when the Supabase settings are present.
3. **Browser** (`lib/use-browser-log.ts`) otherwise.

All three return the same `Store`, so no screen knows which one it has.

## The database

Supabase gives Postgres and sign-in in one account. The tables:

- `entries`: one row for each income, with the `user_id` it belongs to.
- `settings`: the opening date and the last backup, one row for each person.
- `members`: who may use this copy. Exactly one of them is the owner.

What keeps it private:

- Row level security is on for every table. A person reaches only rows with their own `user_id`,
  and only if they are in `members`.
- Supabase lets anyone who has the public key sign up through its own address. Such an account is
  not in `members`, so it can read and write nothing.
- The secret key is used in one file, `app/actions.ts`, on the server. It creates the first owner,
  only for someone who has the setup code (`lib/setup-code.ts`), and then refuses.
- A save sends only what changed, in one transaction (`save_log`), so two devices do not overwrite
  each other's entries. Restoring a backup and deleting everything replace the whole log instead. If both edit the same entry, the later save wins.

`scripts/setup-db.mjs` runs before every build and applies the files in `supabase/migrations/` that
have not run yet.
On Vercel it skips previews of a branch, which usually share the real database: the tables change
only when the change is merged and deployed.

| Setting | What it is | Public |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | The project's address | yes |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Says which project is asking | yes |
| `SUPABASE_SECRET_KEY` | Bypasses every policy. Server only | **no** |
| `POSTGRES_URL_NON_POOLING` | Lets the setup script create tables | **no** |
| `SETUP_CODE` | Chosen by the owner, 8 characters or more. Asked once, to create the first account | **no** |

Vercel fills in the first four when Supabase is connected. For a project you made at supabase.com, copy
the keys from its API Keys page, and the database address from its Connect window. Choose **Session
pooler** (port 5432) there: Vercel can not reach the direct address.

### Work on it locally

Needs Docker. Nothing here touches your real data.

```
npm run db:start
npx supabase status -o env
```

Put the values in `.env.local` under the names in the table (`API_URL`, `PUBLISHABLE_KEY`,
`SECRET_KEY` and `DB_URL`), add a `SETUP_CODE` of your own, then `npm run dev`. `npm run db:stop` stops it.

### Add a table or a column

1. Make a new file: `npx supabase migration new add_expenses < /dev/null`. Never edit a file that
   already ran on a real database: it will not run again.
2. In the same file: create the table with a `user_id`, turn on row level security, add a policy
   that checks `user_id` **and** `members`, and grant only what `authenticated` needs. Copy the
   pattern of `entries`.
3. Extend `read_log` and `save_log`, then `Ledger`, `parseBackup` and `changesBetween`. An old
   backup file must still open.
4. Add a test that a stranger and another member can not reach it, next to the ones in
   `e2e-db/database.spec.ts`.

### Use another database

Write a hook that returns the `Store` in `lib/store.ts` and choose it in
`components/ledger-provider.tsx`. With Neon or your own Postgres there is no built-in public API or
sign-in: add a sign-in library, and do every read and write in server code that checks who is
asking. Do not send the database address to the browser.

## Host it somewhere else

Any host that runs Node 22 or later works: `npm ci`, `npm run build`, `npm start`, with the same
settings. The `NEXT_PUBLIC_` ones are copied in at build time, so build again after changing them.

## Tests

| Command | Build it with | Checks |
|---|---|---|
| `npm test` | nothing | The calculations, backups and what is sent on a save |
| `npm run test:e2e` | `NEXT_PUBLIC_DEMO_MODE=1` | The demo, accessibility, nothing stored |
| `npm run test:own` | no settings | The browser log |
| `npm run test:db` | the local Supabase settings and a `SETUP_CODE` | Sign-in, two devices, strangers, lost connection |

`test:db` deletes every account in the database it runs on, and refuses anything but a local one.
