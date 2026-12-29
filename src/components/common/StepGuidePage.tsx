import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  ListChecks,
  Printer,
  Share2,
  Table2,
  X,
} from 'lucide-react';
import { SITE_CONFIG } from '../../config/siteConfig';
import { ComingSoonCard } from './ComingSoonCard';
import { STEP_GUIDE_FIELDS } from '../../data/stepGuideData';
import {
  buildStepGuidePrintUrl,
  isIosStandalonePwa,
  parseStepGuidePrintParams,
  type StepGuidePrintScope,
} from '../../utils/printHelper';

export interface StepGuidePageProps {
  onBackToStudy: () => void;
  onOpenReferenceTables?: () => void;
}

/**
 * 再現性ステップ解法まとめ（A4印刷対応）
 * - 分野切替タブ（全分野まとめ／各分野個別表示）
 * - A4印刷 / PDF保存（印刷対象切替・分野ごと改ページデフォルトON・iOS PWA Safariガイド対応）
 */
const StepGuidePageInner: React.FC<StepGuidePageProps> = ({
  onBackToStudy,
  onOpenReferenceTables,
}) => {
  const initialPrintParams = useMemo(
    () =>
      parseStepGuidePrintParams(
        typeof window !== 'undefined' ? window.location.search : ''
      ),
    []
  );

  const validInitialFieldId = useMemo(() => {
    if (
      initialPrintParams.fieldId !== 'all' &&
      STEP_GUIDE_FIELDS.some((f) => f.id === initialPrintParams.fieldId)
    ) {
      return initialPrintParams.fieldId;
    }
    return 'all';
  }, [initialPrintParams.fieldId]);

  const [selectedFieldId, setSelectedFieldId] = useState<string>(
    validInitialFieldId
  );
  const [printScope, setPrintScope] = useState<StepGuidePrintScope>(
    validInitialFieldId === 'all' ? 'all' : initialPrintParams.scope
  );
  const [pageBreakPerField, setPageBreakPerField] = useState<boolean>(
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

  // 「全分野まとめ表示」タブ選択時は自動的に全分野印刷とする
  const effectivePrintScope: StepGuidePrintScope =
    selectedFieldId === 'all' ? 'all' : printScope;

  const printUrl = useMemo(
    () =>
      typeof window !== 'undefined'
        ? buildStepGuidePrintUrl(
            `${window.location.origin}${window.location.pathname}`,
            {
              pageBreak: pageBreakPerField,
              scope: effectivePrintScope,
              fieldId: selectedFieldId,
            }
          )
        : '#step-guide',
    [pageBreakPerField, effectivePrintScope, selectedFieldId]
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

  // Safari 等で ?autoprint=1 付き URL を開いた際に自動で印刷ダイアログを試行する
  useEffect(() => {
    if (!initialPrintParams.autoprint || isIosPwa) return;
    if (typeof window === 'undefined') return;

    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}#step-guide`
    );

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
        title: SITE_CONFIG.printTitles.stepGuide,
        url: printUrl,
      })
      .catch(() => undefined);
  }, [printUrl]);

  const handleSelectField = (fieldId: string) => {
    setSelectedFieldId(fieldId);
    if (fieldId === 'all') {
      setPrintScope('all');
    } else if (selectedFieldId === 'all') {
      // 全表示から個別分野へ切り替えた際は既定で「表示中分野を印刷」にする
      setPrintScope('current');
    }
  };

  // 画面上と印刷時の表示対象を制御
  const fieldsToRender =
    selectedFieldId === 'all' || effectivePrintScope === 'all'
      ? STEP_GUIDE_FIELDS
      : STEP_GUIDE_FIELDS.filter((f) => f.id === selectedFieldId);

  const selectedFieldTitle =
    selectedFieldId === 'all'
      ? `全${STEP_GUIDE_FIELDS.length}分野まとめ`
      : (STEP_GUIDE_FIELDS.find((f) => f.id === selectedFieldId)?.shortLabel ??
        '');

  return (
    <div
      className={`step-guide-root space-y-6 print:space-y-2 ${
        pageBreakPerField ? 'step-guide-page-break-fields' : ''
      }`}
    >
      {/* 印刷時専用タイトルヘッダー */}
      <div className="hidden print:block border-b-2 border-navy-900 pb-1.5 mb-2">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-[14pt] font-extrabold text-navy-900 leading-tight">
              {SITE_CONFIG.printTitles.stepGuide}
            </h1>
            <p className="text-[8pt] text-slate-600 mt-0.5">
              {SITE_CONFIG.academicYearLabel} ／{' '}
              {effectivePrintScope === 'all'
                ? STEP_GUIDE_FIELDS.length > 0
                  ? `全${STEP_GUIDE_FIELDS.length}分野収録`
                  : '準備中'
                : `抜粋：${selectedFieldTitle}`}
            </p>
          </div>
          <span className="text-[7.5pt] font-semibold text-slate-500">
            A4縦 印刷用
          </span>
        </div>
      </div>

      {/* 画面上部：「問題集に戻る」バー（印刷非表示） */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToStudy}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs sm:text-sm font-bold text-navy-900 shadow-sm transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-indigo-700" />
          <span>問題集に戻る</span>
        </button>

        {onOpenReferenceTables ? (
          <button
            type="button"
            onClick={onOpenReferenceTables}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs font-bold text-sky-900 transition-colors cursor-pointer"
          >
            <Table2 className="w-3.5 h-3.5 text-sky-700" />
            <span>全主要数表（頻出表タブ）を開く →</span>
          </button>
        ) : (
          <span className="text-xs font-semibold text-slate-500">
            講義資料準拠・A4印刷対応
          </span>
        )}
      </div>

      {/* イントロ＆印刷ツールバー（印刷非表示） */}
      <section className="print:hidden rounded-2xl bg-gradient-to-br from-navy-900 via-indigo-950 to-slate-900 text-white p-5 sm:p-7 shadow-md relative overflow-hidden space-y-5">
        <div
          className="pointer-events-none absolute -right-12 -top-12 w-52 h-52 rounded-full border-[18px] border-white/10"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-400/20 border border-indigo-200/35 text-indigo-100">
              <ListChecks className="w-3.5 h-3.5" />
              {STEP_GUIDE_FIELDS.length > 0
                ? `STEP GUIDE ／ 全${STEP_GUIDE_FIELDS.length}分野`
                : 'STEP GUIDE ／ 準備中'}
            </span>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight leading-snug">
              再現性ステップ解法まとめ
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-2xl">
              {STEP_GUIDE_FIELDS.length > 0
                ? '到達度評価試験の全計算・設計分野について「使う値・参照表 → 計算式 → 出力値 → ミス防止・検算」の再現手順を1ページに集約しました。そのままA4で印刷／PDF保存して持ち込み・直前確認に活用できます。'
                : '講義資料の投入後、各計算・アルゴリズム分野の「使う値 → 計算式 → 出力値 → ミス防止・検算」の再現手順をここに集約します（現在準備中）。'}
            </p>
          </div>

          <div className="flex flex-col items-stretch lg:items-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-navy-900 font-bold text-sm shadow-sm hover:bg-indigo-50 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 text-indigo-700" />
              <span>🖨️ A4印刷 / PDF保存</span>
            </button>

            {/* 印刷対象切替 */}
            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-1.5 bg-white/10 p-1 rounded-xl border border-white/15">
              <button
                type="button"
                onClick={() => setPrintScope('current')}
                disabled={selectedFieldId === 'all'}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  effectivePrintScope === 'current'
                    ? 'bg-white text-indigo-950 shadow-sm'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                現在表示中の分野を印刷
              </button>
              <button
                type="button"
                onClick={() => setPrintScope('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  effectivePrintScope === 'all'
                    ? 'bg-white text-indigo-950 shadow-sm'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                {STEP_GUIDE_FIELDS.length > 0
                  ? `全${STEP_GUIDE_FIELDS.length}分野をまとめて印刷`
                  : '全分野をまとめて印刷'}
              </button>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer select-none px-1">
              <input
                type="checkbox"
                checked={pageBreakPerField}
                onChange={(e) => setPageBreakPerField(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>分野ごとに改ページして印刷</span>
            </label>

            {isIosPwa && (
              <p className="text-[11px] text-indigo-200 leading-snug lg:text-right px-1">
                ※ホーム画面PWAではiOS仕様によりSafari経由で印刷します
              </p>
            )}
          </div>
        </div>

        {/* 印刷のコツ1行補足 */}
        <p className="relative z-10 text-[11px] sm:text-xs text-indigo-100/90 border-t border-white/15 pt-3">
          ※印刷ダイアログで『A4・縦』『背景のグラフィックをON』『余白：最小または標準』にすると綺麗に出力されます
        </p>

        {/* iOS PWA・制限ブラウザ・autoprint フォールバック案内 */}
        {printFallbackMode === 'autoprint-tap' && (
          <div
            role="status"
            className="relative z-10 flex items-start justify-between gap-3 rounded-xl bg-indigo-500/25 border border-indigo-200/40 px-4 py-3 text-xs sm:text-sm text-indigo-50"
          >
            <p className="leading-relaxed">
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
                    ? 'iOS の仕様により、ホーム画面に追加したアプリ内ではブラウザの印刷機能が制限されています。下のボタンから Safari で開くと、そのまま A4 印刷・PDF 保存ができます（対象分野・改ページ設定も引き継ぎます）。'
                    : 'アプリ内ブラウザ等の制限で印刷ボタンが無効化されている可能性があります。Safari / Chrome で開くか、ブラウザの共有・メニューから「プリント」（PC は Ctrl+P / Cmd+P）をお試しください。'}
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
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-300 text-indigo-900 text-xs font-bold transition-colors cursor-pointer"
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

      {/* 分野切替タブ／準備中カード */}
      {STEP_GUIDE_FIELDS.length === 0 ? (
        <ComingSoonCard
          id="step-guide-coming-soon"
          title="再現性ステップ解法まとめは現在準備中です"
          description="講義資料や過去問がまだ登録されていないため、各分野の手順カード・早見ミニ表はこれから作成します。"
          plannedItems={[
            '出題パターン別の「使う値 → 計算式 → 出力値」再現手順',
            '丸め規則・収束判定・検算ポイントの整理',
            'A4印刷／PDF保存（分野ごと改ページ対応）',
          ]}
        />
      ) : (
        <>
          <nav
            aria-label="ステップ解法 分野切替"
            className="print:hidden bg-white rounded-2xl border border-slate-200 shadow-sm p-3 flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => handleSelectField('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                selectedFieldId === 'all'
                  ? 'bg-navy-800 text-white border-navy-800 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              全{STEP_GUIDE_FIELDS.length}分野まとめ表示
            </button>

            {STEP_GUIDE_FIELDS.map((field) => {
              const active = selectedFieldId === field.id;
              return (
                <button
                  key={field.id}
                  type="button"
                  onClick={() => handleSelectField(field.id)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    active
                      ? `${field.badgeBgClass} text-white border-transparent shadow-sm`
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span>
                    {field.circleNumber}
                    {field.shortLabel}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* 各分野カード本体 */}
          <div className="space-y-6 print:space-y-3">
        {fieldsToRender.map((field) => {
          // 画面上は選択中のみ表示（印刷対象が all のときは他分野に hidden print:block）
          const hiddenOnScreen =
            selectedFieldId !== 'all' && selectedFieldId !== field.id;

          return (
            <article
              key={field.id}
              id={field.id}
              className={`step-guide-field bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-4 print:space-y-2.5 print:rounded-lg print:shadow-none ${
                hiddenOnScreen ? 'hidden print:block' : ''
              }`}
            >
              {/* 1. 分野ヘッダー */}
              <header
                className={`block static bg-transparent border-0 shadow-none p-0 !border-b-2 ${field.borderClass} pb-2.5 space-y-2`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-extrabold text-white shrink-0 ${field.badgeBgClass}`}
                  >
                    分野 {field.circleNumber}
                  </span>
                  <h3
                    className={`font-extrabold text-base sm:text-lg print:text-[11.5pt] leading-snug ${field.accentTextClass}`}
                  >
                    {field.title}
                  </h3>
                </div>
                <div
                  className={`rounded-lg px-3 py-1.5 text-xs print:text-[8.2pt] text-slate-700 border border-slate-200/80 ${field.softBgClass}`}
                >
                  <strong className="text-navy-900 mr-1.5">
                    こんな問題が出たらこの手順！
                  </strong>
                  <span>{field.applicableScenes}</span>
                </div>
              </header>

              {/* 2. 参照する教科書・配布資料バッジ一覧 */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 mr-1">
                  <BookOpen className="w-3.5 h-3.5" />
                  参照資料:
                </span>
                {field.references.map((ref) => (
                  <span
                    key={ref}
                    className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-[11px] print:text-[7.2pt] font-medium text-slate-700"
                  >
                    {ref}
                  </span>
                ))}
              </div>

              {/* 記号混同防止注釈 */}
              {field.symbolNote && (
                <div className="step-guide-caution-box rounded-lg bg-amber-50/70 border border-amber-200 px-3 py-1.5 text-[11.5px] print:text-[7.5pt] text-amber-950 leading-relaxed">
                  {field.symbolNote}
                </div>
              )}

              {/* 3. STEP 1〜N の再現性手順カード */}
              <div className="space-y-3 print:space-y-2">
                {field.steps.map((step) => (
                  <div
                    key={`${field.id}-${step.stepLabel}`}
                    className="step-guide-step rounded-xl border border-slate-200 bg-white overflow-hidden"
                  >
                    <div
                      className={`flex items-center gap-2 px-3.5 py-2 print:py-1 border-b border-slate-200 ${field.softBgClass}`}
                    >
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] print:text-[7.5pt] font-extrabold text-white shrink-0 ${field.badgeBgClass}`}
                      >
                        {step.stepLabel}
                      </span>
                      <h4 className="font-bold text-xs sm:text-sm print:text-[9pt] text-navy-900 leading-snug">
                        {step.title}
                      </h4>
                    </div>

                    <div className="p-3.5 print:p-2 space-y-2 print:space-y-1.5 text-xs sm:text-[13px] print:text-[8.1pt] leading-relaxed text-slate-800">
                      {/* 使う値・参照表 */}
                      <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-2">
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] print:text-[6.8pt] font-bold text-slate-700 shrink-0 w-fit mt-0.5">
                          使う値・参照表
                        </span>
                        <div className="flex-1 min-w-0">
                          {step.inputsAndRefs}
                        </div>
                      </div>

                      {/* 計算式 */}
                      {step.formulas && (
                        <div className="step-guide-formula-box rounded-lg bg-slate-50 border border-slate-200 px-3 py-1.5 print:py-1 overflow-x-auto thin-scrollbar">
                          <div className="text-[10px] print:text-[6.8pt] font-bold text-slate-500 mb-0.5">
                            計算式
                          </div>
                          {step.formulas}
                        </div>
                      )}

                      {/* 求める出力値 */}
                      <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-2">
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[10px] print:text-[6.8pt] font-bold text-emerald-800 shrink-0 w-fit mt-0.5">
                          求める出力値
                        </span>
                        <div className="flex-1 min-w-0 font-medium text-slate-900">
                          {step.output}
                        </div>
                      </div>

                      {/* ミス防止・検算ポイント */}
                      {step.caution && (
                        <div className="step-guide-caution-box flex items-start gap-1.5 rounded-lg bg-amber-50 border border-amber-300 px-2.5 py-1.5 print:py-1 text-amber-950 text-[11.5px] print:text-[7.5pt]">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0 leading-relaxed">
                            {step.caution}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* 4. 早見ミニ表 */}
              {field.miniTables && field.miniTables.length > 0 && (
                <div className="space-y-3 print:space-y-2 pt-1">
                  {field.miniTables.map((table) => (
                    <div
                      key={table.title}
                      className="step-guide-mini-table rounded-xl border border-slate-200 overflow-hidden"
                    >
                      <div
                        className={`px-3 py-1.5 text-xs print:text-[8pt] font-bold text-white ${field.badgeBgClass}`}
                      >
                        {table.title}
                      </div>
                      <div className="overflow-x-auto thin-scrollbar">
                        <table className="min-w-full border-collapse text-xs print:text-[7.5pt]">
                          <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
                            <tr>
                              {table.headers.map((h, hIdx) => (
                                <th
                                  key={hIdx}
                                  className="px-2.5 py-1.5 text-left font-bold whitespace-nowrap"
                                >
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 bg-white text-slate-800">
                            {table.rows.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className={
                                  rIdx % 2 === 1 ? 'bg-slate-50/70' : ''
                                }
                              >
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className="px-2.5 py-1.5 align-middle leading-snug"
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      {table.caption && (
                        <p className="px-3 py-1 bg-slate-50 border-t border-slate-200 text-[11px] print:text-[7pt] text-slate-600">
                          ※{table.caption}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </article>
          );
        })}
          </div>
        </>
      )}
    </div>
  );
};

export const StepGuidePage = React.memo(StepGuidePageInner);
export default StepGuidePage;
