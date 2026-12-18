// Append this week's market snapshot to data/snapshots.json.
//
// Run it once a week after refreshing the comparables in
// src/sample-data.js (or let the scheduled GitHub Actions workflow run it):
//
//   npm run snapshot
//
// Running it twice in the same week replaces that week's entry instead of
// duplicating it.

import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { sampleComparables, sampleSettings } from "../src/sample-data.js";
import { buildSnapshot } from "../src/valuation.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const snapshotsPath = join(root, "data", "snapshots.json");

let snapshots = [];
try {
  snapshots = JSON.parse(await readFile(snapshotsPath, "utf8"));
} catch {
  snapshots = [];
}

const snapshot = buildSnapshot(sampleSettings, sampleComparables);
const existing = snapshots.findIndex((entry) => entry.date === snapshot.date);
if (existing >= 0) snapshots[existing] = snapshot;
else snapshots.push(snapshot);

snapshots.sort((a, b) => a.date.localeCompare(b.date));
await writeFile(snapshotsPath, `${JSON.stringify(snapshots, null, 2)}\n`);
console.log(`Snapshot ${snapshot.date} recorded (${snapshots.length} total).`);
