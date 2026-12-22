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

Run `bun run test:panels` against Vite at 127.0.0.1:3001 with Chrome installed.
The fixture suite checks the login dialog and visits the main sections of both
panels, including a 320px layout check. Nested forms and live data need separate tests.

Run `bun run build` then `bun run preview:panels` to open an isolated Chrome
window with temporary credentials printed in the terminal. The preview uses
fixtures, blocks writes and expires on close. Use `bun run preview:panels --check`
to verify sign-in and both dashboards automatically.

For release, set SITE_URL to the public origin and run `bun run build:public`
with public catalog endpoints reachable. Verify the sitemap and summaries.
Run `bun run test:public` after building. Its fixture HTML stays under node_modules/.cache.
Run `bun run test:live` with a build, Vite on port 3001 and the API on 8080.
Chrome loads dist assets, reads local data and reports lab performance in a short observation window.
Run `bun run test:catalog` with the same servers to test live product pages and fixture-only
plan selection, filtering and browser image resizing. Both checks block non-GET requests.

Remaining coverage includes a real payment sandbox, real-device keyboards
and screen readers. Test multi-product purchases with the same account and
different accounts. The current API only supports one credential pair per order.

## Local ports and panel checks

The Chrome suites use loopback only. They default to port 3001. When that port is reserved, start Vite with `bun run dev --port 5173 --strictPort` and set `$env:TEST_PORT = "5173"` in the test shell.

- `bun run test:panels` exercises UI state with fixtures, including receipt privacy, expiration reminders, saved prices, draft restore and unsaved changes.
- `bun run test:real` requires PANEL_EMAIL and PANEL_PASS in the local environment, the development API on port 8080 and a development administrator. The browser blocks external traffic and all writes except sign-in. The disabled loyalty/referral routes may redirect to overview.
- `bun run test:catalog` reads public local products, then checks a multi-plan product using fixtures.
- Open [the responsive proposal](../docs/layouts.html) locally to compare layouts. Prices, names and counts there are examples. Only the page and size controls are interactive.

Before deployment, compare built assets, public catalog, site title and logo settings with the target environment. A Git push alone does not verify deployment. Never publish preview fixtures.
