import React from 'react';
import { getChapterMeta } from '../data/chaptersMeta';
import { CH1_FLOWCHART_STEPS, CH1_PROBLEMS } from '../data/chapter1';
import { ChapterBanner } from '../components/common/ChapterBanner';
import { ComingSoonCard } from '../components/common/ComingSoonCard';
import { StepFlowchart } from '../components/common/StepFlowchart';
import { ProblemCard } from '../components/common/ProblemCard';

const Chapter1Inner: React.FC = () => {
  const meta = getChapterMeta('ch1');
  const isEmpty = CH1_FLOWCHART_STEPS.length === 0 && CH1_PROBLEMS.length === 0;

  return (
    <div className="space-y-8">
      <ChapterBanner chapter={meta} />

      {isEmpty ? (
        <ComingSoonCard
          id="ch1-coming-soon"
          title="数値解析・計算演習は現在準備中です"
          description="講義資料や過去問がまだ登録されていないため、具体的な解法・問題・図解はこれから作成します。"
          plannedItems={[
            '各計算手法・アルゴリズムの再現性ステップ解法フロー',
            '演習モード対応の計算問題・途中式・検算ポイント',
            '必要に応じて図解 SVG・条件分岐テーブル',
          ]}
        />
      ) : (
        <>
          {CH1_FLOWCHART_STEPS.length > 0 && (
            <section
              id="ch1-flow"
              className="scroll-mt-44 lg:scroll-mt-36 space-y-4"
            >
              <StepFlowchart
                title="再現性ステップ解法フロー"
                steps={CH1_FLOWCHART_STEPS}
              />
            </section>
          )}

          {CH1_PROBLEMS.length > 0 && (
            <section className="space-y-6">
              {CH1_PROBLEMS.map((problem) => (
                <ProblemCard key={problem.id} problem={problem} />
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
};

export const Chapter1 = React.memo(Chapter1Inner);
export default Chapter1;
