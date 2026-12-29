import type { ChapterId, ChapterMeta } from '../types/content';

/**
 * 全章メタデータ（ナビゲーション・イントロバナー・PCサイドバー／全端末メニュー目次）
 * 章を追加・編集する際は src/types/content.ts の ChapterId と同期させてください。
 */
export const CHAPTERS_META: ChapterMeta[] = [
  {
    id: 'ch1',
    numberLabel: '第1章',
    title: '数値解析・計算演習（準備中）',
    shortTitle: '計算演習',
    badgeBgClass: 'bg-navy-800',
    bannerGradientClass: 'from-navy-900 via-navy-800 to-blue-900',
    accentTextClass: 'text-navy-800',
    softBadgeClass: 'bg-navy-50 text-navy-800 border-navy-200',
    subtitle: '解法フローチャート・計算問題・アルゴリズム演習',
    description:
      '講義資料・過去問の追加後に、再現性ステップ解法フローと計算・シミュレーション演習問題を順次収録します（現在準備中）。',
    toc: {
      manualSectionTitle: 'Section 1：公開状況',
      problemSectionTitle: 'Section 2：問題一覧',
      manualItems: [
        {
          id: 'ch1-coming-soon',
          label: 'コンテンツ準備中',
          shortLabel: '準備中',
        },
      ],
      problemItems: [],
    },
  },
  {
    id: 'ch2',
    numberLabel: '第2章',
    title: '用語・アルゴリズム基礎 一問一答（準備中）',
    shortTitle: '用語・基礎',
    badgeBgClass: 'bg-purple-700',
    bannerGradientClass: 'from-navy-900 via-purple-950 to-slate-900',
    accentTextClass: 'text-purple-800',
    softBadgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
    subtitle: '重要用語・数値計算法の特徴・誤差解析の一問一答',
    description:
      '講義資料の追加後に、演習モード対応の一問一答（語句暗記・基礎計算・表引き）を順次収録します（現在準備中）。',
    toc: {
      manualSectionTitle: 'Section 1：公開状況',
      problemSectionTitle: '収録カード',
      manualItems: [
        {
          id: 'ch2-coming-soon',
          label: 'コンテンツ準備中',
          shortLabel: '準備中',
        },
      ],
      problemItems: [],
    },
  },
];

export function getChapterMeta(id: ChapterId): ChapterMeta {
  return CHAPTERS_META.find((c) => c.id === id) ?? CHAPTERS_META[0];
}
