export type LessonStatus = 'ready' | 'soon';

export interface CourseModule {
  id: number;
  title: string;
  subtitle: string;
  icon: string;
  status: LessonStatus;
  goals: string[];
}

export interface Lesson {
  id: string;
  moduleId: number;
  title: string;
  minutes: number;
  content: string;
  source?: string;
}

export interface GlossaryEntry {
  term: string;
  full?: string;
  desc: string;
  tag: string;
}

export interface QuizQuestion {
  id: string;
  moduleId: number;
  topic: string;
  q: string;
  options: string[];
  correct: number;
  why: string;
}

export interface Quiz {
  id: string;
  title: string;
  moduleId: number;
  description: string;
  questionIds: string[];
  pass?: number; // проходной балл в %, по умолчанию 80
}

export interface QuizResult {
  best: number; // %
  total: number; // вопросов в последней попытке
  last?: string; // ISO date
}

export interface Progress {
  lessons: Record<string, string>; // lessonId -> ISO date
  quizzes: Record<string, QuizResult>;
  theme?: 'light' | 'dark';
}
