import type { GlossaryItem } from '../types/content';
import { MathTex } from '../components/common/MathTex';

export const CH2_GLOSSARY_ITEMS: GlossaryItem[] = [
  {
    id: 'g2-1',
    code: '[2-1]',
    unitTag: '基礎用語',
    itemKind: 'glossary',
    question: 'SI単位系で応力・圧力を表す単位とその定義を答えよ。',
    answer: (
      <>
        <strong>Pa（パスカル）</strong>：<MathTex tex="1\,\text{Pa} = 1\,\text{N/m}^2" />
      </>
    ),
    keywords: ['Pa', 'N/m²', 'MPa'],
    explanation: (
      <>
        機械工学では <MathTex tex="1\,\text{MPa} = 10^6\,\text{Pa} = 1\,\text{N/mm}^2" />{' '}
        を頻用します。
      </>
    ),
    sourceRef: 'テンプレートサンプル（第1回講義）',
  },
  {
    id: 'g2-2',
    code: '[2-2]',
    unitTag: '単位換算',
    itemKind: 'calculation',
    question: (
      <>
        <MathTex tex="3.5\,\text{kN}" /> を N、<MathTex tex="25\,\text{mm}" /> を m に換算せよ。
      </>
    ),
    answer: (
      <MathTex tex="3500\,\text{N},\qquad 0.025\,\text{m}" />
    ),
    explanation: '代入前に SI 単位へ統一する習慣を付けましょう。',
    sourceRef: 'テンプレートサンプル',
  },
  {
    id: 'g2-3',
    code: '[2-3]',
    unitTag: '数表参照',
    itemKind: 'table',
    question: '右上の「頻出表」タブから条件 A の係数を読み取れ（サンプル）。',
    answer: '係数 = 1.25（サンプル値）',
    explanation: '表引き問題は頻出表タブのクイック検索を使うと素早く確認できます。',
    sourceRef: '頻出表サンプル ①',
  },
];
