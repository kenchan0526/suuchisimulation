import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Printer,
  Share2,
  Sigma,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../../config/siteConfig';
import type { ChapterId } from '../../types/content';
import {
  buildFormulaPrintUrl,
  isIosStandalonePwa,
  parseFormulaPrintParams,
} from '../../utils/printHelper';
import { ComingSoonCard } from '../common/ComingSoonCard';

export interface FormulaSheetViewProps {
  onSelectChapter: (chapterId: ChapterId) => void;
}

/**
 * 全章横断の公式シート（A4印刷対応・章ごと改ページデフォルトON・iOS PWAガイド付き）
 */
const FormulaSheetViewInner: React.FC<FormulaSheetViewProps> = () => {
  const initialPrintParams = useMemo(
    () =>
      parseFormulaPrintParams(
        typeof window !== 'undefined' ? window.location.search : ''
      ),
    []
  );
  const [pageBreakPerChapter, setPageBreakPerChapter] = useState(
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
        ? buildFormulaPrintUrl(
            `${window.location.origin}${window.location.pathname}`,
            pageBreakPerChapter
          )
        : '#formulas',
    [pageBreakPerChapter]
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

  useEffect(() => {
    if (!initialPrintParams.autoprint || isIosPwa) return;
    if (typeof window === 'undefined') return;

    window.history.replaceState(null, '', `${window.location.pathname}#formulas`);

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
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') {
      return;
    }
    void navigator
      .share({
        title: SITE_CONFIG.printTitles.formulaSheet,
        url: printUrl,
      })
      .catch(() => undefined);
  }, [printUrl]);

  return (
    <div
      className={`formula-sheet-root space-y-6 print:space-y-3 ${
        pageBreakPerChapter ? 'formula-page-break-chapters' : ''
      }`}
    >
      {/* 印刷時専用タイトルヘッダー */}
      <div className="hidden print:block border-b-2 border-navy-900 pb-2 mb-3">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-lg font-extrabold text-navy-900 leading-tight">
              {SITE_CONFIG.printTitles.formulaSheet}
            </h1>
            <p className="text-[8.5pt] text-slate-600 mt-0.5">
              {SITE_CONFIG.academicYearLabel}
            </p>
          </div>
          <span className="text-[8pt] font-semibold text-slate-500">
            A4縦 印刷用
          </span>
        </div>
      </div>

      {/* 画面用イントロバナー（印刷非表示） */}
      <section className="print:hidden rounded-2xl bg-gradient-to-br from-navy-900 via-slate-900 to-teal-950 text-white p-5 sm:p-8 shadow-md space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-400/20 border border-teal-200/35 text-teal-100">
              <Sigma className="w-3.5 h-3.5" />
              FORMULA SHEET ／ A4印刷対応
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              全章横断 主要公式・基準値シート
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-2xl">
              講義資料の投入後、各章の主要公式・アルゴリズム・基準値をここに集約します（現在準備中）。
            </p>
          </div>

          <div className="flex flex-col items-stretch lg:items-end gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-navy-900 font-bold text-sm shadow-sm hover:bg-teal-50 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 text-teal-700" />
              A4印刷 / PDF保存
            </button>
            <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer select-none px-1">
              <input
                type="checkbox"
                checked={pageBreakPerChapter}
                onChange={(e) => setPageBreakPerChapter(e.target.checked)}
                className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              />
              <span>章ごとに改ページして印刷（推奨）</span>
            </label>
            {isIosPwa && (
              <p className="text-[11px] text-teal-200/95 leading-snug lg:text-right px-1">
                ※ホーム画面PWAではiOS仕様によりSafari経由で印刷します
              </p>
            )}
          </div>
        </div>

        {printFallbackMode === 'autoprint-tap' && (
          <div
            role="status"
            className="flex items-start justify-between gap-3 rounded-xl bg-teal-500/20 border border-teal-200/40 px-4 py-3 text-xs text-teal-50"
          >
            <p>
              Safari で印刷用ページを開きました。上の「A4印刷 / PDF保存」ボタンをタップして印刷／PDF保存してください。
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
            className="rounded-xl bg-white text-slate-800 border border-amber-300 shadow-md p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-navy-900">
                  {printFallbackMode === 'ios-pwa'
                    ? 'iPhone / iPad のホーム画面アプリでは印刷ボタンが使えません'
                    : 'お使いの環境では印刷画面を開けませんでした'}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  下のボタンから Safari で開くか URL をコピーして貼り付けると、そのまま A4 印刷・PDF 保存ができます。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPrintFallbackMode(null)}
                aria-label="案内を閉じる"
                className="shrink-0 p-1 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyPrintUrl}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-navy-800 hover:bg-navy-700 text-white text-xs font-bold cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-50 hover:bg-teal-100 border border-teal-300 text-teal-900 text-xs font-bold cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>共有メニューを開く</span>
                </button>
              )}
              <a
                href={printUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>別タブ（Safariビュー）で開く</span>
              </a>
            </div>
          </div>
        )}
      </section>

      <ComingSoonCard
        id="formulas-coming-soon"
        title="主要公式・基準値シートは現在準備中です"
        description="講義資料や過去問がまだ登録されていないため、公式・条件・丸め規則の一覧はこれから作成します。"
        plannedItems={[
          '章別の主要公式・更新式・収束条件のまとめ',
          '記号定義・誤差指標・単位換算の整理',
          'A4印刷／PDF保存（章ごと改ページ対応）',
        ]}
      />
    </div>
  );
};

export const FormulaSheetView = React.memo(FormulaSheetViewInner);
export default FormulaSheetView;
