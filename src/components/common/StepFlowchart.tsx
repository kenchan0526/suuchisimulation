import React from 'react';
import type { FlowchartStep, StepAccentColor } from '../../types/content';
import { MathTex } from './MathTex';

export interface StepFlowchartProps {
  title?: string;
  subtitle?: string;
  steps: FlowchartStep[];
}

const ACCENT_STYLES: Record<
  StepAccentColor,
  { badgeBg: string; borderLeft: string; softBg: string }
> = {
  navy: {
    badgeBg: 'bg-navy-800',
    borderLeft: 'border-l-navy-700',
    softBg: 'bg-navy-50/60',
  },
  blue: {
    badgeBg: 'bg-blue-600',
    borderLeft: 'border-l-blue-600',
    softBg: 'bg-blue-50/50',
  },
  emerald: {
    badgeBg: 'bg-emerald-600',
    borderLeft: 'border-l-emerald-600',
    softBg: 'bg-emerald-50/50',
  },
  purple: {
    badgeBg: 'bg-purple-700',
    borderLeft: 'border-l-purple-600',
    softBg: 'bg-purple-50/50',
  },
  amber: {
    badgeBg: 'bg-amber-600',
    borderLeft: 'border-l-amber-500',
    softBg: 'bg-amber-50/50',
  },
};

/**
 * Section 1（解法マニュアル）用 再現性ステップ解法フローチャート
 * STEP 1 → STEP 2 → … の縦積みカード＋下向き矢印SVG
 */
export const StepFlowchart: React.FC<StepFlowchartProps> = ({
  title = '再現性ステップ解法フローチャート',
  subtitle = '試験本番で迷わず手を動かすための定型手順',
  steps,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
      <div className="mb-5">
        <h4 className="text-base sm:text-lg font-bold text-navy-900">
          {title}
        </h4>
        {subtitle && (
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>
        )}
      </div>

      <div className="flex flex-col items-stretch">
        {steps.map((step, index) => {
          const colorKey = step.accentColor ?? 'navy';
          const style = ACCENT_STYLES[colorKey];
          const isLast = index === steps.length - 1;

          return (
            <React.Fragment key={step.stepNumber}>
              <div
                className={`rounded-xl border border-slate-200 border-l-4 ${style.borderLeft} bg-white shadow-sm p-4 sm:p-5`}
              >
                <div className="flex flex-wrap items-center gap-2.5 mb-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold tracking-wide text-white ${style.badgeBg}`}
                  >
                    STEP {step.stepNumber}
                  </span>
                  <h5 className="font-bold text-slate-900 text-sm sm:text-base">
                    {step.title}
                  </h5>
                </div>

                <div className="text-sm text-slate-700 leading-relaxed">
                  {step.description}
                </div>

                {step.formulas && step.formulas.length > 0 && (
                  <div
                    className={`mt-3 rounded-lg ${style.softBg} border border-slate-200/80 px-3.5 py-2.5 space-y-1.5`}
                  >
                    {step.formulas.map((f, fIdx) => (
                      <div key={fIdx} className="overflow-x-auto">
                        {f.label && (
                          <div className="text-xs font-semibold text-slate-600 mb-0.5">
                            {f.label}
                          </div>
                        )}
                        <MathTex tex={f.tex} display />
                      </div>
                    ))}
                  </div>
                )}

                {step.checkPoints && step.checkPoints.length > 0 && (
                  <ul className="mt-3 space-y-1">
                    {step.checkPoints.map((pt, pIdx) => (
                      <li
                        key={pIdx}
                        className="flex items-start gap-2 text-xs sm:text-sm text-slate-600"
                      >
                        <span className="text-blue-600 font-bold leading-5">
                          ✓
                        </span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* ステップ間の下向き矢印SVG */}
              {!isLast && (
                <div className="flex justify-center py-2" aria-hidden="true">
                  <svg
                    width="28"
                    height="28"
                    viewBox="0 0 28 28"
                    className="text-slate-400"
                  >
                    <line
                      x1="14"
                      y1="2"
                      x2="14"
                      y2="21"
                      stroke="#64748b"
                      strokeWidth="2.2"
                      strokeDasharray="3 2"
                      markerEnd="url(#arrow)"
                    />
                  </svg>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
