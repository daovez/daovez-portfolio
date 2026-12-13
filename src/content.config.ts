import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { readdirSync } from 'node:fs';
const markdownLoader = glob({ pattern: '**/*.md', base: './src/content/notes' });
const notes = defineCollection({
  loader: {
    name: 'notes-loader',
    async load(context) {
      const files = readdirSync(new URL('./content/notes/', import.meta.url), { recursive: true });
      if (!files.some(file => String(file).endsWith('.md'))) {
        context.store.clear();
        return;
      }
      await markdownLoader.load(context);
    },
  },
  schema: z.object({
    title: z.string().min(1),
    date: z.coerce.date(),
    description: z.string().min(1),
    category: z.string().min(1).default('Desarrollo Web'),
    tags: z.array(z.string().min(1)).default([]),
    readTime: z.string().min(1).default('5 min'),
    author: z.string().min(1).default('David López'),
    cover: z.string().startsWith('/').default('/images/og-daovez.jpg'),
    coverAlt: z.string().min(1).default('DAOVEZ — Software y tecnología'),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});
export const collections = { notes };
