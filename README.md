# Pulse

From the repository root with Node.js 22 or newer, run `node server.mjs`.
Open http://127.0.0.1:3000. No install or credentials needed.
Run `node --test` for the data tests.

## Morning check

Start with search. Its request-weighted error rate climbed from 0.84% on October 17–23 to 2.70% on October 24–30. Inspect that service and compare the request and error trends before investigating deployments or downstream failures. The snapshot alone cannot establish a cause.

The service and inclusive date filters update the entire view. Search narrows only the table. The alert shows the largest increase of at least 0.5 percentage points, a review heuristic. It compares the last seven selected days with the preceding seven, shortening both windows equally for shorter ranges. Incomplete comparisons are skipped.

## Implementation and assumptions

The Node HTTP server reads the [exercise snapshot](https://hiring.id8devhub.com/datasets/service-usage.json) once. GET /api/usage returns cleaned rows and audit notes. The browser filters the small dataset locally. Shared calculations live in metrics.mjs.

- Removed the repeated October 12 payments-api record.
- On October 19 Payments-API conflicts with an existing lowercase row for the same region. Kept the canonical spelling and excluded the conflicting row. It might belong to web-gateway, which is absent that day. No reassignment or imputation.
- Treated negative search spend on October 9 as unknown pending confirmation of whether it was a credit. Spend sums available cents. Two null p95 values stay unknown. Peak latency is the maximum reported daily p95.
- Totals cover 239 of 240 service days and 238 spend readings. Error rate divides total errors by total requests. Partial days can distort comparisons.

Next I would reconcile flagged records with the source system using stable service IDs and explicit billing adjustment types.

Built with Codex.
