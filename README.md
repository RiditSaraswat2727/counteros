# CounterOS 0.14

**Retail operations and billing prototype with multilingual UI and explainable business intelligence.**

CounterOS is a local-first retail operations prototype designed around the day-to-day workflow of small grocery shops: product catalogue, checkout, transaction history, expenses, business insights, decision support, demand analysis and reviewable restock operations.

## Features

- Product catalogue with SKU, barcode, category, price, tax-rate field, stock and optional purchase cost.
- Checkout workflow and transaction history, including transaction voiding with a reason.
- Expense register for common operating expenses.
- Profit Intelligence: selectable synthetic demo data or local transaction data, with 7/30/90-day comparisons.
- Decision Intelligence: evidence-based, rule-driven business recommendations with recorded operator decisions.
- Demand Intelligence: estimates product demand and reorder points from recorded sales history.
- Operations: restock requests remain pending until an operator reviews them; approved restocks update stock.
- Language selector with English and 21 Indian-language options. Translation coverage is staged and some text may fall back to English.

## Requirements

- Node.js 18 or newer (Node.js 20 LTS recommended).
- npm.

## Run locally

1. Extract the ZIP.
2. Open a terminal in the extracted `CounterOS_0.14_HOMINGO` folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the application:

   ```bash
   npm start
   ```

5. Open [http://localhost:8000](http://localhost:8000).

For development with automatic server restart:

```bash
npm run dev
```

## Tests

Run:

```bash
npm test
```

The 0.14 development test run recorded 12 passing tests covering profit analysis, decision recommendations, demand calculations, voided transactions and demo-data determinism.

## Data and privacy

- The SQLite database is created automatically at `data/counteros.sqlite` on first run.
- The ZIP intentionally excludes local SQLite database files and `node_modules`.
- Back up your own `data/counteros.sqlite` before replacing an existing installation.
- Demo shop data is synthetic and generated in memory; it is not live retailer data.

## Important limitations

CounterOS 0.14 is a hackathon prototype, not production-ready POS, accounting, tax-compliance or payment-processing software. Tax fields and calculations are demonstrative and should not be relied on for GST filings or legal invoices. Profit and operating-result figures are estimates based only on recorded data; missing costs and unrecorded expenses are not inferred. Demand estimates are statistical decision support, not guaranteed forecasts. The decision system is rule-based and is **not a trained AI model**. Operator approval is required before a restock request changes recorded stock.

Translation coverage is incomplete in some screens and should be reviewed by fluent speakers before real-world use.

## Project structure

- `index.html`, `style.css`, `demand-ui.css` — interface
- `app.js`, `i18n.js` — client behaviour and translations
- `server.js` — local Express API and SQLite persistence
- `profit-intelligence.js` — profit analysis and synthetic demo dataset
- `decision-intelligence.js` — explainable business recommendations
- `demand-intelligence.js` — demand and reorder-point calculations
- `test/` — automated tests

## Hackathon build

Version: **0.14.0**  
Project: **CounterOS**  
