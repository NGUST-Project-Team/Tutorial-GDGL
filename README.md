# 軟體介紹與教學網站－建置規格書

**文件版本：** 1.0  
**專案類型：** 多語系技術部落格／軟體知識平台  
**部署平台：** Cloudflare Workers  
**原始碼管理：** GitHub

---

## 1. 專案建置目的

主要目的是 [GDGL](https://github.com/NGUST-Project-Team/GDGL) 的產品介紹與教學文件網站。

建立一個以軟體介紹、技術教學、操作指南及軟體知識分享為核心的多語系內容網站。

網站採用靜態網站生成（SSG）架構，所有文章與軟體資料均以原始碼形式管理，不提供獨立的後台管理系統。

透過 Git 與 GitHub 實現多人協作、版本控制、內容審核及自動部署，降低網站營運成本與維護複雜度。

### 1.1 核心目標

1. 提供各類軟體的完整介紹與使用資訊。
2. 提供初學者至進階使用者的操作教學。
3. 支援多種語言，拓展國際使用者。
4. 提供良好的搜尋引擎最佳化（SEO）。
5. 支援多人共同維護文章及網站程式碼。
6. 降低伺服器、資料庫及網站維護成本。
7. 確保網站具備良好的效能、擴充性及可維護性。

## 2. 網站功能規格

| 功能 | 說明 | 優先級 |
|---|---|---|
| 首頁 | 最新文章、熱門軟體、推薦內容 | 高 |
| 軟體介紹 | 軟體特色、功能、優缺點、官方連結 | 高 |
| 教學文章 | 安裝、設定、操作及進階教學 | 高 |
| 文章分類 | 依主題、軟體及用途分類 | 高 |
| 標籤系統 | 多標籤文章索引 | 高 |
| 多語系 | 支援不同語言的獨立內容 | 高 |
| 語言切換 | 切換相同文章的其他語言版本 | 高 |
| 全站搜尋 | 搜尋文章及軟體 | 高 |
| 文章目錄 | 自動產生標題目錄 | 高 |
| 程式碼區塊 | 語法高亮及複製功能 | 高 |
| RWD | 支援桌面、平板及手機 | 高 |
| SEO | Meta、Canonical、hreflang、Sitemap | 高 |
| RSS | 提供文章訂閱 | 中 |
| Open Graph | 社群分享預覽 | 中 |
| 404 頁面 | 自訂錯誤頁面 | 中 |
| 深色模式 | 明暗主題切換 | 中 |

## 3. 技術架構選擇

| 分類 | 技術 | 用途 |
|---|---|---|
| 前端框架 | Astro | 網站架構及頁面生成 |
| 程式語言 | TypeScript | 型別安全及程式碼維護 |
| UI 樣式 | Tailwind CSS | 頁面樣式及 RWD |
| 內容格式 | Markdown | 文章撰寫 |
| 進階內容 | MDX | 支援互動式教學元件 |
| 內容管理 | Astro Content Collections | 文章資料管理及驗證 |
| 資料驗證 | Zod | 文章欄位及資料結構驗證 |
| 多語系路由 | Astro Native i18n | 多語系網址管理 |
| UI 翻譯 | JSON | 介面文字翻譯 |
| 程式碼高亮 | Shiki | 程式碼語法高亮 |
| 搜尋 | Pagefind | 靜態網站全文搜尋 |
| 版本控制 | Git | 原始碼版本管理 |
| 程式碼託管 | GitHub | 團隊協作及 PR 審核 |
| CI/CD | Cloudflare Workers Builds | 自動建置及部署 |
| 網站託管 | Cloudflare Workers | 網站發布及靜態資產服務 |

## 4. 多語系規格

### 4.1 支援語言

初期規劃：

- 繁體中文：zh-tw
- 英文：en

架構必須允許未來擴充其他語言，不需要重新設計內容系統。

### 4.2 網址規則

所有語言均使用語言前綴。

- `/zh-tw/`
- `/en/`

文章網址：

- `/zh-tw/articles/docker-intro`
- `/en/articles/docker-intro`
- `/ja/articles/docker-intro`

### 4.3 翻譯關聯

每篇文章具有唯一的 `translationKey`，用於關聯不同語言版本。

不同語言的文章獨立維護，允許：

- 不同發布日期。
- 不同文章標題。
- 不同文章內容。
- 不同 URL Slug。
- 不同文章數量。
- 未完成翻譯的文章獨立發布。

### 4.4 SEO 多語系要求

- 每個語言版本必須具有獨立 Canonical。
- 正確設定 HTML lang。
- 設定 hreflang。
- 產生多語系 Sitemap。
- 不存在的翻譯版本不得產生錯誤連結。
- 不應強制依照瀏覽器語言自動轉址。

## 5. 內容管理規格

網站不提供 CMS 或後台管理介面。

所有內容直接透過 Git Repository 管理。

### 5.1 內容類型

| 類型 | 說明 |
|---|---|
| Software | 軟體介紹資料 |
| Article | 教學、心得、技巧及比較文章 |

### 5.2 內容關聯

- 一個軟體可以對應多篇文章。
- 一篇文章可以關聯多個軟體。
- 軟體介紹頁自動列出相關文章。
- 文章頁提供相關軟體資訊。
- 透過唯一識別碼建立跨語言關聯。

### 5.3 內容格式

文章使用 Markdown / MDX。

每篇文章至少應具備：

- title
- description
- pubDate
- author
- category
- tags
- translationKey
- locale
- draft

其他欄位依照內容類型選擇性使用。

## 7. 部署規格

### 7.1 部署架構

GitHub → Cloudflare Workers Builds → Astro Build → Cloudflare Workers

### 7.2 Cloudflare 設定

| 項目 | 設定 |
|---|---|
| Framework | Astro |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Preview command | `npx wrangler preview` |
| Build output | `dist` |
| Root directory | `/` |

### 7.3 環境

- Production：main 分支。
- Preview：Pull Request 或其他開發分支。
- 開發環境：本機執行。

### 7.4 本機指令

| 用途 | 指令 |
|---|---|
| 開發 | `npm run dev` |
| 檢查 | `npm run check` |
| 建置 | `npm run build` |
| 本機預覽 | `npm run preview` |
| 部署 | `npm run deploy` |

## 8. 效能及品質要求

| 項目 | 目標 |
|---|---|
| 頁面生成 | 優先採用 SSG |
| 資料庫 | 不需要 |
| 常駐後端 | 不需要 |
| 圖片 | 優先使用 WebP / AVIF |
| CSS | 最小化及適當拆分 |
| JavaScript | 儘量減少客戶端執行程式碼 |
| 響應式 | 支援手機、平板及桌面 |
| 無障礙 | 遵循 WCAG 2.2 AA 作為目標 |
| SEO | 每個公開頁面具備完整 Metadata |
| 可靠性 | PR 建置檢查及正式部署驗證 |

## 9. 不納入初期開發範圍

為控制開發成本及維護複雜度，初期不實作：

- 使用者註冊及登入。
- 會員系統。
- 文章後台管理。
- 資料庫。
- 使用者留言。
- 使用者收藏。
- 動態個人化推薦。
- 線上付費功能。
- 即時通知系統。

未來有明確需求時再評估加入。

## 10. 開發原則

1. 優先採用官方穩定技術及原生功能。
2. 能使用靜態生成完成的功能，不使用 SSR。
3. 避免不必要的第三方套件。
4. 避免不必要的後端及資料庫。
5. 文章資料與 UI 元件分離。
6. 軟體資料與教學文章分離。
7. 所有語言使用統一的內容結構。
8. 所有重要資料必須具備型別及結構驗證。
9. 所有程式碼及內容均納入 Git 版本控制。
10. 新功能必須考慮效能、成本、安全性及長期維護性。

---

**最終架構定位：**

一個以 Astro 為核心、Markdown 為內容來源、GitHub 為多人協作平台、Cloudflare Workers 為部署平台的多語系軟體介紹與技術教學網站。

不依賴傳統後端，不依賴資料庫，不依賴 CMS，透過 Git 工作流程完成內容維護與網站更新。

# Astro Starter Kit: Minimal

```sh
npm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
