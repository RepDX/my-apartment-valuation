import { sampleComparables, sampleSettings, sampleSnapshots } from "./src/sample-data.js";
import { estimateValue, summarizeRent } from "./src/valuation.js";

const STORAGE_KEY = "apartment-valuation-settings";
const fields = [
  "areaM2", "bedrooms", "suites", "bathrooms", "parkingSpots",
  "basis", "preAdjPct", "postAdjPct", "renovationCostBrl",
];

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});
const fmt = (value) => (value == null || !Number.isFinite(value) ? "—" : brl.format(value));
const fmtPct = (value) =>
  value == null || !Number.isFinite(value) ? "—" : `${value.toFixed(2).replace(".", ",")}%`;

function loadSettings() {
  try {
    return { ...sampleSettings, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") };
  } catch {
    return { ...sampleSettings };
  }
}

function readSettings() {
  const settings = {};
  for (const field of fields) {
    const element = document.getElementById(field);
    settings[field] = field === "basis" ? element.value : Number(element.value);
  }
  return settings;
}

function statCard(label, value, detail = "", highlight = false) {
  return `<article class="card stat${highlight ? " highlight" : ""}">
    <span class="label">${label}</span>
    <span class="value">${value}</span>
    ${detail ? `<span class="detail">${detail}</span>` : ""}
  </article>`;
}

function renderTable(elementId, rows, columns) {
  const head = columns.map((c) => `<th class="${c.num ? "num" : ""}">${c.label}</th>`).join("");
  const body = rows
    .map(
      (row) =>
        `<tr>${columns
          .map((c) => `<td class="${c.num ? "num" : ""}">${c.render(row)}</td>`)
          .join("")}</tr>`,
    )
    .join("");
  document.getElementById(elementId).innerHTML =
    `<thead><tr>${head}</tr></thead><tbody>${body}</tbody>`;
}

const scopeLabel = (scope) => (scope === "building" ? "Condomínio" : "Entorno");

function render() {
  const settings = readSettings();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));

  const estimate = estimateValue(settings, sampleComparables);
  const rent = summarizeRent(sampleComparables, estimate.postRenovation);

  document.getElementById("valuation-cards").innerHTML = [
    statCard("Antes da reforma", fmt(estimate.preRenovation),
      `${fmt(estimate.pricePerM2.median)}/m² · ajuste de ${settings.preAdjPct}%`),
    statCard("Depois da reforma", fmt(estimate.postRenovation),
      `${fmt(estimate.pricePerM2.median)}/m² · ajuste de ${settings.postAdjPct}%`, true),
    statCard("Valorização da obra", fmt(estimate.uplift),
      `Custo estimado: ${fmt(settings.renovationCostBrl)}`),
    statCard("Ganho líquido estimado", fmt(estimate.netGain),
      `Ponto de equilíbrio: +${fmtPct(estimate.breakEvenUpliftPct)} sobre o valor pré-reforma`),
  ].join("");

  document.getElementById("valuation-note").textContent =
    `Base usada: ${estimate.comparableCount} comparáveis de venda ` +
    `(${estimate.basisUsed === "building" ? "mesmo condomínio" : estimate.basisUsed === "neighborhood" ? "entorno" : "combinado"})` +
    (estimate.fellBack ? " — a base escolhida tinha poucos anúncios, então caiu para o combinado." : ".") +
    ` Faixa de R$/m² dos comparáveis: ${fmt(estimate.pricePerM2.min)} a ${fmt(estimate.pricePerM2.max)}.`;

  document.getElementById("rent-cards").innerHTML = [
    statCard("Aluguel mediano", `${fmt(rent.monthly.median)}/mês`,
      `Média ${fmt(rent.monthly.mean)} · faixa ${fmt(rent.monthly.min)} a ${fmt(rent.monthly.max)}`, true),
    statCard("Venda estimada (pós-reforma)", fmt(estimate.postRenovation),
      `${estimate.comparableCount} comparáveis de venda`),
    statCard("Rentabilidade bruta", `${fmtPct(rent.grossYieldPct)} ao ano`,
      "Aluguel mediano × 12 ÷ valor de venda, antes de vacância e impostos"),
    statCard("Mobiliado × sem mobília",
      `${fmt(rent.furnished.median)} × ${fmt(rent.unfurnished.median)}`,
      `Condomínio mediano ${fmt(rent.condoFee.median)} · IPTU mediano ${fmt(rent.iptu.median)}`),
  ].join("");

  renderTable(
    "sale-table",
    sampleComparables.filter((i) => i.kind === "sale"),
    [
      { label: "Anúncio", render: (r) => r.title },
      { label: "Escopo", render: (r) => scopeLabel(r.scope) },
      { label: "Área", num: true, render: (r) => `${r.areaM2} m²` },
      { label: "Quartos", num: true, render: (r) => r.bedrooms },
      { label: "Vagas", num: true, render: (r) => r.parkingSpots },
      { label: "Preço", num: true, render: (r) => fmt(r.priceBrl) },
      { label: "R$/m²", num: true, render: (r) => fmt(r.priceBrl / r.areaM2) },
    ],
  );

  renderTable(
    "rent-table",
    sampleComparables.filter((i) => i.kind === "rent"),
    [
      { label: "Anúncio", render: (r) => r.title },
      { label: "Escopo", render: (r) => scopeLabel(r.scope) },
      { label: "Área", num: true, render: (r) => `${r.areaM2} m²` },
      { label: "Mobiliado", render: (r) => (r.furnished ? "Sim" : "Não") },
      { label: "Aluguel", num: true, render: (r) => fmt(r.priceBrl) },
      { label: "Condomínio", num: true, render: (r) => fmt(r.condoFeeBrl) },
      { label: "IPTU", num: true, render: (r) => fmt(r.iptuBrl) },
    ],
  );

  renderHistory(sampleSnapshots);
}

function renderHistory(snapshots) {
  const max = Math.max(...snapshots.map((s) => s.medianPricePerM2 ?? 0), 1);
  document.getElementById("history").innerHTML = snapshots
    .map(
      (s) => `<div class="history-row">
        <span>${s.date}</span>
        <div class="bar" style="width:${Math.round(((s.medianPricePerM2 ?? 0) / max) * 100)}%"></div>
        <span>${fmt(s.medianPricePerM2)}/m² · aluguel ${fmt(s.medianRentMonthly)} · ${fmtPct(s.grossYieldPct)} a.a.</span>
      </div>`,
    )
    .join("");
}

// Prefer the weekly snapshots file when served over HTTP; fall back to the
// embedded sample history (e.g. when opening index.html as a file).
async function loadSnapshots() {
  try {
    const response = await fetch("data/snapshots.json");
    if (!response.ok) return;
    const snapshots = await response.json();
    if (Array.isArray(snapshots) && snapshots.length) renderHistory(snapshots);
  } catch {
    // Keep the sample history already rendered.
  }
}

function initTabs() {
  const tabs = [
    ["tab-valuation", "panel-valuation"],
    ["tab-rent", "panel-rent"],
  ];
  for (const [tabId, panelId] of tabs) {
    document.getElementById(tabId).addEventListener("click", () => {
      for (const [otherTab, otherPanel] of tabs) {
        const selected = otherTab === tabId;
        document.getElementById(otherTab).setAttribute("aria-selected", String(selected));
        document.getElementById(otherPanel).hidden = !selected;
      }
    });
  }
}

const settings = loadSettings();
for (const field of fields) {
  const element = document.getElementById(field);
  element.value = settings[field];
  element.addEventListener("input", render);
}
initTabs();
render();
loadSnapshots();
