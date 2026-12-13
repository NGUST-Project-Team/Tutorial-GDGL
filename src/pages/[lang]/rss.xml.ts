import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { locales, type Locale } from '../../i18n/config';
import { useTranslations } from '../../i18n/ui';
import { articlePath, articlesForLocale, getAllArticles } from '../../lib/content';
import { site } from '../../lib/site';

export function getStaticPaths() {
  return locales.map((lang) => ({ params: { lang } }));
}

export const GET: APIRoute = async ({ params, site: siteUrl }) => {
  const lang = params.lang as Locale;
  const t = useTranslations(lang);
  const articles = await getAllArticles();
  const items = articlesForLocale(articles, lang).map((article) => ({
    title: article.data.title,
    description: article.data.description,
    pubDate: article.data.pubDate,
    link: articlePath(article),
    categories: [article.data.category, ...article.data.tags],
    author: article.data.author,
  }));

  return rss({
    title: `${site.name} — ${lang === 'zh-tw' ? '教學文章' : 'Tutorials'}`,
    description: t('site.description'),
    site: siteUrl ?? new URL('https://gdgl.ngust.dev'),
    items,
    trailingSlash: true,
    customData: `<language>${lang === 'zh-tw' ? 'zh-tw' : 'en'}</language>`,
  });
};
