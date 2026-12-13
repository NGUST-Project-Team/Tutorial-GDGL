import { defaultLocale, type Locale } from './config';
import en from './locales/en.json';
import zhTw from './locales/zh-tw.json';

export type UIKey = keyof typeof zhTw;

const dictionaries = { 'zh-tw': zhTw, en } satisfies Record<Locale, Record<UIKey, string>>;

export function useTranslations(locale: Locale) {
  const dictionary = dictionaries[locale] ?? dictionaries[defaultLocale];

  return function t(key: UIKey, values?: Record<string, string | number>): string {
    const template = dictionary[key] ?? zhTw[key];
    if (!values) return template;
    return template.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in values ? String(values[name]) : match,
    );
  };
}
