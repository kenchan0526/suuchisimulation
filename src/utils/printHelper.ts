/**
 * 印刷環境判定および公式シート印刷URL生成ヘルパー
 * iOS（iPhone / iPad）のホーム画面追加（スタンドアロンPWA）では
 * WebKit の仕様により window.print() が無反応になるため、
 * Safari 等で開くための案内・URL連携に利用する。
 */

export interface DeviceNavigatorLike {
  userAgent: string;
  platform?: string;
  maxTouchPoints?: number;
}

export function isIosDevice(nav?: DeviceNavigatorLike): boolean {
  const target =
    nav ?? (typeof navigator !== 'undefined' ? navigator : undefined);
  if (!target) return false;

  const ua = target.userAgent ?? '';
  if (/iPad|iPhone|iPod/.test(ua)) return true;

  // iPadOS 13+ はデスクトップ MacIntel を名乗るため maxTouchPoints で補完判定する
  return (
    target.platform === 'MacIntel' && (target.maxTouchPoints ?? 0) > 1
  );
}

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;

  const iosStandalone =
    typeof navigator !== 'undefined' &&
    (navigator as Navigator & { standalone?: boolean }).standalone === true;

  const displayModeStandalone =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;

  return iosStandalone || displayModeStandalone;
}

export function isIosStandalonePwa(): boolean {
  return isIosDevice() && isStandalonePwa();
}

export function buildFormulaPrintUrl(
  originAndPath: string,
  pageBreakPerChapter: boolean
): string {
  const url = new URL(originAndPath);
  url.searchParams.set('autoprint', '1');
  url.searchParams.set('pb', pageBreakPerChapter ? '1' : '0');
  url.hash = '#formulas';
  return url.toString();
}

export function parseFormulaPrintParams(search: string): {
  autoprint: boolean;
  pageBreak: boolean;
} {
  const params = new URLSearchParams(search);
  return {
    autoprint: params.get('autoprint') === '1',
    // 未指定・pb=1 はデフォルト ON（章ごとに改ページ）、pb=0 明示時のみ OFF
    pageBreak: params.get('pb') !== '0',
  };
}

export type StepGuidePrintScope = 'current' | 'all';

export function buildStepGuidePrintUrl(
  originAndPath: string,
  options: {
    pageBreak: boolean;
    scope: StepGuidePrintScope;
    fieldId: string;
  }
): string {
  const url = new URL(originAndPath);
  url.searchParams.set('autoprint', '1');
  url.searchParams.set('pb', options.pageBreak ? '1' : '0');
  url.searchParams.set('scope', options.scope);
  if (options.fieldId && options.fieldId !== 'all') {
    url.searchParams.set('sec', options.fieldId);
  } else {
    url.searchParams.delete('sec');
  }
  url.hash = '#step-guide';
  return url.toString();
}

export function parseStepGuidePrintParams(search: string): {
  autoprint: boolean;
  pageBreak: boolean;
  scope: StepGuidePrintScope;
  fieldId: string;
} {
  const params = new URLSearchParams(search);
  return {
    autoprint: params.get('autoprint') === '1',
    // 未指定・pb=1 はデフォルト ON（分野ごとに改ページ）、pb=0 明示時のみ OFF
    pageBreak: params.get('pb') !== '0',
    scope: params.get('scope') === 'current' ? 'current' : 'all',
    fieldId: params.get('sec') || 'all',
  };
}

export function buildReferenceTablesPrintUrl(
  originAndPath: string,
  options: {
    pageBreak: boolean;
    category: string;
  }
): string {
  const url = new URL(originAndPath);
  url.searchParams.set('autoprint', '1');
  url.searchParams.set('pb', options.pageBreak ? '1' : '0');
  if (options.category && options.category !== 'all') {
    url.searchParams.set('cat', options.category);
  } else {
    url.searchParams.delete('cat');
  }
  url.hash = '#tables';
  return url.toString();
}

export function parseReferenceTablesPrintParams(search: string): {
  autoprint: boolean;
  pageBreak: boolean;
  category: string;
} {
  const params = new URLSearchParams(search);
  return {
    autoprint: params.get('autoprint') === '1',
    // 表ごと改ページはデフォルト OFF（pb=1 のときのみ ON）
    pageBreak: params.get('pb') === '1',
    category: params.get('cat') || 'all',
  };
}
