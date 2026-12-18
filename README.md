# Apartment Valuation

Estimate an apartment's market value **before and after a renovation**, and
compare **rent vs. sale**, from comparable listings in the same building and
neighborhood.

> ⚠️ **All data in this repository is fictitious.** The listings, prices and
> weekly history are invented samples so the project can be public. Replace
> them with your own collected listings before drawing any conclusion, and
> never commit personal data, exact addresses or credentials.

## What it does

- **Valuation tab** — median price per m² of the selected sale comparables
  (same building / neighborhood / combined, with automatic fallback when a
  basis has too few listings), applied to the apartment area with editable
  pre- and post-renovation adjustments. Shows renovation uplift, net gain
  after the renovation cost, and the break-even uplift.
- **Rent × Sale tab** — median/mean/range of monthly rent (condo fee and IPTU
  kept separate, furnished vs. unfurnished), the estimated sale value, the
  gross rental yield per year, and a weekly history of how the market moved.
- Assumptions are editable in the page and saved in the browser
  (`localStorage`). No backend, no build step, no dependencies.

## Run it

```bash
npm start        # serves the folder at http://localhost:8000
# or just open index.html in a browser
npm test         # unit tests for the valuation math (Node >= 18)
```

## Use your own data

Edit `src/sample-data.js`:

- `sampleSettings` — the apartment profile (area, rooms, parking), the
  pre/post-renovation adjustments, the renovation cost and the comparable
  basis.
- `sampleComparables` — one object per listing:
  - `kind`: `"sale"` (price = asking price) or `"rent"` (price = monthly rent)
  - `scope`: `"building"` (same condominium) or `"neighborhood"`
  - `areaM2`, `bedrooms`, `parkingSpots`, `priceBrl`
  - rent only: `condoFeeBrl`, `iptuBrl`, `furnished`

Keep private data out of a public fork: if your real comparables identify
your home, keep that version in a private repository.

## Weekly updates

Once a week, refresh the comparables and record a snapshot:

```bash
npm run snapshot   # appends/replaces this week's entry in data/snapshots.json
```

A scheduled GitHub Actions workflow
(`.github/workflows/weekly-snapshot.yml`) does this automatically every
Monday ~09:00 America/Sao_Paulo and commits the snapshot if it changed. It
snapshots whatever comparables are in `src/sample-data.js` at that moment, so
update the listings first if you want fresher numbers.

## Project layout

```
index.html                  page structure (two tabs)
styles.css                  styling, light/dark
app.js                      UI wiring, rendering, localStorage
src/valuation.js            pure valuation math (median, estimate, yield)
src/sample-data.js          fictitious settings, comparables and history
data/snapshots.json         weekly market snapshots
scripts/add-snapshot.mjs    records the current week's snapshot
test/valuation.test.js      unit tests
.github/workflows/          weekly snapshot automation
```

## Method and limits

The estimate is the **median asking price per m²** of comparable listings,
adjusted by the percentages you set. Asking prices are not closing prices,
listings can be duplicated or stale, and a handful of comparables makes for
a wide confidence range — treat the result as a reference band, not an
appraisal. Gross yield ignores vacancy, management fees, maintenance and
taxes.

## License

MIT — see `LICENSE`.
