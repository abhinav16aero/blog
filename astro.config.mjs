// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // The blog's public address, used for canonical links, share links, the RSS feed and the sitemap.
  site: 'https://blog.abhinavkr.org',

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
