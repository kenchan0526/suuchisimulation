import React from 'react';

/**
 * アプリ全体で共有するインラインSVG用 <defs> 定義
 * 各問題のSVG内から fill="url(#hatch)" や markerEnd="url(#arrow-red)" 等で参照可能
 */
export const SvgDefs: React.FC = () => {
  return (
    <svg
      width="0"
      height="0"
      className="absolute pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        {/* 斜線ハッチング（標準：#64748b） */}
        <pattern
          id="hatch"
          width="8"
          height="8"
          patternTransform="rotate(45 0 0)"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="8"
            stroke="#64748b"
            strokeWidth="1.4"
          />
        </pattern>

        {/* 濃い斜線ハッチング（断面・固定壁用：#334155） */}
        <pattern
          id="hatch-dark"
          width="6"
          height="6"
          patternTransform="rotate(45 0 0)"
          patternUnits="userSpaceOnUse"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="6"
            stroke="#334155"
            strokeWidth="1.8"
          />
        </pattern>

        {/* 標準矢印（黒／スレート：#1e293b） */}
        <marker
          id="arrow"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#1e293b" />
        </marker>

        {/* 青矢印（変位・座標・軸方向など：#2563eb） */}
        <marker
          id="arrow-blue"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#2563eb" />
        </marker>

        {/* 赤矢印（荷重・力・スラスト荷重など：#dc2626） */}
        <marker
          id="arrow-red"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#dc2626" />
        </marker>

        {/* エメラルド矢印（回転・寸法など：#059669） */}
        <marker
          id="arrow-emerald"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#059669" />
        </marker>

        {/* アンバー矢印（摩擦・重要点など：#d97706） */}
        <marker
          id="arrow-amber"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#d97706" />
        </marker>

        {/* 寸法線用小さめ矢印（#475569） */}
        <marker
          id="dim-arrow"
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path d="M 0 2 L 10 5 L 0 8 z" fill="#475569" />
        </marker>
      </defs>
    </svg>
  );
};
