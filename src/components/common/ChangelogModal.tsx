import React, { useEffect } from 'react';
import { History, X } from 'lucide-react';
import { CHANGELOG, type ChangeCategory } from '../../data/changelog';

export interface ChangelogModalProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORY_STYLE: Record<
  ChangeCategory,
  { label: string; badgeClass: string }
> = {
  feature: {
    label: '追加',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  improve: {
    label: '改善',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  fix: {
    label: '修正',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-200',
  },
};

export const ChangelogModal: React.FC<ChangelogModalProps> = ({
  open,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px] print:hidden"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="changelog-modal-title"
    >
      <div
        className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ヘッダー */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-navy-800 text-white flex items-center justify-center shrink-0">
              <History className="w-4 h-4" />
            </div>
            <h2
              id="changelog-modal-title"
              className="font-bold text-navy-900 text-base truncate"
            >
              バージョン変更履歴
            </h2>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-teal-100 border border-teal-200 text-teal-900 text-[11px] font-bold shrink-0">
              v{__APP_VERSION__}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 本文 */}
        <div className="overflow-y-auto max-h-[65vh] px-5 py-4 space-y-5 thin-scrollbar">
          {CHANGELOG.map((entry, idx) => {
            const isLatest = idx === 0;
            return (
              <section
                key={entry.version}
                className={`rounded-xl border p-4 space-y-2.5 ${
                  isLatest
                    ? 'bg-teal-50/40 border-teal-200'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-sm text-navy-900">
                      v{entry.version}
                    </span>
                    {isLatest && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-teal-700 text-white text-[10px] font-bold">
                        最新
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-medium text-slate-500 font-mono">
                    {entry.date}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-900 leading-snug">
                  {entry.title}
                </h3>

                <ul className="space-y-1.5 pt-0.5">
                  {entry.changes.map((change, cIdx) => {
                    const style = CATEGORY_STYLE[change.category];
                    return (
                      <li
                        key={`${entry.version}-${cIdx}`}
                        className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                      >
                        <span
                          className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded border text-[10px] font-bold shrink-0 mt-0.5 ${style.badgeClass}`}
                        >
                          {style.label}
                        </span>
                        <span>{change.text}</span>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>

        {/* フッター */}
        <div className="flex items-center justify-end px-5 py-3 border-t border-slate-200 bg-slate-50/80 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
};
