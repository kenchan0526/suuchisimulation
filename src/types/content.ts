import type { ReactNode } from 'react';

/**
 * 科目ごとの章識別子
 * 章を増やすときは 'ch3' | 'ch4' | ... のように追加してください。
 */
export type ChapterId = 'ch1' | 'ch2';

/** 画面全体のアクティブビュー識別子（各章・復習リスト・公式シート・解法・頻出表） */
export type ActiveView =
  | ChapterId
  | 'review'
  | 'formulas'
  | 'step-guide'
  | 'tables';

/** 検索・復習リスト共通カタログの種別 */
export type SearchEntryKind = 'problem' | 'glossary' | 'formula' | 'manual';

/** 全章横断の検索＆復習リスト用軽量カタログ項目 */
export interface SearchCatalogEntry {
  id: string;
  chapterId: ChapterId;
  chapterLabel: string;
  chapterShortTitle: string;
  badgeBgClass: string;
  numberLabel: string;
  title: string;
  kind: SearchEntryKind;
  tags: string[];
  keywords: string[];
  isReviewable?: boolean;
  formulaSheetAnchor?: string;
}

/** 情報源の優先順位（教授ルール最優先） */
export type SourcePriority =
  | 'lecture_handout'
  | 'textbook_2nd_ed'
  | 'general_reference';

export type StepAccentColor = 'navy' | 'emerald' | 'blue' | 'purple' | 'amber';

export interface TocManualItem {
  id: string;
  label: string;
  shortLabel: string;
}

export interface TocProblemItem {
  id: string;
  numberLabel: string;
  title: string;
  typeBadge: string;
}

export interface ChapterToc {
  manualSectionTitle?: string;
  problemSectionTitle?: string;
  manualItems: TocManualItem[];
  problemItems: TocProblemItem[];
}

export interface ChapterMeta {
  id: ChapterId;
  numberLabel: string;
  title: string;
  badgeBgClass: string;
  shortTitle?: string;
  bannerGradientClass: string;
  accentTextClass: string;
  softBadgeClass: string;
  subtitle: string;
  description: string;
  bannerBadge?: string;
  bannerHeading?: string;
  toc: ChapterToc;
}

export interface FormulaEntry {
  name: string;
  tex: string;
  unit?: string;
  note?: string;
  sourcePriority?: SourcePriority;
}

export interface FlowchartStep {
  stepNumber: number;
  title: string;
  description: ReactNode;
  formulas?: { label?: string; tex: string }[];
  checkPoints?: string[];
  accentColor?: StepAccentColor;
}

export interface SolutionStep {
  stepLabel: string;
  title: string;
  color: StepAccentColor;
  content: ReactNode;
  warningBox?: {
    title?: string;
    content: ReactNode;
  };
}

export interface ProblemItem {
  id: string;
  numberBadge: string;
  title: string;
  typeTags: string[];
  sourceNote?: string;
  sourcePriority?: SourcePriority;
  statement: ReactNode;
  diagram?: ReactNode;
  diagramLayout?: 'side' | 'stacked';
  diagramCaption?: string;
  steps: SolutionStep[];
  answerContent: ReactNode;
  answerNote?: string;
  supplementaryAnswer?: ReactNode;
}

export interface TwoWayBranch {
  badge: string;
  heading: string;
  conditionNote?: string;
  stepsContent: ReactNode;
  resultLabel?: string;
  resultContent: ReactNode;
}

export interface PatternColumn {
  key: string;
  header: ReactNode;
  align?: 'left' | 'center' | 'right';
  isAnswer?: boolean;
}

export interface PatternRow {
  patternKey: string;
  cells: Record<string, ReactNode>;
}

export type PatternTableProps =
  | {
      variant: 'two-way';
      title?: string;
      commonFormula?: ReactNode;
      evenBranch: TwoWayBranch;
      oddBranch: TwoWayBranch;
    }
  | {
      variant: 'ten-way';
      title?: string;
      subtitle?: string;
      commonFormula?: ReactNode;
      accordionLabel?: string;
      defaultOpen?: boolean;
      columns: PatternColumn[];
      rows: PatternRow[];
      footnote?: string;
    }
  | {
      variant: 'hundred-way';
      title?: string;
      subtitle?: string;
      symbolicProcedure?: ReactNode;
      accordionLabel?: string;
      defaultOpen?: boolean;
      columns: PatternColumn[];
      rows: PatternRow[];
      footnote?: string;
    };

export interface GlossaryItem {
  id: string;
  code: string;
  unitTag?: string;
  itemKind?: 'glossary' | 'calculation' | 'table';
  question: ReactNode;
  answer: ReactNode;
  keywords?: string[];
  explanation?: ReactNode;
  sourceRef?: string;
  extraTool?: ReactNode;
}
