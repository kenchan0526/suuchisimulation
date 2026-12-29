import React, { useState } from 'react';
import { AlertTriangle, Eye, EyeOff } from 'lucide-react';
import type { ProblemItem, StepAccentColor } from '../../types/content';
import { usePracticeMode } from '../../context/PracticeModeContext';
import { AnswerBox } from './AnswerBox';
import { ReviewMarkButton } from './ReviewMarkButton';

export interface ProblemCardProps {
  problem: ProblemItem;
}

const STEP_BORDER_CLASS: Record<StepAccentColor, string> = {
  navy: 'border-navy-700',
  emerald: 'border-emerald-600',
  blue: 'border-blue-600',
  purple: 'border-purple-600',
  amber: 'border-amber-500',
};

const STEP_BADGE_CLASS: Record<StepAccentColor, string> = {
  navy: 'bg-navy-100 text-navy-800',
  emerald: 'bg-emerald-100 text-emerald-800',
  blue: 'bg-blue-100 text-blue-800',
  purple: 'bg-purple-100 text-purple-800',
  amber: 'bg-amber-100 text-amber-800',
};

interface RevealState {
  gen: number;
  allRevealed: boolean;
  revealedSteps: Record<number, boolean>;
  answerRevealed: boolean;
}

const INITIAL_REVEAL = (gen: number): RevealState => ({
  gen,
  allRevealed: false,
  revealedSteps: {},
  answerRevealed: false,
});

/**
 * Section 2 問題カード（4層定型構造）
 * - React.memo による不要再描画抑止
 * - 演習モード時の「全ステップ＋最終解答をまとめて表示／隠す」一括トグル対応
 * - 改良マスク＋blur によるスクリーンリーダー・キーボード操作・誤操作保護
 */
const ProblemCardInner: React.FC<ProblemCardProps> = ({ problem }) => {
  const { isPracticeMode, resetGeneration } = usePracticeMode();
  const [revealState, setRevealState] = useState<RevealState>(() =>
    INITIAL_REVEAL(resetGeneration)
  );

  const activeReveal =
    isPracticeMode && revealState.gen === resetGeneration
      ? revealState
      : INITIAL_REVEAL(resetGeneration);

  const updateReveal = (updater: (prev: RevealState) => RevealState) => {
    setRevealState((prev) => {
      const base =
        prev.gen === resetGeneration ? prev : INITIAL_REVEAL(resetGeneration);
      return updater(base);
    });
  };

  const revealStep = (idx: number) =>
    updateReveal((s) => ({
      ...s,
      revealedSteps: { ...s.revealedSteps, [idx]: true },
    }));

  const hideStep = (idx: number) =>
    updateReveal((s) => {
      const nextSteps: Record<number, boolean> = {};
      if (s.allRevealed) {
        problem.steps.forEach((_, i) => {
          if (i !== idx) nextSteps[i] = true;
        });
      } else {
        Object.entries(s.revealedSteps).forEach(([k, v]) => {
          if (Number(k) !== idx && v) nextSteps[Number(k)] = true;
        });
      }
      return { ...s, allRevealed: false, revealedSteps: nextSteps };
    });

  const isAnswerRevealed =
    activeReveal.allRevealed || activeReveal.answerRevealed;

  const isAllStepsRevealed =
    activeReveal.allRevealed ||
    (problem.steps.length > 0 &&
      problem.steps.every((_, i) => Boolean(activeReveal.revealedSteps[i])));

  const isEverythingRevealed =
    (problem.steps.length === 0 || isAllStepsRevealed) && isAnswerRevealed;

  const hasDiagram = Boolean(problem.diagram);
  const isStackedDiagram = problem.diagramLayout === 'stacked';

  return (
    <article
      id={problem.id}
      className="scroll-mt-44 lg:scroll-mt-36 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
    >
      {/* 1. カードヘッダー */}
      <header className="bg-navy-50 px-5 sm:px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center px-3 py-1 rounded-lg bg-navy-800 text-white font-bold text-xs sm:text-sm shrink-0">
            {problem.numberBadge}
          </span>
          <h3 className="font-bold text-navy-900 text-base sm:text-lg leading-snug">
            {problem.title}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {problem.sourceNote && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white text-slate-600 border border-slate-200">
              {problem.sourceNote}
            </span>
          )}
          {problem.typeTags.map((tag, idx) => (
            <span
              key={idx}
              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100/80 text-blue-800 border border-blue-200"
            >
              {tag}
            </span>
          ))}
          <ReviewMarkButton itemId={problem.id} />
        </div>
      </header>

      <div className="p-5 sm:p-6 space-y-6">
        {/* 2. 問題文＋図解エリア（12カラムグリッド） */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div
            className={`${
              hasDiagram && !isStackedDiagram
                ? 'lg:col-span-7'
                : 'lg:col-span-12'
            } bg-slate-50 rounded-xl p-4 sm:p-5 border border-slate-200 text-sm sm:text-base text-slate-800 leading-relaxed space-y-2.5`}
          >
            <div className="text-xs font-bold uppercase tracking-wider text-navy-600 mb-1">
              問題文・設計条件
            </div>
            {problem.statement}
          </div>

          {hasDiagram && (
            <div
              className={`${
                isStackedDiagram ? 'lg:col-span-12' : 'lg:col-span-5'
              } flex flex-col items-center justify-center bg-white rounded-xl p-3 sm:p-4 border border-slate-200 min-w-0`}
            >
              <div className="w-full min-w-0 flex flex-col items-center">
                {problem.diagram}
              </div>
              {problem.diagramCaption && (
                <p className="mt-2 text-xs text-slate-500 text-center">
                  {problem.diagramCaption}
                </p>
              )}
            </div>
          )}
        </div>

        {/* 3. ステップ解説エリア */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-navy-700">
              再現性ステップ解説
            </span>

            {isPracticeMode && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (isEverythingRevealed) {
                      updateReveal(() => INITIAL_REVEAL(resetGeneration));
                    } else {
                      updateReveal((s) => ({
                        ...s,
                        allRevealed: true,
                        answerRevealed: true,
                      }));
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    isEverythingRevealed
                      ? 'bg-white text-navy-700 border border-slate-200 hover:bg-slate-50'
                      : 'bg-navy-800 text-white hover:bg-navy-700 shadow-sm'
                  }`}
                >
                  {isEverythingRevealed ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      解説＋解答を隠す
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      解説＋解答を表示
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {problem.steps.map((step, idx) => {
            const borderColor = STEP_BORDER_CLASS[step.color];
            const badgeColor = STEP_BADGE_CLASS[step.color];
            const shouldBlurStep =
              isPracticeMode &&
              !activeReveal.allRevealed &&
              !activeReveal.revealedSteps[idx];

            return (
              <div
                key={idx}
                className={`border-l-4 ${borderColor} pl-4 sm:pl-5 py-1 space-y-2.5`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold shrink-0 ${badgeColor}`}
                    >
                      {step.stepLabel}
                    </span>
                    <h4
                      aria-hidden={shouldBlurStep ? true : undefined}
                      className={`font-bold text-slate-900 text-sm sm:text-base ${
                        shouldBlurStep
                          ? 'practice-mask-content'
                          : 'practice-revealed'
                      }`}
                    >
                      {step.title}
                    </h4>
                  </div>

                  {isPracticeMode && (
                    <button
                      type="button"
                      onClick={() =>
                        shouldBlurStep ? revealStep(idx) : hideStep(idx)
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                        shouldBlurStep
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {shouldBlurStep ? (
                        <>
                          <Eye className="w-3 h-3" />
                          表示
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3" />
                          隠す
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="group/mask relative rounded-lg overflow-hidden">
                  <div
                    aria-hidden={shouldBlurStep ? true : undefined}
                    className={`space-y-2.5 ${
                      shouldBlurStep
                        ? 'practice-mask-content'
                        : 'practice-revealed'
                    }`}
                  >
                    <div className="text-sm sm:text-[15px] text-slate-700 leading-relaxed space-y-2">
                      {step.content}
                    </div>

                    {step.warningBox && (
                      <div className="bg-amber-50 border-l-4 border-amber-500 rounded-r-lg p-3.5 mt-2">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <div className="text-xs sm:text-sm text-amber-950 space-y-1">
                            {step.warningBox.title && (
                              <div className="font-bold text-amber-900">
                                {step.warningBox.title}
                              </div>
                            )}
                            <div>{step.warningBox.content}</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {shouldBlurStep && (
                    <button
                      type="button"
                      onClick={() => revealStep(idx)}
                      aria-label={`${step.stepLabel}の解説を表示`}
                      className="absolute inset-0 z-10 flex items-center justify-center bg-slate-50/15 hover:bg-slate-50/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-inset rounded-lg cursor-pointer transition-colors"
                    >
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 border border-slate-300 shadow-sm text-[11px] font-bold text-navy-800">
                        <Eye className="w-3 h-3 text-emerald-600" />
                        {step.stepLabel} を表示
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* 4. 最終解答ボックス（＋必要に応じ100パターン折りたたみ早見表） */}
        <div className="space-y-4">
          <AnswerBox
            note={problem.answerNote}
            externalRevealed={isAnswerRevealed}
            onRevealChange={(val) =>
              updateReveal((s) => ({
                ...s,
                answerRevealed: val,
                allRevealed: val ? s.allRevealed : false,
              }))
            }
          >
            {problem.answerContent}
          </AnswerBox>
          {problem.supplementaryAnswer && (
            <div>{problem.supplementaryAnswer}</div>
          )}
        </div>
      </div>
    </article>
  );
};

export const ProblemCard = React.memo(ProblemCardInner);
