# יומן הכנסות לעוסק פטור

An income log for an Israeli osek patur: add income through the year and see how much is left
before the yearly ceiling. Built by [Skills IL](https://agentskills.co.il) from
[app-template](https://github.com/skills-il/app-template).

**Not tax advice and not a filed return.** It adds up what you entered; the binding figure is the
Tax Authority's.

Everything stays in your browser. There is no server, no account and nothing to configure.

## Run your own copy

```
npm install
npm run dev
```

Or deploy it to Vercel as it is. Leave `NEXT_PUBLIC_DEMO_MODE` unset: with `1` it shows sample data
and saves nothing. Put your own contact in `app/accessibility/page.tsx`.

## Tests

`npm test` checks the calculations. [AGENTS.md](AGENTS.md) lists the rest, and [SPEC.md](SPEC.md)
says exactly what is counted and which law it follows.

## License

MIT
