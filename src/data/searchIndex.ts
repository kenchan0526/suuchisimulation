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
        tags: ['準備中'],
        keywords: [ch.title, item.label, item.shortLabel, '数値シミュレーション'],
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
