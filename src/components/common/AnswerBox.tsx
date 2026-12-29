import React, { useState } from 'react';
import { CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { usePracticeMode } from '../../context/PracticeModeContext';

export interface AnswerBoxProps {
  /** ボックス見出し（デフォルト: "最終解答"） */
  title?: string;
  /** 解答本体コンテンツ */
  children: React.ReactNode;
  /** 解答下部の補足メモ（単位確認・有効数字など） */
  note?: string;
  className?: string;
  /** 親コンポーネント（ProblemCard等）からの一括表示状態制御（任意） */
  externalRevealed?: boolean;
  /** 親コンポーネントへの表示状態変更通知（任意） */
  onRevealChange?: (revealed: boolean) => void;
}

/**
 * 最終解答ボックス（演習モード連動：改良マスク＋ぼかし・キーボード＆SR対応）
 */
export const AnswerBox: React.FC<AnswerBoxProps> = ({
  title = '最終解答',
  children,
  note,
  className = '',
  externalRevealed,
  onRevealChange,
}) => {
  const { isPracticeMode, resetGeneration } = usePracticeMode();
  const [revealedGen, setRevealedGen] = useState<number | null>(null);

  const isControlled =
    typeof externalRevealed === 'boolean' && typeof onRevealChange === 'function';
  const isRevealed = isPracticeMode
    ? isControlled
      ? Boolean(externalRevealed)
      : revealedGen === resetGeneration
    : true;
  const shouldBlur = isPracticeMode && !isRevealed;

  const reveal = () => {
    if (isControlled) {
      onRevealChange(true);
    } else {
      setRevealedGen(resetGeneration);
    }
  };

  const hide = () => {
    if (isControlled) {
      onRevealChange(false);
    } else {
      setRevealedGen(null);
    }
  };

  return (
    <div
      className={`bg-emerald-50/70 border-2 border-emerald-200 rounded-xl p-5 transition-colors ${className}`}
    >
      {/* ボックスヘッダー */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-bold text-emerald-900 text-sm sm:text-base">
            {title}
          </span>
        </div>

        {isPracticeMode && (
          <div>
            {!isRevealed ? (
              <button
                type="button"
                onClick={reveal}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                解答を表示
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  hide();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-white/90 text-emerald-700 border border-emerald-200 hover:bg-emerald-100/60 transition-colors cursor-pointer"
              >
                <EyeOff className="w-3.5 h-3.5" />
                解答を隠す
              </button>
            )}
          </div>
        )}
      </div>

      {/* 解答領域本体（未解除時は aria-hidden＋pointer-events-none＋透明buttonオーバーレイ） */}
      <div className="group/mask relative rounded-lg bg-white/85 border border-emerald-100 px-4 py-3.5 text-slate-800 overflow-hidden">
        <div
          aria-hidden={shouldBlur ? true : undefined}
          className={
            shouldBlur ? 'practice-mask-content' : 'practice-revealed'
          }
        >
          <div className="space-y-2">{children}</div>
          {note && (
            <p className="mt-2.5 pt-2 border-t border-emerald-100 text-xs text-slate-600">
              {note}
            </p>
          )}
        </div>

        {shouldBlur && (
          <button
            type="button"
            onClick={reveal}
            aria-label={`${title}を表示`}
            className="absolute inset-0 z-10 flex items-center justify-center bg-emerald-50/20 hover:bg-emerald-50/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-inset rounded-lg cursor-pointer transition-colors"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-emerald-300 shadow-sm text-xs font-bold text-emerald-900">
              <Eye className="w-3.5 h-3.5 text-emerald-600" />
              タップ / Enter で解答を表示
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
