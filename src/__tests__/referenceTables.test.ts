import { describe, expect, it } from 'vitest';
import {
  filterReferenceTable,
  REFERENCE_TABLES,
  type ReferenceTableDef,
} from '../data/referenceTablesData';
import referenceTablesRaw from '../data/referenceTablesData.tsx?raw';

describe('頻出表データ整合性・検索検証', () => {
  it('ID重複がなく、登録された各表にヘッダーとデータ行が存在する', () => {
    const ids = new Set<string>();
    for (const table of REFERENCE_TABLES) {
      expect(ids.has(table.id)).toBe(false);
      ids.add(table.id);
      expect(table.headers.length).toBeGreaterThan(0);
      expect(table.rows.length).toBeGreaterThan(0);
    }
  });

  it('filterReferenceTable がキーワードに一致する行を絞り込む', () => {
    const fixture: ReferenceTableDef = {
      id: 'fixture-table',
      numberCircle: '①',
      category: 'basics',
      title: 'テスト用数表',
      sourceBadge: 'テスト',
      keywords: ['誤差', '丸め'],
      headers: [{ label: '項目' }, { label: '説明' }],
      rows: [
        { cells: ['丸め誤差', '桁落ち'], searchText: '丸め誤差 桁落ち' },
        { cells: ['打切り誤差', 'テイラー展開'], searchText: '打切り誤差 テイラー展開' },
      ],
    };
    expect(filterReferenceTable(fixture, '丸め').matchedRowIndices).toEqual([0]);
    expect(filterReferenceTable(fixture, '打切り').matchedRowIndices).toEqual([
      1,
    ]);
  });

  it('referenceTablesData.tsx に未変換の生テキスト数式（ドル記法）が残っていない', () => {
    const matches = referenceTablesRaw.match(/\$(?!\{)[^$\n]+\$/g) ?? [];
    expect(matches).toEqual([]);
  });
});
