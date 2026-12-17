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
| **Businesses for sale** | `src/data/listings.ts` |
| Images, robots.txt, .htaccess, old-address forwards | `public/` |

### Listings (businesses for sale)

Each listing gets a card on `/buy-a-business/` and its own page at
`/buy-a-business/<slug>/`. Listings are kept in a spreadsheet:

1. Fill in `templates/listings-template.xlsx` (one row per business; see its
   "How to fill" and "Example" sheets; money is in ₹ lakh).
2. Import it, then build:

   ```bash
   pip install openpyxl                                  # once
   python3 scripts/import-listings.py path/to/listings.xlsx
   npm run build
   ```

The import checks every row and changes nothing if a row has a problem; it
lists the problems by row number instead. It updates `src/data/listings.ts`
and switches off sample mode (`SAMPLE_DATA`), in which the pages show a
"sample listings" notice and are hidden from search engines.

## Deploy

Run `npm run build`, then upload **the contents of `dist/`** (including the
hidden `.htaccess` file) to the web root, replacing the old files.

- **Apache / cPanel:** works as is; `.htaccess` adds permanent redirects from
  the old `.html` addresses and the custom 404 page.
- **Nginx:** add to the server block:

  ```nginx
  location / { try_files $uri $uri/ =404; }
  error_page 404 /404.html;
  ```
- **IIS / others:** serve `index.html` as the default document of each folder.

## Forms

The Contact, Business Partner Registration and listing enquiry forms post to the
Google Apps Script in `google-apps-script/Code.gs`.
