import type { ReactNode } from 'react';

export type ReferenceTableCategoryId = 'basics' | 'methods';

export interface ReferenceTableCategoryMeta {
  id: ReferenceTableCategoryId;
  label: string;
  badgeBgClass: string;
  borderClass: string;
  accentTextClass: string;
}

export const REFERENCE_TABLE_CATEGORIES: ReferenceTableCategoryMeta[] = [
  {
    id: 'basics',
    label: '基礎・誤差・単位',
    badgeBgClass: 'bg-navy-800',
    borderClass: 'border-navy-800',
    accentTextClass: 'text-navy-900',
  },
  {
    id: 'methods',
    label: '数値計算法・係数表',
    badgeBgClass: 'bg-emerald-700',
    borderClass: 'border-emerald-700',
    accentTextClass: 'text-emerald-950',
  },
];

export interface ReferenceTableHeader {
  label: ReactNode;
  align?: 'left' | 'center' | 'right';
}

export interface ReferenceTableRow {
  cells: (string | ReactNode)[];
  searchText: string;
  highlightImportant?: boolean;
}

export interface ReferenceTableDef {
  id: string;
  numberCircle: string;
  category: ReferenceTableCategoryId;
  title: string;
  sourceBadge: string;
  isLargeTable?: boolean;
  leadNotes?: ReactNode;
  headers: ReferenceTableHeader[];
  rows: ReferenceTableRow[];
  footerNotes?: ReactNode;
  keywords: string[];
}

export function normalizeTableQuery(input: string): string {
  return input
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[−ー―]/g, '-')
    .replace(/[＝]/g, '=')
    .replace(/\s+/g, ' ')
    .trim();
}

function compactText(text: string): string {
  return normalizeTableQuery(text).replace(/[\s.]/g, '');
}

export function matchesTableQuery(haystack: string, rawQuery: string): boolean {
  const q = normalizeTableQuery(rawQuery);
  if (!q) return true;
  if (normalizeTableQuery(haystack).includes(q)) return true;
  const qCompact = compactText(q);
  if (!qCompact) return true;
  return compactText(haystack).includes(qCompact);
}

export function filterReferenceTable(
  table: ReferenceTableDef,
  rawQuery: string
): { matchedTable: boolean; matchedRowIndices: number[] } {
  const q = normalizeTableQuery(rawQuery);
  if (!q) {
    return {
      matchedTable: true,
      matchedRowIndices: table.rows.map((_, idx) => idx),
    };
  }

  const matchedRowIndices: number[] = [];
  table.rows.forEach((row, idx) => {
    if (matchesTableQuery(row.searchText, q)) {
      matchedRowIndices.push(idx);
    }
  });

  if (matchedRowIndices.length > 0) {
    return { matchedTable: true, matchedRowIndices };
  }

  const metaHaystack = [table.title, table.sourceBadge, ...table.keywords].join(
    ' '
  );
  if (matchesTableQuery(metaHaystack, q)) {
    return {
      matchedTable: true,
      matchedRowIndices: table.rows.map((_, idx) => idx),
    };
  }

  return { matchedTable: false, matchedRowIndices: [] };
}

/**
 * 頻出数表データ（数値シミュレーション）
 * 講義資料・過去問を _materials/ へ配置後に順次追加します。
 */
export const REFERENCE_TABLES: ReferenceTableDef[] = [];
