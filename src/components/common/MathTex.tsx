import React, { useMemo } from 'react';
import katex from 'katex';

export interface MathTexProps {
  /** LaTeX 数式文字列 */
  tex: string;
  /** true のときブロック数式（displayMode: true）として描画 */
  display?: boolean;
  /** display の別名エイリアス */
  displayMode?: boolean;
  /** 追加クラス */
  className?: string;
}

/**
 * ローカル同梱 KaTeX を用いたオフライン完全対応の数式レンダラー
 */
export const MathTex: React.FC<MathTexProps> = ({
  tex,
  display,
  displayMode,
  className = '',
}) => {
  const isBlock = Boolean(display ?? displayMode ?? false);

  const html = useMemo(() => {
    return katex.renderToString(tex, {
      displayMode: isBlock,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  }, [tex, isBlock]);

  if (isBlock) {
    return (
      <div
        className={`math-block max-w-full ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={`math-inline ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
