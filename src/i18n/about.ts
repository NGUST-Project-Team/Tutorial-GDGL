import type { Locale } from './config';

export interface AboutContent {
  intro: string[];
  architectureTitle: string;
  architectureLead: string;
  architecture: Array<{ name: string; description: string }>;
  workflowTitle: string;
  workflowLead: string;
  workflow: Array<{ title: string; text: string }>;
  i18nTitle: string;
  i18nText: string[];
  contributeTitle: string;
  contributeText: string;
  contributeSteps: string[];
  licenseTitle: string;
  licenseText: string;
}

export const aboutContent: Record<Locale, AboutContent> = {
  'zh-tw': {
    intro: [
      '本站是 GDGL（Godot GalGame Language）的產品介紹與教學文件網站。GDGL 是一套為 GalGame 劇本設計的腳本語言，將詞法分析、語法剖析、執行環境與指令集拆分成獨立的模組，讓開發者可以只替換需要的部分。',
      '網站採用靜態網站生成（SSG）。所有文章與軟體資料都以 Markdown / MDX 形式存在於 Git Repository 中，沒有資料庫、沒有後台管理系統，也不需要在伺服器上執行應用程式。',
      '內容以繁體中文與英文獨立維護。每篇文章透過 translationKey 關聯其他語言版本，但標題、網址、日期與內容都可以各自調整，未翻譯的文章不會產生錯誤連結。',
    ],
    architectureTitle: '技術架構',
    architectureLead: '以原生、穩定且可長期維護的技術為主，避免不必要的服務與依賴。',
    architecture: [
      {
        name: 'Astro',
        description: '負責路由、頁面生成與內容渲染，全站以靜態輸出為主，不需要常駐後端。',
      },
      {
        name: 'Content Collections + Zod',
        description: '以型別與結構驗證管理文章與軟體資料，建置時就會發現欄位錯誤。',
      },
      {
        name: 'Tailwind CSS',
        description: '統一設計權重與響應式版面，支援淺色、深色主題與行動裝置。',
      },
      {
        name: 'Pagefind',
        description: '在建置階段建立全文搜尋索引，瀏覽器端直接查詢，不需要搜尋伺服器。',
      },
      {
        name: 'Shiki',
        description: '於建置時完成程式碼語法高亮，同時提供明暗兩種主題。',
      },
      {
        name: 'Cloudflare Workers',
        description: '透過 Workers 靜態資產服務網站，並由 GitHub 整合自動建置與部署。',
      },
    ],
    workflowTitle: '內容維護流程',
    workflowLead: '所有變更都經過 Git 與 Pull Request，讓內容與程式碼一起被審核與備份。',
    workflow: [
      {
        title: '撰寫內容',
        text: '在 src/content/articles 或 src/content/software 底下新增 Markdown / MDX，並填入必要的前置資料。',
      },
      {
        title: '本機預覽',
        text: '執行 npm run dev 預覽頁面，再用 npm run build 檢查正式建置與搜尋索引是否正常。',
      },
      {
        title: '送出審核',
        text: '建立分支、提交 Pull Request，由其他成員檢查內容正確性與程式品質。',
      },
      {
        title: '自動部署',
        text: '合併至 main 後，Cloudflare Workers Builds 會自動建置並發布正式版本。',
      },
    ],
    i18nTitle: '多語系策略',
    i18nText: [
      '網址一律包含語言前綴，例如 /zh-tw/articles/installation/ 與 /en/articles/installation/。所有語言共用同一套內容結構與元件，但文章本身是獨立檔案。',
      '每篇文章具有唯一的 translationKey。語言切換器會依這個識別碼尋找其他語言版本；如果該版本不存在，會連到該語言的教學列表，而不是產生 404 連結。',
      'Sitemap 與 hreflang 只包含實際存在的語言版本，Canonical 則以目前語言頁面為準。',
    ],
    contributeTitle: '貢獻方式',
    contributeText:
      '發現錯字、範例無法執行，或想補充某個主題，都歡迎直接送出 Pull Request。撰寫新文章前，請先確認欄位格式與既有文章一致。',
    contributeSteps: [
      'Fork GDGL 網站專案，或請團隊成員開分支。',
      '在對應語言資料夾新增文章，補上 title、description、pubDate、category、tags、translationKey 與 locale。',
      '執行 npm run check 與 npm run build，確認沒有型別或建置錯誤。',
      '送出 Pull Request，說明修改內容與動機。',
    ],
    licenseTitle: '授權',
    licenseText:
      '網站程式碼以 MIT 授權釋出；文章內容以 CC BY 4.0 釋出，轉載時請標示來源。GDGL 專案本身同樣採用 MIT 授權。',
  },
  en: {
    intro: [
      'This site is the product documentation and tutorial hub for GDGL (Godot GalGame Language), a scripting language designed for GalGame scripts. GDGL separates lexing, parsing, the runtime, and the command set into independent modules so you can replace only the parts you need.',
      'The site is statically generated. Articles and software data live in a Git repository as Markdown / MDX. There is no database, no CMS, and no application server.',
      'Content is maintained independently in Traditional Chinese and English. Each article is linked to its translations through a translationKey, while titles, URLs, dates, and content can differ. Missing translations never produce broken links.',
    ],
    architectureTitle: 'Architecture',
    architectureLead:
      'Built on stable, native technologies that are inexpensive to run and easy to maintain.',
    architecture: [
      {
        name: 'Astro',
        description:
          'Handles routing, page generation, and content rendering. The output is fully static with no persistent backend.',
      },
      {
        name: 'Content Collections + Zod',
        description:
          'Typed, validated content schemas catch missing or malformed frontmatter during the build.',
      },
      {
        name: 'Tailwind CSS',
        description:
          'A consistent responsive design system with light and dark themes across devices.',
      },
      {
        name: 'Pagefind',
        description:
          'Builds a full-text search index at build time. Queries run in the browser with no search server.',
      },
      {
        name: 'Shiki',
        description: 'Highlights code at build time and ships both light and dark themes.',
      },
      {
        name: 'Cloudflare Workers',
        description:
          'Serves the static assets and integrates with GitHub for automated builds and deploys.',
      },
    ],
    workflowTitle: 'Content workflow',
    workflowLead:
      'Every change goes through Git and a pull request, so content and code are reviewed and versioned together.',
    workflow: [
      {
        title: 'Write',
        text: 'Add Markdown or MDX under src/content/articles or src/content/software with the required frontmatter.',
      },
      {
        title: 'Preview',
        text: 'Run npm run dev to check the page, then npm run build to verify the production build and search index.',
      },
      {
        title: 'Review',
        text: 'Open a branch and a pull request so another maintainer can review accuracy and quality.',
      },
      {
        title: 'Deploy',
        text: 'After merging to main, Cloudflare Workers Builds creates and publishes the production site automatically.',
      },
    ],
    i18nTitle: 'Internationalization',
    i18nText: [
      'Every URL includes a language prefix, such as /zh-tw/articles/installation/ and /en/articles/installation/. All languages share the same content structure and components, but each article is its own file.',
      'Each article has a unique translationKey. The language switcher looks up other language versions by that key. If a translation does not exist, it links to that language’s tutorial list instead of producing a 404.',
      'The sitemap and hreflang links only include translations that actually exist, and each page declares its own canonical URL.',
    ],
    contributeTitle: 'Contributing',
    contributeText:
      'Found a typo, an example that no longer runs, or a topic worth covering? A pull request is welcome. Match the frontmatter format of existing articles when adding new content.',
    contributeSteps: [
      'Fork the website repository, or ask a maintainer to create a branch.',
      'Add an article in the matching language folder with title, description, pubDate, category, tags, translationKey, and locale.',
      'Run npm run check and npm run build to catch type or build errors.',
      'Open a pull request describing what changed and why.',
    ],
    licenseTitle: 'License',
    licenseText:
      'The site code is released under MIT. Article content is released under CC BY 4.0; please attribute the source when republishing. The GDGL project itself is also MIT licensed.',
  },
};
