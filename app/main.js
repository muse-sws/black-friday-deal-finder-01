// main.js — one job: run the board. It holds the filter state, filters and
// sorts the deals, renders the list or one deal, and fills the sale strip.
//
//   #/            the board, with search, filters and sorting
//   #/deal/<id>   one deal, with its verdict and check details
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, CATEGORIES, STORES } from "./data.js";
import { dealGrid, statsBar, controlsBar, detailPage, missingPage, discountPct, saving } from "./views.js";

const app = document.getElementById("app");
const strip = document.getElementById("sale-strip");

const VERDICT_RANK = { "new-low": 0, strong: 1, routine: 2, inflated: 3 };

const state = {
  query: "",
  category: "",
  store: "",
  minDiscount: 0,
  sort: "discount",
};

// A filtered view can be linked to directly: ?category=TV&store=Target&min=50&q=dyson
const params = new URLSearchParams(location.search);
if (params.get("q")) state.query = params.get("q");
if (params.get("category") && CATEGORIES.includes(params.get("category"))) state.category = params.get("category");
if (params.get("store") && STORES.includes(params.get("store"))) state.store = params.get("store");
const min = Number(params.get("min"));
if ([25, 40, 50, 60].includes(min)) state.minDiscount = min;
if (["discount", "saving", "price", "verdict"].includes(params.get("sort"))) state.sort = params.get("sort");

const SALE_WINDOWS = [
  ["Amazon", "Nov 19–30"],
  ["Best Buy", "Nov 19–28"],
  ["Target", "Nov 22–29"],
  ["Walmart", "Nov 23–29"],
  ["Kohl's", "Nov 22–28"],
  ["Macy's", "through Nov 28"],
  ["Sephora", "through Nov 30"],
];

function renderStrip() {
  strip.innerHTML =
    `<span class="live">● Live now — Black Friday, Nov 27</span>` +
    SALE_WINDOWS.map(([s, w]) => `<span><b>${s}</b> ${w}</span>`).join("") +
    `<span><b>Cyber Monday</b> Nov 30</span>`;
}

function applyFilters() {
  const q = state.query.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    if (state.category && d.category !== state.category) return false;
    if (state.store && d.store !== state.store) return false;
    if (discountPct(d) < state.minDiscount) return false;
    return true;
  });
  const by = {
    discount: (a, b) => discountPct(b) - discountPct(a) || saving(b) - saving(a),
    saving: (a, b) => saving(b) - saving(a) || discountPct(b) - discountPct(a),
    price: (a, b) => a.price - b.price,
    verdict: (a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || discountPct(b) - discountPct(a),
  };
  return list.sort(by[state.sort]);
}

function renderList() {
  const list = applyFilters();
  const parts = [statsBar(list, deals.length), controlsBar(state, CATEGORIES, STORES)];
  const bits = [];
  if (state.query) bits.push(`matching “${state.query}”`);
  if (state.category) bits.push(`in ${state.category}`);
  if (state.store) bits.push(`at ${state.store}`);
  if (state.minDiscount) bits.push(`${state.minDiscount}% off or more`);
  parts.push(
    `<p class="result-line">Showing <b>${list.length}</b> of <b>${deals.length}</b> deals${bits.length ? " " + bits.join(" · ") : ""} — sorted by ${{
      discount: "biggest discount",
      saving: "biggest saving",
      price: "lowest price",
      verdict: "best verdict first",
    }[state.sort]}.</p>`,
  );
  parts.push(dealGrid(list));
  app.innerHTML = parts.join("");
  wireControls();
  document.title = "Bargain Board — Black Friday Deal Finder";
}

function wireControls() {
  const search = app.querySelector("#search");
  search.addEventListener("input", () => {
    state.query = search.value;
    renderList();
    const again = app.querySelector("#search");
    again.focus();
    again.setSelectionRange(again.value.length, again.value.length);
  });
  app.querySelector("#category").addEventListener("change", (e) => {
    state.category = e.target.value;
    renderList();
  });
  app.querySelector("#store").addEventListener("change", (e) => {
    state.store = e.target.value;
    renderList();
  });
  app.querySelector("#sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderList();
  });
  app.querySelectorAll("[data-discount]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.minDiscount = Number(btn.dataset.discount);
      renderList();
    });
  });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Deal not found"} | Bargain Board`;
    app.innerHTML = found ? detailPage(found) : missingPage();
  } else {
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

renderStrip();
window.addEventListener("hashchange", render);
render();
