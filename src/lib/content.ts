import { getCollection, type CollectionEntry } from 'astro:content';
import { isLocale, locales, type Locale } from '../i18n/config';
import { articleCategories, softwareCategories } from '../i18n/taxonomy';

export type Article = CollectionEntry<'articles'>;
export type Software = CollectionEntry<'software'>;

export interface AlternateLink {
  locale: Locale;
  href: string;
  available: boolean;
}

function isPublished(entry: { data: { draft: boolean } }): boolean {
  return !entry.data.draft || import.meta.env.DEV;
}

function byDateDesc(a: { data: { pubDate: Date } }, b: { data: { pubDate: Date } }): number {
  return b.data.pubDate.getTime() - a.data.pubDate.getTime();
}

export async function getAllArticles(): Promise<Article[]> {
  const entries = await getCollection('articles');
  return entries.filter(isPublished).sort(byDateDesc);
}

export async function getAllSoftware(): Promise<Software[]> {
  const entries = await getCollection('software');
  return entries
    .filter(isPublished)
    .sort((a, b) => a.data.order - b.data.order || byDateDesc(a, b));
}

export function articleSlug(entry: Article): string {
  const [first, ...rest] = entry.id.split('/');
  return isLocale(first) && rest.length > 0 ? rest.join('/') : entry.id;
}

export function softwareSlug(entry: Software): string {
  const [first, ...rest] = entry.id.split('/');
  return isLocale(first) && rest.length > 0 ? rest.join('/') : entry.id;
}

export function articlePath(entry: Article): string {
  return `/${entry.data.locale}/articles/${articleSlug(entry)}/`;
}

export function softwarePath(entry: Software): string {
  return `/${entry.data.locale}/software/${softwareSlug(entry)}/`;
}

export function articlesForLocale(articles: Article[], locale: Locale): Article[] {
  return articles.filter((entry) => entry.data.locale === locale);
}

/** 依 order 由小到大（由簡單到進階）排序指定語系的文章。 */
export function orderedArticlesForLocale(articles: Article[], locale: Locale): Article[] {
  return articlesForLocale(articles, locale)
    .slice()
    .sort((a, b) => a.data.order - b.data.order || a.data.pubDate.getTime() - b.data.pubDate.getTime());
}

export function softwareForLocale(software: Software[], locale: Locale): Software[] {
  return software.filter((entry) => entry.data.locale === locale);
}

export function featuredArticles(articles: Article[], locale: Locale, limit = 3): Article[] {
  return articlesForLocale(articles, locale)
    .filter((entry) => entry.data.featured)
    .slice(0, limit);
}

export function latestArticles(articles: Article[], locale: Locale, limit = 5): Article[] {
  return articlesForLocale(articles, locale).slice(0, limit);
}

export function articlesByCategory(
  articles: Article[],
  locale: Locale,
  category: string,
): Article[] {
  return articlesForLocale(articles, locale).filter((entry) => entry.data.category === category);
}

export function articlesByTag(articles: Article[], locale: Locale, tag: string): Article[] {
  return articlesForLocale(articles, locale).filter((entry) => entry.data.tags.includes(tag));
}

export function articlesBySoftware(
  articles: Article[],
  locale: Locale,
  softwareKey: string,
): Article[] {
  return articlesForLocale(articles, locale).filter((entry) =>
    entry.data.software.includes(softwareKey),
  );
}

export function categoryCounts(articles: Article[], locale: Locale) {
  const list = articlesForLocale(articles, locale);
  return articleCategories.map((category) => ({
    category,
    count: list.filter((entry) => entry.data.category === category).length,
  }));
}

export function softwareCategoryCounts(software: Software[], locale: Locale) {
  const list = softwareForLocale(software, locale);
  return softwareCategories.map((category) => ({
    category,
    count: list.filter((entry) => entry.data.category === category).length,
  }));
}

export function tagCounts(articles: Article[], locale: Locale) {
  const counts = new Map<string, number>();
  for (const entry of articlesForLocale(articles, locale)) {
    for (const tag of entry.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

/** 找出同一 translationKey 的所有語言版本。 */
export function translationAlternates<T extends Article | Software>(
  entries: T[],
  translationKey: string,
  toHref: (entry: T) => string,
  fallback: (locale: Locale) => string,
): AlternateLink[] {
  return locales.map((locale) => {
    const match = entries.find(
      (entry) => entry.data.locale === locale && entry.data.translationKey === translationKey,
    );
    return {
      locale,
      href: match ? toHref(match) : fallback(locale),
      available: Boolean(match),
    };
  });
}

export function simpleAlternates(toHref: (locale: Locale) => string): AlternateLink[] {
  return locales.map((locale) => ({ locale, href: toHref(locale), available: true }));
}

/**
 * 依共同軟體與標籤加權推薦文章；不足時以最新文章補齊。
 */
export function relatedArticles(
  current: Article,
  articles: Article[],
  limit = 3,
): Article[] {
  const pool = articlesForLocale(articles, current.data.locale).filter(
    (entry) => entry.id !== current.id,
  );

  const scored = pool
    .map((entry) => {
      const sharedSoftware = entry.data.software.filter((key) =>
        current.data.software.includes(key),
      ).length;
      const sharedTags = entry.data.tags.filter((tag) => current.data.tags.includes(tag)).length;
      return { entry, score: sharedSoftware * 3 + sharedTags };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || byDateDesc(a.entry, b.entry));

  const result = scored.map(({ entry }) => entry);
  for (const entry of pool) {
    if (result.length >= limit) break;
    if (!result.includes(entry)) result.push(entry);
  }

  return result.slice(0, limit);
}

export function adjacentArticles(current: Article, articles: Article[]) {
  const list = orderedArticlesForLocale(articles, current.data.locale);
  const index = list.findIndex((entry) => entry.id === current.id);
  return {
    previous: index > 0 ? list[index - 1] : undefined,
    next: index >= 0 && index < list.length - 1 ? list[index + 1] : undefined,
  };
}

export function softwareByKeys(
  software: Software[],
  locale: Locale,
  keys: string[],
): Software[] {
  return softwareForLocale(software, locale).filter((entry) =>
    keys.includes(entry.data.translationKey),
  );
}
