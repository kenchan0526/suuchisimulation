import type { FlowchartStep, ProblemItem } from '../types/content';
import { MathTex } from '../components/common/MathTex';
import { PatternTable } from '../components/common/PatternTable';
import { ScrollableSvgBox } from '../components/common/ScrollableSvgBox';

export const CH1_FLOWCHART_STEPS: FlowchartStep[] = [
  {
    stepNumber: 1,
    title: '既知条件を整理し、SI単位へ換算する',
    accentColor: 'navy',
    description: (
      <p>
        問題文から荷重・寸法・係数などの既知値を抽出し、単位系（例：
        <code>mm / N / MPa</code> または <code>m / N / Pa</code>）を統一します。
      </p>
    ),
    checkPoints: ['半径と直径の取り違えに注意', '単位接頭辞（k, M, m, μ）を先に変換'],
  },
  {
    stepNumber: 2,
    title: '支配方程式へ代入して計算する',
    accentColor: 'blue',
    description: <p>講義で指定された公式・安全率・丸め規則に沿って計算します。</p>,
    formulas: [{ label: 'サンプル式', tex: '\\sigma = \\frac{F}{A}' }],
  },
  {
    stepNumber: 3,
    title: '単位と妥当性を検算する',
    accentColor: 'emerald',
    description: <p>数値の桁感・単位・不等号条件を満たしているか確認して解答します。</p>,
  },
];

const SampleSvgDiagram = () => (
  <ScrollableSvgBox minWidthClass="min-w-[360px]">
    <svg
      viewBox="0 0 420 140"
      className="w-full max-w-[420px] h-auto select-none mx-auto"
      role="img"
      aria-label="引張荷重 F が作用する棒の模式図"
    >
      <rect
        x="110"
        y="46"
        width="200"
        height="48"
        rx="4"
        fill="#e0f2fe"
        stroke="#0369a1"
        strokeWidth="2"
      />
      <line
        x1="40"
        y1="70"
        x2="104"
        y2="70"
        stroke="#dc2626"
        strokeWidth="2.5"
        markerEnd="url(#arrow-red)"
      />
      <line
        x1="316"
        y1="70"
        x2="380"
        y2="70"
        stroke="#dc2626"
        strokeWidth="2.5"
        markerEnd="url(#arrow-red)"
      />
      <text x="68" y="56" textAnchor="middle" fontSize="13" fontWeight="700" fill="#dc2626">
        <tspan className="math-var">F</tspan>
      </text>
      <text x="352" y="56" textAnchor="middle" fontSize="13" fontWeight="700" fill="#dc2626">
        <tspan className="math-var">F</tspan>
      </text>
      <text x="210" y="75" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0c4a6e">
        断面積 <tspan className="math-var">A</tspan> = 100 mm²
      </text>
    </svg>
  </ScrollableSvgBox>
);

export const CH1_PROBLEMS: ProblemItem[] = [
  {
    id: 'q1-1',
    numberBadge: '問 1-1',
    title: '【サンプル】基本的な計算手順（SVG図解付き）',
    typeTags: ['基本計算', 'サンプル'],
    sourceNote: 'テンプレート例題',
    sourcePriority: 'lecture_handout',
    statement: (
      <p>
        断面積 <MathTex tex="A = 100\,\text{mm}^2" /> の部材に軸方向引張荷重{' '}
        <MathTex tex="F = 10\,\text{kN}" /> が作用するとき、垂直応力{' '}
        <MathTex tex="\sigma\,\text{[MPa]}" /> を求めよ。
      </p>
    ),
    diagram: <SampleSvgDiagram />,
    diagramCaption: '図1-1：テンプレート用サンプルSVG図解（SvgDefs の矢印マーカーを再利用）',
    steps: [
      {
        stepLabel: 'STEP 1',
        title: '単位換算（kN → N）',
        color: 'navy',
        content: (
          <p>
            <MathTex tex="1\,\text{MPa} = 1\,\text{N/mm}^2" /> なので、荷重を{' '}
            <MathTex tex="F = 10\,\text{kN} = 10{,}000\,\text{N}" /> に換算する。
          </p>
        ),
      },
      {
        stepLabel: 'STEP 2',
        title: '垂直応力の算出',
        color: 'blue',
        content: (
          <MathTex
            tex="\sigma = \frac{F}{A} = \frac{10{,}000}{100} = 100\,\text{N/mm}^2 = \mathbf{100\,\text{MPa}}"
            display
          />
        ),
      },
    ],
    answerContent: <MathTex tex="\sigma = 100\,\text{MPa}" />,
  },
  {
    id: 'q1-2',
    numberBadge: '問 1-2',
    title: '【サンプル】条件分岐（2パターン並記テーブル）',
    typeTags: ['分岐例', 'PatternTable'],
    sourceNote: 'テンプレート例題',
    statement: (
      <p>
        学籍番号の偶奇などで条件が変わる場合の記述サンプルです。
        <MathTex tex="\sigma = 100\,\text{MPa}" /> に対して安全率{' '}
        <MathTex tex="S" /> を掛けた設計応力 <MathTex tex="\sigma_d" /> を求めよ。
      </p>
    ),
    steps: [
      {
        stepLabel: 'STEP 1',
        title: 'パターン別の代入結果',
        color: 'purple',
        content: (
          <PatternTable
            variant="two-way"
            title="学籍番号末尾による安全率分岐（例）"
            commonFormula={<MathTex tex="\sigma_d = S \times \sigma" />}
            evenBranch={{
              badge: '偶数',
              heading: '安全率 S = 1.5 の場合',
              stepsContent: <MathTex tex="\sigma_d = 1.5 \times 100 = 150\,\text{MPa}" display />,
              resultContent: <MathTex tex="150\,\text{MPa}" />,
            }}
            oddBranch={{
              badge: '奇数',
              heading: '安全率 S = 2.0 の場合',
              stepsContent: <MathTex tex="\sigma_d = 2.0 \times 100 = 200\,\text{MPa}" display />,
              resultContent: <MathTex tex="200\,\text{MPa}" />,
            }}
          />
        ),
      },
    ],
    answerContent: (
      <span>
        偶数：<MathTex tex="150\,\text{MPa}" /> ／ 奇数：<MathTex tex="200\,\text{MPa}" />
      </span>
    ),
  },
];
