import { describe, expect, it } from 'vitest';
import { STEP_GUIDE_FIELDS } from '../data/stepGuideData';
import stepGuideRaw from '../data/stepGuideData.tsx?raw';

describe('再現性ステップ解法まとめデータ', () => {
  it('ID重複がなく、各分野に参照資料とステップが存在する', () => {
    expect(STEP_GUIDE_FIELDS.length).toBeGreaterThan(0);
    const ids = new Set<string>();
    for (const field of STEP_GUIDE_FIELDS) {
      expect(ids.has(field.id)).toBe(false);
      ids.add(field.id);
      expect(field.references.length).toBeGreaterThan(0);
      expect(field.steps.length).toBeGreaterThan(0);
    }
  });

  it('stepGuideData.tsx に未変換の生テキスト数式（ドル記法）が残っていない', () => {
    const matches = stepGuideRaw.match(/\$(?!\{)[^$\n]+\$/g) ?? [];
    expect(matches).toEqual([]);
  });
});
