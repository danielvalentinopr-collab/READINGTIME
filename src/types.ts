export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type ExerciseMode = '10' | '20' | '30' | 'endless';
export type ExerciseCategory = 'timpuri' | 'vocabular' | 'gramatica' | 'traducere';
export type AmericanGrade =
  | 'A+'
  | 'A'
  | 'A-'
  | 'B+'
  | 'B'
  | 'B-'
  | 'C+'
  | 'C'
  | 'C-'
  | 'D+'
  | 'D'
  | 'D-'
  | 'F';
export type CoverTheme = 'cafe' | 'market' | 'music' | 'travel' | 'mystery' | 'general';

export interface ExerciseQuestion {
  id: string;
  level: CefrLevel;
  category: ExerciseCategory;
  promptRo: string;
  spanishText: string;
  options: string[];
  correctIndex: number;
  explanationRo: string;
}

export interface AnsweredQuestion {
  question: ExerciseQuestion;
  selectedIndex: number;
  isCorrect: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL: string;
  avatarColor?: string;
  cefrLevel: CefrLevel;
  totalExercises: number;
  totalCorrect: number;
  endlessBest: number;
  storiesCompleted: number;
  xp: number;
}

export interface ExerciseSessionRecord {
  id: string;
  ownerId: string;
  mode: ExerciseMode;
  level: CefrLevel;
  score: number;
  totalQuestions: number;
  accuracy: number;
  grade: AmericanGrade;
  bestStreak: number;
  createdAtMs: number;
}

export interface VocabEntry {
  translation: string;
  standardTranslation?: string;
  partOfSpeech: string;
  baseForm?: string;
  note?: string;
}

export interface StoryPage {
  pageNumber: number;
  headingEs: string;
  textEs: string;
  translationRo: string;
}

export interface StoryQuestion {
  questionRo: string;
  options: string[];
  correctIndex: number;
  explanationRo: string;
}

export interface Story {
  id: string;
  level: CefrLevel;
  titleEs: string;
  titleRo: string;
  summaryRo: string;
  coverTheme: CoverTheme;
  imageUrl: string;
  readTimeMin?: number;
  pages: StoryPage[];
  vocab: Record<string, VocabEntry>;
  questions: StoryQuestion[];
  isCustom?: boolean;
  prompt?: string;
  completed?: boolean;
  bestScore?: number;
  createdAtMs?: number;
}

export interface ReadingProgressRecord {
  storyId: string;
  completed: boolean;
  bestScore: number;
  lastPage: number;
}

export const CEFR_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

export const CEFR_META: Record<CefrLevel, { label: string; desc: string }> = {
  A1: { label: 'Începător', desc: 'Timpul prezent, vocabular de bază și propoziții scurte.' },
  A2: { label: 'Elementar', desc: 'Trecutul simplu, rutină zilnică, călătorii și expresii utile.' },
  B1: { label: 'Intermediar', desc: 'Imperfect vs. indefinido, viitor, subjunctiv de bază.' },
  B2: { label: 'Intermediar superior', desc: 'Subjunctiv avansat, fraze complexe și expresii idiomatice.' },
  C1: { label: 'Avansat', desc: 'Nuanțe literare, conectori subtili și vocabular bogat.' },
};

export const CATEGORY_LABELS: Record<ExerciseCategory, string> = {
  timpuri: 'Timpuri și conjugări',
  vocabular: 'Vocabular',
  gramatica: 'Gramatică',
  traducere: 'Traducere propoziții',
};
