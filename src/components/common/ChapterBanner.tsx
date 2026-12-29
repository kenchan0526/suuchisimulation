import React from 'react';
import type { ChapterMeta } from '../../types/content';

export interface ChapterBannerProps {
  chapter: ChapterMeta;
}

/**
 * 各章冒頭のイントロバナー（章テーマカラーのグラデーション背景・章バッジ・見出し・概要説明）
 */
export const ChapterBanner: React.FC<ChapterBannerProps> = ({ chapter }) => {
  return (
    <section
      className={`rounded-2xl bg-gradient-to-br ${chapter.bannerGradientClass} text-white p-6 sm:p-8 shadow-md relative overflow-hidden`}
    >
      {/* 背景の控えめな装飾リング */}
      <div
        className="pointer-events-none absolute -right-12 -top-12 w-52 h-52 rounded-full border-[18px] border-white/10"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-16 -bottom-16 w-40 h-40 rounded-full border-[12px] border-white/5"
        aria-hidden="true"
      />

      <div className="relative z-10 space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {chapter.bannerBadge ? (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-sm text-white border border-white/25">
              {chapter.bannerBadge}
            </span>
          ) : (
            <>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-sm text-white border border-white/25">
                {chapter.numberLabel}
              </span>
              <span className="text-xs sm:text-sm font-medium text-blue-100">
                {chapter.subtitle}
              </span>
            </>
          )}
        </div>

        <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight leading-snug">
          {chapter.bannerHeading ?? chapter.title}
        </h2>

        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-4xl">
          {chapter.description}
        </p>
      </div>
    </section>
  );
};
