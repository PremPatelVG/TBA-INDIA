import { LISTINGS, SAMPLE_DATA } from '../data/listings';

const SITE = 'https://tbaindia.in';
// Public pages only: the hidden registration page and 404 are left out, and
// listings are added once SAMPLE_DATA is switched off.
const PAGES = ['/', '/about-us/', '/buy-a-business/', '/our-leadership-team/', '/tba-news/', '/contact-us/',
  '/become-an-advisor/', '/terms-and-conditions/', '/privacy-policy/', '/ada/'];

export function GET() {
  const listingUrls = SAMPLE_DATA ? [] : LISTINGS.map((l) => `/buy-a-business/${l.slug}/`);
  const urls = [...PAGES.filter((p) => !(SAMPLE_DATA && p === '/buy-a-business/')), ...listingUrls];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
