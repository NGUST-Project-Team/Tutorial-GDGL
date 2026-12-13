import type { Locale } from './config';

export const articleCategories = ['getting-started', 'installation', 'usage', 'advanced'] as const;

export type ArticleCategory = (typeof articleCategories)[number];

export const softwareCategories = ['core', 'extension'] as const;

export type SoftwareCategory = (typeof softwareCategories)[number];

type LocalizedText = Record<Locale, string>;

interface CategoryMeta {
  label: LocalizedText;
  description: LocalizedText;
}

export const articleCategoryMeta: Record<ArticleCategory, CategoryMeta> = {
  'getting-started': {
    label: { 'zh-tw': '入門', en: 'Getting started' },
    description: {
      'zh-tw': '認識 GDGL 的設計理念、架構與適用情境。',
      en: 'Learn what GDGL is, how it is designed, and where it fits.',
    },
  },
  installation: {
    label: { 'zh-tw': '安裝設定', en: 'Installation' },
    description: {
      'zh-tw': '環境需求、套件安裝與第一個執行環境。',
      en: 'Requirements, package installation, and your first runtime.',
    },
  },
  usage: {
    label: { 'zh-tw': '操作教學', en: 'Usage' },
    description: {
      'zh-tw': '角色、對話、場景、圖片與分支的實際寫法。',
      en: 'Characters, dialogue, scenes, images, and branching in practice.',
    },
  },
  advanced: {
    label: { 'zh-tw': '進階整合', en: 'Advanced' },
    description: {
      'zh-tw': '自訂指令集、Godot 整合與延伸應用。',
      en: 'Custom command sets, Godot integration, and extensions.',
    },
  },
};

export const softwareCategoryMeta: Record<SoftwareCategory, CategoryMeta> = {
  core: {
    label: { 'zh-tw': '核心模組', en: 'Core module' },
    description: {
      'zh-tw': '腳本語言與執行環境的基礎。',
      en: 'The foundation of the script language and runtime.',
    },
  },
  extension: {
    label: { 'zh-tw': '擴充模組', en: 'Extension module' },
    description: {
      'zh-tw': '銜接 Runtime 與實際遊戲邏輯的指令層。',
      en: 'The command layer between the runtime and your game.',
    },
  },
};

const tagLabels: Record<string, LocalizedText> = {
  galgame: { 'zh-tw': 'GalGame', en: 'GalGame' },
  dotnet: { 'zh-tw': '.NET', en: '.NET' },
  csharp: { 'zh-tw': 'C#', en: 'C#' },
  godot: { 'zh-tw': 'Godot', en: 'Godot' },
  nuget: { 'zh-tw': 'NuGet', en: 'NuGet' },
  overview: { 'zh-tw': '概觀', en: 'Overview' },
  architecture: { 'zh-tw': '架構', en: 'Architecture' },
  syntax: { 'zh-tw': '語法', en: 'Syntax' },
  script: { 'zh-tw': '腳本', en: 'Script' },
  quickstart: { 'zh-tw': '快速開始', en: 'Quick start' },
  character: { 'zh-tw': '角色', en: 'Character' },
  dialogue: { 'zh-tw': '對話', en: 'Dialogue' },
  image: { 'zh-tw': '圖片', en: 'Image' },
  scene: { 'zh-tw': '場景', en: 'Scene' },
  textbar: { 'zh-tw': '文字列', en: 'Text bar' },
  branch: { 'zh-tw': '分支', en: 'Branch' },
  choose: { 'zh-tw': '選擇', en: 'Choice' },
  part: { 'zh-tw': '段落', en: 'Part' },
  registry: { 'zh-tw': '註冊表', en: 'Registry' },
  extensibility: { 'zh-tw': '擴充性', en: 'Extensibility' },
  runtime: { 'zh-tw': '執行環境', en: 'Runtime' },
  interpreter: { 'zh-tw': '直譯器', en: 'Interpreter' },
  parser: { 'zh-tw': '剖析器', en: 'Parser' },
  lexer: { 'zh-tw': '詞法分析', en: 'Lexer' },
  integration: { 'zh-tw': '整合', en: 'Integration' },
  cli: { 'zh-tw': '命令列', en: 'CLI' },
  testing: { 'zh-tw': '測試', en: 'Testing' },
  state: { 'zh-tw': '狀態機', en: 'State machine' },
};

export function categoryLabel(locale: Locale, category: ArticleCategory): string {
  return articleCategoryMeta[category].label[locale];
}

export function categoryDescription(locale: Locale, category: ArticleCategory): string {
  return articleCategoryMeta[category].description[locale];
}

export function softwareCategoryLabel(locale: Locale, category: SoftwareCategory): string {
  return softwareCategoryMeta[category].label[locale];
}

export function tagLabel(locale: Locale, tag: string): string {
  return tagLabels[tag]?.[locale] ?? tag;
}

export function categoryHref(locale: Locale, category: ArticleCategory): string {
  return `/${locale}/categories/${category}/`;
}

export function tagHref(locale: Locale, tag: string): string {
  return `/${locale}/tags/${encodeURIComponent(tag)}/`;
}
