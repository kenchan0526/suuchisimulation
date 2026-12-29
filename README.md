# 数値シミュレーション ステップ解法＆試験対策問題集（suuchisimulation）

数値シミュレーションの試験対策向け Web アプリです。  
オフライン完全対応 PWA・KaTeX 数式描画・演習モード・A4 印刷最適化・iOS PWA 印刷ガイド・バージョン履歴管理・Vitest 自動検証を備えています。

> **現在のステータス：** 骨格・専用アイコン・各ビューの準備中表示を構築済みです。講義資料・過去問が `_materials/` に追加され次第、各章の問題・公式シート・再現性ステップ解法・頻出表を順次実装します。

## 主な機能

- **オフライン完全対応 PWA：** `vite-plugin-pwa` + ローカル同梱 KaTeX（`woff2` のみプリキャッシュ）
- **演習モード：** 解答・ステップ解説・キーワードをぼかし表示（タップ / Enter で個別開示、スクリーンリーダー配慮）
- **復習リスト＆インクリメンタル検索：** `localStorage` 保存の苦手マーク管理＋全章横断検索
- **4つの横断ビュー：** 復習リスト ／ 公式シート ／ 再現性ステップ解法 ／ 頻出表（検索・ハイライト・先頭列固定）
- **A4 印刷最適化：** 章ごと／分野ごと改ページ、大規模表の見出し行自動繰り返し、iOS ホーム画面 PWA 向け Safari 印刷 URL 連携ガイド
- **全端末ハンバーガーメニュー＆変更履歴モーダル：** どの画面幅・スクロール位置からでも目次・ツール・更新履歴へアクセス可能
- **自動品質ガード（Vitest）：** バージョン履歴一致、検索カタログ整合性、生テキスト数式混入チェック、印刷 URL テスト

## 教材を追加する手順

1. 講義資料・配布 PDF・画像・過去問をプロジェクト直下の `_materials/` フォルダへ配置します（`.gitignore` 済みのため Git には含まれません）。
2. `PROMPTS.md` の手順または AI エージェントへの指示で、各章データ（`src/data/chapter*.tsx`）・公式シート・ステップ解法・頻出表を投入します。
3. 以下の検証コマンドをすべて通したうえでコミット・プッシュします。

```bash
npm run lint
npm run test
npm run build
```

## ディレクトリ構成

```text
src/
├── config/siteConfig.ts        # 科目名・略称・storagePrefix・印刷タイトル（単一ソース）
├── types/content.ts            # 章ID・問題・語句・フローチャート等の型定義
├── chapters/                   # 章ビュー（React.lazy で遅延ロード）
├── data/                       # 章別データ・目次メタ・検索カタログ・変更履歴・ステップ解法・頻出表
├── components/
│   ├── common/                 # ComingSoonCard, ProblemCard, GlossaryCard, StepGuidePage, ReferenceTablesPage 等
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
