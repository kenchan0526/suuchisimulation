import type { ReactNode } from 'react';
import { MathTex } from '../components/common/MathTex';

export type ReferenceTableCategoryId = 'basics' | 'materials';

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
    label: '基礎・単位換算（サンプル）',
    badgeBgClass: 'bg-navy-800',
    borderClass: 'border-navy-800',
    accentTextClass: 'text-navy-900',
  },
  {
    id: 'materials',
    label: '係数・材料表（サンプル）',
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
 * 頻出数表データ（サンプル3表）
 * クイック検索用のチップ文字列（ReferenceTablesPage.tsx の QUICK_SEARCH_CHIPS）と合わせて置き換えてください。
 */
export const REFERENCE_TABLES: ReferenceTableDef[] = [
  {
    id: 'ref-sample-1',
    numberCircle: '①',
    category: 'basics',
    title: '【サンプル】設計係数・安全率表',
    sourceBadge: 'テンプレート例',
    keywords: ['係数', '安全率', '条件A', '条件B'],
    headers: [
      { label: '条件区分', align: 'left' },
      { label: <>係数 <MathTex tex="K" /></>, align: 'center' },
      { label: '備考', align: 'left' },
    ],
    rows: [
      {
        cells: ['条件A（標準）', '1.25', '通常環境での設計値'],
        searchText: '条件A 標準 1.25',
      },
      {
        cells: ['条件B（厳しい環境）', '1.80', '衝撃・変動あり'],
        searchText: '条件B 厳しい 1.80 衝撃',
        highlightImportant: true,
      },
    ],
  },
  {
    id: 'ref-sample-2',
    numberCircle: '②',
    category: 'basics',
    title: '【サンプル】SI 接頭辞・単位換算表',
    sourceBadge: '共通基礎',
    keywords: ['SI', '換算', 'MPa', 'kN', 'mm'],
    headers: [
      { label: '接頭辞', align: 'left' },
      { label: '記号', align: 'center' },
      { label: '倍率', align: 'center' },
    ],
    rows: [
      { cells: ['メガ', 'M', <MathTex tex="10^6" />], searchText: 'メガ M 10^6 MPa' },
      { cells: ['キロ', 'k', <MathTex tex="10^3" />], searchText: 'キロ k 10^3 kN' },
      { cells: ['ミリ', 'm', <MathTex tex="10^{-3}" />], searchText: 'ミリ m 10^-3 mm' },
      { cells: ['マイクロ', 'μ', <MathTex tex="10^{-6}" />], searchText: 'マイクロ μ 10^-6 μm' },
    ],
  },
  {
    id: 'ref-sample-3',
    numberCircle: '③',
    category: 'materials',
    title: '【サンプル】材料特性一覧（大規模表レイアウト例）',
    sourceBadge: 'テンプレート例',
    isLargeTable: true,
    keywords: ['材料', 'S45C', 'SS400', 'SUS304', 'ヤング率'],
    leadNotes: (
      <p className="text-xs print:text-[7.2pt] text-slate-600">
        ※<code>isLargeTable: true</code> を設定した表は、A4複数ページにまたがると見出し行が自動繰り返しされます。
      </p>
    ),
    headers: [
      { label: '材料記号', align: 'left' },
      { label: '種類', align: 'left' },
      { label: <>ヤング率 <MathTex tex="E" /> [GPa]</>, align: 'center' },
      { label: '備考', align: 'left' },
    ],
    rows: [
      { cells: ['SS400', '一般構造用圧延鋼材', '206', 'サンプル値'], searchText: 'SS400 鋼 206' },
      { cells: ['S45C', '機械構造用炭素鋼', '205', 'サンプル値'], searchText: 'S45C 炭素鋼 205' },
      { cells: ['SUS304', 'ステンレス鋼', '193', 'サンプル値'], searchText: 'SUS304 ステンレス 193' },
    ],
  },
];
