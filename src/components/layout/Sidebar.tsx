import React, { useEffect, useRef, useState, useCallback } from 'react';
import { BookmarkCheck, ChevronDown } from 'lucide-react';
import type { ChapterMeta } from '../../types/content';
import { useReviewMark } from '../../context/ReviewMarkContext';

export interface SidebarProps {
  chapter: ChapterMeta;
  activeAnchorId: string;
  onJumpToAnchor: (anchorId: string) => void;
}

/**
 * PC専用 左側固定サイドバー（現在選択中の章の目次＆スクロール追従ハイライト）
 * - 第5章の長いセクション見出しが1文字改行崩れしないよう tracking-normal を適用
 * - 下端に続きがある場合のみフェード＆スクロールヒントを表示
 */
export const Sidebar: React.FC<SidebarProps> = ({
  chapter,
  activeAnchorId,
  onJumpToAnchor,
}) => {
  const { isMarked } = useReviewMark();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hasMoreBelow, setHasMoreBelow] = useState(false);

  const checkScrollable = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setHasMoreBelow(
      el.scrollHeight > el.clientHeight + 4 &&
        el.scrollTop + el.clientHeight < el.scrollHeight - 10
    );
  }, []);

  useEffect(() => {
    checkScrollable();
    window.addEventListener('resize', checkScrollable, { passive: true });
    return () => window.removeEventListener('resize', checkScrollable);
  }, [chapter.id, checkScrollable]);

  return (
    <aside className="hidden lg:block w-64 shrink-0 print:hidden">
      <div className="sticky top-32 relative bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div
          ref={scrollRef}
          onScroll={checkScrollable}
          className="p-4 max-h-[calc(100vh-9rem)] overflow-y-auto thin-scrollbar space-y-5"
        >
          {/* 章ヘッダー表示 */}
          <div className="border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold text-white ${chapter.badgeBgClass}`}
              >
                {chapter.numberLabel}
              </span>
              <span className="text-xs font-semibold text-slate-400">目次</span>
            </div>
            <div className="font-bold text-navy-900 text-sm leading-snug">
              {chapter.title}
            </div>
          </div>

          {/* Section 1：解法マニュアル */}
          <div>
            <div className="text-[11px] font-bold text-slate-500 tracking-normal px-2 mb-1.5 leading-snug">
              {chapter.toc.manualSectionTitle ?? 'Section 1：解法マニュアル'}
            </div>
            <ul className="space-y-1">
              {chapter.toc.manualItems.map((item) => {
                const isActive = activeAnchorId === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onJumpToAnchor(item.id)}
                      className={`w-full text-left px-3 py-2 rounded-r-lg text-xs transition-all cursor-pointer ${
                        isActive
                          ? 'bg-blue-50 text-blue-700 font-semibold border-l-[3px] border-blue-600'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-[3px] border-transparent'
                      }`}
                    >
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Section 2：問題解説 */}
          <div>
            <div className="text-[11px] font-bold text-slate-500 tracking-normal px-2 mb-1.5 leading-snug">
              {chapter.toc.problemSectionTitle ?? 'Section 2：問題解説'}
            </div>
            {chapter.toc.problemItems.length === 0 ? (
              <div className="px-3 py-2 rounded-lg bg-slate-50 border border-dashed border-slate-200 text-[11px] text-slate-500 leading-snug">
                収録問題は現在準備中です
              </div>
            ) : (
              <ul className="space-y-1">
                {chapter.toc.problemItems.map((prob) => {
                  const isActive = activeAnchorId === prob.id;
                  return (
                    <li key={prob.id}>
                      <button
                        type="button"
                        onClick={() => onJumpToAnchor(prob.id)}
                        className={`w-full text-left px-3 py-2 rounded-r-lg text-xs transition-all cursor-pointer space-y-0.5 ${
                          isActive
                            ? 'bg-blue-50 text-blue-700 font-semibold border-l-[3px] border-blue-600'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border-l-[3px] border-transparent'
                        }`}
                      >
                        <span className="flex items-center justify-between gap-1.5">
                          <span className="flex items-center gap-1 min-w-0">
                            <span className="font-bold truncate">
                              {prob.numberLabel}
                            </span>
                            {isMarked(prob.id) && (
                              <BookmarkCheck
                                className="w-3.5 h-3.5 text-amber-600 shrink-0"
                                aria-label="復習マーク済"
                              />
                            )}
                          </span>
                          <span
                            className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                              isActive
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {prob.typeBadge}
                          </span>
                        </span>
                        <span className="block text-[11px] leading-snug opacity-90 break-words">
                          {prob.title}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* 最下部：演習モードの使い方案内 */}
          <div className="rounded-xl bg-navy-50/80 border border-navy-100 p-3 text-xs text-slate-600 leading-relaxed space-y-1">
            <div className="font-bold text-navy-800">💡 演習モードの使い方</div>
            <p>
              画面右上の「演習モード」をONにすると、再現性ステップ解説・最終解答・早見表・語句解答にぼかしがかかります。自力で解いたあと、各ステップや解答枠をクリックすると1つずつ確認できます。
            </p>
          </div>
        </div>

        {/* 下端に続きがある場合のみ表示されるスクロール案内 */}
        {hasMoreBelow && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-11 bg-gradient-to-t from-white via-white/95 to-transparent flex items-end justify-center pb-1.5"
          >
            <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-slate-500">
              <ChevronDown className="w-3 h-3" />
              スクロールで続きを表示
            </span>
          </div>
        )}
      </div>
    </aside>
  );
};
