# PROMPTS

Prompts for a coding agent (Claude Code, Cursor, Codex) opened in this folder. They work in Hebrew
too. Ask it to read `AGENTS.md` and `docs/changing.md` first.

## Set up my copy

> Read docs/setup.md and take me through setting up my own copy with a database, one step at a time.
> Tell me what to click and wait for me after each step. Never ask me to paste a key or a password
> into this chat.

## Make it look like my business

> Change the title to "ההכנסות של סטודיו גל" and the main colour to blue. Keep the contrast at WCAG AA
> in light and dark, and leave the legal notice as it is. Run the tests.

## Add a filter by client

> Add a filter by client to the log, with that client's total for the year. Write the test first.

## Add expenses

> Add expenses next to income: amount, date, category and note, with a monthly total. Follow "Add a
> table or a column" in docs/changing.md: a new migration with row level security, both ways of
> keeping the log, backup and restore, and tests that a stranger and another member can not read
> them. Expenses must not change the turnover that is compared with the ceiling.

## Let my accountant read it

> Let one more person see my log without changing it. Add a read-only role to members, a policy that
> lets them read only my entries, and hide the form and the delete buttons for them. Test that they
> can not write, and that nobody else gained access.

## Update my copy

> Read docs/updating.md. Bring my copy up to the newest version of
> https://github.com/skills-il/osek-patur-income-log without losing what I changed. First tell me in
> Hebrew what is new and what clashes with my changes. Run every test, and wait for my OK before you push.

## Add the new year's ceiling

> Find the osek patur ceiling for the new year on the Tax Authority's site or in Reshumot, add it to
> rules.json with its dates and a link, and keep the old years. Run every test and the validator.

## Build something similar from the template

> Using the Skills IL App template, build a Hebrew income log for an osek patur. People add income
> through the year and come back to it. Show the total against the yearly ceiling, where the year
> ends at this pace, and what to do before passing it. Keep the log in Supabase behind a sign-in, or
> in the browser when no database is connected, with backup and restore. The ceiling comes from
> rules.json, with its source.
