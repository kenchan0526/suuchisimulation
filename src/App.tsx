import React, {
  Suspense,
  lazy,
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from 'react';
import { History } from 'lucide-react';
import type {
  ActiveView,
  ChapterId,
  SearchCatalogEntry,
} from './types/content';
import { SITE_CONFIG } from './config/siteConfig';
import { CHAPTERS_META, getChapterMeta } from './data/chaptersMeta';
import { findCatalogEntryById } from './data/searchIndex';
import { PracticeModeProvider } from './context/PracticeModeContext';
import { ReviewMarkProvider } from './context/ReviewMarkContext';
import { SvgDefs } from './components/common/SvgDefs';
import { PwaStatusToast } from './components/common/PwaStatusToast';
import { ChangelogModal } from './components/common/ChangelogModal';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { ChapterNavFooter } from './components/layout/ChapterNavFooter';

// 各章・横断ビューを遅延読み込み（新章を追加したらここへ lazy import を追加）
const Chapter1 = lazy(() => import('./chapters/Chapter1'));
const Chapter2 = lazy(() => import('./chapters/Chapter2'));
const ReviewListView = lazy(
  () => import('./components/views/ReviewListView')
);
const FormulaSheetView = lazy(
  () => import('./components/views/FormulaSheetView')
);
const StepGuidePage = lazy(
  () => import('./components/common/StepGuidePage')
);
const ReferenceTablesPage = lazy(
  () => import('./components/common/ReferenceTablesPage')
);

function isChapterId(view: ActiveView): view is ChapterId {
  return (
    view !== 'review' &&
    view !== 'formulas' &&
    view !== 'step-guide' &&
    view !== 'tables'
  );
}

function resolveRouteFromHash(rawHash: string): {
  view: ActiveView;
  anchorId: string | null;
} {
  const clean = rawHash.replace(/^#/, '').trim();
  if (!clean) return { view: 'ch1', anchorId: null };

  if (clean === 'review') return { view: 'review', anchorId: null };
  if (clean === 'formulas') return { view: 'formulas', anchorId: null };
  if (clean.startsWith('formulas-')) return { view: 'formulas', anchorId: clean };
  if (clean === 'step-guide') return { view: 'step-guide', anchorId: null };
  if (clean.startsWith('step-guide-') || clean.startsWith('sg-')) {
    return { view: 'step-guide', anchorId: clean };
  }
  if (clean === 'tables') return { view: 'tables', anchorId: null };
  if (clean.startsWith('ref-')) return { view: 'tables', anchorId: clean };

  const directChapter = CHAPTERS_META.find((c) => c.id === clean);
  if (directChapter) return { view: directChapter.id, anchorId: null };

  for (const ch of CHAPTERS_META) {
    const allIds = [
      ...ch.toc.manualItems.map((m) => m.id),
      ...ch.toc.problemItems.map((p) => p.id),
    ];
    if (allIds.includes(clean)) return { view: ch.id, anchorId: clean };
  }

  const catalogEntry = findCatalogEntryById(clean);
  if (catalogEntry) return { view: catalogEntry.chapterId, anchorId: clean };

  return { view: 'ch1', anchorId: null };
}

const ViewLoadingFallback: React.FC = () => (
  <div
    role="status"
    aria-live="polite"
    className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 space-y-4 animate-pulse"
  >
    <div className="h-7 w-1/3 bg-slate-200 rounded-lg" />
    <div className="h-4 w-2/3 bg-slate-100 rounded" />
    <div className="h-28 w-full bg-slate-100 rounded-xl" />
    <p className="text-xs text-slate-400 text-center pt-1">読み込み中...</p>
  </div>
);

interface PendingJump {
  view: ActiveView;
  anchorId: string;
  highlight: boolean;
  behavior: ScrollBehavior;
}

const AppContent: React.FC = () => {
  const initialRoute = useMemo(
    () =>
      resolveRouteFromHash(
        typeof window !== 'undefined' ? window.location.hash : ''
      ),
    []
  );

  const [activeView, setActiveView] = useState<ActiveView>(initialRoute.view);
  const [isChangelogOpen, setIsChangelogOpen] = useState(false);
  const highlightTimerRef = useRef<number | null>(null);
  const highlightedElRef = useRef<HTMLElement | null>(null);
  const pendingJumpRef = useRef<PendingJump | null>(
    initialRoute.anchorId
      ? {
          view: initialRoute.view,
          anchorId: initialRoute.anchorId,
          highlight: false,
          behavior: 'auto',
        }
      : null
  );
  const hashSyncTimerRef = useRef<number | null>(null);
  const lastActiveAnchorRef = useRef<string>('');
  const lastChapterStateRef = useRef<{
    chapterId: ChapterId;
    scrollY: number;
    anchorId: string;
  }>({
    chapterId: isChapterId(initialRoute.view) ? initialRoute.view : 'ch1',
    scrollY: 0,
    anchorId: initialRoute.anchorId ?? '',
  });
  const pendingScrollYRef = useRef<number | null>(null);

  const currentChapter = useMemo(
    () => (isChapterId(activeView) ? getChapterMeta(activeView) : null),
    [activeView]
  );

  const chapterAnchorIds = useMemo(() => {
    if (!currentChapter) return [];
    return [
      ...currentChapter.toc.manualItems.map((m) => m.id),
      ...currentChapter.toc.problemItems.map((p) => p.id),
    ];
  }, [currentChapter]);

  const [activeAnchorId, setActiveAnchorId] = useState<string>(
    initialRoute.anchorId ?? chapterAnchorIds[0] ?? ''
  );

  useEffect(() => {
    lastActiveAnchorRef.current = activeAnchorId;
  }, [activeAnchorId]);

  const scrollAndHighlight = useCallback(
    (anchorId: string, highlight: boolean, behavior: ScrollBehavior = 'smooth') => {
      const target = document.getElementById(anchorId);
      if (!target) return false;

      const headerHeight =
        document.querySelector('header')?.getBoundingClientRect().height ?? 140;
      const top = Math.max(
        0,
        target.getBoundingClientRect().top + window.scrollY - headerHeight - 16
      );
      window.scrollTo({ top, behavior });

      if (highlight) {
        if (highlightedElRef.current) {
          highlightedElRef.current.classList.remove('search-jump-highlight');
          highlightedElRef.current = null;
        }
        target.classList.remove('search-jump-highlight');
        void target.offsetWidth;
        target.classList.add('search-jump-highlight');
        highlightedElRef.current = target;

        if (highlightTimerRef.current !== null) {
          window.clearTimeout(highlightTimerRef.current);
        }
        highlightTimerRef.current = window.setTimeout(() => {
          target.classList.remove('search-jump-highlight');
          if (highlightedElRef.current === target) {
            highlightedElRef.current = null;
          }
          highlightTimerRef.current = null;
        }, 2800);
      }

      return true;
    },
    []
  );

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      if (hashSyncTimerRef.current !== null) {
        window.clearTimeout(hashSyncTimerRef.current);
      }
    };
  }, []);

  const flushPendingJump = useCallback(() => {
    const pending = pendingJumpRef.current;
    if (!pending) return;

    let attempts = 0;
    const maxAttempts = 40;
    let timerId: number | null = null;
    let cancelled = false;

    const tryScroll = () => {
      if (cancelled) return;
      if (scrollAndHighlight(pending.anchorId, pending.highlight, pending.behavior)) {
        pendingJumpRef.current = null;
        return;
      }
      attempts += 1;
      if (attempts < maxAttempts) {
        timerId = window.setTimeout(tryScroll, 60);
      } else {
        pendingJumpRef.current = null;
      }
    };

    window.requestAnimationFrame(tryScroll);

    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [scrollAndHighlight]);

  useEffect(() => {
    if (pendingJumpRef.current) {
      if (pendingJumpRef.current.view === activeView) {
        return flushPendingJump();
      }
      return;
    }
    if (pendingScrollYRef.current !== null && isChapterId(activeView)) {
      const targetY = pendingScrollYRef.current;
      pendingScrollYRef.current = null;
      const timerId = window.setTimeout(() => {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      }, 120);
      return () => window.clearTimeout(timerId);
    }
  }, [activeView, flushPendingJump]);

  useEffect(() => {
    const syncFromLocation = () => {
      const { view, anchorId } = resolveRouteFromHash(window.location.hash);
      setActiveView(view);

      if (isChapterId(view)) {
        const nextMeta = getChapterMeta(view);
        const firstAnchor =
          nextMeta.toc.manualItems[0]?.id ??
          nextMeta.toc.problemItems[0]?.id ??
          '';
        setActiveAnchorId(anchorId ?? firstAnchor);
      } else {
        setActiveAnchorId(anchorId ?? '');
      }

      if (anchorId) {
        pendingJumpRef.current = {
          view,
          anchorId,
          highlight: false,
          behavior: 'auto',
        };
        if (view === activeView) flushPendingJump();
      } else {
        pendingJumpRef.current = null;
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };

    window.addEventListener('popstate', syncFromLocation);
    window.addEventListener('hashchange', syncFromLocation);
    return () => {
      window.removeEventListener('popstate', syncFromLocation);
      window.removeEventListener('hashchange', syncFromLocation);
    };
  }, [activeView, flushPendingJump]);

  const handleSelectView = useCallback(
    (nextView: ActiveView) => {
      if (isChapterId(activeView) && !isChapterId(nextView)) {
        lastChapterStateRef.current = {
          chapterId: activeView,
          scrollY: window.scrollY,
          anchorId: lastActiveAnchorRef.current,
        };
      }

      pendingJumpRef.current = null;
      pendingScrollYRef.current = null;
      setActiveView(nextView);
      if (isChapterId(nextView)) {
        const nextMeta = getChapterMeta(nextView);
        const firstAnchor =
          nextMeta.toc.manualItems[0]?.id ??
          nextMeta.toc.problemItems[0]?.id ??
          '';
        setActiveAnchorId(firstAnchor);
      } else {
        setActiveAnchorId('');
      }

      if (window.location.hash !== `#${nextView}`) {
        window.history.pushState(null, '', `#${nextView}`);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeView]
  );

  const handleBackToStudy = useCallback(() => {
    const prev = lastChapterStateRef.current;
    pendingJumpRef.current = null;
    pendingScrollYRef.current = prev.scrollY;
    setActiveView(prev.chapterId);
    setActiveAnchorId(prev.anchorId);
    const nextHash = prev.anchorId ? `#${prev.anchorId}` : `#${prev.chapterId}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
  }, []);

  const handleSelectChapter = useCallback(
    (nextId: ChapterId) => handleSelectView(nextId),
    [handleSelectView]
  );

  const handleJumpToItem = useCallback(
    (chapterId: ChapterId, anchorId: string) => {
      const needsSwitch = activeView !== chapterId;
      setActiveAnchorId(anchorId);

      if (window.location.hash !== `#${anchorId}`) {
        window.history.pushState(null, '', `#${anchorId}`);
      }

      if (needsSwitch) {
        pendingJumpRef.current = {
          view: chapterId,
          anchorId,
          highlight: true,
          behavior: 'smooth',
        };
        setActiveView(chapterId);
      } else {
        scrollAndHighlight(anchorId, true, 'smooth');
      }
    },
    [activeView, scrollAndHighlight]
  );

  const handleSelectSearchResult = useCallback(
    (entry: SearchCatalogEntry) => handleJumpToItem(entry.chapterId, entry.id),
    [handleJumpToItem]
  );

  useEffect(() => {
    if (!isChapterId(activeView) || chapterAnchorIds.length === 0) return;

    let rafId: number | null = null;

    const updateActiveAnchor = () => {
      rafId = null;
      const scrolledToBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;

      let current = chapterAnchorIds[0];
      if (scrolledToBottom) {
        current = chapterAnchorIds[chapterAnchorIds.length - 1];
      } else {
        const headerHeight =
          document.querySelector('header')?.getBoundingClientRect().height ?? 140;
        const thresholdPx = headerHeight + 36;
        for (const id of chapterAnchorIds) {
          const el = document.getElementById(id);
          if (!el) continue;
          if (el.getBoundingClientRect().top <= thresholdPx) {
            current = id;
          } else {
            break;
          }
        }
      }

      if (current !== lastActiveAnchorRef.current) {
        lastActiveAnchorRef.current = current;
        setActiveAnchorId(current);
      }

      if (!pendingJumpRef.current) {
        if (hashSyncTimerRef.current !== null) {
          window.clearTimeout(hashSyncTimerRef.current);
        }
        const desiredHash = window.scrollY < 160 ? `#${activeView}` : `#${current}`;
        hashSyncTimerRef.current = window.setTimeout(() => {
          if (window.location.hash !== desiredHash) {
            window.history.replaceState(null, '', desiredHash);
          }
          hashSyncTimerRef.current = null;
        }, 180);
      }
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateActiveAnchor);
    };

    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (hashSyncTimerRef.current !== null) {
        window.clearTimeout(hashSyncTimerRef.current);
        hashSyncTimerRef.current = null;
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [activeView, chapterAnchorIds]);

  const handleJumpToAnchor = useCallback(
    (anchorId: string) => {
      lastActiveAnchorRef.current = anchorId;
      setActiveAnchorId(anchorId);
      if (window.location.hash !== `#${anchorId}`) {
        window.history.replaceState(null, '', `#${anchorId}`);
      }
      scrollAndHighlight(anchorId, false, 'smooth');
    },
    [scrollAndHighlight]
  );

  const renderMainContent = () => {
    if (activeView === 'review') {
      return (
        <ReviewListView
          onJumpToItem={handleJumpToItem}
          onSelectChapter={handleSelectChapter}
        />
      );
    }

    if (activeView === 'formulas') {
      return <FormulaSheetView onSelectChapter={handleSelectChapter} />;
    }

    if (activeView === 'step-guide') {
      return (
        <StepGuidePage
          onBackToStudy={handleBackToStudy}
          onOpenReferenceTables={() => handleSelectView('tables')}
        />
      );
    }

    if (activeView === 'tables') {
      return <ReferenceTablesPage onBackToStudy={handleBackToStudy} />;
    }

    let chapterNode: React.ReactNode;
    switch (activeView) {
      case 'ch1':
        chapterNode = <Chapter1 />;
        break;
      case 'ch2':
        chapterNode = <Chapter2 />;
        break;
      default:
        chapterNode = <Chapter1 />;
    }

    return (
      <>
        {chapterNode}
        <ChapterNavFooter
          activeChapterId={activeView}
          onSelectChapter={handleSelectChapter}
        />
      </>
    );
  };

  return (
    <div className="app-root min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      <SvgDefs />

      <Header
        activeView={activeView}
        onSelectChapter={handleSelectChapter}
        onSelectView={handleSelectView}
        activeAnchorId={activeAnchorId}
        onJumpToAnchor={handleJumpToAnchor}
        onSelectSearchResult={handleSelectSearchResult}
        onOpenChangelog={() => setIsChangelogOpen(true)}
      />

      <div className="app-shell-container max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex gap-8 flex-1">
        {currentChapter && (
          <Sidebar
            chapter={currentChapter}
            activeAnchorId={activeAnchorId}
            onJumpToAnchor={handleJumpToAnchor}
          />
        )}

        <main className="flex-1 min-w-0">
          <ErrorBoundary resetKey={activeView} compact>
            <Suspense fallback={<ViewLoadingFallback />}>
              {renderMainContent()}
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>

      <footer className="border-t border-slate-200 bg-white py-5 mt-8 pb-[calc(1.25rem+env(safe-area-inset-bottom))] print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span>{SITE_CONFIG.footerTitle}</span>
            <button
              type="button"
              onClick={() => setIsChangelogOpen(true)}
              aria-label="バージョン変更履歴を開く"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 hover:bg-teal-50 border border-slate-200 hover:border-teal-300 text-slate-600 hover:text-teal-900 font-mono text-[11px] font-semibold transition-colors cursor-pointer"
            >
              <History className="w-3 h-3" />
              <span>v{__APP_VERSION__} 更新履歴</span>
            </button>
          </div>
          <div>オフライン完全対応 PWA ／ ローカル KaTeX 数式描画</div>
        </div>
      </footer>

      <ChangelogModal
        open={isChangelogOpen}
        onClose={() => setIsChangelogOpen(false)}
      />

      <PwaStatusToast />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <PracticeModeProvider>
      <ReviewMarkProvider>
        <AppContent />
      </ReviewMarkProvider>
    </PracticeModeProvider>
  );
};

export default App;
