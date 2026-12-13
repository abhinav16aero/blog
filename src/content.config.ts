import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { slugify } from './lib/format.js';

// Categories and topics become URLs, so each needs at least one letter or number.
const urlLabel = (kind: string) =>
  z.string().refine((value) => slugify(value) !== '', `${kind} needs at least one letter or number (it is used in the URL).`);

// Every markdown file in src/content/blog becomes a post at /blogs/<file-name>/.
// Files whose name starts with "_" (like _template.md) are ignored.
const blog = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    category: urlLabel('Category'),
    topics: z.array(urlLabel('Each topic')).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
