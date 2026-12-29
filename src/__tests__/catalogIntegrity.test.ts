import { describe, expect, it } from 'vitest';
import { CHAPTERS_META } from '../data/chaptersMeta';
import { SEARCH_CATALOG, searchCatalog } from '../data/searchIndex';

describe('目次・検索カタログ整合性', () => {
  it('CHAPTERS_META と SEARCH_CATALOG の ID が重複なく整合している', () => {
    const catalogIds = SEARCH_CATALOG.map((e) => e.id);
    expect(new Set(catalogIds).size).toBe(catalogIds.length);

    const catalogIdSet = new Set(catalogIds);
    for (const ch of CHAPTERS_META) {
      for (const item of [...ch.toc.manualItems, ...ch.toc.problemItems]) {
        expect(catalogIdSet.has(item.id)).toBe(true);
      }
    }
  });

  it('searchCatalog がキーワードで該当項目を返す', () => {
    expect(searchCatalog('準備中').some((e) => e.id === 'ch1-coming-soon')).toBe(
      true
    );
    expect(searchCatalog('第1章').some((e) => e.id === 'ch1-coming-soon')).toBe(
      true
    );
  });
});
