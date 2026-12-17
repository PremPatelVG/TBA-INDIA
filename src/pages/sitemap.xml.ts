const SITE = 'https://tbaindia.in';
// Public pages only: the hidden registration page and 404 are left out.
// Individual listings come from the Google Sheet at run time, so they are
// reached through /buy-a-business/ rather than listed here.
const PAGES = ['/', '/about-us/', '/buy-a-business/', '/sell-a-business/', '/our-leadership-team/', '/tba-news/', '/contact-us/',
  '/become-an-advisor/', '/terms-and-conditions/', '/privacy-policy/', '/ada/'];

export function GET() {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
