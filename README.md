# Skills IL App template

The starting point for an App listed on [agentskills.co.il/apps](https://agentskills.co.il/apps).
It is a small, complete Next.js App (a bill splitter) that already passes every automated check,
so you change what it does instead of wiring up the rules.

What you get:

- Hebrew, right to left, by default, with logical CSS so the layout follows the direction.
- Demo mode (`NEXT_PUBLIC_DEMO_MODE=1`): Israeli sample data, a banner, nothing stored, nothing
  sent. The Live demo on the site runs this way.
- `<LegalNotice>` and `<DataLabel>` components, and `lib/rules.ts` for figures that change by law.
- An accessibility statement page, keyboard and screen-reader support, 44px touch targets.
- Headers that let only agentskills.co.il frame the demo.
- `APP.md`, `SPEC.md`, `PROMPTS.md` and `AGENTS.md`: the manifest and the instructions your coding
  agent follows. Start with `AGENTS.md`.
- CI that runs the Skills IL App validator, a demo-mode build, and accessibility and privacy tests.

## Start

1. Click **Use this template** on GitHub, or clone it.
2. `npm install`, then `NEXT_PUBLIC_DEMO_MODE=1 npm run dev`.
3. Ask your agent to read `AGENTS.md` and build your App.

## Before you submit

```
NEXT_PUBLIC_DEMO_MODE=1 npm run build
npm run test:e2e
node <path-to-skills-il/app-checks>/tools/app-validator.cjs . --local
```

Then add a tag ruleset to your repository (GitHub's old "tag protection" setting no longer
exists), tag a release, and submit it at agentskills.co.il/apps/submit.
[docs/submitting.md](docs/submitting.md) lists everything the submit form checks: the ruleset, the
listing fields, the image sizes, and when an approved App is paused.

## License

MIT. Apps are listed only under MIT.
