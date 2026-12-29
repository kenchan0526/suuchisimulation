import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Layers,
  Table2,
} from 'lucide-react';
import type {
  PatternTableProps,
  PatternColumn,
  PatternRow,
} from '../../types/content';
import { usePracticeMode } from '../../context/PracticeModeContext';

interface RevealState {
  gen: number;
  evenRevealed: boolean;
  oddRevealed: boolean;
  tableAllRevealed: boolean;
  revealedCells: Record<string, boolean>;
}

const INITIAL_REVEAL_STATE = (gen: number): RevealState => ({
  gen,
  evenRevealed: false,
  oddRevealed: false,
  tableAllRevealed: false,
  revealedCells: {},
});

/**
 * 学籍番号「全パターン網羅」専用コンポーネント
 * - two-way: 偶数／奇数の2パターン並記
 * - ten-way: 下1桁 0〜9 の10パターン一覧表
 * - hundred-way: 下2桁 00〜99 の100パターン折りたたみ（アコーディオン）早見表
 * ※学籍番号の入力欄は設けず、全パターンを解説内に完全展開する仕様
 */
export const PatternTable: React.FC<PatternTableProps> = (props) => {
  const { isPracticeMode, resetGeneration } = usePracticeMode();
  const [revealState, setRevealState] = useState<RevealState>(() =>
    INITIAL_REVEAL_STATE(resetGeneration)
  );
  const [isAccordionOpen, setIsAccordionOpen] = useState<boolean>(
    props.variant === 'hundred-way' || props.variant === 'ten-way'
      ? Boolean(props.defaultOpen)
      : true
  );

  // resetGeneration が変化したとき（演習モードOFF→ON切替時）は自動的に初期状態として扱う
  const activeReveal =
    isPracticeMode && revealState.gen === resetGeneration
      ? revealState
      : INITIAL_REVEAL_STATE(resetGeneration);

  const updateReveal = (updater: (prev: RevealState) => RevealState) => {
    setRevealState((prev) => {
      const base =
        prev.gen === resetGeneration
          ? prev
          : INITIAL_REVEAL_STATE(resetGeneration);
      return updater(base);
    });
  };

  const evenRevealed = activeReveal.evenRevealed;
  const oddRevealed = activeReveal.oddRevealed;
  const tableAllRevealed = activeReveal.tableAllRevealed;
  const revealedCells = activeReveal.revealedCells;

  const setEvenRevealed = (val: boolean) =>
    updateReveal((s) => ({ ...s, evenRevealed: val }));
  const setOddRevealed = (val: boolean) =>
    updateReveal((s) => ({ ...s, oddRevealed: val }));

  const toggleCellReveal = (cellId: string) => {
    if (!isPracticeMode) return;
    updateReveal((s) => ({
      ...s,
      revealedCells: { ...s.revealedCells, [cellId]: true },
    }));
  };

  if (props.variant === 'two-way') {
    const blurEven = isPracticeMode && !evenRevealed;
    const blurOdd = isPracticeMode && !oddRevealed;

    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-navy-700 shrink-0" />
            <h5 className="font-bold text-navy-900 text-sm sm:text-base">
              {props.title ?? '条件分岐：全2パターン並記（偶数 ／ 奇数）'}
            </h5>
          </div>
          <span className="text-xs font-medium text-slate-500 bg-white px-2.5 py-0.5 rounded-full border border-slate-200">
            全2パターン完全掲載
          </span>
        </div>

        {props.commonFormula && (
          <div className="rounded-lg bg-white border border-slate-200 p-3.5 text-sm text-slate-700">
            {props.commonFormula}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 偶数パターン */}
          <div className="rounded-xl bg-white border border-blue-200 p-4 flex flex-col justify-between space-y-3 shadow-sm">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-blue-600 text-white">
                  {props.evenBranch.badge}
                </span>
                <span className="font-bold text-slate-900 text-sm">
                  {props.evenBranch.heading}
                </span>
              </div>
              {props.evenBranch.conditionNote && (
                <p className="text-xs text-slate-500">
                  {props.evenBranch.conditionNote}
                </p>
              )}
              <div className="text-sm text-slate-700 space-y-1.5 pt-1">
                {props.evenBranch.stepsContent}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-blue-800">
                  {props.evenBranch.resultLabel ?? '算出結果（偶数）'}
                </span>
                {isPracticeMode &&
                  (!evenRevealed ? (
                    <button
                      type="button"
                      onClick={() => setEvenRevealed(true)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded-full border border-blue-200 cursor-pointer"
                    >
                      <Eye className="w-3 h-3" />
                      クリックで表示
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEvenRevealed(false)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 bg-white hover:bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200 cursor-pointer"
                    >
                      <EyeOff className="w-3 h-3" />
                      隠す
                    </button>
                  ))}
              </div>
              <div className="group/mask relative rounded-lg bg-blue-50/60 border border-blue-100 px-3 py-2 text-sm font-semibold text-slate-900 overflow-hidden">
                <div
                  aria-hidden={blurEven ? true : undefined}
                  className={
                    blurEven ? 'practice-mask-content' : 'practice-revealed'
                  }
                >
                  {props.evenBranch.resultContent}
                </div>
                {blurEven && (
                  <button
                    type="button"
                    onClick={() => setEvenRevealed(true)}
                    aria-label="偶数パターンの結果を表示"
                    className="absolute inset-0 z-10 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-inset rounded-lg"
                  />
                )}
              </div>
            </div>
          </div>

          {/* 奇数パターン */}
          <div className="rounded-xl bg-white border border-purple-200 p-4 flex flex-col justify-between space-y-3 shadow-sm">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-purple-700 text-white">
                  {props.oddBranch.badge}
                </span>
                <span className="font-bold text-slate-900 text-sm">
                  {props.oddBranch.heading}
                </span>
              </div>
              {props.oddBranch.conditionNote && (
                <p className="text-xs text-slate-500">
                  {props.oddBranch.conditionNote}
                </p>
              )}
              <div className="text-sm text-slate-700 space-y-1.5 pt-1">
                {props.oddBranch.stepsContent}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-purple-800">
                  {props.oddBranch.resultLabel ?? '算出結果（奇数）'}
                </span>
                {isPracticeMode &&
                  (!oddRevealed ? (
                    <button
                      type="button"
                      onClick={() => setOddRevealed(true)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 px-2 py-0.5 rounded-full border border-purple-200 cursor-pointer"
                    >
                      <Eye className="w-3 h-3" />
                      クリックで表示
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setOddRevealed(false)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-purple-700 bg-white hover:bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200 cursor-pointer"
                    >
                      <EyeOff className="w-3 h-3" />
                      隠す
                    </button>
                  ))}
              </div>
              <div className="group/mask relative rounded-lg bg-purple-50/60 border border-purple-100 px-3 py-2 text-sm font-semibold text-slate-900 overflow-hidden">
                <div
                  aria-hidden={blurOdd ? true : undefined}
                  className={
                    blurOdd ? 'practice-mask-content' : 'practice-revealed'
                  }
                >
                  {props.oddBranch.resultContent}
                </div>
                {blurOdd && (
                  <button
                    type="button"
                    onClick={() => setOddRevealed(true)}
                    aria-label="奇数パターンの結果を表示"
                    className="absolute inset-0 z-10 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 focus-visible:ring-inset rounded-lg"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const renderDataTable = (
    columns: PatternColumn[],
    rows: PatternRow[],
    compact = false
  ) => {
    const hasAnswerColumn = columns.some((c) => c.isAnswer);

    return (
      <div className="space-y-2">
        {isPracticeMode && hasAnswerColumn && (
          <div className="flex items-center justify-between gap-2 bg-emerald-50/80 border border-emerald-200 rounded-lg px-3 py-2">
            <span className="text-xs text-emerald-900 font-medium">
              演習モード中：各解答セルをクリックして個別表示、または右のボタンで一括表示できます。
            </span>
            <button
              type="button"
              onClick={() => {
                if (tableAllRevealed) {
                  updateReveal((s) => ({
                    ...s,
                    tableAllRevealed: false,
                    revealedCells: {},
                  }));
                } else {
                  updateReveal((s) => ({ ...s, tableAllRevealed: true }));
                }
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shrink-0 transition-colors"
            >
              {tableAllRevealed ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  表の解答を隠す
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  全行の解答を表示
                </>
              )}
            </button>
          </div>
        )}

        <div
          className={`overflow-x-auto rounded-lg border border-slate-200 bg-white thin-scrollbar ${
            compact ? 'max-h-[460px] overflow-y-auto' : ''
          }`}
        >
          <table className="min-w-full border-collapse text-xs sm:text-sm">
            <thead className="bg-navy-800 text-white sticky top-0 z-10">
              <tr>
                {columns.map((col) => {
                  const alignClass =
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                        ? 'text-center'
                        : 'text-left';
                  return (
                    <th
                      key={col.key}
                      className={`px-3 py-2.5 font-semibold whitespace-nowrap border-b border-navy-700 ${alignClass}`}
                    >
                      {col.header}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rows.map((row, rIdx) => (
                <tr
                  key={row.patternKey}
                  className={
                    rIdx % 2 === 0
                      ? 'bg-white hover:bg-blue-50/40'
                      : 'bg-slate-50/70 hover:bg-blue-50/40'
                  }
                >
                  {columns.map((col) => {
                    const cellId = `${row.patternKey}-${col.key}`;
                    const shouldBlurCell =
                      Boolean(col.isAnswer) &&
                      isPracticeMode &&
                      !tableAllRevealed &&
                      !revealedCells[cellId];

                    const alignClass =
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                          ? 'text-center'
                          : 'text-left';

                    return (
                      <td
                        key={col.key}
                        className={`px-3 py-2 whitespace-nowrap text-slate-800 ${alignClass} ${
                          col.isAnswer ? 'font-semibold bg-emerald-50/30' : ''
                        }`}
                      >
                        {shouldBlurCell ? (
                          <button
                            type="button"
                            onClick={() => toggleCellReveal(cellId)}
                            aria-label={`行 ${row.patternKey} の解答を表示`}
                            title="クリックで解答を表示"
                            className="inline-block cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded px-1"
                          >
                            <span
                              aria-hidden="true"
                              className="inline-block practice-mask-content"
                            >
                              {row.cells[col.key]}
                            </span>
                          </button>
                        ) : (
                          <span className="inline-block practice-revealed">
                            {row.cells[col.key]}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  if (props.variant === 'ten-way') {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Table2 className="w-4 h-4 text-navy-700 shrink-0" />
              <h5 className="font-bold text-navy-900 text-sm sm:text-base">
                {props.title ?? '学籍番号下1桁（0〜9）全10パターン数値一覧表'}
              </h5>
            </div>
            {props.subtitle && (
              <p className="text-xs text-slate-500 mt-0.5">{props.subtitle}</p>
            )}
          </div>
          <span className="text-xs font-medium text-slate-600 bg-white px-2.5 py-0.5 rounded-full border border-slate-200">
            0〜9 全10通り網羅
          </span>
        </div>

        {props.commonFormula && (
          <div className="rounded-lg bg-white border border-slate-200 p-3.5 text-sm text-slate-700">
            {props.commonFormula}
          </div>
        )}

        {/* アコーディオン開閉トリガー（hundred-way と統一） */}
        <div className="rounded-xl border border-navy-200 bg-white overflow-hidden">
          <button
            type="button"
            onClick={() => setIsAccordionOpen((prev) => !prev)}
            aria-expanded={isAccordionOpen}
            className="w-full px-4 py-3 flex items-center justify-between gap-3 bg-navy-50/80 hover:bg-navy-100/70 transition-colors text-left cursor-pointer"
          >
            <span className="font-bold text-navy-900 text-xs sm:text-sm">
              {props.accordionLabel ??
                `全10パターン（0〜9）数値一覧表を${
                  isAccordionOpen ? '閉じる' : '開く'
                }`}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 shrink-0">
              {isAccordionOpen ? (
                <>
                  閉じる <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  一覧を展開 <ChevronDown className="w-4 h-4" />
                </>
              )}
            </span>
          </button>

          {isAccordionOpen && (
            <div className="p-3 sm:p-4 border-t border-slate-200 space-y-2">
              {renderDataTable(props.columns, props.rows, false)}
              {props.footnote && (
                <p className="text-xs text-slate-500 pt-1">{props.footnote}</p>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // variant === 'hundred-way'（下2桁 00〜99 折りたたみ式全100パターン早見表）
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Table2 className="w-4 h-4 text-navy-700 shrink-0" />
            <h5 className="font-bold text-navy-900 text-sm sm:text-base">
              {props.title ?? '学籍番号下2桁（00〜99）全100パターン解答早見表'}
            </h5>
          </div>
          {props.subtitle && (
            <p className="text-xs text-slate-500 mt-0.5">{props.subtitle}</p>
          )}
        </div>
        <span className="text-xs font-semibold text-navy-800 bg-navy-100 px-2.5 py-0.5 rounded-full">
          00〜99 全{props.rows.length}通り網羅
        </span>
      </div>

      {props.symbolicProcedure && (
        <div className="rounded-lg bg-white border border-slate-200 p-3.5 text-sm text-slate-700 space-y-2">
          <div className="text-xs font-bold text-navy-700 uppercase tracking-wide">
            共通の文字式手順
          </div>
          {props.symbolicProcedure}
        </div>
      )}

      {/* アコーディオン開閉トリガー */}
      <div className="rounded-xl border border-navy-200 bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => setIsAccordionOpen((prev) => !prev)}
          aria-expanded={isAccordionOpen}
          className="w-full px-4 py-3 flex items-center justify-between gap-3 bg-navy-50/80 hover:bg-navy-100/70 transition-colors text-left"
        >
          <span className="font-bold text-navy-900 text-xs sm:text-sm flex items-center gap-2">
            <span>
              {props.accordionLabel ??
                `全100パターン（00〜99）解答早見表を${
                  isAccordionOpen ? '閉じる' : '開く'
                }`}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 shrink-0">
            {isAccordionOpen ? (
              <>
                閉じる <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                一覧を展開 <ChevronDown className="w-4 h-4" />
              </>
            )}
          </span>
        </button>

        {isAccordionOpen && (
          <div className="p-3 sm:p-4 border-t border-slate-200 space-y-2">
            {renderDataTable(props.columns, props.rows, true)}
            {props.footnote && (
              <p className="text-xs text-slate-500 pt-1">{props.footnote}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
