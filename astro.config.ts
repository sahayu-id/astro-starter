import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

import { searchEnabled, siteConfig } from './src/config/site';
import { pagefindIndex } from './src/integrations/pagefind.mjs';
import { readPageRobots } from './src/integrations/page-robots.mjs';
import { hasNoindex, isUnlistedRoute, normalizeSiteUrl } from './src/utils/seo';

const site = normalizeSiteUrl(siteConfig.url);
let base = '/';
let output: URL;

export default defineConfig({
  output: 'static',
  site,
  integrations: [
    ...(searchEnabled ? [pagefindIndex()] : []),
    {
      name: 'astro-starter:seo',
      hooks: {
        'astro:config:done': ({ config }) => {
          base = config.base;
        },
        'astro:build:done': ({ dir }) => {
          output = dir;
        },
        'astro:build:start': ({ logger }) => {
          if (!site) {
            logger.warn(
              'siteConfig.url is unset. Canonical URLs, absolute social URLs, and the sitemap are omitted.',
            );
          }
        },
      },
    },
    ...(site
      ? [
          sitemap({
            filter: (page) => !isUnlistedRoute(new URL(page).pathname, base),
            async serialize(item) {
              const path = new URL(item.url).pathname;
              const robots = await readPageRobots(output, path, base);
              return hasNoindex(robots) ? undefined : item;
            },
          }),
        ]
      : []),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
