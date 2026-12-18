# TBA India website

Built with [Astro](https://astro.build): it produces plain, fast HTML pages, so
it can be hosted on any ordinary web server. No Node.js server is needed in
production.

## Addresses (no ".html")

Every page is built as a folder, for example `about-us/index.html`, so it is
served at a clean address: `https://tbaindia.in/about-us/`. The old addresses
(`/about-us.html`, `/tba-news.html#latest`, `/dashboard-access-request.html`, …)
still work: they forward to the new ones.

## Work on the site

```bash
npm install          # once
npm run dev          # live preview at http://localhost:4321
npm run build        # builds the site into dist/
npm run preview      # serves dist/ to check the build
```

| What | Where |
|---|---|
| Pages | `src/pages/` (one `.astro` file per page) |
| Header, footer, page head | `src/layouts/Base.astro` |
| Styles | `src/styles/styles.css` |
| Site scripts (menu, forms, news pop-up) | `src/scripts/main.js` |
| **Businesses for sale** | Google Sheet, see below |
| Images, robots.txt, .htaccess, old-address forwards | `public/` |

### Listings (businesses for sale)

Listings are managed in the Google Sheet that also receives the website
forms (tab **Listings**, menu **TBA Listings**). The website loads them in
the visitor's browser from the Apps Script feed (`/exec?listings=1`), so
adding, editing or removing a listing needs no rebuild or upload. See
`google-apps-script/LISTINGS-GUIDE.md` for the admins' guide.

| What | Where |
|---|---|
| Listings page | `src/pages/buy-a-business/index.astro` + `src/scripts/listings.js` |
| One page for every listing | `src/pages/buy-a-business/listing.astro` + `src/scripts/listing-detail.js` |
| Loading the feed, drawing cards | `src/scripts/listings-data.js` |
| Industry icons/colours, ₹ formatting | `src/data/listings.ts` |
| Made-up listings for previews | `src/data/sample-listings.ts` |

Listing addresses look like
`/buy-a-business/listing/?id=tba-in-1001-precision-cnc-components-manufacturer`,
which works on any web server. Older `/buy-a-business/<slug>/` links are
forwarded there by the 404 page.
To build a preview with the sample listings instead of the live sheet:
`PUBLIC_LISTINGS_SOURCE=sample npm run build`.

## Deploy

Run `npm run build`, then upload **the contents of `dist/`** (including the
hidden `.htaccess` file) to the web root, replacing the old files.

- **Apache / cPanel:** works as is; `.htaccess` adds permanent redirects from
  the old `.html` addresses and the custom 404 page.
- **Nginx (tbaindia.in runs on nginx):** the site works without changes; old
  `.html` links forward through small pages in the upload. Optionally add to
  the server block:

  ```nginx
  location / { try_files $uri $uri/ =404; }
  error_page 404 /404.html;
  ```
- **IIS / others:** serve `index.html` as the default document of each folder.

## Forms

The Contact, Business Partner Registration and listing enquiry forms post to the
Google Apps Script in `google-apps-script/Code.gs`.
