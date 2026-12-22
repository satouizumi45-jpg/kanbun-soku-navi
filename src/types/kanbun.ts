export type PageTab =
  | 'home'
  | 'formulas'
  | 'kanji'
  | 'drill'
  | 'mock'
  | 'urawaza';

export type MasteryStatus = 'unlearned' | 'review' | 'mastered';

export interface KanbunExample {
  hakubun: string;
  kunten: string;
  /** Wrap igayomi portions in [[...]] for vermilion underline emphasis */
  kakikudashi: string;
  translation: string;
  source?: string;
}

export interface MiniQuiz {
  question: string;
  promptKanbun?: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface FormulaItem {
  id: string;
  number: number;
  title: string;
  catchphrase: string;
  igayomiCore: string;
  keyKanji: string[];
  summary: string;
  examples: [KanbunExample, KanbunExample];
  trapPoint: string;
  miniQuiz: MiniQuiz;
}

export type KanjiCategoryId =
  | 'saidoku'
  | 'negation_limit'
  | 'question_rhetoric'
  | 'compare_hypo'
  | 'adverb_time'
  | 'verb_pronoun_okiji';

export interface KanjiCategoryMeta {
  id: KanjiCategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface KanjiItem {
  id: string;
  order: number;
  char: string;
  category: KanjiCategoryId;
  igayomi: string;
  meaning: string;
  exampleHakubun: string;
  exampleKunten: string;
  /** Wrap igayomi portions in [[...]] */
  exampleKakikudashi: string;
  exampleTranslation: string;
  trapPoint: string;
}

export interface KakikudashiDrillItem {
  id: string;
  type: 'kakikudashi' | 'kaeriten' | 'okiji' | 'saidoku';
  badge: string;
  prompt: string;
  kanbun: string;
  options: [string, string, string, string];
  correctIndex: number;
  /** Wrap igayomi portions in [[...]] */
  kakikudashiAnswer: string;
  explanation: string;
}

export type DrillMode = 'formulas' | 'kanji' | 'kakikudashi' | 'weakness';
export type DrillTimeLimit = 10 | 15 | 0; // 0 = unlimited

export interface DrillHistoryEntry {
  id: string;
  kind: 'drill' | 'mock';
  title: string;
  dateIso: string;
  score: number;
  maxScore: number;
  accuracy: number; // 0 - 100
  durationSec: number;
  examId?: string;
  passedTarget?: boolean; // >=41/45 && <=900s for mock
}

export interface MockExamNote {
  marker: string;
  term: string;
  meaning: string;
}

export interface MockExamQuestion {
  id: string;
  number: number;
  category: string;
  points: number;
  stem: string;
  excerpt?: string;
  options: [string, string, string, string, string] | [string, string, string, string];
  correctIndex: number;
  explanation: string;
  /** Optional kakikudashi highlight for explanation */
  keyKakikudashi?: string;
}

export interface MockExamSet {
  id: string;
  round: number;
  title: string;
  genre: string;
  sourceLabel: string;
  intro: string;
  passageParagraphs: {
    id: string;
    kunten: string;
    highlightLabel?: string;
  }[];
  notes: MockExamNote[];
  fullKakikudashi: string;
  fullTranslation: string;
  questions: MockExamQuestion[];
}

export interface TimelineStep {
  id: string;
  timeRange: string;
  minutes: string;
  title: string;
  detail: string;
  proTip: string;
}

export interface HiraganaQuizItem {
  id: string;
  kanbun: string;
  targetChar: string;
  reading: string;
  contextHint: string;
  shouldBeHiragana: boolean;
  /** Wrap igayomi portions in [[...]] */
  kakikudashi: string;
  explanation: string;
}

export interface KanshiRuleRow {
  form: string;
  lines: number;
  charsPerLine: number;
  totalChars: number;
  rhymeLines: string;
  coupletLines: string;
  structure: string;
  examPoint: string;
}

export interface VisualizerChar {
  char: string;
  kaeriten?: string; // e.g. 'レ', '一', '二', '上', '下', '一レ'
  okurigana?: string;
  furigana?: string;
  isOkiji?: boolean;
  isSaidoku?: boolean;
}

export interface VisualizerStep {
  charIndex: number;
  readText: string;
  isIgayomi?: boolean;
  note: string;
}

export interface KaeritenVisualizerExample {
  id: string;
  title: string;
  tag: string;
  summary: string;
  chars: VisualizerChar[];
  steps: VisualizerStep[];
  finalKakikudashi: string;
  translation: string;
}

export interface StudyStoreState {
  version: number;
  formulaStatus: Record<string, MasteryStatus>;
  kanjiStatus: Record<string, MasteryStatus>;
  drillWrongIds: string[]; // kakikudashi drill IDs marked for review
  history: DrillHistoryEntry[];
  urawazaChecked: Record<string, boolean>;
  lastUpdated: string;
}
