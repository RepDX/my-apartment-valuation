// Pure valuation helpers. No DOM, no network: easy to test and reuse.

export function median(values) {
  const sorted = [...values].filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function mean(values) {
  const valid = values.filter(Number.isFinite);
  if (!valid.length) return null;
  return valid.reduce((sum, value) => sum + value, 0) / valid.length;
}

export function summarize(values) {
  const valid = values.filter(Number.isFinite);
  if (!valid.length) return { count: 0, min: null, max: null, mean: null, median: null };
  return {
    count: valid.length,
    min: Math.min(...valid),
    max: Math.max(...valid),
    mean: mean(valid),
    median: median(valid),
  };
}

export function filterByBasis(comparables, basis) {
  if (basis === "building") return comparables.filter((item) => item.scope === "building");
  if (basis === "neighborhood") return comparables.filter((item) => item.scope === "neighborhood");
  return [...comparables];
}

/**
 * Estimate an apartment's value from comparable listings.
 *
 * The median price per m² of the selected sale comparables is applied to the
 * apartment area, then adjusted down/up for the pre- and post-renovation
 * scenarios. If the chosen basis has too few listings, it falls back to the
 * combined set and says so in `basisUsed` / `fellBack`.
 */
export function estimateValue(settings, comparables, { minComparables = 3 } = {}) {
  const sales = comparables.filter((item) => item.kind === "sale" && item.areaM2 > 0);
  let selected = filterByBasis(sales, settings.basis);
  let basisUsed = settings.basis;
  let fellBack = false;

  if (selected.length < minComparables && settings.basis !== "combined") {
    selected = sales;
    basisUsed = "combined";
    fellBack = true;
  }

  const pricePerM2 = summarize(selected.map((item) => item.priceBrl / item.areaM2));
  if (!pricePerM2.median) {
    return { basisUsed, fellBack, comparableCount: selected.length, pricePerM2 };
  }

  const baseValue = pricePerM2.median * settings.areaM2;
  const preRenovation = baseValue * (1 + settings.preAdjPct / 100);
  const postRenovation = baseValue * (1 + settings.postAdjPct / 100);
  const uplift = postRenovation - preRenovation;
  const netGain = uplift - settings.renovationCostBrl;

  return {
    basisUsed,
    fellBack,
    comparableCount: selected.length,
    pricePerM2,
    baseValue,
    preRenovation,
    postRenovation,
    uplift,
    netGain,
    // How much the renovation needs to add, as % of the pre-renovation value,
    // just to pay for itself.
    breakEvenUpliftPct: preRenovation ? (settings.renovationCostBrl / preRenovation) * 100 : null,
  };
}

/**
 * Summarize rent comparables and the gross rental yield against an
 * estimated sale value. Rent, condo fee and IPTU are kept separate.
 */
export function summarizeRent(comparables, estimatedSaleValue) {
  const rents = comparables.filter((item) => item.kind === "rent" && item.areaM2 > 0);
  const monthly = summarize(rents.map((item) => item.priceBrl));
  const perM2 = summarize(rents.map((item) => item.priceBrl / item.areaM2));
  const furnished = summarize(rents.filter((i) => i.furnished).map((i) => i.priceBrl));
  const unfurnished = summarize(rents.filter((i) => !i.furnished).map((i) => i.priceBrl));
  const condoFee = summarize(rents.map((i) => i.condoFeeBrl).filter(Number.isFinite));
  const iptu = summarize(rents.map((i) => i.iptuBrl).filter(Number.isFinite));

  const grossYieldPct =
    monthly.median && estimatedSaleValue
      ? ((monthly.median * 12) / estimatedSaleValue) * 100
      : null;

  return { monthly, perM2, furnished, unfurnished, condoFee, iptu, grossYieldPct };
}

export function buildSnapshot(settings, comparables, date = new Date()) {
  const estimate = estimateValue(settings, comparables);
  const rent = summarizeRent(comparables, estimate.postRenovation);
  const sales = comparables.filter((item) => item.kind === "sale");
  return {
    date: date.toISOString().slice(0, 10),
    saleComparableCount: sales.length,
    rentComparableCount: rent.monthly.count,
    medianPricePerM2: estimate.pricePerM2.median,
    medianSalePrice: median(sales.map((item) => item.priceBrl)),
    medianRentMonthly: rent.monthly.median,
    grossYieldPct: rent.grossYieldPct,
  };
}
