/* ============================================================
   Businesses for sale: shared types and helpers.
   The listings themselves are managed in the Google Sheet (tab
   "Listings") and loaded by the website at run time through the
   Apps Script feed; see src/scripts/listings-data.js.
   ============================================================ */

export type Status = 'New' | 'Available' | 'Under offer';   // Sold and Draft never reach the website
export type RealEstate = 'Leased' | 'Owned (included)' | 'Owned (optional)';

export interface Listing {
  id: string;                 // shown to buyers, e.g. "TBA-IN-1001"
  slug: string;               // address: /buy-a-business/listing/?id=<slug>
  title: string;
  industry: string;           // must match a key in INDUSTRIES
  city: string;
  state: string;
  askingPrice: number;        // rupees
  revenue: number;            // annual revenue, rupees
  cashFlow: number;           // annual cash flow (EBITDA), rupees
  established: number;
  employees: number;
  realEstate: RealEstate;
  status: Status;
  listedOn: string;           // YYYY-MM-DD
  summary: string;            // one or two lines for the card
  overview: string[];         // paragraphs for the detail page
  highlights: string[];
  facilities: string;
  support: string;
  financing: string;
  reasonForSelling: string;
  photos?: string[];          // photo addresses; the first is the main photo
}

/** Industry name -> icon and card colour (hue in degrees). */
export const INDUSTRIES: Record<string, { icon: string; hue: number }> = {
  'Manufacturing': { icon: 'factory', hue: 152 },
  'Food & Beverage': { icon: 'utensils', hue: 28 },
  'Healthcare': { icon: 'heart', hue: 196 },
  'Education': { icon: 'cap', hue: 262 },
  'IT & Software': { icon: 'cpu', hue: 218 },
  'Logistics': { icon: 'truck', hue: 180 },
  'Hospitality': { icon: 'bed', hue: 340 },
  'Automotive': { icon: 'car', hue: 8 },
  'Pharma & Chemicals': { icon: 'pill', hue: 128 },
  'Textiles & Apparel': { icon: 'shirt', hue: 300 },
  'Franchise resale': { icon: 'store', hue: 42 },
  'Retail': { icon: 'bag', hue: 16 },
};

/* ---------- helpers ---------- */

/** ₹8.5 Cr, ₹48 Cr, ₹82 L */
export function inr(amount: number): string {
  if (amount >= 10_000_000) {
    const cr = amount / 10_000_000;
    return '₹' + (cr >= 100 ? Math.round(cr) : Number(cr.toFixed(cr >= 10 ? 1 : 2))).toString() + ' Cr';
  }
  const lakh = amount / 100_000;
  return '₹' + Number(lakh.toFixed(lakh >= 10 ? 0 : 1)).toString() + ' L';
}

/** Up to `n` other listings, same industry first, then same state. */
export function similar(listing: Listing, all: Listing[], n = 3): Listing[] {
  const others = all.filter((l) => l.slug !== listing.slug);
  const same = others.filter((l) => l.industry === listing.industry);
  const rest = others.filter((l) => l.industry !== listing.industry && l.state === listing.state);
  const fill = others.filter((l) => !same.includes(l) && !rest.includes(l));
  return [...same, ...rest, ...fill].slice(0, n);
}
