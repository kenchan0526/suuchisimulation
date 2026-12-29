import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookmarkX,
  Trash2,
} from 'lucide-react';
import type { ChapterId, SearchCatalogEntry } from '../../types/content';
import { CHAPTERS_META } from '../../data/chaptersMeta';
import { getReviewableEntriesByIds } from '../../data/searchIndex';
import { useReviewMark } from '../../context/ReviewMarkContext';

export interface ReviewListViewProps {
  onJumpToItem: (chapterId: ChapterId, itemId: string) => void;
  onSelectChapter: (chapterId: ChapterId) => void;
}

/**
 * 復習リストビュー（章横断で「あとで復習」にマークされた問題・語句を一覧表示）
 */
const ReviewListViewInner: React.FC<ReviewListViewProps> = ({
  onJumpToItem,
  onSelectChapter,
}) => {
  const { markedIds, removeMark, clearAllMarks } = useReviewMark();
  const [selectedChapter, setSelectedChapter] = useState<'all' | ChapterId>(
    'all'
  );
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const markedEntries = useMemo(
    () => getReviewableEntriesByIds(markedIds),
    [markedIds]
  );

  // マークが1件以上存在する章ごとの件数
  const chapterCounts = useMemo(() => {
    const map = new Map<ChapterId, number>();
    for (const entry of markedEntries) {
      map.set(entry.chapterId, (map.get(entry.chapterId) ?? 0) + 1);
    }
    return map;
  }, [markedEntries]);

  // フィルタ中だった章が0件になったら 'all' として扱う（派生値）
  const activeFilter: 'all' | ChapterId =
    selectedChapter !== 'all' && (chapterCounts.get(selectedChapter) ?? 0) === 0
      ? 'all'
      : selectedChapter;

  const filteredEntries = useMemo(
    () =>
      activeFilter === 'all'
        ? markedEntries
        : markedEntries.filter((e) => e.chapterId === activeFilter),
    [markedEntries, activeFilter]
  );

  // 章ごとのグルーピング（CHAPTERS_META 順）
  const groupedSections = useMemo(() => {
    const groups: {
      chapter: (typeof CHAPTERS_META)[number];
      items: SearchCatalogEntry[];
    }[] = [];

    for (const ch of CHAPTERS_META) {
      const items = filteredEntries.filter((e) => e.chapterId === ch.id);
      if (items.length > 0) {
        groups.push({ chapter: ch, items });
      }
    }
    return groups;
  }, [filteredEntries]);

  const handleConfirmClear = () => {
    clearAllMarks();
    setConfirmClearAll(false);
    setSelectedChapter('all');
  };

  return (
    <div className="space-y-6">
      {/* バナー */}
      <section className="rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-amber-900 text-white p-5 sm:p-8 shadow-md relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-10 -top-10 w-48 h-48 rounded-full border-[16px] border-white/10"
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-400/25 border border-amber-200/40 text-amber-100">
                <BookmarkCheck className="w-3.5 h-3.5" />
                REVIEW LIST ／ 全章横断
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-white/15 text-white">
                {markedEntries.length}件 登録中
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight leading-snug">
              復習リスト（あとで復習）
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-3xl">
              各問題・語句カードで「あとで復習」をONにした項目だけを章横断でまとめています。状態はこのブラウザの
              localStorage に自動保存され、リロード後も保持されます。
            </p>
          </div>
        </div>
      </section>

      {/* 空状態 */}
      {markedEntries.length === 0 ? (
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-10 text-center space-y-5">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
            <Bookmark className="w-7 h-7" />
          </div>
          <div className="space-y-2 max-w-lg mx-auto">
            <h3 className="text-base sm:text-lg font-extrabold text-navy-900">
              あとで復習にマークされた問題はまだありません
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              各問題の右上にある「あとで復習」ボタンをクリックすると、苦手な問題や直前に確認したい語句だけを章横断でここに一覧表示できます。
            </p>
          </div>

          <div className="pt-2 space-y-2.5">
            <div className="text-xs font-bold text-slate-500">
              章を開いて問題をマークする
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-w-2xl mx-auto">
              {CHAPTERS_META.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectChapter(ch.id)}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-colors text-left cursor-pointer min-w-0"
                >
                  <span
                    className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold text-white shrink-0 ${ch.badgeBgClass}`}
                  >
                    {ch.numberLabel}
                  </span>
                  <span className="text-xs font-semibold text-navy-900 truncate">
                    {ch.shortTitle ?? ch.title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <div className="space-y-6">
          {/* フィルタ・一括解除バー */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedChapter('all')}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  activeFilter === 'all'
                    ? 'bg-navy-800 text-white border-navy-800'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                すべて ({markedEntries.length})
              </button>
              {CHAPTERS_META.filter(
                (ch) => (chapterCounts.get(ch.id) ?? 0) > 0
              ).map((ch) => {
                const count = chapterCounts.get(ch.id) ?? 0;
                const isActive = activeFilter === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChapter(ch.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50'
                    }`}
                  >
                    {ch.numberLabel} ({count})
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!confirmClearAll ? (
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  すべて解除
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleConfirmClear}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 transition-colors cursor-pointer"
                  >
                    本当にすべて解除する
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(false)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    キャンセル
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 章ごとのグループ一覧 */}
          <div className="space-y-6">
            {groupedSections.map(({ chapter, items }) => (
              <section key={chapter.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-200 pb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-bold text-white shrink-0 ${chapter.badgeBgClass}`}
                    >
                      {chapter.numberLabel}
                    </span>
                    <h3 className="font-extrabold text-navy-900 text-sm sm:text-base truncate">
                      {chapter.title}
                    </h3>
                  </div>
                  <span className="text-xs font-bold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full shrink-0">
                    {items.length}件
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => onJumpToItem(item.chapterId, item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onJumpToItem(item.chapterId, item.id);
                        }
                      }}
                      className="group bg-white rounded-xl border border-slate-200 shadow-sm hover:border-amber-400 hover:shadow-md transition-all p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 cursor-pointer"
                    >
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold text-white shrink-0 ${item.badgeBgClass}`}
                          >
                            {item.chapterLabel}
                          </span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-navy-800 text-white text-[11px] font-bold shrink-0">
                            {item.numberLabel}
                          </span>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              item.kind === 'glossary'
                                ? 'bg-amber-50 text-amber-900 border-amber-200'
                                : 'bg-blue-50 text-blue-800 border-blue-200'
                            }`}
                          >
                            {item.kind === 'glossary' ? '語句' : '計算・問題'}
                          </span>
                          {item.tags.slice(0, 2).map((tag, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="font-bold text-navy-900 text-sm sm:text-base leading-snug group-hover:text-blue-700 transition-colors break-words">
                          {item.title}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 group-hover:translate-x-0.5 transition-transform">
                          この問題へジャンプ
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeMark(item.id);
                          }}
                          aria-label={`${item.numberLabel} の復習マークを解除`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 border border-slate-200 hover:border-rose-200 transition-colors cursor-pointer"
                        >
                          <BookmarkX className="w-3.5 h-3.5" />
                          解除
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const ReviewListView = React.memo(ReviewListViewInner);
export default ReviewListView;
