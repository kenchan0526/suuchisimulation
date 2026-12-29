# 試験対策 Webアプリ 汎用テンプレート（study-app-template）

大学の計算・設計・暗記系科目の試験対策アプリを、短時間かつ高品質に量産するためのテンプレートリポジトリです。  
オフライン完全対応 PWA・KaTeX 数式描画・演習モード・A4 印刷最適化・iOS PWA 印刷ガイド・バージョン履歴管理・Vitest 自動検証を標準搭載しています。

## 主な機能

- **オフライン完全対応 PWA：** `vite-plugin-pwa` + ローカル同梱 KaTeX（`woff2` のみプリキャッシュ）
- **演習モード：** 解答・ステップ解説・キーワードをぼかし表示（タップ / Enter で個別開示、スクリーンリーダー配慮）
- **復習リスト＆インクリメンタル検索：** `localStorage` 保存の苦手マーク管理＋全章横断検索
- **4つの横断ビュー：** 復習リスト ／ 公式シート ／ 再現性ステップ解法 ／ 頻出表（検索・ハイライト・先頭列固定）
- **A4 印刷最適化：** 章ごと／分野ごと改ページ、大規模表の見出し行自動繰り返し、iOS ホーム画面 PWA 向け Safari 印刷 URL 連携ガイド
- **全端末ハンバーガーメニュー＆変更履歴モーダル：** どの画面幅・スクロール位置からでも目次・ツール・更新履歴へアクセス可能
- **自動品質ガード（Vitest）：** バージョン履歴一致、検索カタログ整合性、生テキスト数式混入チェック、印刷 URL テスト

## 新しい科目で使う最短手順

> **📄 手順マニュアル PDF：** GitHub テンプレート方式（パターンA）の詳細手順は **`MANUAL.pdf`**（編集用ソース：[`docs/manual.html`](docs/manual.html)）に A4 全 5 ページでまとめています。

1. **リポジトリを複製する**
   - GitHub 上でこのリポジトリを「Template repository」に設定し、`Use this template` で新科目用リポジトリを作成（またはフォルダを別名コピー）。
2. **依存関係を入れて動作確認**
   ```bash
   npm install
   npm run dev
   ```
3. **科目設定を1ファイルで書き換える**
   - `src/config/siteConfig.ts` の科目名・略称バッジ・`storagePrefix`（科目ごとに一意な英数字）・印刷タイトルを更新。
   - `index.html` の `<title>` / `apple-mobile-web-app-title` と `vite.config.ts` の `manifest` を更新。
   - `public/icon.svg`（および `pwa-192x192.png` / `pwa-512x512.png` / `apple-touch-icon.png`）を科目向けに差し替え。
4. **教材データを流し込む**
   - **`PROMPTS.md`** のコピペ用プロンプト（プロンプト 0 の Gemini 用原稿作成プロンプト〜プロンプト 5）を使って、講義資料・過去問から各章データ・公式シート・ステップ解法・頻出表を生成します。
   - 元の PDF・画像・数表資料は `_materials/` に配置すると、Git に含めずに AI エージェントへ直接参照させられます（`.gitignore` 済み）。
5. **検証してデプロイ**
   ```bash
   npm run lint
   npm run test
   npm run build
   ```
   GitHub へ push し、Vercel 等の静的ホスティングで公開してください。

## ディレクトリ構成

```text
src/
├── config/siteConfig.ts        # 科目名・略称・storagePrefix・印刷タイトル（単一ソース）
├── types/content.ts            # 章ID・問題・語句・フローチャート等の型定義
├── chapters/                   # 章ビュー（React.lazy で遅延ロード）
├── data/                       # 章別データ・目次メタ・検索カタログ・変更履歴・ステップ解法・頻出表
├── components/
│   ├── common/                 # ProblemCard, GlossaryCard, PatternTable, StepGuidePage, ReferenceTablesPage 等
│   ├── layout/                 # Header, Sidebar, SearchBox, ChapterNavFooter
│   └── views/                  # FormulaSheetView, ReviewListView
├── context/                    # PracticeModeContext, ReviewMarkContext
├── utils/printHelper.ts        # iOS PWA 判定・印刷URL生成/解析
└── __tests__/                  # Vitest 自動テスト
```

## 開発コマンド

- `npm run dev`：開発サーバー起動
- `npm run lint`：ESLint チェック
- `npm run test`：Vitest 自動テスト実行
- `npm run build`：TypeScript 型チェック＋本番ビルド＋PWA 生成
- `npm run preview`：ビルド成果物のプレビュー
