import type { Progress } from '../types';
import { LESSONS, getLessonsByModule } from '../data/lessons';
import { QUIZZES, getQuizzesByModule } from '../data/quizzes';

export function quizPassed(best: number | undefined, pass = 80): boolean {
  return (best ?? -1) >= pass;
}

export function moduleStats(moduleId: number, progress: Progress) {
  const lessons = getLessonsByModule(moduleId);
  const done = lessons.filter((l) => Boolean(progress.lessons[l.id])).length;
  const quizzes = getQuizzesByModule(moduleId);
  const passedQuizzes = quizzes.filter((q) => quizPassed(progress.quizzes[q.id]?.best, q.pass)).length;
  const total = lessons.length + quizzes.length;
  const doneTotal = done + passedQuizzes;
  const percent = total > 0 ? Math.round((doneTotal / total) * 100) : 0;
  return { lessons, done, quizzes, passedQuizzes, total, doneTotal, percent };
}

export function overallStats(progress: Progress) {
  const totalLessons = LESSONS.length;
  const doneLessons = LESSONS.filter((l) => Boolean(progress.lessons[l.id])).length;
  const totalQuizzes = QUIZZES.length;
  const passedQuizzes = QUIZZES.filter((q) => quizPassed(progress.quizzes[q.id]?.best, q.pass)).length;
  const total = totalLessons + totalQuizzes;
  const done = doneLessons + passedQuizzes;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  return { totalLessons, doneLessons, totalQuizzes, passedQuizzes, percent };
}
