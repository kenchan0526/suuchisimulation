import type { ReactNode } from 'react';
import { MathTex } from '../components/common/MathTex';

export interface StepGuideStep {
  stepLabel: string;
  title: string;
  inputsAndRefs: ReactNode;
  formulas?: ReactNode;
  output: ReactNode;
  caution?: ReactNode;
}

export interface StepGuideMiniTable {
  title: string;
  caption?: string;
  headers: ReactNode[];
  rows: ReactNode[][];
}

export interface StepGuideField {
  id: string;
  circleNumber: string;
  shortLabel: string;
  title: string;
  badgeBgClass: string;
  borderClass: string;
  softBgClass: string;
  accentTextClass: string;
  applicableScenes: ReactNode;
  references: string[];
  symbolNote?: ReactNode;
  steps: StepGuideStep[];
  miniTables?: StepGuideMiniTable[];
}

/**
 * 再現性ステップ解法まとめ（サンプル2分野）
 * 実際の科目では PROMPTS.md を使って全分野のデータをここへ差し込んでください。
 * すべての数式は <MathTex /> で描画（生テキスト数式不使用）。
 */
export const STEP_GUIDE_FIELDS: StepGuideField[] = [
  {
    id: 'sg-1',
    circleNumber: '①',
    shortLabel: '基礎計算（例）',
    title: '【サンプル】基本計算の再現手順',
    badgeBgClass: 'bg-navy-800',
    borderClass: 'border-navy-800',
    softBgClass: 'bg-slate-50',
    accentTextClass: 'text-navy-900',
    applicableScenes: '既知の荷重・寸法から応力・係数・安全率を求める基本問題。',
    references: ['教科書 第1章', '講義スライド 第1回'],
    symbolNote: (
      <>
        記号整理：荷重は <MathTex tex="F\,\text{[N]}" />、応力は{' '}
        <MathTex tex="\sigma\,\text{[MPa]}" />。同じ文字が複数用途に出る場合は必ず添字を付けて区別する。
      </>
    ),
    steps: [
      {
        stepLabel: 'STEP 1',
        title: '既知値の抽出と SI 単位への統一',
        inputsAndRefs: (
          <>
            問題文の荷重・寸法・係数をすべて書き出し、単位を{' '}
            <code>N / mm / MPa</code>（または <code>N / m / Pa</code>）へ統一する。
          </>
        ),
        output: (
          <>
            SI 統一済みの既知値リスト（例：<MathTex tex="F = 10{,}000\,\text{N}" />）。
          </>
        ),
      },
      {
        stepLabel: 'STEP 2',
        title: '公式代入と検算',
        inputsAndRefs: 'STEP 1 の数値および講義で指定された係数を代入する。',
        formulas: <MathTex tex="\sigma = \frac{F}{A}\,\text{[MPa]}" display />,
        output: (
          <>
            算出値と単位（<MathTex tex="\sigma\,\text{[MPa]}" />）。
          </>
        ),
        caution: '直径と半径の取り違え、単位接頭辞（k, M, m, μ）の桁ズレを最後に必ず検算する。',
      },
    ],
    miniTables: [
      {
        title: '早見ミニ表①｜よく使う SI 接頭辞',
        headers: ['接頭辞', '記号', '倍率'],
        rows: [
          ['メガ', 'M', <MathTex tex="10^6" />],
          ['キロ', 'k', <MathTex tex="10^3" />],
          ['ミリ', 'm', <MathTex tex="10^{-3}" />],
          ['マイクロ', 'μ', <MathTex tex="10^{-6}" />],
        ],
      },
    ],
  },
  {
    id: 'sg-2',
    circleNumber: '②',
    shortLabel: '条件分岐（例）',
    title: '【サンプル】条件分岐・表引き手順',
    badgeBgClass: 'bg-indigo-700',
    borderClass: 'border-indigo-700',
    softBgClass: 'bg-indigo-50/40',
    accentTextClass: 'text-indigo-950',
    applicableScenes: '数表の読み取り・線形内挿・閾値による分岐を伴う問題。',
    references: ['頻出表サンプル ①', '講義配布資料'],
    steps: [
      {
        stepLabel: 'STEP 1',
        title: 'パラメータ算出と数表検索',
        inputsAndRefs: '「頻出表」タブの検索バーで該当条件を引く。',
        formulas: (
          <MathTex
            tex="y = y_1 + \frac{x - x_1}{x_2 - x_1}(y_2 - y_1)\;\text{（線形内挿）}"
            display
          />
        ),
        output: '補間済みの係数・判定結果。',
        caution: '境界値（< と ≦ の違い）を問題文で必ず確認する。',
      },
    ],
  },
];
