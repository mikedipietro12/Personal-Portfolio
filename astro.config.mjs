// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Live at https://mikecldi.ca on GitHub Pages (see README: Deploy).
// `site` must stay set: the sitemap, canonical links and link previews all build their URLs from it.
export default defineConfig({
  site: 'https://mikecldi.ca',
  integrations: [
    // Writes sitemap-index.xml for search engines. Lab pages are dev-only, but keep them out just in case.
    sitemap({ filter: (page) => !page.includes('/lab/') }),
  ],
});
