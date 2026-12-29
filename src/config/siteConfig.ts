/**
 * 科目・サイト固有の設定（単一ソース）
 * 新しい科目で使うときは、まずこのファイルを書き換えてください。
 */
export const SITE_CONFIG = {
  appName: '【科目名】 ステップ解法＆試験対策問題集',
  shortName: '試験対策',
  badgeCode: 'EX',
  academicYearLabel: '2026年度 到達度評価試験 対応',
  headerSubtitle: '2026年度 到達度評価試験 対応 ／ オフラインPWA',
  footerTitle: '【科目名】 ステップ解法＆試験対策問題集（2026年度 到達度評価試験対応）',
  /** 科目ごとに一意な英数字プレフィックス（localStorage・PWAイベント衝突防止） */
  storagePrefix: 'study_app_template',
  printTitles: {
    formulaSheet: '【科目名】 全章横断 主要公式・基準値シート',
    stepGuide: '【科目名】 再現性ステップ解法まとめ',
    referenceTables: '【科目名】 頻出数表集（教科書・講義資料準拠）',
  },
} as const;

export const PWA_OFFLINE_READY_EVENT = `${SITE_CONFIG.storagePrefix}-pwa-offline-ready`;
export const REVIEW_MARKS_STORAGE_KEY = `${SITE_CONFIG.storagePrefix}_review_marks_v1`;
export const PRACTICE_MODE_STORAGE_KEY = `${SITE_CONFIG.storagePrefix}_practice_mode_v1`;
