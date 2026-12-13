// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// 上線前可用 SITE_URL 環境變數覆寫正式網域。
const site = process.env.SITE_URL ?? 'https://gdgl.ngust.dev';

// https://astro.build/config
export default defineConfig({
  site,
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'zh-tw',
    locales: ['zh-tw', 'en'],
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
  markdown: {
    shikiConfig: {
      langAlias: {
        gdgl: 'text',
      },
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    },
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) =>
        new URL(page).pathname !== '/' &&
        !page.includes('/search/') &&
        !page.endsWith('/404/'),
      i18n: {
        defaultLocale: 'zh-tw',
        locales: {
          'zh-tw': 'zh-Hant-TW',
          en: 'en',
        },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
