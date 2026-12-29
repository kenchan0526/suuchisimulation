import type { ReactNode } from 'react';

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
 * 再現性ステップ解法まとめ（数値シミュレーション）
 * 講義資料・過去問を _materials/ へ配置後に各分野のデータをここへ追加します。
 * すべての数式は <MathTex /> で描画し、生テキスト数式を残さないこと。
 */
export const STEP_GUIDE_FIELDS: StepGuideField[] = [];
