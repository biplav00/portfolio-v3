import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';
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
  security: {
    // Reject cross-site form posts (logout is a form POST).
    checkOrigin: true,
    // Astro hashes every script and style it renders into a per-page CSP <meta>.
    // On SSR pages Astro sends this as a header that replaces vercel.json's CSP, so it repeats frame-ancestors.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' https: data:",
        "font-src 'self'",
        "connect-src 'self'",
        "manifest-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-src 'none'",
        "frame-ancestors 'none'",
        "upgrade-insecure-requests",
      ],
      scriptDirective: { resources: ["'self'"] },
      styleDirective: { resources: ["'self'"] },
    },
  },
  // Post bodies render with marked; Astro's own markdown highlighting (inline styles) is unused.
  markdown: { syntaxHighlight: false },
  build: {
    inlineStylesheets: 'auto',
  },
  server: {
    port: 4321,
  },
  integrations: [
    sitemap({ filter: (page) => !page.includes('/admin') && !page.includes('/404') }),
  ],
});
