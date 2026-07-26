// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

import cloudflare from "@astrojs/cloudflare";

// Static output, deployed to Cloudflare Pages.
// `site` is the production URL — required for sitemap + canonical/OG absolute URLs.
// Update this once the real pages.dev / custom domain is known.
export default defineConfig({
  site: 'https://aaielectrical.pages.dev',
  output: 'static',

  integrations: [
    tailwind({
      // We own the base styles in src/styles/global.css; don't inject Tailwind's
      // preflight globally through the integration — we import it ourselves.
      applyBaseStyles: false,
    }),
    react(),
    sitemap(),
  ],

  image: {
    // Astro's built-in sharp service for <Image> — portfolio photos become WebP.
    service: { entrypoint: 'astro/assets/services/sharp' },
  },

  adapter: cloudflare()
});