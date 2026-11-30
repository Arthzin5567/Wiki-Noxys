import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import { remarkWikiLinks } from './src/utils/remark-wiki-links.mjs';

export default defineConfig({
  site: 'http://localhost:4321',

  markdown: {
    processor: unified({
      remarkPlugins: [remarkWikiLinks],
    }),
  },
});