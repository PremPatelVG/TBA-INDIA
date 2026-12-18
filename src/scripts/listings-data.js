/* ============================================================
   Businesses for sale: loading and drawing listings in the browser.
   Listings come from the Google Sheet through the Apps Script feed,
   so the team can add, change or remove them without rebuilding
   the website. Preview builds use made-up sample listings instead
   (build with PUBLIC_LISTINGS_SOURCE=sample).
   ============================================================ */

import { INDUSTRIES, inr } from "../data/listings";

const FEED_URL =
  "https://script.google.com/macros/s/AKfycbzuqGlmGZkIqu5qG7Qxl9W1yGZRzgIHol68EtubXCW7DJPPmgYu9n9RPDCK_9wJyijV/exec?listings=1";
const SAMPLE = import.meta.env.PUBLIC_LISTINGS_SOURCE === "sample";
const MEMO_KEY = "tba-listings-v1";
const MEMO_MS = 2 * 60 * 1000;

export const isSample = SAMPLE;

/** All visible listings, newest first. Throws if they cannot be loaded. */
export async function loadListings() {
  if (SAMPLE) {
    const { LISTINGS } = await import("../data/sample-listings");
    return [...LISTINGS].sort((a, b) => b.listedOn.localeCompare(a.listedOn));
  }
  try {
    const memo = JSON.parse(sessionStorage.getItem(MEMO_KEY) || "null");
    if (memo && Date.now() - memo.at < MEMO_MS) return memo.listings;
  } catch { /* storage unavailable */ }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 20000);
  try {
    const res = await fetch(FEED_URL, { signal: ctrl.signal });
    const data = await res.json();
    if (!data || data.ok === false || !Array.isArray(data.listings)) throw new Error("feed error");
    try { sessionStorage.setItem(MEMO_KEY, JSON.stringify({ at: Date.now(), listings: data.listings })); } catch { /* storage unavailable */ }
    return data.listings;
  } finally {
    clearTimeout(timer);
  }
}

/* ---- addresses ----
   Live site: /buy-a-business/listing/?id=<slug>. This works on any web server
   (Apache or nginx) without special rules. Older /buy-a-business/<slug>/
   links are forwarded there by the 404 page. The claude.ai preview cannot do that, so pages there
   carry data-root and use listing/index.html#<slug>. */
const ROOT = document.documentElement.dataset.root;
export const IN_PREVIEW = ROOT !== undefined;

export function listingHref(slug) {
  return IN_PREVIEW ? `${ROOT}buy-a-business/listing/index.html#${encodeURIComponent(slug)}` : `/buy-a-business/listing/?id=${encodeURIComponent(slug)}`;
}

export function assetHref(path) {
  return IN_PREVIEW && path.startsWith("/") ? ROOT + path.slice(1) : path;
}

/** Which listing the current address points at (slug or listing ID). */
export function requestedListing() {
  const m = /\/buy-a-business\/([^/]+)\/?$/.exec(location.pathname);
  if (m && m[1] !== "listing" && m[1] !== "index.html") return decodeURIComponent(m[1]);
  const q = new URLSearchParams(location.search).get("id");
  if (q) return q;
  return decodeURIComponent(location.hash.slice(1));
}

export function findListing(listings, key) {
  const k = String(key || "").toLowerCase();
  return listings.find((l) => l.slug === k || l.id.toLowerCase() === k || l.slug.startsWith(k + "-")) || null;
}

/* ---- drawing ---- */
const ICON_PATHS = {};
/** Icons are copied from the server-rendered <template data-icons> on the page. */
function icon(name, extra = "") {
  if (!ICON_PATHS[name]) {
    const tpl = document.querySelector(`template[data-icon="${name}"]`);
    ICON_PATHS[name] = tpl ? tpl.innerHTML.trim() : "";
  }
  const svg = ICON_PATHS[name] || ICON_PATHS.briefcase || "";
  return extra ? svg.replace('class="icon', `class="icon ${extra}`) : svg;
}
export { icon };

export function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

export function industryOf(l) {
  return INDUSTRIES[l.industry] || { icon: "briefcase", hue: 152 };
}

export function badge(status) {
  if (status === "New") return '<span class="biz-badge biz-badge--new">New listing</span>';
  if (status === "Under offer") return '<span class="biz-badge biz-badge--offer">Under offer</span>';
  return "";
}

export function cardHTML(l, headingTag = "h3") {
  const ind = industryOf(l);
  const photo = l.photos && l.photos[0];
  const text = [l.title, l.summary, l.industry, l.city, l.state, l.id].join(" ").toLowerCase();
  const media = photo
    ? `<div class="biz-card__media biz-card__media--photo"><img src="${esc(assetHref(photo))}" alt="" loading="lazy" referrerpolicy="no-referrer" /></div>`
    : `<div class="biz-card__media" aria-hidden="true">${icon(ind.icon, "biz-card__art")}<span class="biz-card__media-icon">${icon(ind.icon)}</span></div>`;
  return `
  <article class="biz-card" data-listing data-industry="${esc(l.industry)}" data-state="${esc(l.state)}"
    data-price="${Number(l.askingPrice) || 0}" data-revenue="${Number(l.revenue) || 0}" data-cashflow="${Number(l.cashFlow) || 0}"
    data-status="${esc(l.status)}" data-listed="${Date.parse(l.listedOn + "T00:00:00") || 0}" data-text="${esc(text)}" style="--hue:${ind.hue}">
    <a class="biz-card__link" href="${esc(listingHref(l.slug))}">
      ${media}
      <div class="biz-card__badges">${badge(l.status)}</div>
      <div class="biz-card__body">
        <p class="biz-card__cat">${esc(l.industry)}</p>
        <${headingTag} class="biz-card__title">${esc(l.title)}</${headingTag}>
        <p class="biz-card__loc">${icon("pin")}${esc(l.city)}, ${esc(l.state)}</p>
        <p class="biz-card__summary">${esc(l.summary)}</p>
        <dl class="biz-card__figs">
          <div><dt>Asking price</dt><dd>${inr(l.askingPrice)}</dd></div>
          <div><dt>Revenue</dt><dd>${inr(l.revenue)}</dd></div>
          <div><dt>Cash flow</dt><dd>${inr(l.cashFlow)}</dd></div>
        </dl>
        <div class="biz-card__foot">
          <span class="biz-card__id">#${esc(l.id)}</span>
          <span class="link-arrow">View details${icon("arrow")}</span>
        </div>
      </div>
    </a>
  </article>`;
}

/** If a listing photo cannot load, show the industry illustration instead of a broken image. */
export function fixBrokenPhotos(root) {
  root.querySelectorAll(".biz-card__media--photo img").forEach((img) => {
    const swap = () => {
      const card = img.closest("[data-listing]");
      const ind = industryOf({ industry: card?.dataset.industry });
      const media = img.parentElement;
      media.classList.remove("biz-card__media--photo");
      media.setAttribute("aria-hidden", "true");
      media.innerHTML = `${icon(ind.icon, "biz-card__art")}<span class="biz-card__media-icon">${icon(ind.icon)}</span>`;
    };
    if (img.complete && img.naturalWidth === 0) swap();
    else img.addEventListener("error", swap, { once: true });
  });
}
