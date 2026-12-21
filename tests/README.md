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

## Phase 16 — regression suite

Run from client with Bun and a local Chrome installation.

1. Run `bun run dev --port 3001 --strictPort` in one terminal.
2. Run `bun run test:browser` in another. The suite uses a fresh browser context.
3. Run `bun test`, `bun x biome check src tests scripts` and `bun run build`.

The width sweep covers public routes and unauthenticated guards. Additional isolated
fixtures cover an email-only buyer on the numbers tab, the admin analytics error screen,
slow SMS polling, cart focus restoration, checkout under inventory failure, catalog retry,
Persian search, theme persistence, product structured data and private page indexing.
No real login, payment, SMS purchase or admin write is performed.

The repeat mobile Lighthouse navigation on Vite without an API scored 100 accessibility,
96 best practices and 100 SEO. Network failures still appear in the console.
Measure Web Vitals on the deployed site with representative catalog data.
SEO tags are updated in the browser. Crawlers that skip JavaScript need prerendered HTML.
For a release build, set SITE_URL to the public origin and run `bun run sitemap`
after the build with the read-only public catalog endpoints reachable. It writes dist/sitemap.xml.

Remaining coverage includes a real payment sandbox, all admin and profile tabs, real-device
keyboards and screen readers. Test multi-product purchases with the same account and
different accounts. The current API only supports one credential pair per order.
