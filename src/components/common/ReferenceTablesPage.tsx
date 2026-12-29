import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Printer,
  Search,
  Share2,
  Table2,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../../config/siteConfig';
import { ComingSoonCard } from './ComingSoonCard';
import {
  filterReferenceTable,
  normalizeTableQuery,
  REFERENCE_TABLE_CATEGORIES,
  REFERENCE_TABLES,
  type ReferenceTableCategoryId,
} from '../../data/referenceTablesData';
import {
  buildReferenceTablesPrintUrl,
  isIosStandalonePwa,
  parseReferenceTablesPrintParams,
} from '../../utils/printHelper';

export interface ReferenceTablesPageProps {
  onBackToStudy: () => void;
}

const QUICK_SEARCH_CHIPS: string[] = [];

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedText(text: string, query: string): React.ReactNode {
  const q = normalizeTableQuery(query);
  if (!q) return text;
  const escaped = escapeRegExp(q);
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  if (parts.length <= 1) return text;
  return parts.map((part, idx) =>
    normalizeTableQuery(part) === q ? (
      <mark
        key={idx}
        className="bg-amber-200/90 text-navy-900 rounded px-0.5 font-semibold"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

/**
 * 頻出表タブ（教科書・講義資料の主要数表・検索・A4印刷対応）
 */
const ReferenceTablesPageInner: React.FC<ReferenceTablesPageProps> = ({
  onBackToStudy,
}) => {
  const initialPrintParams = useMemo(
    () =>
      parseReferenceTablesPrintParams(
        typeof window !== 'undefined' ? window.location.search : ''
      ),
    []
  );

  const validInitialCategory = useMemo<'all' | ReferenceTableCategoryId>(() => {
    const found = REFERENCE_TABLE_CATEGORIES.find(
      (c) => c.id === initialPrintParams.category
    );
    return found ? found.id : 'all';
  }, [initialPrintParams.category]);

  const [selectedCategory, setSelectedCategory] = useState<
    'all' | ReferenceTableCategoryId
  >(validInitialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [pageBreakPerTable, setPageBreakPerTable] = useState(
    initialPrintParams.pageBreak
  );
  const [printFallbackMode, setPrintFallbackMode] = useState<
    null | 'ios-pwa' | 'blocked' | 'autoprint-tap'
  >(null);
  const [copied, setCopied] = useState(false);

  const isIosPwa = useMemo(() => isIosStandalonePwa(), []);
  const canShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const printCheckTimerRef = useRef<number | null>(null);
  const copiedTimerRef = useRef<number | null>(null);
  const beforePrintCleanupRef = useRef<(() => void) | null>(null);

  const printUrl = useMemo(
    () =>
      typeof window !== 'undefined'
        ? buildReferenceTablesPrintUrl(
            `${window.location.origin}${window.location.pathname}`,
            {
              pageBreak: pageBreakPerTable,
              category: selectedCategory,
            }
          )
        : '#tables',
    [pageBreakPerTable, selectedCategory]
  );

  useEffect(() => {
    return () => {
      if (printCheckTimerRef.current !== null) {
        window.clearTimeout(printCheckTimerRef.current);
      }
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
      beforePrintCleanupRef.current?.();
      beforePrintCleanupRef.current = null;
    };
  }, []);

  // Safari 等で ?autoprint=1 付き URL を開いた際に自動印刷を試行する
  useEffect(() => {
    if (!initialPrintParams.autoprint || isIosPwa) return;
    if (typeof window === 'undefined') return;

    window.history.replaceState(null, '', `${window.location.pathname}#tables`);

    let cancelled = false;
    let printTriggered = false;
    let openTimer: number | null = null;
    let fallbackTimer: number | null = null;

    const handleBeforePrint = () => {
      printTriggered = true;
    };
    window.addEventListener('beforeprint', handleBeforePrint);

    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();

    void fontsReady.then(() => {
      if (cancelled) return;
      openTimer = window.setTimeout(() => {
        if (cancelled) return;
        try {
          window.print();
        } catch {
          setPrintFallbackMode('autoprint-tap');
          return;
        }
        fallbackTimer = window.setTimeout(() => {
          if (!cancelled && !printTriggered && document.hasFocus()) {
            setPrintFallbackMode('autoprint-tap');
          }
        }, 700);
      }, 350);
    });

    return () => {
      cancelled = true;
      window.removeEventListener('beforeprint', handleBeforePrint);
      if (openTimer !== null) window.clearTimeout(openTimer);
      if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
    };
  }, [initialPrintParams.autoprint, isIosPwa]);

  const handlePrint = useCallback(() => {
    if (printCheckTimerRef.current !== null) {
      window.clearTimeout(printCheckTimerRef.current);
      printCheckTimerRef.current = null;
    }
    beforePrintCleanupRef.current?.();
    beforePrintCleanupRef.current = null;

    if (isIosPwa) {
      setPrintFallbackMode('ios-pwa');
      return;
    }

    setPrintFallbackMode(null);
    let printTriggered = false;

    const handleBeforePrint = () => {
      printTriggered = true;
    };
    window.addEventListener('beforeprint', handleBeforePrint, { once: true });
    beforePrintCleanupRef.current = () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
    };

    try {
      window.print();
    } catch {
      beforePrintCleanupRef.current?.();
      beforePrintCleanupRef.current = null;
      setPrintFallbackMode('blocked');
      return;
    }

    printCheckTimerRef.current = window.setTimeout(() => {
      printCheckTimerRef.current = null;
      beforePrintCleanupRef.current?.();
      beforePrintCleanupRef.current = null;
      if (!printTriggered && document.hasFocus()) {
        setPrintFallbackMode('blocked');
      }
    }, 700);
  }, [isIosPwa]);

  const handleCopyPrintUrl = useCallback(async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(printUrl);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = printUrl;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        ok = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
      copiedTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copiedTimerRef.current = null;
      }, 2500);
    }
  }, [printUrl]);

  const handleSharePrintUrl = useCallback(() => {
    if (
      typeof navigator === 'undefined' ||
      typeof navigator.share !== 'function'
    ) {
      return;
    }
    void navigator
      .share({
        title: SITE_CONFIG.printTitles.referenceTables,
        url: printUrl,
      })
      .catch(() => undefined);
  }, [printUrl]);

  const categoryMetaMap = useMemo(
    () => new Map(REFERENCE_TABLE_CATEGORIES.map((c) => [c.id, c])),
    []
  );

  const normalizedQuery = normalizeTableQuery(searchQuery);

  const filteredResults = useMemo(() => {
    return REFERENCE_TABLES.filter(
      (t) => selectedCategory === 'all' || t.category === selectedCategory
    )
      .map((table) => {
        const { matchedTable, matchedRowIndices } = filterReferenceTable(
          table,
          searchQuery
        );
        return { table, matchedTable, matchedRowIndices };
      })
      .filter((item) => item.matchedTable);
  }, [selectedCategory, searchQuery]);

  const totalMatchedRows = useMemo(
    () =>
      filteredResults.reduce(
        (sum, item) => sum + item.matchedRowIndices.length,
        0
      ),
    [filteredResults]
  );

  const selectedCategoryLabel =
    selectedCategory === 'all'
      ? `全${REFERENCE_TABLES.length}数表（${REFERENCE_TABLE_CATEGORIES.length}カテゴリ）`
      : (categoryMetaMap.get(selectedCategory)?.label ?? '');

  return (
    <div
      className={`ref-tables-root space-y-5 print:space-y-2.5 ${
        pageBreakPerTable ? 'ref-tables-page-break' : ''
      }`}
    >
      {/* 印刷時専用タイトルヘッダー */}
      <div className="hidden print:block border-b-2 border-navy-900 pb-1.5 mb-2">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-[13pt] font-extrabold text-navy-900 leading-tight">
              {SITE_CONFIG.printTitles.referenceTables}
            </h1>
            <p className="text-[7.5pt] text-slate-600 mt-0.5">
              対象：{selectedCategoryLabel}
              {normalizedQuery ? ` ／ 絞り込み：「${searchQuery}」` : ''}
            </p>
          </div>
          <span className="text-[7.5pt] font-semibold text-slate-500">
            A4縦 印刷用
          </span>
        </div>
      </div>

      {/* 戻るバー（印刷非表示） */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToStudy}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs sm:text-sm font-bold text-navy-900 shadow-sm transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-sky-700" />
          <span>問題集に戻る</span>
        </button>
        <span className="text-xs font-semibold text-slate-500">
          数値シミュレーション 教科書・講義資料 主要数表
        </span>
      </div>

      {/* イントロ＆印刷ツールバー（印刷非表示） */}
      <section className="print:hidden rounded-2xl bg-gradient-to-br from-navy-900 via-sky-950 to-slate-900 text-white p-5 sm:p-7 shadow-md relative overflow-hidden space-y-4">
        <div
          className="pointer-events-none absolute -right-12 -top-12 w-52 h-52 rounded-full border-[18px] border-white/10"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-400/20 border border-sky-200/35 text-sky-100">
              <Table2 className="w-3.5 h-3.5" />
              {REFERENCE_TABLES.length > 0
                ? `REFERENCE TABLES ／ 全${REFERENCE_TABLES.length}数表`
                : 'REFERENCE TABLES ／ 準備中'}
            </span>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight leading-snug">
              頻出表（主要数表・検索・A4印刷）
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-2xl">
              {REFERENCE_TABLES.length > 0
                ? '教科書・講義資料の主要数表をここに収録しています。キーワードや条件でのリアルタイム絞り込み・ハイライト・スマホ先頭列固定・A4印刷（複数ページ見出し繰り返し）に対応しています。'
                : '講義資料の投入後、数値シミュレーションで頻出の数表・係数表・誤差比較表をここに収録します（現在準備中）。'}
            </p>
          </div>

          <div className="flex flex-col items-stretch lg:items-end gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-navy-900 font-bold text-sm shadow-sm hover:bg-sky-50 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 text-sky-700" />
              <span>🖨️ 表示中の表をA4印刷 / PDF保存</span>
            </button>

            <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer select-none px-1">
              <input
                type="checkbox"
                checked={pageBreakPerTable}
                onChange={(e) => setPageBreakPerTable(e.target.checked)}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              <span>表ごとに改ページ</span>
            </label>

            {isIosPwa && (
              <p className="text-[11px] text-sky-200 leading-snug lg:text-right px-1">
                ※ホーム画面PWAではiOS仕様によりSafari経由で印刷します
              </p>
            )}
          </div>
        </div>

        <p className="relative z-10 text-[11px] sm:text-xs text-sky-100/90 border-t border-white/15 pt-3">
          ※印刷設定で『A4・縦』『背景のグラフィック：ON』推奨（大規模表は複数ページにまたがっても見出し行が自動繰り返しされます）
        </p>

        {/* iOS PWA / 制限ブラウザ / autoprint フォールバック */}
        {printFallbackMode === 'autoprint-tap' && (
          <div
            role="status"
            className="relative z-10 flex items-start justify-between gap-3 rounded-xl bg-sky-500/25 border border-sky-200/40 px-4 py-3 text-xs sm:text-sm text-sky-50"
          >
            <p className="leading-relaxed">
              Safari で印刷用ページを開きました。上の「表示中の表をA4印刷 / PDF保存」ボタンをタップして印刷／PDF保存してください。
            </p>
            <button
              type="button"
              onClick={() => setPrintFallbackMode(null)}
              aria-label="案内を閉じる"
              className="shrink-0 p-1 rounded-lg hover:bg-white/15 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {(printFallbackMode === 'ios-pwa' || printFallbackMode === 'blocked') && (
          <div
            role="alert"
            className="relative z-10 rounded-xl bg-white text-slate-800 border border-amber-300 shadow-md p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h3 className="font-bold text-sm sm:text-base text-navy-900">
                  {printFallbackMode === 'ios-pwa'
                    ? 'iPhone / iPad のホーム画面アプリでは印刷ボタンが使えません'
                    : 'お使いの環境では印刷画面を開けませんでした'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {printFallbackMode === 'ios-pwa'
                    ? 'iOS の仕様により、ホーム画面に追加したアプリ内ではブラウザの印刷機能が制限されています。下のボタンから Safari で開くと、そのまま A4 印刷・PDF 保存ができます。'
                    : 'アプリ内ブラウザ等の制限で印刷ボタンが無効化されている可能性があります。Safari / Chrome で開くか、共有・メニューから「プリント」（PC は Ctrl+P / Cmd+P）をお試しください。'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPrintFallbackMode(null)}
                aria-label="案内を閉じる"
                className="shrink-0 p-1 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyPrintUrl}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-navy-800 hover:bg-navy-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span>コピーしました！Safariに貼り付けて開く</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>印刷用URLをコピー</span>
                  </>
                )}
              </button>

              {canShare && (
                <button
                  type="button"
                  onClick={handleSharePrintUrl}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-300 text-sky-900 text-xs font-bold transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>共有メニューを開く</span>
                </button>
              )}

              <a
                href={printUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>別タブ（Safariビュー）で開く</span>
              </a>
            </div>
          </div>
        )}
      </section>

      {REFERENCE_TABLES.length === 0 ? (
        <ComingSoonCard
          id="tables-coming-soon"
          title="頻出表は現在準備中です"
          description="講義資料や過去問がまだ登録されていないため、各種数表・係数表・手法比較表はこれから作成します。"
          plannedItems={[
            '誤差・有効桁・安定条件などの基礎まとめ表',
            '数値計算法の比較・係数表（検索・ハイライト対応）',
            'A4印刷（大規模表の見出し行自動繰り返し）',
          ]}
        />
      ) : (
        <>
          {/* カテゴリ切替タブ（印刷非表示） */}
          <nav
            aria-label="頻出表 カテゴリ切替"
            className="print:hidden bg-white rounded-2xl border border-slate-200 shadow-sm p-3 flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-navy-800 text-white border-navy-800 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              すべて表示
            </button>

            {REFERENCE_TABLE_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    active
                      ? `${cat.badgeBgClass} text-white border-transparent shadow-sm`
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </nav>

          {/* クイック検索・ハイライトバー（印刷非表示） */}
          <section className="print:hidden bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="キーワード・条件・手法名を検索"
                  aria-label="頻出表クイック検索"
                  className="w-full pl-9 pr-9 py-2 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none text-xs sm:text-sm text-slate-800 transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="検索をクリア"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="text-xs font-semibold text-slate-600 shrink-0 whitespace-nowrap">
                表示：<strong className="text-navy-900">{filteredResults.length}</strong> 表 ／{' '}
                <strong className="text-navy-900">{totalMatchedRows}</strong> 行
              </div>
            </div>

            {QUICK_SEARCH_CHIPS.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 mr-1">
                  検索例:
                </span>
                {QUICK_SEARCH_CHIPS.map((chip) => {
                  const active =
                    normalizeTableQuery(searchQuery) ===
                    normalizeTableQuery(chip);
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setSearchQuery(active ? '' : chip)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-100 border-amber-400 text-amber-950'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-sky-50 hover:border-sky-300 hover:text-sky-900'
                      }`}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* 数表カード一覧 */}
      {filteredResults.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <p className="text-sm font-bold text-slate-700">
            「{searchQuery}」に一致する表・行は見つかりませんでした。
          </p>
          <p className="text-xs text-slate-500">
            カテゴリを「すべて表示」に切り替えるか、検索語を短くしてお試しください。
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-800 text-white text-xs font-bold hover:bg-navy-700 cursor-pointer"
          >
            検索・絞り込みをクリア
          </button>
        </div>
      ) : (
        <div className="space-y-5 print:space-y-3">
          {filteredResults.map(({ table, matchedRowIndices }) => {
            const catMeta = categoryMetaMap.get(table.category);
            const badgeBg = catMeta?.badgeBgClass ?? 'bg-navy-800';
            const borderCls = catMeta?.borderClass ?? 'border-navy-800';
            const accentText = catMeta?.accentTextClass ?? 'text-navy-900';

            return (
              <section
                key={table.id}
                id={table.id}
                className={`ref-table-card ${
                  table.isLargeTable
                    ? 'ref-table-card-large'
                    : 'ref-table-card-compact'
                } bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 print:p-2.5 print:rounded-lg space-y-3 print:space-y-1.5`}
              >
                {/* 表見出し */}
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 border-b-2 ${borderCls} pb-2`}
                >
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-extrabold text-white shrink-0 ${badgeBg}`}
                    >
                      {table.numberCircle}
                    </span>
                    <h3
                      className={`font-extrabold text-sm sm:text-base print:text-[9.5pt] leading-snug ${accentText}`}
                    >
                      {table.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {normalizedQuery && (
                      <span className="print:hidden inline-flex items-center px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-[10px] font-bold text-amber-900">
                        {matchedRowIndices.length}件一致
                      </span>
                    )}
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[11px] print:text-[7pt] font-semibold text-slate-600">
                      {table.sourceBadge}
                    </span>
                  </div>
                </div>

                {/* 前置き注記・ルール */}
                {table.leadNotes && (
                  <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 print:py-1">
                    {table.leadNotes}
                  </div>
                )}

                {/* 表本体（スマホ横スクロール＋先頭列固定） */}
                <div className="overflow-x-auto thin-scrollbar rounded-xl border border-slate-200">
                  <table className="min-w-full border-collapse text-xs print:text-[7.1pt]">
                    <thead className={`${badgeBg} text-white`}>
                      <tr>
                        {table.headers.map((h, hIdx) => {
                          const alignCls =
                            h.align === 'center'
                              ? 'text-center'
                              : h.align === 'right'
                                ? 'text-right'
                                : 'text-left';
                          return (
                            <th
                              key={hIdx}
                              className={`px-2.5 py-2 font-bold whitespace-nowrap ${alignCls} ${
                                hIdx === 0
                                  ? `ref-table-sticky-col sticky left-0 z-10 ${badgeBg} shadow-[1px_0_0_rgba(255,255,255,0.2)]`
                                  : ''
                              }`}
                            >
                              {h.label}
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white text-slate-800">
                      {matchedRowIndices.map((rowIdx, displayIdx) => {
                        const row = table.rows[rowIdx];
                        const isSearchHit = Boolean(normalizedQuery);
                        const rowBg = isSearchHit
                          ? 'bg-amber-50/90'
                          : row.highlightImportant
                            ? 'bg-sky-50/80'
                            : displayIdx % 2 === 1
                              ? 'bg-slate-50/75'
                              : 'bg-white';
                        const stickyBg = isSearchHit
                          ? 'bg-amber-50'
                          : row.highlightImportant
                            ? 'bg-sky-50'
                            : displayIdx % 2 === 1
                              ? 'bg-slate-50'
                              : 'bg-white';

                        return (
                          <tr key={rowIdx} className={rowBg}>
                            {row.cells.map((cell, cIdx) => {
                              const alignCls =
                                table.headers[cIdx]?.align === 'center'
                                  ? 'text-center'
                                  : table.headers[cIdx]?.align === 'right'
                                    ? 'text-right'
                                    : 'text-left';
                              const content =
                                typeof cell === 'string'
                                  ? renderHighlightedText(cell, searchQuery)
                                  : cell;
                              return (
                                <td
                                  key={cIdx}
                                  className={`px-2.5 py-1.5 align-middle ${alignCls} ${
                                    cIdx === 0
                                      ? `ref-table-sticky-col sticky left-0 z-10 font-bold text-navy-900 whitespace-nowrap ${stickyBg} shadow-[1px_0_0_#e2e8f0]`
                                      : ''
                                  } ${
                                    typeof cell === 'string' &&
                                    /^[0-9.,〜\s\-()<>]+$/.test(cell)
                                      ? 'font-mono whitespace-nowrap'
                                      : ''
                                  }`}
                                >
                                  {content}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* 補足注記 */}
                {table.footerNotes && (
                  <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-1.5">
                    {table.footerNotes}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
        </>
      )}
    </div>
  );
};

export const ReferenceTablesPage = React.memo(ReferenceTablesPageInner);
export default ReferenceTablesPage;
