import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://biplavsubedi.com.np',
  output: 'static',
  adapter: vercel(),
  env: {
    // Optional so builds pass without them; the auth routes fail closed when any is missing.
    schema: {
      GITHUB_CLIENT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      GITHUB_CLIENT_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
      SESSION_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
      ADMIN_GITHUB_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  build: {
    inlineStylesheets: 'auto',
  },
  server: {
    port: 4321,
  },
  integrations: [
    mdx(),
    sitemap({ filter: (page) => !page.includes('/admin') && !page.includes('/404') }),
  ],
});
