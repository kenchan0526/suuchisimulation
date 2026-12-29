import type { SearchCatalogEntry } from '../types/content';
import { CHAPTERS_META } from './chaptersMeta';

function buildManualEntries(): SearchCatalogEntry[] {
  const entries: SearchCatalogEntry[] = [];
  for (const ch of CHAPTERS_META) {
    for (const item of ch.toc.manualItems) {
      entries.push({
        id: item.id,
        chapterId: ch.id,
        chapterLabel: ch.numberLabel,
        chapterShortTitle: ch.shortTitle ?? ch.title,
        badgeBgClass: ch.badgeBgClass,
        numberLabel: item.shortLabel,
        title: item.label,
        kind: 'manual',
        tags: ['解法マニュアル'],
        keywords: [ch.title, item.label, item.shortLabel],
        isReviewable: false,
      });
    }
  }
  return entries;
}

/**
 * 全章横断インクリメンタル検索 ＆ 復習リスト用カタログ
 * 問題・語句を追加したら、必ずここにもエントリを追加してください。
 */
export const SEARCH_CATALOG: SearchCatalogEntry[] = [
  ...buildManualEntries(),
  {
    id: 'q1-1',
    chapterId: 'ch1',
    chapterLabel: '第1章',
    chapterShortTitle: '計算サンプル',
    badgeBgClass: 'bg-navy-800',
    numberLabel: '問1-1',
    title: '基本的な計算手順（図解付きサンプル）',
    kind: 'problem',
    tags: ['基本計算', 'SVG図解'],
    keywords: ['応力', '荷重', '断面積', 'サンプル', 'MPa'],
    isReviewable: true,
  },
  {
    id: 'q1-2',
    chapterId: 'ch1',
    chapterLabel: '第1章',
    chapterShortTitle: '計算サンプル',
    badgeBgClass: 'bg-navy-800',
    numberLabel: '問1-2',
    title: '条件分岐・2パターン並記サンプル（偶奇パターン）',
    kind: 'problem',
    tags: ['分岐例', '2パターン'],
    keywords: ['偶奇', '安全率', 'PatternTable', '学籍番号'],
    isReviewable: true,
  },
  {
    id: 'g2-1',
    chapterId: 'ch2',
    chapterLabel: '第2章',
    chapterShortTitle: '語句サンプル',
    badgeBgClass: 'bg-purple-700',
    numberLabel: '[2-1]',
    title: '重要用語の定義（暗記サンプル）',
    kind: 'glossary',
    tags: ['語句暗記'],
    keywords: ['定義', '用語', '暗記'],
    isReviewable: true,
  },
  {
    id: 'g2-2',
    chapterId: 'ch2',
    chapterLabel: '第2章',
    chapterShortTitle: '語句サンプル',
    badgeBgClass: 'bg-purple-700',
    numberLabel: '[2-2]',
    title: '単位換算・基礎計算（計算サンプル）',
    kind: 'glossary',
    tags: ['基礎計算'],
    keywords: ['SI単位', '換算', 'MPa', 'Pa'],
    isReviewable: true,
  },
  {
    id: 'g2-3',
    chapterId: 'ch2',
    chapterLabel: '第2章',
    chapterShortTitle: '語句サンプル',
    badgeBgClass: 'bg-purple-700',
    numberLabel: '[2-3]',
    title: '数表の読み取り（表引きサンプル）',
    kind: 'glossary',
    tags: ['表引き'],
    keywords: ['数表', '係数', '安全率'],
    isReviewable: true,
  },
];

export function findCatalogEntryById(
  id: string
): SearchCatalogEntry | undefined {
  return SEARCH_CATALOG.find((entry) => entry.id === id);
}

export function getReviewableEntriesByIds(ids: string[]): SearchCatalogEntry[] {
  const byId = new Map(
    SEARCH_CATALOG.filter((e) => e.isReviewable).map((e) => [e.id, e])
  );
  const result: SearchCatalogEntry[] = [];
  for (const id of ids) {
    const found = byId.get(id);
    if (found) result.push(found);
  }
  return result;
}

export function normalizeSearchText(raw: string): string {
  return raw.normalize('NFKC').toLowerCase().trim();
}

export function searchCatalog(
  rawQuery: string,
  limit = 20
): SearchCatalogEntry[] {
  const normalized = normalizeSearchText(rawQuery);
  if (!normalized) return [];

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const scored: { entry: SearchCatalogEntry; score: number }[] = [];

  for (const entry of SEARCH_CATALOG) {
    const numLower = entry.numberLabel.normalize('NFKC').toLowerCase();
    const titleLower = entry.title.normalize('NFKC').toLowerCase();
    const haystack = [
      numLower,
      titleLower,
      entry.chapterLabel,
      entry.chapterShortTitle,
      ...entry.tags,
      ...entry.keywords,
    ]
      .join(' ')
      .normalize('NFKC')
      .toLowerCase();

    if (!tokens.every((t) => haystack.includes(t))) continue;

    let score = 0;
    if (numLower === normalized) score += 100;
    else if (numLower.includes(normalized)) score += 60;
    if (titleLower.includes(normalized)) score += 40;
    if (entry.isReviewable) score += 5;

    scored.push({ entry, score });
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.entry);
}
