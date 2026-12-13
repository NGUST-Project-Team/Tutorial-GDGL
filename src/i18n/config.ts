export const locales = ['zh-tw', 'en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'zh-tw';

/** 顯示在語言切換器上的名稱（以該語言自身書寫）。 */
export const localeLabels: Record<Locale, string> = {
  'zh-tw': '繁體中文',
  en: 'English',
};

/** 寫入 <html lang> 的值。 */
export const htmlLang: Record<Locale, string> = {
  'zh-tw': 'zh-Hant-TW',
  en: 'en',
};

/** Open Graph 使用的語言代碼。 */
export const ogLocale: Record<Locale, string> = {
  'zh-tw': 'zh_TW',
  en: 'en_US',
};

export const localeShort: Record<Locale, string> = {
  'zh-tw': '中',
  en: 'EN',
};

export function isLocale(value: string | undefined): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

/**
 * 產生帶語言前綴、結尾帶斜線的站內路徑。
 * href('en', 'articles/foo') => '/en/articles/foo/'
 */
export function href(locale: Locale, path = ''): string {
  const clean = path.replace(/^\/+|\/+$/g, '');
  return clean ? `/${locale}/${clean}/` : `/${locale}/`;
}

/** 將目前路徑中的語言前綴換成另一個語言。 */
export function swapLocale(pathname: string, locale: Locale): string {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length > 0 && isLocale(segments[0])) {
    segments[0] = locale;
  } else {
    segments.unshift(locale);
  }
  const result = `/${segments.join('/')}`;
  return result.endsWith('/') ? result : `${result}/`;
}
