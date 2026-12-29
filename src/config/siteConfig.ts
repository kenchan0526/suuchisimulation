/**
 * 科目・サイト固有の設定（単一ソース）
 */
export const SITE_CONFIG = {
  appName: '数値シミュレーション ステップ解法＆試験対策問題集',
  shortName: '数値シミュ',
  badgeCode: 'NS',
  academicYearLabel: '2026年度 到達度評価試験 対応',
  headerSubtitle: '2026年度 到達度評価試験 対応 ／ オフラインPWA',
  footerTitle:
    '数値シミュレーション ステップ解法＆試験対策問題集（2026年度 到達度評価試験対応）',
  /** 科目ごとに一意な英数字プレフィックス（localStorage・PWAイベント衝突防止） */
  storagePrefix: 'suuchisimulation_2026',
  printTitles: {
    formulaSheet: '数値シミュレーション 全章横断 主要公式・基準値シート',
    stepGuide: '数値シミュレーション 再現性ステップ解法まとめ',
    referenceTables: '数値シミュレーション 頻出数表集（教科書・講義資料準拠）',
  },
} as const;

export const PWA_OFFLINE_READY_EVENT = `${SITE_CONFIG.storagePrefix}-pwa-offline-ready`;
export const REVIEW_MARKS_STORAGE_KEY = `${SITE_CONFIG.storagePrefix}_review_marks_v1`;
export const PRACTICE_MODE_STORAGE_KEY = `${SITE_CONFIG.storagePrefix}_practice_mode_v1`;
