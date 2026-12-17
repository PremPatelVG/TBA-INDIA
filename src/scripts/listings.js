/* ============================================================
   Businesses for sale: loads the listings, then search, filters,
   sort, view and paging over the cards.
   ============================================================ */

import { loadListings, cardHTML, esc, fixBrokenPhotos } from "./listings-data.js";

const PAGE_SIZE = 10;
const grid = document.querySelector("[data-results]");
if (grid) start();

async function start() {
  const countEl = document.querySelector("[data-results-count]");
  const errorEl = document.querySelector("[data-results-error]");
  let listings;
  try {
    listings = await loadListings();
  } catch (err) {
    grid.hidden = true;
    grid.setAttribute("aria-busy", "false");
    countEl.textContent = "Businesses for sale";
    errorEl.hidden = false;
    errorEl.querySelector("[data-retry]")?.addEventListener("click", () => location.reload());
    return;
  }

  grid.innerHTML = listings.map((l) => cardHTML(l, "h2")).join("");
  fixBrokenPhotos(grid);
  grid.setAttribute("aria-busy", "false");

  // industry and location choices come from what is actually listed
  const industries = {};
  listings.forEach((l) => { industries[l.industry] = (industries[l.industry] || 0) + 1; });
  document.querySelector("[data-industry-options]")?.insertAdjacentHTML("beforeend",
    Object.keys(industries).sort().map((name) => `
      <label class="check">
        <input type="checkbox" name="industry" value="${esc(name)}" />
        <span>${esc(name)}</span>
        <small>${industries[name]}</small>
      </label>`).join(""));
  const states = [...new Set(listings.map((l) => l.state))].sort();
  document.querySelectorAll("#ls-state, #ls-state-hero").forEach((sel) => {
    sel.insertAdjacentHTML("beforeend", states.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join(""));
  });

  setUp(Array.from(grid.querySelectorAll("[data-listing]")));
}

function setUp(cards) {
  const $ = (sel) => document.querySelector(sel);
  const q = $("#ls-q");
  const stateHero = $("#ls-state-hero");
  const state = $("#ls-state");
  const min = $("#ls-min");
  const max = $("#ls-max");
  const cash = $("#ls-cash");
  const hideOffer = $("#ls-hide-offer");
  const sort = $("#ls-sort");
  const industryBoxes = Array.from(document.querySelectorAll('input[name="industry"]'));
  const countEl = $("[data-results-count]");
  const emptyEl = $("[data-results-empty]");
  const moreBtn = $("[data-show-more]");
  const filterCount = $("[data-filter-count]");
  const panel = $("[data-filters]");
  let shown = PAGE_SIZE;

  const num = (el, key) => Number(el.dataset[key]);
  const SORTS = {
    newest: (a, b) => num(b, "listed") - num(a, "listed"),
    "price-asc": (a, b) => num(a, "price") - num(b, "price"),
    "price-desc": (a, b) => num(b, "price") - num(a, "price"),
    "revenue-desc": (a, b) => num(b, "revenue") - num(a, "revenue"),
    "cash-desc": (a, b) => num(b, "cashflow") - num(a, "cashflow"),
  };

  function current() {
    return {
      q: q.value.trim().toLowerCase(),
      state: state.value,
      industries: industryBoxes.filter((b) => b.checked).map((b) => b.value),
      min: Number(min.value) || 0,
      max: Number(max.value) || Infinity,
      cash: Number(cash.value) || 0,
      hideOffer: hideOffer.checked,
      sort: sort.value in SORTS ? sort.value : "newest",
    };
  }

  function matches(card, f) {
    if (f.q && !f.q.split(/\s+/).every((word) => card.dataset.text.includes(word))) return false;
    if (f.state && card.dataset.state !== f.state) return false;
    if (f.industries.length && !f.industries.includes(card.dataset.industry)) return false;
    const price = num(card, "price");
    if (price < f.min || price > f.max) return false;
    if (num(card, "cashflow") < f.cash) return false;
    if (f.hideOffer && card.dataset.status === "Under offer") return false;
    return true;
  }

  function apply({ resetPaging = true, updateUrl = true } = {}) {
    if (resetPaging) shown = PAGE_SIZE;
    const f = current();
    const hits = cards.filter((c) => matches(c, f)).sort(SORTS[f.sort]);
    cards.forEach((c) => { c.hidden = true; });
    hits.forEach((c, i) => {
      grid.appendChild(c);              // reorder to match the chosen sort
      c.hidden = i >= shown;
    });

    countEl.textContent = hits.length === 1 ? "1 business for sale" : `${hits.length} businesses for sale`;
    emptyEl.hidden = hits.length > 0;
    grid.hidden = hits.length === 0;
    const remaining = hits.length - shown;
    moreBtn.hidden = remaining <= 0;
    if (remaining > 0) moreBtn.textContent = `Show ${Math.min(remaining, PAGE_SIZE)} more`;

    const active = f.industries.length + (f.state ? 1 : 0) + (min.value ? 1 : 0) + (max.value ? 1 : 0) +
      (f.cash ? 1 : 0) + (f.hideOffer ? 1 : 0);
    filterCount.hidden = active === 0;
    filterCount.textContent = String(active);

    if (updateUrl) syncUrl(f);
  }

  /* ---- keep filters in the address bar (shareable searches) ---- */
  function syncUrl(f) {
    const p = new URLSearchParams();
    if (f.q) p.set("q", q.value.trim());
    if (f.state) p.set("state", f.state);
    if (f.industries.length) p.set("industry", f.industries.join(","));
    if (min.value) p.set("min", min.value);
    if (max.value) p.set("max", max.value);
    if (cash.value) p.set("cash", cash.value);
    if (f.hideOffer) p.set("available", "1");
    if (f.sort !== "newest") p.set("sort", f.sort);
    const qs = p.toString();
    try {
      history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
    } catch { /* not allowed in some embedded previews */ }
  }

  function readUrl() {
    const p = new URLSearchParams(location.search);
    q.value = p.get("q") || "";
    state.value = stateHero.value = p.get("state") || "";
    const inds = (p.get("industry") || "").split(",");
    industryBoxes.forEach((b) => { b.checked = inds.includes(b.value); });
    min.value = p.get("min") || "";
    max.value = p.get("max") || "";
    cash.value = p.get("cash") || "";
    hideOffer.checked = p.get("available") === "1";
    sort.value = p.get("sort") || "newest";
  }

  /* ---- events ---- */
  document.querySelector("[data-listing-search]")?.addEventListener("submit", (e) => {
    e.preventDefault();
    state.value = stateHero.value;
    apply();
    document.querySelector(".listings")?.scrollIntoView({ behavior: "smooth" });
  });
  stateHero.addEventListener("change", () => { state.value = stateHero.value; apply(); });
  state.addEventListener("change", () => { stateHero.value = state.value; apply(); });
  let typing;
  q.addEventListener("input", () => { clearTimeout(typing); typing = setTimeout(apply, 200); });
  [min, max, cash, hideOffer, sort, ...industryBoxes].forEach((el) => el.addEventListener("change", () => apply()));

  moreBtn.addEventListener("click", () => { shown += PAGE_SIZE; apply({ resetPaging: false, updateUrl: false }); });

  document.querySelectorAll("[data-filters-reset]").forEach((btn) => btn.addEventListener("click", () => {
    q.value = ""; state.value = stateHero.value = ""; min.value = max.value = cash.value = "";
    hideOffer.checked = false; industryBoxes.forEach((b) => { b.checked = false; });
    apply();
  }));

  /* ---- grid / list view (remembered on this device) ---- */
  const viewButtons = document.querySelectorAll("[data-view]");
  const setView = (mode) => {
    grid.dataset.viewMode = mode;
    viewButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === mode)));
    try { localStorage.setItem("tba-listing-view", mode); } catch { /* storage unavailable */ }
  };
  viewButtons.forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
  try {
    const saved = localStorage.getItem("tba-listing-view");
    if (saved === "list" || saved === "grid") setView(saved);
  } catch { /* storage unavailable */ }

  /* ---- filter panel on small screens ---- */
  const openBtn = document.querySelector("[data-filters-open]");
  const setPanel = (open) => {
    panel.classList.toggle("is-open", open);
    document.body.classList.toggle("filters-open", open);
    openBtn?.setAttribute("aria-expanded", String(open));
    if (open) panel.querySelector("input, select, button")?.focus();
  };
  openBtn?.addEventListener("click", () => setPanel(true));
  document.querySelectorAll("[data-filters-close]").forEach((b) => b.addEventListener("click", () => setPanel(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && panel.classList.contains("is-open")) setPanel(false); });

  readUrl();
  apply({ updateUrl: false });
}
