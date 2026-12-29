import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
} from 'react';

import { PRACTICE_MODE_STORAGE_KEY } from '../config/siteConfig';

const STORAGE_KEY = PRACTICE_MODE_STORAGE_KEY;

function readStoredPracticeMode(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function writeStoredPracticeMode(enabled: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(enabled));
  } catch {
    // プライベートブラウズ等でストレージ書込不可の場合は無視
  }
}

interface PracticeModeContextValue {
  /** 演習モードが有効かどうか */
  isPracticeMode: boolean;
  /** 演習モードのON/OFFを切り替える（OFF→ON時に全個別解除状態をリセット） */
  togglePracticeMode: () => void;
  /** 演習モードを明示的に設定する */
  setPracticeMode: (enabled: boolean) => void;
  /** OFF→ON切り替えのたびにインクリメントされるリセット世代キー */
  resetGeneration: number;
}

const PracticeModeContext = createContext<PracticeModeContextValue | undefined>(
  undefined
);

export const PracticeModeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isPracticeMode, setIsPracticeMode] = useState<boolean>(() =>
    readStoredPracticeMode()
  );
  const [resetGeneration, setResetGeneration] = useState<number>(0);

  useEffect(() => {
    writeStoredPracticeMode(isPracticeMode);
  }, [isPracticeMode]);

  const setPracticeMode = useCallback((enabled: boolean) => {
    setIsPracticeMode((prev) => {
      if (!prev && enabled) {
        // OFF → ON に切り替えたとき、全ボックスが再びぼかし状態にリセットされるよう世代を進める
        setResetGeneration((gen) => gen + 1);
      }
      return enabled;
    });
  }, []);

  const togglePracticeMode = useCallback(() => {
    setIsPracticeMode((prev) => {
      const next = !prev;
      if (next) {
        setResetGeneration((gen) => gen + 1);
      }
      return next;
    });
  }, []);

  const value = useMemo<PracticeModeContextValue>(
    () => ({
      isPracticeMode,
      togglePracticeMode,
      setPracticeMode,
      resetGeneration,
    }),
    [isPracticeMode, togglePracticeMode, setPracticeMode, resetGeneration]
  );

  return (
    <PracticeModeContext.Provider value={value}>
      {children}
    </PracticeModeContext.Provider>
  );
};

export function usePracticeMode(): PracticeModeContextValue {
  const ctx = useContext(PracticeModeContext);
  if (!ctx) {
    throw new Error(
      'usePracticeMode must be used within a PracticeModeProvider'
    );
  }
  return ctx;
}
