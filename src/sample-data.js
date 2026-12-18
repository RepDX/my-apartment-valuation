// ⚠️ SAMPLE DATA — every number below is fictitious.
//
// This repository ships with invented listings so it can be public.
// Replace these comparables with real listings you collected (price, area,
// scope) and the app will estimate from your data instead. Never commit
// personal data, exact addresses or credentials.

export const sampleSettings = {
  areaM2: 85,
  bedrooms: 3,
  suites: 1,
  bathrooms: 2,
  parkingSpots: 1,
  preAdjPct: -8, // discount vs. the median comparable, before renovation
  postAdjPct: 5, // premium vs. the median comparable, after renovation
  renovationCostBrl: 60000,
  basis: "combined", // "building" | "neighborhood" | "combined"
};

// scope: "building" = same condominium, "neighborhood" = nearby listings.
// kind: "sale" (priceBrl = asking price) or "rent" (priceBrl = monthly rent,
// with condo fee and IPTU kept separate).
export const sampleComparables = [
  // --- Sale comparables (fictitious) ---
  { id: "s1", kind: "sale", scope: "building", areaM2: 82, bedrooms: 3, parkingSpots: 1, priceBrl: 690000, title: "Sample listing A" },
  { id: "s2", kind: "sale", scope: "building", areaM2: 85, bedrooms: 3, parkingSpots: 1, priceBrl: 725000, title: "Sample listing B" },
  { id: "s3", kind: "sale", scope: "building", areaM2: 88, bedrooms: 3, parkingSpots: 2, priceBrl: 760000, title: "Sample listing C" },
  { id: "s4", kind: "sale", scope: "building", areaM2: 80, bedrooms: 2, parkingSpots: 1, priceBrl: 655000, title: "Sample listing D" },
  { id: "s5", kind: "sale", scope: "neighborhood", areaM2: 90, bedrooms: 3, parkingSpots: 2, priceBrl: 810000, title: "Sample listing E" },
  { id: "s6", kind: "sale", scope: "neighborhood", areaM2: 78, bedrooms: 2, parkingSpots: 1, priceBrl: 640000, title: "Sample listing F" },
  { id: "s7", kind: "sale", scope: "neighborhood", areaM2: 95, bedrooms: 3, parkingSpots: 2, priceBrl: 880000, title: "Sample listing G" },
  { id: "s8", kind: "sale", scope: "neighborhood", areaM2: 84, bedrooms: 3, parkingSpots: 1, priceBrl: 735000, title: "Sample listing H" },
  { id: "s9", kind: "sale", scope: "neighborhood", areaM2: 92, bedrooms: 3, parkingSpots: 2, priceBrl: 845000, title: "Sample listing I" },
  { id: "s10", kind: "sale", scope: "neighborhood", areaM2: 76, bedrooms: 2, parkingSpots: 1, priceBrl: 610000, title: "Sample listing J" },

  // --- Rent comparables (fictitious) ---
  { id: "r1", kind: "rent", scope: "building", areaM2: 82, bedrooms: 3, parkingSpots: 1, priceBrl: 3400, condoFeeBrl: 950, iptuBrl: 320, furnished: false, title: "Sample rental A" },
  { id: "r2", kind: "rent", scope: "building", areaM2: 85, bedrooms: 3, parkingSpots: 1, priceBrl: 3650, condoFeeBrl: 980, iptuBrl: 340, furnished: false, title: "Sample rental B" },
  { id: "r3", kind: "rent", scope: "building", areaM2: 88, bedrooms: 3, parkingSpots: 2, priceBrl: 4300, condoFeeBrl: 1050, iptuBrl: 360, furnished: true, title: "Sample rental C" },
  { id: "r4", kind: "rent", scope: "neighborhood", areaM2: 90, bedrooms: 3, parkingSpots: 2, priceBrl: 4100, condoFeeBrl: 1100, iptuBrl: 390, furnished: false, title: "Sample rental D" },
  { id: "r5", kind: "rent", scope: "neighborhood", areaM2: 78, bedrooms: 2, parkingSpots: 1, priceBrl: 2950, condoFeeBrl: 820, iptuBrl: 280, furnished: false, title: "Sample rental E" },
  { id: "r6", kind: "rent", scope: "neighborhood", areaM2: 95, bedrooms: 3, parkingSpots: 2, priceBrl: 4750, condoFeeBrl: 1250, iptuBrl: 430, furnished: true, title: "Sample rental F" },
  { id: "r7", kind: "rent", scope: "neighborhood", areaM2: 84, bedrooms: 3, parkingSpots: 1, priceBrl: 3550, condoFeeBrl: 900, iptuBrl: 310, furnished: false, title: "Sample rental G" },
  { id: "r8", kind: "rent", scope: "neighborhood", areaM2: 80, bedrooms: 2, parkingSpots: 1, priceBrl: 3200, condoFeeBrl: 860, iptuBrl: 295, furnished: true, title: "Sample rental H" },
];

// Fictitious weekly history, just to show how the trend view works.
// `npm run snapshot` appends a real snapshot computed from the comparables
// above into data/snapshots.json (see README, "Weekly updates").
export const sampleSnapshots = [
  { date: "2026-01-05", saleComparableCount: 9, rentComparableCount: 7, medianPricePerM2: 8350, medianSalePrice: 712000, medianRentMonthly: 3450, grossYieldPct: 5.81 },
  { date: "2026-01-12", saleComparableCount: 10, rentComparableCount: 8, medianPricePerM2: 8420, medianSalePrice: 718000, medianRentMonthly: 3500, grossYieldPct: 5.85 },
  { date: "2026-01-19", saleComparableCount: 10, rentComparableCount: 8, medianPricePerM2: 8490, medianSalePrice: 725000, medianRentMonthly: 3550, grossYieldPct: 5.88 },
  { date: "2026-01-26", saleComparableCount: 11, rentComparableCount: 8, medianPricePerM2: 8560, medianSalePrice: 732000, medianRentMonthly: 3600, grossYieldPct: 5.9 },
];
