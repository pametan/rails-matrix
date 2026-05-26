# Maintaining the dataset

The dataset is the product, so its accuracy and freshness matter more than the
code. This is how to keep it current.

## Source of truth

[`data/rails.json`](./data/rails.json) is hand-maintained and reviewed. The typed
`src/generated.ts` is **generated** from it by `npm run build:data` — never edit
the generated file by hand.

## Updating a rail

1. Edit the rail in `data/rails.json`.
2. Update its `source.url` to the page you confirmed the figure on (prefer the
   scheme operator's own site), and set `source.verifiedOn` to today's date
   (`YYYY-MM-DD`).
3. If a figure varies by provider or context, capture that in `limits.note` (or a
   field-level note) rather than implying a single hard value.
4. Bump the top-level `dataAsOf` if you've done a broader review.
5. Run `npm run build:data && npm test` and open a PR.

## Conventions

- **Money** is stored in **major units** (pounds, euros, dollars) plus an ISO 4217
  `currency`. A `null` `perTransaction` means there is no fixed *scheme* limit.
- **Scheme vs PSP limits.** Record the scheme figure, and note in `limits.note`
  that PSP/customer limits are typically lower.
- **Cut-offs** are structured: `days` (e.g. `["Mon","Tue","Wed","Thu","Fri"]`),
  optional `time` (`HH:MM`, 24h) and IANA `timezone`, plus a `note` for nuance
  (multiple windows, bank-specific cut-offs).
- **Forthcoming rails** use `status: "forthcoming"`; mark provisional figures in
  `notes` and keep the source pointing at the operator's programme page.

## Freshness

`staleRails(maxAgeDays)` lists rails whose `verifiedOn` is older than N days — run
it periodically (or in CI on a schedule) to find figures due for re-verification.
A practical cadence is a review every 6–12 months and whenever a scheme announces
a change.
