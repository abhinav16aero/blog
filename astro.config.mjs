// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // ⚠️ Change this to your real domain before going live.
  // It is used for canonical links, the RSS feed and the sitemap.
  site: 'https://example.com',

  integrations: [sitemap()],

  markdown: {
    // Same code theme as the reference site.
    shikiConfig: { theme: 'github-dark' },
  },

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          // Bulma 0.9.4 predates Dart Sass's module system; hide its deprecation noise.
          quietDeps: true,
          silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'slash-div'],
        },
      },
    },
  },
});
