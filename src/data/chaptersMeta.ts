import type { ChapterId, ChapterMeta } from '../types/content';

/**
 * 全章メタデータ（ナビゲーション・イントロバナー・PCサイドバー／全端末メニュー目次）
 * 章を追加・編集する際は src/types/content.ts の ChapterId と同期させてください。
 */
export const CHAPTERS_META: ChapterMeta[] = [
  {
    id: 'ch1',
    numberLabel: '第1章',
    title: '計算・設計問題（サンプル章）',
    shortTitle: '計算サンプル',
    badgeBgClass: 'bg-navy-800',
    bannerGradientClass: 'from-navy-900 via-navy-800 to-blue-900',
    accentTextClass: 'text-navy-800',
    softBadgeClass: 'bg-navy-50 text-navy-800 border-navy-200',
    subtitle: '解法フローチャート・SVG図解・全パターン並記の例',
    description:
      'StepFlowchart、ProblemCard、ScrollableSvgBox（スマホ横スクロール対応SVG）、PatternTable（偶奇分岐サンプル）の実装例です。PROMPTS.md を使って実際の科目データに置き換えてください。',
    toc: {
      manualSectionTitle: 'Section 1：解法マニュアル',
      problemSectionTitle: 'Section 2：演習問題',
      manualItems: [
        {
          id: 'ch1-flow',
          label: '再現性ステップ解法フロー',
          shortLabel: '解法フロー',
        },
      ],
      problemItems: [
        {
          id: 'q1-1',
          numberLabel: '問1-1',
          title: '基本的な計算手順（図解付き）',
          typeBadge: '基本計算',
        },
        {
          id: 'q1-2',
          numberLabel: '問1-2',
          title: '条件分岐・2パターン並記サンプル',
          typeBadge: '分岐例',
        },
      ],
    },
  },
  {
    id: 'ch2',
    numberLabel: '第2章',
    title: '語句・基礎計算 一問一答（サンプル章）',
    shortTitle: '語句サンプル',
    badgeBgClass: 'bg-purple-700',
    bannerGradientClass: 'from-navy-900 via-purple-950 to-slate-900',
    accentTextClass: 'text-purple-800',
    softBadgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
    subtitle: '語句暗記・基礎計算・表引きの3種カード例',
    description:
      'GlossaryCard の itemKind（glossary / calculation / table）を使った一問一答のサンプル章です。演習モードON時は解答とキーワードチップがぼかされます。',
    toc: {
      manualSectionTitle: 'Section 1：語句・基礎計算',
      problemSectionTitle: '収録カード',
      manualItems: [
        {
          id: 'ch2-guide',
          label: 'この章の使い方',
          shortLabel: '使い方',
        },
      ],
      problemItems: [
        {
          id: 'g2-1',
          numberLabel: '[2-1]',
          title: '重要用語の定義（暗記サンプル）',
          typeBadge: '語句暗記',
        },
        {
          id: 'g2-2',
          numberLabel: '[2-2]',
          title: '単位換算・基礎計算（計算サンプル）',
          typeBadge: '基礎計算',
        },
        {
          id: 'g2-3',
          numberLabel: '[2-3]',
          title: '数表の読み取り（表引きサンプル）',
          typeBadge: '表引き',
        },
      ],
    },
  },
];

export function getChapterMeta(id: ChapterId): ChapterMeta {
  return CHAPTERS_META.find((c) => c.id === id) ?? CHAPTERS_META[0];
}
