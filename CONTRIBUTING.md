# Contributing

Thanks for considering a contribution — especially data corrections and updates.

## Getting started

```sh
npm install
npm run build:data
npm test
```

## Data changes

Most contributions are data. Edit [`data/rails.json`](./data/rails.json) and
follow [`DATA.md`](./DATA.md): cite the scheme operator, set `verifiedOn` to
today, capture variability in notes, then `npm run build:data && npm test`.

**Accuracy over completeness.** A sourced, dated figure beats a confident guess.
If you can't confirm a value, say so in `notes` rather than inventing precision.
Don't hand-edit `src/generated.ts` — it's generated.

## Code changes

- Keep the accessor API small and the package dependency-free.
- Add a test for any new accessor or schema field.
- Run `npm run typecheck` and `npm test` before opening a PR. CI runs on Node 24.

## Reporting issues

For a wrong figure, include the rail id, the value you believe is correct, and a
source. For security issues see [SECURITY.md](./SECURITY.md).
