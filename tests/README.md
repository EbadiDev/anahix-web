# Phase 1 — storefront baseline

Run `bun run dev --port 3001` and `bun run test:browser` with Chrome installed.
The check intercepts API calls with a synthetic catalog and blocks third-party requests.
It checks uncaught exceptions and document overflow on 12 routes at 9 widths.
Profile and dashboard cover unauthenticated guards only. No payment or provisioning is performed.

Mobile Lighthouse on Vite with the API unavailable scored 94 accessibility, 96 best practices
and 92 SEO. These are diagnostic scores, not production measurements.
The offline storefront advertised active services and discounts despite failed requests.
The narrow search suggestion row clipped the final item. Product errors looked like empty inventory.
Recheck with live catalog data and authenticated test accounts before release.
