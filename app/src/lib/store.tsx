import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Progress } from '../types';

const KEY = 'mrt-academy-v1';
const EMPTY: Progress = { lessons: {}, quizzes: {} };

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<Progress>;
    return {
      lessons: parsed.lessons && typeof parsed.lessons === 'object' ? parsed.lessons : {},
      quizzes: parsed.quizzes && typeof parsed.quizzes === 'object' ? parsed.quizzes : {},
    };
  } catch {
    return EMPTY;
  }
}

interface StoreValue {
  progress: Progress;
  toggleLesson: (id: string) => void;
  recordQuiz: (id: string, percent: number, total: number) => void;
  resetProgress: () => void;
  exportProgress: () => string;
  importProgress: (json: string) => boolean;
}

const StoreContext = createContext<StoreValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(progress));
    } catch {
      /* хранилище недоступно — работаем без сохранения */
    }
  }, [progress]);

  const toggleLesson = useCallback((id: string) => {
    setProgress((p) => {
      const lessons = { ...p.lessons };
      if (lessons[id]) delete lessons[id];
      else lessons[id] = new Date().toISOString();
      return { ...p, lessons };
    });
  }, []);

  const recordQuiz = useCallback((id: string, percent: number, total: number) => {
    setProgress((p) => {
      const prev = p.quizzes[id];
      const best = prev ? Math.max(prev.best, percent) : percent;
      return {
        ...p,
        quizzes: { ...p.quizzes, [id]: { best, total, last: new Date().toISOString() } },
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress({ lessons: {}, quizzes: {} });
  }, []);

  const exportProgress = useCallback(() => JSON.stringify(progress, null, 2), [progress]);

  const importProgress = useCallback((json: string) => {
    try {
      const parsed = JSON.parse(json) as Partial<Progress>;
      if (!parsed || typeof parsed !== 'object' || !parsed.lessons || typeof parsed.lessons !== 'object') return false;
      setProgress({
        lessons: parsed.lessons,
        quizzes: parsed.quizzes && typeof parsed.quizzes === 'object' ? parsed.quizzes : {},
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  const value = useMemo(
    () => ({ progress, toggleLesson, recordQuiz, resetProgress, exportProgress, importProgress }),
    [progress, toggleLesson, recordQuiz, resetProgress, exportProgress, importProgress],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore вне ProgressProvider');
  return ctx;
}
