import React, { useState } from 'react';
import { BookOpen, Eye, EyeOff, Tag } from 'lucide-react';
import type { GlossaryItem } from '../../types/content';
import { usePracticeMode } from '../../context/PracticeModeContext';
import { ReviewMarkButton } from './ReviewMarkButton';

export interface GlossaryCardProps {
  item: GlossaryItem;
}

const ITEM_KIND_META: Record<
  NonNullable<GlossaryItem['itemKind']>,
  { label: string; className: string }
> = {
  glossary: {
    label: '語句暗記',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  calculation: {
    label: '基礎計算',
    className: 'bg-blue-50 text-blue-800 border-blue-200',
  },
  table: {
    label: '表引き・Excel',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
};

/**
 * 第5章（自習課題① [1-1]〜[1-34]）・2025本試問1用 一問一答コンポーネント
 * - 演習モード時は改良マスク＋blur（aria-hidden + pointer-events-none + キーボード対応button）
 * - item.extraTool は解答ぼかし枠の外側に独立描画し、演習モード中でも操作可能
 */
const GlossaryCardInner: React.FC<GlossaryCardProps> = ({ item }) => {
  const { isPracticeMode, resetGeneration } = usePracticeMode();
  const [revealedGen, setRevealedGen] = useState<number | null>(null);

  const isRevealed = isPracticeMode && revealedGen === resetGeneration;
  const shouldBlur = isPracticeMode && !isRevealed;

  const reveal = () => setRevealedGen(resetGeneration);
  const hide = () => setRevealedGen(null);

  const kindMeta = ITEM_KIND_META[item.itemKind ?? 'glossary'];

  return (
    <article
      id={item.id}
      className="scroll-mt-44 lg:scroll-mt-36 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden transition-shadow hover:shadow-md"
    >
      <div className="p-4 sm:p-5 space-y-3.5">
        {/* 問題番号＋問い */}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-amber-700 text-white font-bold text-xs shrink-0 mt-0.5">
              {item.code}
            </span>
            <div className="font-semibold text-slate-900 text-sm sm:text-base leading-relaxed">
              {item.question}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border shrink-0 ${kindMeta.className}`}
            >
              {kindMeta.label}
            </span>
            {item.unitTag && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-50 text-slate-700 border border-slate-200 shrink-0">
                {item.unitTag}
              </span>
            )}
            <ReviewMarkButton itemId={item.id} compact />
          </div>
        </div>

        {/* 解答ボックス（演習モード連動：改良マスク＋blur） */}
        <div className="rounded-lg bg-emerald-50/70 border border-emerald-200 p-3.5">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-bold text-emerald-900">解答</span>
            {isPracticeMode && (
              <div>
                {!isRevealed ? (
                  <button
                    type="button"
                    onClick={reveal}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors cursor-pointer"
                  >
                    <Eye className="w-3 h-3" />
                    解答を表示
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={hide}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-white text-emerald-700 border border-emerald-200 hover:bg-emerald-100/50 transition-colors cursor-pointer"
                  >
                    <EyeOff className="w-3 h-3" />
                    隠す
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="group/mask relative rounded-md bg-white/90 border border-emerald-100 px-3.5 py-2.5 text-sm sm:text-base text-slate-800 leading-relaxed overflow-hidden">
            <div
              aria-hidden={shouldBlur ? true : undefined}
              className={
                shouldBlur ? 'practice-mask-content' : 'practice-revealed'
              }
            >
              <div>{item.answer}</div>
              {item.explanation && (
                <div className="mt-2 pt-2 border-t border-slate-100 text-xs sm:text-sm font-normal text-slate-600 leading-relaxed">
                  {item.explanation}
                </div>
              )}
              {item.sourceRef && (
                <div className="mt-2 pt-2 border-t border-emerald-100 flex items-start gap-1.5 text-xs text-slate-600">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-emerald-900">解答根拠：</strong>
                    {item.sourceRef}
                  </span>
                </div>
              )}
            </div>

            {shouldBlur && (
              <button
                type="button"
                onClick={reveal}
                aria-label={`${item.code}の解答を表示`}
                className="absolute inset-0 z-10 flex items-center justify-center bg-emerald-50/15 hover:bg-emerald-50/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-inset rounded-md cursor-pointer transition-colors"
              >
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/90 border border-emerald-300 shadow-sm text-[11px] font-bold text-emerald-900">
                  <Eye className="w-3 h-3 text-emerald-600" />
                  タップで表示
                </span>
              </button>
            )}
          </div>
        </div>

        {/* 重要キーワードハイライト */}
        {item.keywords && item.keywords.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 mr-1">
              <Tag className="w-3.5 h-3.5 text-amber-600" />
              重要語句:
            </span>
            {item.keywords.map((kw, idx) =>
              shouldBlur ? (
                <button
                  key={idx}
                  type="button"
                  onClick={reveal}
                  aria-label="重要語句を表示"
                  className="inline-flex items-center px-2 py-0.5 rounded bg-amber-100/80 border border-amber-200/80 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  <span
                    aria-hidden="true"
                    className="practice-mask-content text-amber-950 font-semibold text-xs"
                  >
                    {kw}
                  </span>
                </button>
              ) : (
                <span
                  key={idx}
                  className="inline-flex items-center px-2 py-0.5 rounded bg-amber-100/80 text-amber-950 font-semibold text-xs border border-amber-200/80 practice-revealed"
                >
                  {kw}
                </span>
              )
            )}
          </div>
        )}

        {/* 補助ツールスロット（演習モードのぼかし枠外で常に操作可能） */}
        {item.extraTool && <div>{item.extraTool}</div>}
      </div>
    </article>
  );
};

export const GlossaryCard = React.memo(GlossaryCardInner);
