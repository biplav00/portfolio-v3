import { existsSync, readdirSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// Published posts live in src/content/posts/; drafts live elsewhere. With no
// published posts the /blog index is a placeholder — keep it out of the sitemap.
const postsDir = new URL('./src/content/posts/', import.meta.url);
const hasPosts = existsSync(postsDir) && readdirSync(postsDir).some((f) => /\.mdx?$/.test(f));

export default defineConfig({
  site: 'https://biplavsubedi.com.np',
  output: 'static',
  build: {
    inlineStylesheets: 'auto',
  },
  server: {
    port: 4321,
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/404') && (hasPosts || !/\/blog\/?$/.test(page)),
    }),
  ],
});
