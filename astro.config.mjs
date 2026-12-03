// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.appstrato.com',
  // English only for now. FR and DE are planned: add 'fr', 'de' to locales,
  // then src/i18n/{fr,de}.json, src/content/{fr,de}/ and src/pages/{fr,de}/.
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
    routing: { prefixDefaultLocale: false },
  },
});
