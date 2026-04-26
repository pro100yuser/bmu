export type Difficulty = 'easy' | 'medium' | 'hard' | 'extra-hard';

export interface Example {
  id: string;
  title: string;
  difficulty: Difficulty;
  problem: string;
  steps: Step[];
  answer: string;
  chart?: 'bar' | 'line' | 'pie' | 'histogram' | 'table';
  chartData?: Record<string, number | string>[];
}

export interface Step {
  title: string;
  explanation: string;
  formula?: string;
  calculation?: string;
}

export interface Exercise {
  id: string;
  difficulty: Difficulty;
  question: string;
  steps: Step[];
  answer: string | number;
  type: 'multiple-choice' | 'numeric';
  options?: string[];
  tolerance?: number;
  explanation?: string;
}

export interface QuizQuestion {
  id: string;
  difficulty: Difficulty;
  question: string;
  type: 'multiple-choice' | 'numeric';
  options?: string[];
  answer: string | number;
  explanation: string;
  steps: Step[];
  tolerance?: number;
}

export interface MockQuestion {
  id: string;
  difficulty: Difficulty;
  question: string;
  type: 'multiple-choice' | 'numeric';
  options?: string[];
  answer: string | number;
  explanation: string;
  steps: Step[];
  tolerance?: number;
}

export interface MockExam {
  id: string;
  title: string;
  questions: MockQuestion[];
  duration: number; // minutes
}

export interface Formula {
  name: string;
  formula: string;
  description: string;
}

export interface Video {
  title: string;
  url: string;
  source: 'Khan Academy' | 'YouTube';
}

export interface Concept {
  title: string;
  content: string;
}

export interface Topic {
  id: string;
  week: number;
  title: string;
  description: string;
  concepts: Concept[];
  formulas: Formula[];
  examples: Example[];
  exercises: Exercise[];
  quiz: QuizQuestion[];
  mockExams: MockExam[];
  videos: Video[];
  cheatsheet: CheatsheetItem[];
}

export interface CheatsheetItem {
  title: string;
  items: string[];
}

export interface Progress {
  completedTopics: string[];
  exerciseScores: Record<string, { correct: number; total: number }>;
  quizScores: Record<string, { correct: number; total: number; score: number }>;
  mockScores: Record<string, { score: number; total: number; timeSpent: number; correct: number }>;
}

export type Theme = 'light' | 'dark';
