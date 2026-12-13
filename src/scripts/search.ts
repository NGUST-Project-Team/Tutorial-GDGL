interface PagefindResultData {
  url: string;
  excerpt: string;
  meta?: { title?: string };
}

interface PagefindSearchResponse {
  results: Array<{ data: () => Promise<PagefindResultData> }>;
}

interface PagefindModule {
  init?: () => Promise<void>;
  options?: (options: Record<string, unknown>) => Promise<void>;
  search: (
    query: string,
    options?: { filters?: Record<string, string | string[]> },
  ) => Promise<PagefindSearchResponse>;
}

const root = document.querySelector<HTMLElement>('[data-search]');

if (root) {
  const locale = root.dataset.locale ?? 'zh-tw';
  const form = root.querySelector<HTMLFormElement>('form');
  const input = root.querySelector<HTMLInputElement>('[data-search-input]');
  const status = root.querySelector<HTMLElement>('[data-search-status]');
  const list = root.querySelector<HTMLUListElement>('[data-search-results]');

  const labels = {
    searching: root.dataset.labelSearching ?? 'Searching…',
    results: root.dataset.labelResults ?? '{count} results',
    noResults: root.dataset.labelNoResults ?? 'No results for “{query}”.',
    empty: root.dataset.labelEmpty ?? 'Enter a keyword to start searching.',
    unavailable: root.dataset.labelUnavailable ?? 'Search is unavailable.',
  };

  const interpolate = (template: string, values: Record<string, string>): string =>
    template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

  let pagefind: PagefindModule | null = null;
  let loadFailed = false;
  let requestId = 0;

  const setStatus = (message: string): void => {
    if (status) status.textContent = message;
  };

  const clearResults = (): void => {
    list?.replaceChildren();
  };

  const renderResults = (data: PagefindResultData[]): void => {
    if (!list) return;
    clearResults();

    for (const item of data) {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.href = item.url;
      link.className =
        'card card-interactive group block p-4 no-underline transition-colors hover:border-accent/40';

      const title = document.createElement('h2');
      title.className = 'text-base font-semibold leading-snug text-ink group-hover:text-accent-strong';
      title.textContent = item.meta?.title?.trim() || item.url;

      const excerpt = document.createElement('p');
      excerpt.className = 'search-result mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted';
      excerpt.innerHTML = item.excerpt;

      const meta = document.createElement('p');
      meta.className = 'mt-2 truncate text-xs text-muted/80';
      meta.textContent = item.url;

      link.append(title, excerpt, meta);
      li.appendChild(link);
      list.appendChild(li);
    }
  };

  const ensurePagefind = async (): Promise<PagefindModule | null> => {
    if (pagefind) return pagefind;
    if (loadFailed) return null;

    try {
      const path = '/pagefind/pagefind.js';
      const module = (await import(/* @vite-ignore */ path)) as PagefindModule;
      if (typeof module.init === 'function') {
        await module.init();
      }
      if (typeof module.options === 'function') {
        await module.options({ excerptLength: 32 });
      }
      pagefind = module;
      return module;
    } catch {
      loadFailed = true;
      setStatus(labels.unavailable);
      return null;
    }
  };

  const runSearch = async (rawQuery: string): Promise<void> => {
    const query = rawQuery.trim();
    const currentRequest = ++requestId;

    if (!query) {
      clearResults();
      setStatus(labels.empty);
      return;
    }

    setStatus(labels.searching);
    const pf = await ensurePagefind();
    if (!pf || currentRequest !== requestId) return;

    try {
      const response = await pf.search(query, { filters: { locale } });
      if (currentRequest !== requestId) return;

      const data = await Promise.all(response.results.slice(0, 12).map((result) => result.data()));
      if (currentRequest !== requestId) return;

      if (data.length === 0) {
        clearResults();
        setStatus(interpolate(labels.noResults, { query }));
        return;
      }

      setStatus(interpolate(labels.results, { count: String(data.length) }));
      renderResults(data);
    } catch {
      clearResults();
      setStatus(labels.unavailable);
    }
  };

  const initialQuery = new URLSearchParams(window.location.search).get('q') ?? '';
  if (input) input.value = initialQuery;

  let debounceTimer: number | undefined;
  input?.addEventListener('input', () => {
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      void runSearch(input.value);
    }, 220);
  });

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const url = new URL(window.location.href);
    if (input && input.value.trim()) {
      url.searchParams.set('q', input.value.trim());
    } else {
      url.searchParams.delete('q');
    }
    window.history.replaceState(null, '', url);
    void runSearch(input?.value ?? '');
  });

  if (initialQuery) {
    void runSearch(initialQuery);
  } else {
    void ensurePagefind();
  }
}
