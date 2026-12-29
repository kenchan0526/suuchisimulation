import React from 'react';
import { Clock, FolderPlus } from 'lucide-react';

export interface ComingSoonCardProps {
  id?: string;
  badgeLabel?: string;
  title: string;
  description: string;
  plannedItems?: string[];
  className?: string;
}

/**
 * コンテンツ準備中を表示する共通プレースホルダーカード
 */
export const ComingSoonCard: React.FC<ComingSoonCardProps> = ({
  id,
  badgeLabel = '準備中',
  title,
  description,
  plannedItems,
  className = '',
}) => {
  return (
    <section
      id={id}
      className={`scroll-mt-44 lg:scroll-mt-36 bg-white rounded-2xl border border-dashed border-slate-300 shadow-sm p-6 sm:p-10 text-center space-y-5 ${className}`}
    >
      <div className="mx-auto w-14 h-14 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700">
        <Clock className="w-7 h-7" />
      </div>

      <div className="space-y-2 max-w-xl mx-auto">
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-100 border border-amber-300 text-amber-900">
          {badgeLabel}
        </span>
        <h3 className="text-base sm:text-xl font-extrabold text-navy-900">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {description}
        </p>
      </div>

      {plannedItems && plannedItems.length > 0 && (
        <div className="max-w-lg mx-auto rounded-xl bg-slate-50 border border-slate-200 p-4 text-left space-y-2">
          <div className="text-xs font-bold text-navy-900">今後の収録予定</div>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 list-disc list-inside">
            {plannedItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[11px] sm:text-xs text-slate-500">
        <FolderPlus className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span>
          講義資料・過去問を <code className="font-mono font-semibold">_materials/</code> へ追加後、順次作成します
        </span>
      </div>
    </section>
  );
};
