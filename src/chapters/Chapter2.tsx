import React from 'react';
import { getChapterMeta } from '../data/chaptersMeta';
import { CH2_GLOSSARY_ITEMS } from '../data/chapter2';
import { ChapterBanner } from '../components/common/ChapterBanner';
import { ComingSoonCard } from '../components/common/ComingSoonCard';
import { GlossaryCard } from '../components/common/GlossaryCard';

const Chapter2Inner: React.FC = () => {
  const meta = getChapterMeta('ch2');
  const isEmpty = CH2_GLOSSARY_ITEMS.length === 0;

  return (
    <div className="space-y-6">
      <ChapterBanner chapter={meta} />

      {isEmpty ? (
        <ComingSoonCard
          id="ch2-coming-soon"
          title="用語・アルゴリズム基礎 一問一答は現在準備中です"
          description="講義資料や過去問がまだ登録されていないため、語句暗記・基礎計算・表引きカードはこれから作成します。"
          plannedItems={[
            '重要用語の定義・意味を問う暗記カード',
            '誤差評価・基礎計算の確認カード',
            '演習モード（ぼかし表示・個別開示）と復習リストへの対応',
          ]}
        />
      ) : (
        <>
          <section
            id="ch2-guide"
            className="scroll-mt-44 lg:scroll-mt-36 rounded-2xl bg-white border border-slate-200 shadow-sm p-5 text-xs sm:text-sm text-slate-700 leading-relaxed"
          >
            <strong className="text-navy-900">この章の使い方：</strong>
            ヘッダー右上の「演習モード」を ON にすると、各カードの解答と重要語句チップがぼかされます。タップまたは Enter キーで個別に表示を確認できます。
          </section>

          <div className="space-y-4">
            {CH2_GLOSSARY_ITEMS.map((item) => (
              <GlossaryCard key={item.id} item={item} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export const Chapter2 = React.memo(Chapter2Inner);
export default Chapter2;
