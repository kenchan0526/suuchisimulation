import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
} from 'react';
import { REVIEW_MARKS_STORAGE_KEY } from '../config/siteConfig';

function readStoredReviewMarks(): string[] {
  try {
    const raw = window.localStorage.getItem(REVIEW_MARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (
      Array.isArray(parsed) &&
      parsed.every((item): item is string => typeof item === 'string')
    ) {
      return Array.from(new Set(parsed));
    }
    return [];
  } catch {
    return [];
  }
}

function writeStoredReviewMarks(ids: string[]): void {
  try {
    window.localStorage.setItem(REVIEW_MARKS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // プライベートブラウズ等でストレージ書込不可の場合は無視
  }
}

interface ReviewMarkContextValue {
  markedIds: string[];
  markedCount: number;
  isMarked: (id: string) => boolean;
  toggleMark: (id: string) => void;
  removeMark: (id: string) => void;
  clearAllMarks: () => void;
}

const ReviewMarkContext = createContext<ReviewMarkContextValue | undefined>(
  undefined
);

export const ReviewMarkProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [markedIds, setMarkedIds] = useState<string[]>(() =>
    readStoredReviewMarks()
  );

  useEffect(() => {
    writeStoredReviewMarks(markedIds);
  }, [markedIds]);

  const markedSet = useMemo(() => new Set(markedIds), [markedIds]);

  const isMarked = useCallback((id: string) => markedSet.has(id), [markedSet]);

  const toggleMark = useCallback((id: string) => {
    setMarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const removeMark = useCallback((id: string) => {
    setMarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : prev
    );
  }, []);

  const clearAllMarks = useCallback(() => {
    setMarkedIds([]);
  }, []);

  const value = useMemo<ReviewMarkContextValue>(
    () => ({
      markedIds,
      markedCount: markedIds.length,
      isMarked,
      toggleMark,
      removeMark,
      clearAllMarks,
    }),
    [markedIds, isMarked, toggleMark, removeMark, clearAllMarks]
  );

  return (
    <ReviewMarkContext.Provider value={value}>
      {children}
    </ReviewMarkContext.Provider>
  );
};

export function useReviewMark(): ReviewMarkContextValue {
  const ctx = useContext(ReviewMarkContext);
  if (!ctx) {
    throw new Error('useReviewMark must be used within a ReviewMarkProvider');
  }
  return ctx;
}
