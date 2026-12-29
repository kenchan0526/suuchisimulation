import React from 'react';

export interface ScrollableSvgBoxProps {
  children: React.ReactNode;
  /** スマホ時に維持する最小幅クラス（デフォルト: min-w-[560px]） */
  minWidthClass?: string;
  className?: string;
}

/**
 * 横長SVG図解用のスマホ横スクロール共通ラッパー
 * - 外側の justify-center による左端見切れを防ぐため、自身で overflow-x-auto を制御する
 * - スマホ幅では最小幅を保持して文字潰れを防ぎ、横スクロール案内を表示する
 */
export const ScrollableSvgBox: React.FC<ScrollableSvgBoxProps> = ({
  children,
  minWidthClass = 'min-w-[560px]',
  className = '',
}) => {
  return (
    <div className={`w-full space-y-1 ${className}`}>
      <div className="w-full overflow-x-auto thin-scrollbar pb-1">
        <div className={`${minWidthClass} mx-auto flex justify-center`}>
          {children}
        </div>
      </div>
      <p className="sm:hidden text-[11px] text-slate-400 text-center select-none">
        ← 図を横にスクロールして全体を表示 →
      </p>
    </div>
  );
};
