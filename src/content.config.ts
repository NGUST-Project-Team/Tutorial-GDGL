import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { locales } from './i18n/config';
import { articleCategories } from './i18n/taxonomy';

const localeEnum = z.enum(locales);
const articleCategoryEnum = z.enum(articleCategories);

const author = z.string().min(1).default('NGUST Project Team');

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    author,
    category: articleCategoryEnum,
    tags: z.array(z.string().min(1)).default([]),
    translationKey: z.string().min(1),
    locale: localeEnum,
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    software: z.array(z.string().min(1)).default([]),
    order: z.number().int().default(99),
  }),
});

export const collections = { articles };
