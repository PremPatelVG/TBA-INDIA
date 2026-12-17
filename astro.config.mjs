// @ts-check
import { defineConfig } from 'astro/config';

// Clean addresses: every page is built as /page-name/index.html, so the site
// is served at /page-name/ on any ordinary web server, with no ".html".
export default defineConfig({
  site: 'https://tbaindia.in',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
