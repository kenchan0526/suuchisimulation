export type ChangeCategory = 'feature' | 'improve' | 'fix';

export interface ChangelogChangeItem {
  category: ChangeCategory;
  text: string;
}

export interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  changes: ChangelogChangeItem[];
}

/**
 * バージョン変更履歴（最新順）
 * 各種修正時は必ず package.json（および package-lock.json）の version 更新とセットで先頭に追加すること。
 * 先頭エントリの version と package.json の一致は src/__tests__/changelog.test.ts で自動検証される。
 */
export const CHANGELOG: ChangelogEntry[] = [
  {
    version: '1.0.2',
    date: '2026-12-29',
    title: 'GitHubテンプレート運用マニュアルPDFを追加',
    changes: [
      {
        category: 'feature',
        text: 'パターンA（GitHub Template方式）専用の作成・公開マニュアル MANUAL.pdf（全5ページ・A4印刷対応）および編集用ソース docs/manual.html を追加',
      },
      {
        category: 'improve',
        text: 'README.md に MANUAL.pdf / docs/manual.html の案内を追記',
      },
    ],
  },
  {
    version: '1.0.1',
    date: '2026-12-29',
    title: 'Gemini用原稿作成プロンプトと_materials除外設定を追加',
    changes: [
      {
        category: 'improve',
        text: 'PROMPTS.md に Gemini 用の教材原稿（Markdown）作成プロンプト（プロンプト 0）とハイブリッド運用手順を追記',
      },
      {
        category: 'improve',
        text: '.gitignore にローカル資料用フォルダ _materials/ を追加し、README.md にも利用案内を追記',
      },
    ],
  },
  {
    version: '1.0.0',
    date: '2026-12-29',
    title: '初回リリース（テンプレート初期構築）',
    changes: [
      {
        category: 'feature',
        text: 'サンプル2章（計算・図解・条件分岐・一問一答）、演習モード、復習リスト、インクリメンタル検索を収録',
      },
      {
        category: 'feature',
        text: '全章公式シート、再現性ステップ解法まとめ、頻出表（検索・ハイライト・先頭列固定・A4印刷・iOS PWAガイド対応）を標準搭載',
      },
    ],
  },
];
