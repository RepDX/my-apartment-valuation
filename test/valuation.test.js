import assert from "node:assert/strict";
import test from "node:test";

import { sampleComparables, sampleSettings } from "../src/sample-data.js";
import { buildSnapshot, estimateValue, median, summarizeRent } from "../src/valuation.js";

test("median handles odd and even counts", () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 3, 2]), 2.5);
  assert.equal(median([]), null);
});

test("estimate applies median price per m² and renovation adjustments", () => {
  const estimate = estimateValue(sampleSettings, sampleComparables);
  assert.ok(estimate.pricePerM2.median > 0);
  assert.ok(estimate.postRenovation > estimate.preRenovation);
  assert.equal(
    Math.round(estimate.netGain),
    Math.round(estimate.uplift - sampleSettings.renovationCostBrl),
  );
});

test("estimate falls back to combined basis when the building has too few listings", () => {
  const few = sampleComparables.filter((item) => item.id !== "s3" && item.id !== "s4");
  const estimate = estimateValue({ ...sampleSettings, basis: "building" }, few);
  assert.equal(estimate.basisUsed, "combined");
  assert.equal(estimate.fellBack, true);
});

test("rent summary separates furnished units and computes gross yield", () => {
  const rent = summarizeRent(sampleComparables, 750000);
  assert.ok(rent.monthly.median > 0);
  assert.ok(rent.furnished.median > rent.unfurnished.median);
  assert.ok(rent.grossYieldPct > 0 && rent.grossYieldPct < 15);
});

test("snapshot carries the weekly market summary", () => {
  const snapshot = buildSnapshot(sampleSettings, sampleComparables, new Date("2026-02-02T12:00:00Z"));
  assert.equal(snapshot.date, "2026-02-02");
  assert.ok(snapshot.medianSalePrice > 0);
  assert.ok(snapshot.medianRentMonthly > 0);
});
