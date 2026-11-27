// views.js — one job: turn deals into HTML strings. No state, no events;
// main.js wires the controls and the router.

import { VERDICTS } from "./data.js";

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saving(deal) {
  return deal.was - deal.price;
}

export function checkedLabel(deal) {
  const d = new Date(deal.checked);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "America/New_York",
  });
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function verdictChip(deal) {
  const v = VERDICTS[deal.verdict];
  return `<span class="chip chip-${deal.verdict}" title="${escapeHtml(v.hint)}">${escapeHtml(v.label)}</span>`;
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  return `<li class="deal">
    <div class="deal-top"><span class="store">${escapeHtml(deal.store)}</span><span class="cat">${escapeHtml(deal.category)}</span></div>
    <h3 class="deal-title"><a href="#/deal/${deal.id}">${escapeHtml(deal.title)}</a></h3>
    <div class="price-row">
      <span class="price-now">${money(deal.price)}</span>
      <span class="price-was">${money(deal.was)}</span>
      <span class="discount-badge">−${pct}%</span>
    </div>
    <div class="save-line">Save ${money(saving(deal))} · ${escapeHtml(deal.store)}</div>
    <p class="evidence">${escapeHtml(deal.evidence)}</p>
    <div>${verdictChip(deal)}</div>
    <div class="meta">Checked <b>${checkedLabel(deal)}</b> · Source: ${escapeHtml(deal.source)}</div>
    <a class="store-btn" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">Shop at ${escapeHtml(deal.store)} ↗</a>
  </li>`;
}

export function dealGrid(list) {
  if (!list.length) {
    return `<div class="empty"><h2>No deals match that search</h2><p>Try a different word, category, store or discount.</p></div>`;
  }
  return `<ul class="deals">${list.map(dealCard).join("")}</ul>`;
}

export function statsBar(list, total) {
  const stores = new Set(list.map((d) => d.store)).size;
  const best = list.reduce((a, b) => (discountPct(b) > discountPct(a) ? b : a), list[0]);
  const avg = list.length ? Math.round(list.reduce((s, d) => s + discountPct(d), 0) / list.length) : 0;
  return `<section class="stats" aria-label="Board summary">
    <div class="stat"><div class="num">${list.length}<small> / ${total}</small></div><div class="lbl">deals shown</div></div>
    <div class="stat"><div class="num">${stores}</div><div class="lbl">stores</div></div>
    <div class="stat"><div class="num">${avg}<small>%</small></div><div class="lbl">average discount</div></div>
    <div class="stat"><div class="num">−${best ? discountPct(best) : 0}<small>%</small></div><div class="lbl">biggest cut</div></div>
  </section>`;
}

export function controlsBar(state, categories, stores) {
  const catOptions = categories
    .map((c) => `<option value="${escapeHtml(c)}"${state.category === c ? " selected" : ""}>${escapeHtml(c)}</option>`)
    .join("");
  const storeOptions = stores
    .map((s) => `<option value="${escapeHtml(s)}"${state.store === s ? " selected" : ""}>${escapeHtml(s)}</option>`)
    .join("");
  const chip = (value, label) =>
    `<button class="chip-btn" type="button" data-discount="${value}" aria-pressed="${state.minDiscount === value}">${label}</button>`;
  return `<section class="controls" aria-label="Search and filters">
    <div class="search-row">
      <label class="search-box"><span aria-hidden="true">⌕</span><input id="search" type="search" placeholder="Search deals — try “AirPods”, “Dyson” or “LEGO”…" value="${escapeHtml(state.query)}" aria-label="Search deals"></label>
      <div class="selects">
        <label>Category <select id="category"><option value="">All categories</option>${catOptions}</select></label>
        <label>Store <select id="store"><option value="">All stores</option>${storeOptions}</select></label>
        <label>Sort <select id="sort">
          <option value="discount"${state.sort === "discount" ? " selected" : ""}>Biggest discount</option>
          <option value="saving"${state.sort === "saving" ? " selected" : ""}>Biggest saving ($)</option>
          <option value="price"${state.sort === "price" ? " selected" : ""}>Lowest price</option>
          <option value="verdict"${state.sort === "verdict" ? " selected" : ""}>Best verdict first</option>
        </select></label>
      </div>
    </div>
    <div class="chips" role="group" aria-label="Minimum discount">
      ${chip(0, "Any discount")}
      ${chip(25, "25% off or more")}
      ${chip(40, "40% off or more")}
      ${chip(50, "50% off or more")}
      ${chip(60, "60% off or more")}
    </div>
  </section>`;
}

export function detailPage(deal) {
  const pct = discountPct(deal);
  const v = VERDICTS[deal.verdict];
  return `<article class="detail">
    <a class="back" href="#/">← Back to all deals</a>
    <div class="detail-card">
      <div class="deal-top"><span class="store">${escapeHtml(deal.store)}</span><span class="cat">${escapeHtml(deal.category)}</span></div>
      <h1>${escapeHtml(deal.title)}</h1>
      <div class="price-row">
        <span class="price-now">${money(deal.price)}</span>
        <span class="price-was">${money(deal.was)}</span>
        <span class="discount-badge">−${pct}%</span>
      </div>
      <div class="save-line">You save ${money(saving(deal))} off the usual price of ${money(deal.was)}</div>
      <div class="verdict-box ${deal.verdict}">
        ${verdictChip(deal)}
        <p><strong>Is it really a deal?</strong> ${escapeHtml(deal.evidence)}</p>
        <p>${escapeHtml(v.hint)}.</p>
      </div>
      <ul class="detail-facts">
        <li><span>Store</span><span>${escapeHtml(deal.store)}</span></li>
        <li><span>Category</span><span>${escapeHtml(deal.category)}</span></li>
        <li><span>Sale price</span><span>${money(deal.price)}</span></li>
        <li><span>Usual price</span><span>${money(deal.was)}</span></li>
        <li><span>Discount</span><span>${pct}% off — save ${money(saving(deal))}</span></li>
        <li><span>Checked</span><span>${checkedLabel(deal)}</span></li>
        <li><span>Price source</span><span>${escapeHtml(deal.source)}</span></li>
      </ul>
      <p style="margin:18px 0 0"><a class="store-btn" href="${escapeHtml(deal.url)}" target="_blank" rel="noopener">Shop this deal at ${escapeHtml(deal.store)} ↗</a></p>
      <p style="font-size:13px;color:var(--grey-text);margin:12px 0 0">Prices move fast on Black Friday. The link opens the store’s own search for this exact product — confirm the price at checkout before you buy.</p>
    </div>
  </article>`;
}

export function missingPage() {
  return `<div class="empty"><h2>That deal is not on the board</h2><p><a href="#/">Back to all deals</a></p></div>`;
}
