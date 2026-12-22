import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { locales } from './i18n/config';
import { articleCategories, softwareCategories } from './i18n/taxonomy';

const localeEnum = z.enum(locales);
const articleCategoryEnum = z.enum(articleCategories);
const softwareCategoryEnum = z.enum(softwareCategories);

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

const software = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/software' }),
  schema: z.object({
    title: z.string().min(1),
    tagline: z.string().min(1),
    description: z.string().min(1),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    author,
    category: softwareCategoryEnum,
    tags: z.array(z.string().min(1)).default([]),
    translationKey: z.string().min(1),
    locale: localeEnum,
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    order: z.number().int().default(99),
    version: z.string().default('0.1.0'),
    license: z.string().default('Apache-2.0'),
    platforms: z.array(z.string()).default(['.NET 8', '.NET 10']),
    repoUrl: z.url().default('https://github.com/NGUST-Project-Team/GDGL'),
    docsUrl: z.url().optional(),
    features: z.array(z.string()).default([]),
    pros: z.array(z.string()).default([]),
    cons: z.array(z.string()).default([]),
  }),
});

export const collections = { articles, software };
