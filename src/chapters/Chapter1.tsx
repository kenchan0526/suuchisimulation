import React from 'react';
import { getChapterMeta } from '../data/chaptersMeta';
import { CH1_FLOWCHART_STEPS, CH1_PROBLEMS } from '../data/chapter1';
import { ChapterBanner } from '../components/common/ChapterBanner';
import { StepFlowchart } from '../components/common/StepFlowchart';
import { ProblemCard } from '../components/common/ProblemCard';

const Chapter1Inner: React.FC = () => {
  const meta = getChapterMeta('ch1');

  return (
    <div className="space-y-8">
      <ChapterBanner chapter={meta} />

      <section id="ch1-flow" className="scroll-mt-44 lg:scroll-mt-36 space-y-4">
        <StepFlowchart
          title="再現性ステップ解法フロー（サンプル）"
          steps={CH1_FLOWCHART_STEPS}
        />
      </section>

      <section className="space-y-6">
        {CH1_PROBLEMS.map((problem) => (
          <ProblemCard key={problem.id} problem={problem} />
        ))}
      </section>
    </div>
  );
};

export const Chapter1 = React.memo(Chapter1Inner);
export default Chapter1;
