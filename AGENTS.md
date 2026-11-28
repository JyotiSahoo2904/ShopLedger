# Repository Guidelines

## Stack

- Node.js with CommonJS modules.
- Express 4, with `body-parser` for JSON request bodies.
- Browser UI in `public/`; application data is stored in `data/db.json`.
- No test framework dependency is declared. Tests can use Node's built-in `node:test` runner.

## Module Map

### `routes/`

- `routes/customers.js` — lists customers and settlements; records Khata settlements.
- `routes/orders.js` — lists, fetches, places, and cancels orders.
- `routes/products.js` — lists products and active coupons.
- `routes/reports.js` — serves dashboard and GST reports, pricing previews, and admin export.

### `lib/`

- `lib/coupons.js` — normalizes, validates, lists, and calculates coupons.
- `lib/dates.js` — formats today’s date and normalizes date keys and fiscal years.
- `lib/inventory.js` — finds products and checks, reserves, releases, and summarizes stock.
- `lib/invoice.js` — calculates invoice figures and renders printable HTML.
- `lib/ledger.js` — manages customer balances, Khata charges, reversals, and settlements.
- `lib/orders.js` — adds, finds, cancels, and filters orders.
- `lib/pricing.js` — calculates subtotals, discounts, line tax, and order totals.
- `lib/reports.js` — builds dashboard summaries and GST reconciliation.
- `lib/store.js` — reads and writes `data/db.json` and appends audit records.
- `lib/tax.js` — resolves item GST rates and splits tax into CGST and SGST.

## Commands

- `npm start` — starts the app with `node server.js` (default port 3000).
- `node --test` — runs tests discovered by Node’s built-in test runner.

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the module(s) the ticket is about.
3. Tests never read or write `data/db.json`; use in-memory data.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current Ticket

Invoice total and GST breakdown do not match what the customer was billed. Allowed files: `lib/invoice.js` (`lib/tax.js` only if truly needed).
