import { describe, expect, it } from 'vitest';
import {
  buildFormulaPrintUrl,
  buildReferenceTablesPrintUrl,
  buildStepGuidePrintUrl,
  isIosDevice,
  parseFormulaPrintParams,
  parseReferenceTablesPrintParams,
  parseStepGuidePrintParams,
} from '../utils/printHelper';

describe('printHelper', () => {
  it('公式シートの印刷URL生成と解析（章ごと改ページデフォルトON）', () => {
    expect(buildFormulaPrintUrl('https://example.vercel.app/', true)).toBe(
      'https://example.vercel.app/?autoprint=1&pb=1#formulas'
    );
    expect(buildFormulaPrintUrl('https://example.vercel.app/', false)).toBe(
      'https://example.vercel.app/?autoprint=1&pb=0#formulas'
    );
    expect(parseFormulaPrintParams('')).toEqual({
      autoprint: false,
      pageBreak: true,
    });
    expect(parseFormulaPrintParams('?autoprint=1&pb=0')).toEqual({
      autoprint: true,
      pageBreak: false,
    });
  });

  it('ステップ解法・頻出表の印刷URL生成と解析', () => {
    expect(
      buildStepGuidePrintUrl('https://example.vercel.app/', {
        pageBreak: true,
        scope: 'current',
        fieldId: 'sg-1',
      })
    ).toBe(
      'https://example.vercel.app/?autoprint=1&pb=1&scope=current&sec=sg-1#step-guide'
    );
    expect(parseStepGuidePrintParams('')).toEqual({
      autoprint: false,
      pageBreak: true,
      scope: 'all',
      fieldId: 'all',
    });

    expect(
      buildReferenceTablesPrintUrl('https://example.vercel.app/', {
        pageBreak: true,
        category: 'basics',
      })
    ).toBe('https://example.vercel.app/?autoprint=1&pb=1&cat=basics#tables');
    expect(parseReferenceTablesPrintParams('')).toEqual({
      autoprint: false,
      pageBreak: false,
      category: 'all',
    });
  });

  it('isIosDevice は iPhone / iPadOS を true、Windows を false と判定する', () => {
    expect(
      isIosDevice({
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',
        platform: 'iPhone',
        maxTouchPoints: 5,
      })
    ).toBe(true);
    expect(
      isIosDevice({
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        platform: 'MacIntel',
        maxTouchPoints: 5,
      })
    ).toBe(true);
    expect(
      isIosDevice({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        platform: 'Win32',
        maxTouchPoints: 0,
      })
    ).toBe(false);
  });
});
