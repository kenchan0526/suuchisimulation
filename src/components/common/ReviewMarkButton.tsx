import React from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useReviewMark } from '../../context/ReviewMarkContext';

export interface ReviewMarkButtonProps {
  itemId: string;
  compact?: boolean;
  className?: string;
}

/**
 * 各問題・語句カードに配置する「あとで復習」トグルボタン
 * - localStorage（ReviewMarkContext）に永続化
 * - 印刷時は自動的に非表示（print:hidden）
 */
export const ReviewMarkButton: React.FC<ReviewMarkButtonProps> = ({
  itemId,
  compact = false,
  className = '',
}) => {
  const { isMarked, toggleMark } = useReviewMark();
  const marked = isMarked(itemId);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    toggleMark(itemId);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={marked}
      aria-label={marked ? 'あとで復習のマークを解除' : 'あとで復習にマーク'}
      title={marked ? 'クリックで復習マークを解除' : '苦手マークを付ける'}
      className={`print:hidden inline-flex items-center gap-1 rounded-full border font-semibold transition-all cursor-pointer select-none shrink-0 whitespace-nowrap ${
        compact
          ? 'px-2 py-0.5 text-[11px]'
          : 'px-2.5 py-1 text-xs'
      } ${
        marked
          ? 'bg-amber-100 border-amber-300 text-amber-900 shadow-sm hover:bg-amber-200/80'
          : 'bg-white border-slate-200 text-slate-600 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900'
      } ${className}`}
    >
      {marked ? (
        <BookmarkCheck
          className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} text-amber-600 shrink-0`}
        />
      ) : (
        <Bookmark
          className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} shrink-0`}
        />
      )}
      <span>{marked ? '復習マーク済' : 'あとで復習'}</span>
    </button>
  );
};
