/* ============================================================
   One business for sale: finds the listing named in the address
   and fills in the page.
   ============================================================ */

import { inr, similar } from "../data/listings";
import {
  loadListings, requestedListing, findListing, cardHTML, esc, icon, industryOf, badge, assetHref, IN_PREVIEW, fixBrokenPhotos,
} from "./listings-data.js";

const $ = (sel) => document.querySelector(sel);
const show = (sel, on = true) => { const el = $(sel); if (el) el.hidden = !on; };

// links back to the list work inside the preview too
if (IN_PREVIEW) {
  document.querySelectorAll("[data-back]").forEach((a) => { a.href = document.documentElement.dataset.root + "buy-a-business/index.html"; });
}
document.querySelectorAll("[data-retry]").forEach((b) => b.addEventListener("click", () => location.reload()));

run();

async function run() {
  let listings;
  try {
    listings = await loadListings();
  } catch {
    $("[data-title]").textContent = "Business for sale";
    show("[data-load-error]");
    return;
  }
  const l = findListing(listings, requestedListing());
  if (!l) {
    $("[data-title]").textContent = "Business not found";
    document.title = "Business not found | TBA India";
    setMeta("robots", "noindex, follow");
    show("[data-not-found]");
    return;
  }
  render(l, listings);
}

function render(l, listings) {
  const ind = industryOf(l);
  const listed = l.listedOn
    ? new Date(l.listedOn + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
    : "";

  // page title, description and address for search engines and link previews
  const title = `${l.title}, ${l.city} | Business for Sale | TBA India`;
  const description = `${l.title} for sale in ${l.city}, ${l.state}. Asking price ${inr(l.askingPrice)}, revenue ${inr(l.revenue)}, cash flow ${inr(l.cashFlow)}. Listing ${l.id}.`;
  document.title = title;
  setMeta("description", description);
  setMeta("og:title", title, "property");
  setMeta("og:description", description, "property");
  setMeta("twitter:title", title);
  setMeta("twitter:description", description);
  const canonical = `https://tbaindia.in/buy-a-business/listing/?id=${encodeURIComponent(l.slug)}`;
  document.querySelector('link[rel="canonical"]')?.setAttribute("href", canonical);
  setMeta("og:url", canonical, "property");

  // hero
  $("[data-hero]").style.setProperty("--hue", ind.hue);
  $("[data-crumb]").textContent = l.id;
  $("[data-tags]").innerHTML = `<span class="listing-hero__cat">${icon(ind.icon)}${esc(l.industry)}</span>${badge(l.status)}`;
  $("[data-title]").textContent = l.title;
  $("[data-meta]").innerHTML =
    `<span>${icon("pin")}${esc(l.city)}, ${esc(l.state)}</span><span>${icon("tag")}Listing #${esc(l.id)}</span>` +
    (listed ? `<span>${icon("calendar")}Listed ${esc(listed)}</span>` : "");

  // photos
  const photos = (l.photos || []).map(assetHref);
  if (photos.length) {
    const main = $("[data-gallery-main]");
    main.addEventListener("error", () => { if (main.dataset.fallback !== "1") { main.dataset.fallback = "1"; $("[data-gallery]").hidden = true; } });
    main.src = photos[0];
    main.alt = `Photo of ${l.title}`;
    const thumbs = $("[data-gallery-thumbs]");
    if (photos.length > 1) {
      thumbs.innerHTML = photos.map((src, i) =>
        `<button type="button" role="listitem" class="gallery__thumb" aria-label="Photo ${i + 1} of ${photos.length}" aria-pressed="${i === 0}">` +
        `<img src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer" /></button>`).join("");
      thumbs.querySelectorAll("button").forEach((btn, i) => btn.addEventListener("click", () => {
        main.src = photos[i];
        thumbs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      }));
    } else {
      thumbs.hidden = true;
    }
    show("[data-gallery]");
  }

  // key figures
  const figs = [
    ["Asking price", inr(l.askingPrice), "is-strong"],
    ["Annual revenue", inr(l.revenue)],
    ["Cash flow (EBITDA)", inr(l.cashFlow)],
    ["Established", l.established || "—"],
    ["Employees", l.employees || "—"],
    ["Real estate", l.realEstate || "—", "is-text"],
  ];
  $("[data-figs]").innerHTML = figs.map(([k, v, cls]) => `<div${cls ? ` class="${cls}"` : ""}><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
  $("[data-multiple]").textContent = l.cashFlow > 0
    ? `Asking price is about ${(l.askingPrice / l.cashFlow).toFixed(1)}× annual cash flow. Figures are as reported by the seller and are verified during due diligence.`
    : "Figures are as reported by the seller and are verified during due diligence.";

  // text sections
  $("[data-overview]").innerHTML = (l.overview || []).map((p) => `<p>${esc(p)}</p>`).join("");
  $("[data-highlights]").innerHTML = (l.highlights || []).map((h) => `<li>${icon("check")}${esc(h)}</li>`).join("");
  const details = [
    ["Listing ID", l.id], ["Industry", l.industry], ["Location", `${l.city}, ${l.state}`],
    ["Facilities", l.facilities], ["Training & support", l.support], ["Financing", l.financing],
    ["Reason for selling", l.reasonForSelling], ["Listed on", listed],
  ].filter(([, v]) => v);
  $("[data-details]").innerHTML = details.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");

  // enquiry form
  $("[data-price]").textContent = inr(l.askingPrice);
  document.querySelectorAll("[data-id]").forEach((el) => { el.textContent = l.id; });
  $("[data-interest]").value = `Listing enquiry: ${l.id} - ${l.title}`;
  $("[data-listing-id]").value = l.id;
  $("[data-listing-title]").value = l.title;
  $("[data-message]").value = `I am interested in ${l.title} (${l.id}). Please share more details.`;

  // similar businesses
  const others = similar(l, listings);
  if (others.length) {
    $("[data-similar-grid]").innerHTML = others.map((o) => cardHTML(o)).join("");
    fixBrokenPhotos($("[data-similar-grid]"));
    show("[data-similar]");
  }

  show("[data-listing-body]");
}

function setMeta(name, content, attr = "name") {
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}
