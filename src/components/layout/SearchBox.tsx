import React, { useMemo, useRef, useState, useEffect } from 'react';
import { BookOpen, FileText, Search, Sigma, X } from 'lucide-react';
import type { SearchCatalogEntry, SearchEntryKind } from '../../types/content';
import { normalizeSearchText, searchCatalog } from '../../data/searchIndex';

export interface SearchBoxProps {
  onSelectResult: (entry: SearchCatalogEntry) => void;
  className?: string;
  compact?: boolean;
  /** ドロップダウン展開先を画面幅基準の固定配置にするか（モバイル狭幅用） */
  mobileFullWidthDropdown?: boolean;
}

const KIND_META: Record<
  SearchEntryKind,
  { label: string; badgeClass: string; icon: React.ReactNode }
> = {
  problem: {
    label: '問題',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    icon: <FileText className="w-3 h-3" />,
  },
  glossary: {
    label: '語句',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
    icon: <BookOpen className="w-3 h-3" />,
  },
  formula: {
    label: '公式',
    badgeClass: 'bg-teal-50 text-teal-900 border-teal-200',
    icon: <Sigma className="w-3 h-3" />,
  },
  manual: {
    label: '手順',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: <BookOpen className="w-3 h-3" />,
  },
};

const QUICK_HINTS = ['応力', 'SI単位', '問1-1', '偶奇', '安全率'];

/**
 * テキスト内の検索語一致箇所を <mark> でハイライトする
 */
function renderHighlightedText(text: string, query: string): React.ReactNode {
  const normTokens = normalizeSearchText(query).split(/\s+/).filter(Boolean);
  if (normTokens.length === 0) return text;

  const escaped = normTokens
    .slice()
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (escaped.length === 0) return text;

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  if (parts.length <= 1) return text;

  return parts.map((part, idx) => {
    const isMatch = normTokens.some(
      (tok) => normalizeSearchText(part) === tok
    );
    return isMatch ? (
      <mark
        key={idx}
        className="bg-amber-200/80 text-navy-900 rounded px-0.5 font-bold"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    );
  });
}

/**
 * ヘッダー常設インクリメンタルサーチボックス
 * - 用語・公式名・問題番号・問題タイトルで即時検索
 * - クリックで該当問題・公式セクションへジャンプ＋ハイライト
 * - 0件時はその旨と検索ヒントを表示
 */
export const SearchBox: React.FC<SearchBoxProps> = ({
  onSelectResult,
  className = '',
  compact = false,
  mobileFullWidthDropdown = false,
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchCatalog(query), [query]);
  const hasQuery = query.trim().length > 0;
  const showDropdown = isOpen && hasQuery;

  // 結果が変わったときに範囲外の activeIndex を補正する派生値
  const safeActiveIndex =
    results.length > 0 ? Math.min(activeIndex, results.length - 1) : 0;

  // 外側クリックでドロップダウンを閉じる
  useEffect(() => {
    if (!showDropdown) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, {
      passive: true,
    });
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, [showDropdown]);

  const handleSelect = (entry: SearchCatalogEntry) => {
    setIsOpen(false);
    inputRef.current?.blur();
    onSelectResult(entry);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
      return;
    }

    if (!showDropdown || results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev < results.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev > 0 ? prev - 1 : results.length - 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[safeActiveIndex] ?? results[0];
      if (target) handleSelect(target);
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <Search
          className={`pointer-events-none absolute left-2.5 text-slate-400 ${
            compact ? 'w-3.5 h-3.5' : 'w-4 h-4'
          }`}
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={
            compact
              ? '用語・公式・問題番号で検索'
              : '用語・公式名・問題番号・タイトルで検索...'
          }
          aria-label="問題・用語・公式を検索"
          aria-expanded={showDropdown}
          aria-autocomplete="list"
          className={`w-full rounded-full border border-slate-300 bg-slate-50/90 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all [&::-webkit-search-cancel-button]:hidden ${
            compact
              ? 'pl-8 pr-7 py-1.5 text-xs'
              : 'pl-9 pr-8 py-1.5 text-xs sm:text-sm'
          }`}
        />
        {hasQuery && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveIndex(0);
              inputRef.current?.focus();
            }}
            aria-label="検索語をクリア"
            className="absolute right-2 inline-flex items-center justify-center w-5 h-5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 検索結果ドロップダウン */}
      {showDropdown && (
        <div
          role="listbox"
          aria-label="検索結果"
          className={`z-50 mt-1.5 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden flex flex-col max-h-[65vh] ${
            mobileFullWidthDropdown
              ? 'fixed left-3 right-3 top-auto sm:absolute sm:left-0 sm:right-auto sm:w-[440px]'
              : 'absolute left-0 right-0 md:right-auto md:w-[460px]'
          }`}
        >
          {/* 件数ヘッダー */}
          <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 text-xs text-slate-600 shrink-0">
            <span>
              検索結果：
              <strong className="text-navy-900">{results.length}件</strong>
            </span>
            <span className="hidden sm:inline text-[11px] text-slate-400">
              ↑↓ 選択 ／ Enter ジャンプ ／ Esc 閉じる
            </span>
          </div>

          {results.length === 0 ? (
            <div className="p-5 text-center space-y-3">
              <div className="text-sm font-bold text-slate-700">
                「{query.trim()}」に一致する結果が見つかりませんでした
              </div>
              <p className="text-xs text-slate-500">
                問題番号（例：問1-6、4-2）や公式名・型番で検索してみてください。
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {QUICK_HINTS.map((hint) => (
                  <button
                    key={hint}
                    type="button"
                    onClick={() => {
                      setQuery(hint);
                      setActiveIndex(0);
                      setIsOpen(true);
                      inputRef.current?.focus();
                    }}
                    className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                  >
                    {hint}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ul className="overflow-y-auto thin-scrollbar divide-y divide-slate-100">
              {results.slice(0, 40).map((entry, idx) => {
                const isSelected = idx === safeActiveIndex;
                const kindInfo = KIND_META[entry.kind];
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(entry)}
                      className={`w-full text-left px-3.5 py-2.5 transition-colors cursor-pointer space-y-1 ${
                        isSelected
                          ? 'bg-blue-50/90'
                          : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold text-white shrink-0 ${entry.badgeBgClass}`}
                        >
                          {entry.chapterLabel}
                        </span>
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-navy-800 text-white text-[10px] font-bold shrink-0">
                          {renderHighlightedText(entry.numberLabel, query)}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${kindInfo.badgeClass}`}
                        >
                          {kindInfo.icon}
                          {kindInfo.label}
                        </span>
                      </div>
                      <div className="text-xs sm:text-sm font-semibold text-navy-900 leading-snug break-words">
                        {renderHighlightedText(entry.title, query)}
                      </div>
                    </button>
                  </li>
                );
              })}
              {results.length > 40 && (
                <li className="px-3.5 py-2 text-center text-[11px] text-slate-500 bg-slate-50">
                  上位40件を表示中（さらに絞り込むにはキーワードを追加してください）
                </li>
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
