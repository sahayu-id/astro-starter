import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

import { pageSchema } from './content/page-schema';
import { blogSchema } from './content/blog/schema';

export const collections = {
  blog: defineCollection({
    loader: glob({ base: './src/content/blog', pattern: '**/*.md' }),
    schema: blogSchema,
  }),
  pages: defineCollection({
    loader: glob({ base: './src/content/pages', pattern: '**/*.md' }),
    schema: pageSchema,
  }),
};
