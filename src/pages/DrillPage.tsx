import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  RotateCcw,
  Timer,
  XCircle,
  Zap,
} from 'lucide-react';
import { FORMULAS } from '../data/formulas';
import { KANJI_91, KANJI_CATEGORIES } from '../data/kanji91';
import { KAKIKUDASHI_DRILLS } from '../data/kakikudashiDrills';
import { IgayomiText } from '../components/IgayomiText';
import type { StudyStore } from '../hooks/useStudyStore';
import type { DrillMode, DrillTimeLimit, FormulaItem, KanjiItem } from '../types/kanbun';

interface DrillPageProps {
  store: StudyStore;
  initialMode?: DrillMode | null;
  onClearInitialMode?: () => void;
}

interface ActiveQuestion {
  id: string;
  sourceKind: 'formula' | 'kanji' | 'kakikudashi';
  sourceId: string;
  badge: string;
  prompt: string;
  kanbun?: string;
  options: string[];
  correctIndex: number;
  kakikudashiAnswer?: string;
  explanation: string;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildFormulaQuestion(f: FormulaItem, variant: number): ActiveQuestion {
  if (variant % 2 === 0) {
    // Use the formula's dedicated instant mini-quiz
    return {
      id: `fq-mini-${f.id}`,
      sourceKind: 'formula',
      sourceId: f.id,
      badge: `公式${f.number}：${f.title}`,
      prompt: f.miniQuiz.question,
      kanbun: f.miniQuiz.promptKanbun,
      options: [...f.miniQuiz.options],
      correctIndex: f.miniQuiz.correctIndex,
      explanation: f.miniQuiz.explanation,
    };
  }
  // Build an igayomi-to-formula/example identification question
  const distractors = shuffle(FORMULAS.filter((x) => x.id !== f.id))
    .slice(0, 3)
    .map((x) => `${x.title}（${x.igayomiCore}）`);
  const correctLabel = `${f.title}（${f.igayomiCore}）`;
  const options = shuffle([correctLabel, ...distractors]);
  return {
    id: `fq-core-${f.id}`,
    sourceKind: 'formula',
    sourceId: f.id,
    badge: `10公式識別`,
    prompt: `次の漢文に用いられている「いがよみ公式」はどれか？`,
    kanbun: `${f.examples[0].kunten}（白文：${f.examples[0].hakubun}）`,
    options,
    correctIndex: options.indexOf(correctLabel),
    kakikudashiAnswer: f.examples[0].kakikudashi,
    explanation: `${f.catchphrase} 訳：${f.examples[0].translation}`,
  };
}

function buildKanjiQuestion(k: KanjiItem): ActiveQuestion {
  const catLabel =
    KANJI_CATEGORIES.find((c) => c.id === k.category)?.shortLabel ?? '漢字91';
  const sameCat = KANJI_91.filter(
    (x) => x.id !== k.id && x.category === k.category && x.igayomi !== k.igayomi,
  );
  const others = KANJI_91.filter(
    (x) => x.id !== k.id && x.igayomi !== k.igayomi,
  );
  const pool = sameCat.length >= 3 ? sameCat : others;
  const distractorItems = shuffle(pool).slice(0, 3);
  const formatOpt = (item: KanjiItem) => `${item.igayomi}（${item.meaning}）`;
  const correctLabel = formatOpt(k);
  const options = shuffle([correctLabel, ...distractorItems.map(formatOpt)]);

  return {
    id: `kq-${k.id}`,
    sourceKind: 'kanji',
    sourceId: k.id,
    badge: `漢字91・${catLabel}`,
    prompt: `漢字「${k.char}」の最重要の読み（いがよみ）と意味はどれか？`,
    kanbun: `${k.char}　｜　例文：${k.exampleHakubun}`,
    options,
    correctIndex: options.indexOf(correctLabel),
    kakikudashiAnswer: k.exampleKakikudashi,
    explanation: `例文訳：${k.exampleTranslation} ／ ${k.trapPoint}`,
  };
}

function buildKakikudashiQuestion(
  item: (typeof KAKIKUDASHI_DRILLS)[number],
): ActiveQuestion {
  const indexed = item.options.map((text, idx) => ({
    text,
    isCorrect: idx === item.correctIndex,
  }));
  const mixed = shuffle(indexed);
  return {
    id: `kdq-${item.id}`,
    sourceKind: 'kakikudashi',
    sourceId: item.id,
    badge: item.badge,
    prompt: item.prompt,
    kanbun: item.kanbun,
    options: mixed.map((x) => x.text),
    correctIndex: mixed.findIndex((x) => x.isCorrect),
    kakikudashiAnswer: item.kakikudashiAnswer,
    explanation: item.explanation,
  };
}

const MODE_META: Record<
  DrillMode,
  { title: string; subtitle: string; badge: string }
> = {
  formulas: {
    title: '10公式ミックス即答',
    subtitle: '全10公式のミニクイズ＆句法識別を10問連続で高速反復。',
    badge: '10問',
  },
  kanji: {
    title: 'コレだけ漢字91即答',
    subtitle: '91字からランダム10問を出題。いがよみと意味を0.5秒で引き出す。',
    badge: '10問',
  },
  kakikudashi: {
    title: '書き下し・返り点・置字特訓',
    subtitle: '再読文字・置字・一二点・上下点・ひらがな化を10問特訓（全15問収録）。',
    badge: '10問',
  },
  weakness: {
    title: '苦手・未習得だけ集中復習',
    subtitle: '「要復習」を最優先、次いで「未習得」からSRS的に10問を自動編成！',
    badge: '弱点優先',
  },
};

export const DrillPage: React.FC<DrillPageProps> = ({
  store,
  initialMode,
  onClearInitialMode,
}) => {
  const { state, stats, setFormulaStatus, setKanjiStatus, markDrillWrong, clearDrillWrong, addHistory } = store;

  const buildQuestionsForMode = useCallback(
    (mode: DrillMode): ActiveQuestion[] => {
      if (mode === 'formulas') {
        return shuffle(FORMULAS).map((f, i) => buildFormulaQuestion(f, i));
      }
      if (mode === 'kanji') {
        return shuffle(KANJI_91).slice(0, 10).map(buildKanjiQuestion);
      }
      if (mode === 'kakikudashi') {
        return shuffle(KAKIKUDASHI_DRILLS).slice(0, 10).map(buildKakikudashiQuestion);
      }
      const reviewPool: ActiveQuestion[] = [
        ...FORMULAS.filter((f) => state.formulaStatus[f.id] === 'review').map((f, i) =>
          buildFormulaQuestion(f, i),
        ),
        ...KANJI_91.filter((k) => state.kanjiStatus[k.id] === 'review').map(
          buildKanjiQuestion,
        ),
        ...KAKIKUDASHI_DRILLS.filter((d) => state.drillWrongIds.includes(d.id)).map(
          buildKakikudashiQuestion,
        ),
      ];
      const unlearnedPool: ActiveQuestion[] = [
        ...FORMULAS.filter(
          (f) => !state.formulaStatus[f.id] || state.formulaStatus[f.id] === 'unlearned',
        ).map((f, i) => buildFormulaQuestion(f, i)),
        ...KANJI_91.filter(
          (k) => !state.kanjiStatus[k.id] || state.kanjiStatus[k.id] === 'unlearned',
        ).map(buildKanjiQuestion),
      ];
      const combined = [...shuffle(reviewPool), ...shuffle(unlearnedPool)];
      if (combined.length >= 10) return combined.slice(0, 10);
      const fallback = [
        ...shuffle(FORMULAS).slice(0, 4).map((f, i) => buildFormulaQuestion(f, i)),
        ...shuffle(KANJI_91).slice(0, 4).map(buildKanjiQuestion),
        ...shuffle(KAKIKUDASHI_DRILLS).slice(0, 4).map(buildKakikudashiQuestion),
      ];
      const seen = new Set(combined.map((q) => q.id));
      for (const q of fallback) {
        if (combined.length >= 10) break;
        if (!seen.has(q.id)) {
          combined.push(q);
          seen.add(q.id);
        }
      }
      return combined.slice(0, 10);
    },
    [state.formulaStatus, state.kanjiStatus, state.drillWrongIds],
  );

  const [selectedMode, setSelectedMode] = useState<DrillMode>(
    () => initialMode ?? 'formulas',
  );
  const [timeLimit, setTimeLimit] = useState<DrillTimeLimit>(15);
  const [phase, setPhase] = useState<'setup' | 'playing' | 'summary'>(() =>
    initialMode ? 'playing' : 'setup',
  );

  const [questions, setQuestions] = useState<ActiveQuestion[]>(() =>
    initialMode ? buildQuestionsForMode(initialMode) : [],
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [remainingSec, setRemainingSec] = useState<number>(15);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [autoMarkedReview, setAutoMarkedReview] = useState(0);
  const [totalDurationSec, setTotalDurationSec] = useState(0);
  const startTimestampRef = useRef<number>(0);

  useEffect(() => {
    if (phase === 'playing' && startTimestampRef.current === 0) {
      startTimestampRef.current = Date.now();
    }
    if (initialMode) {
      onClearInitialMode?.();
    }
  }, [phase, initialMode, onClearInitialMode]);

  const startDrill = useCallback(
    (mode: DrillMode, limit: DrillTimeLimit) => {
      const qs = buildQuestionsForMode(mode);
      setSelectedMode(mode);
      setQuestions(qs);
      setCurrentIdx(0);
      setSelectedOption(null);
      setTimedOut(false);
      setRemainingSec(limit);
      setCombo(0);
      setMaxCombo(0);
      setCorrectCount(0);
      setWrongCount(0);
      setAutoMarkedReview(0);
      setTotalDurationSec(0);
      startTimestampRef.current = Date.now();
      setPhase('playing');
    },
    [buildQuestionsForMode],
  );

  const currentQuestion = questions[currentIdx] ?? null;
  const isAnswered = selectedOption !== null || timedOut;

  const registerWeakness = useCallback(
    (q: ActiveQuestion) => {
      setAutoMarkedReview((c) => c + 1);
      if (q.sourceKind === 'formula') {
        setFormulaStatus(q.sourceId, 'review');
      } else if (q.sourceKind === 'kanji') {
        setKanjiStatus(q.sourceId, 'review');
      } else {
        markDrillWrong(q.sourceId);
      }
    },
    [setFormulaStatus, setKanjiStatus, markDrillWrong],
  );

  const handleSelectOption = useCallback(
    (optIndex: number) => {
      if (!currentQuestion || isAnswered) return;
      setSelectedOption(optIndex);
      const isCorrect = optIndex === currentQuestion.correctIndex;
      if (isCorrect) {
        setCorrectCount((c) => c + 1);
        setCombo((prev) => {
          const next = prev + 1;
          setMaxCombo((m) => Math.max(m, next));
          return next;
        });
        if (currentQuestion.sourceKind === 'kakikudashi') {
          clearDrillWrong(currentQuestion.sourceId);
        }
      } else {
        setWrongCount((c) => c + 1);
        setCombo(0);
        registerWeakness(currentQuestion);
      }
    },
    [currentQuestion, isAnswered, registerWeakness, clearDrillWrong],
  );

  // Countdown Timer with strict cleanup (prevents setInterval leaks!)
  useEffect(() => {
    if (phase !== 'playing' || timeLimit === 0 || isAnswered || !currentQuestion) {
      return;
    }
    const timerId = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          setTimedOut(true);
          setWrongCount((w) => w + 1);
          setCombo(0);
          registerWeakness(currentQuestion);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(timerId);
    };
  }, [phase, timeLimit, isAnswered, currentQuestion, registerWeakness]);

  const handleNext = useCallback(() => {
    if (currentIdx + 1 >= questions.length) {
      const elapsed = Math.max(
        1,
        Math.round((Date.now() - startTimestampRef.current) / 1000),
      );
      setTotalDurationSec(elapsed);
      const accuracy =
        questions.length > 0
          ? Math.round((correctCount / questions.length) * 100)
          : 0;
      addHistory({
        kind: 'drill',
        title: MODE_META[selectedMode].title,
        score: correctCount,
        maxScore: questions.length,
        accuracy,
        durationSec: elapsed,
      });
      setPhase('summary');
    } else {
      setCurrentIdx((idx) => idx + 1);
      setSelectedOption(null);
      setTimedOut(false);
      setRemainingSec(timeLimit);
    }
  }, [currentIdx, questions.length, correctCount, addHistory, selectedMode, timeLimit]);

  // Keyboard shortcuts during drill (1-4 to pick, Enter/Space to go next)
  useEffect(() => {
    if (phase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isAnswered) {
        if (e.key >= '1' && e.key <= '4') {
          e.preventDefault();
          handleSelectOption(Number(e.key) - 1);
        }
      } else if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, isAnswered, handleSelectOption, handleNext]);

  // SETUP SCREEN
  if (phase === 'setup') {
    return (
      <div className="space-y-5">
        <div className="washi-card rounded-2xl p-5 sm:p-6">
          <h1 className="text-xl font-extrabold tracking-tight text-[#1C2536] sm:text-2xl">
            即答スピードドリル
          </h1>
          <p className="mt-1 text-xs text-[#526075] sm:text-sm">
            制限時間付きで反射神経をトレーニング。間違えた問題・時間切れ問題は自動で「要復習」に登録されます。
          </p>

          {/* Time limit selector */}
          <div className="mt-5">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1C2536]">
              <Timer className="h-4 w-4 text-[#C53D2F]" />
              1問あたりの制限時間
            </div>
            <div className="mt-2 inline-flex rounded-xl border border-[#E6DFD3] bg-[#FAF8F4] p-1">
              {(
                [
                  { val: 10, label: '10秒（鬼速）' },
                  { val: 15, label: '15秒（標準）' },
                  { val: 0, label: '無制限' },
                ] as { val: DrillTimeLimit; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.val}
                  id={`drill-limit-${opt.val}`}
                  type="button"
                  onClick={() => setTimeLimit(opt.val)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    timeLimit === opt.val
                      ? 'bg-[#1C2536] text-white shadow-2xs'
                      : 'text-[#526075] hover:text-[#1C2536]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4 Modes Grid */}
          <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
            {(['formulas', 'kanji', 'kakikudashi', 'weakness'] as DrillMode[]).map(
              (mode) => {
                const meta = MODE_META[mode];
                const isWeakness = mode === 'weakness';
                return (
                  <button
                    key={mode}
                    id={`drill-start-${mode}`}
                    type="button"
                    onClick={() => startDrill(mode, timeLimit)}
                    className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition cursor-pointer ${
                      isWeakness
                        ? 'border-[#C53D2F]/35 bg-[#C53D2F]/5 hover:border-[#C53D2F] hover:bg-[#C53D2F]/10'
                        : 'border-[#E6DFD3] bg-white hover:border-[#1C2536] hover:shadow-sm'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                            isWeakness
                              ? 'bg-[#C53D2F] text-white'
                              : 'bg-[#1C2536]/8 text-[#1C2536]'
                          }`}
                        >
                          {meta.badge}
                        </span>
                        {isWeakness && (
                          <span className="text-xs font-extrabold text-[#C53D2F]">
                            要復習 {stats.totalReviewCount}件
                          </span>
                        )}
                      </div>
                      <h2 className="mt-2.5 text-base font-extrabold text-[#1C2536]">
                        {meta.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-[#526075]">
                        {meta.subtitle}
                      </p>
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#C53D2F]">
                      スタート
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                );
              },
            )}
          </div>
        </div>
      </div>
    );
  }

  // SUMMARY SCREEN
  if (phase === 'summary') {
    const accuracy =
      questions.length > 0
        ? Math.round((correctCount / questions.length) * 100)
        : 0;
    return (
      <div className="mx-auto max-w-xl">
        <div className="washi-card rounded-3xl p-6 sm:p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#2E7D5B]/12 text-[#2E7D5B]">
            <Award className="h-8 w-8" />
          </div>
          <div className="mt-3 text-xs font-bold text-[#526075]">
            {MODE_META[selectedMode].title} 完了！
          </div>
          <div className="mt-1 text-4xl font-extrabold text-[#1C2536]">
            {correctCount} <span className="text-lg text-[#526075]">/ {questions.length}問</span>
          </div>
          <div className="mt-1 text-sm font-bold text-[#2E7D5B]">
            正答率 {accuracy}%
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-[#FAF8F4] p-3 border border-[#EFE9DD]">
              <div className="text-[11px] font-semibold text-[#526075]">最大コンボ</div>
              <div className="mt-0.5 text-lg font-extrabold text-[#C53D2F]">
                {maxCombo}連続
              </div>
            </div>
            <div className="rounded-xl bg-[#FAF8F4] p-3 border border-[#EFE9DD]">
              <div className="text-[11px] font-semibold text-[#526075]">所要時間</div>
              <div className="mt-0.5 text-lg font-extrabold text-[#1C2536]">
                {totalDurationSec}秒
              </div>
            </div>
            <div className="rounded-xl bg-[#FAF8F4] p-3 border border-[#EFE9DD]">
              <div className="text-[11px] font-semibold text-[#526075]">要復習登録</div>
              <div className="mt-0.5 text-lg font-extrabold text-[#B45309]">
                {autoMarkedReview}件
              </div>
            </div>
          </div>

          {wrongCount > 0 && (
            <p className="mt-4 rounded-xl bg-[#FFFBEB] px-3.5 py-2.5 text-xs font-semibold text-[#78350F] border border-[#D97706]/25">
              ミス・時間切れの {wrongCount}問 を自動で「要復習」に登録しました。弱点モードですぐに潰しましょう！
            </p>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => startDrill(selectedMode, timeLimit)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C2536] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#2A374F] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              もう一度挑戦
            </button>
            {wrongCount > 0 && (
              <button
                type="button"
                onClick={() => startDrill('weakness', timeLimit)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#C53D2F] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#A53024] cursor-pointer"
              >
                <Flame className="h-3.5 w-3.5" />
                要復習をすぐ潰す
              </button>
            )}
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="rounded-xl border border-[#E6DFD3] bg-white px-4 py-2.5 text-xs font-bold text-[#1C2536] hover:bg-[#FAF8F4] cursor-pointer"
            >
              モード選択に戻る
            </button>
          </div>
        </div>
      </div>
    );
  }

  // PLAYING SCREEN
  if (!currentQuestion) return null;
  const isCorrect =
    selectedOption !== null && selectedOption === currentQuestion.correctIndex;
  const timePct = timeLimit > 0 ? Math.round((remainingSec / timeLimit) * 100) : 100;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* Top Status Bar */}
      <div className="washi-card rounded-2xl p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-[#1C2536] px-2.5 py-1 text-xs font-extrabold text-white">
              Q {currentIdx + 1} / {questions.length}
            </span>
            <span className="text-xs font-bold text-[#526075]">
              {MODE_META[selectedMode].title}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {combo >= 2 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C53D2F]/12 px-2.5 py-1 text-xs font-extrabold text-[#C53D2F]">
                <Zap className="h-3.5 w-3.5" />
                {combo} COMBO!
              </span>
            )}
            {timeLimit > 0 ? (
              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold tabular-nums ${
                  remainingSec <= 3 && !isAnswered
                    ? 'bg-[#C53D2F] text-white'
                    : 'bg-[#FAF8F4] text-[#1C2536] border border-[#E6DFD3]'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                {remainingSec}秒
              </span>
            ) : (
              <span className="text-xs font-bold text-[#526075]">時間無制限</span>
            )}
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="text-xs font-bold text-[#8A94A6] hover:text-[#1C2536] cursor-pointer"
            >
              中断
            </button>
          </div>
        </div>

        {/* Countdown Progress Bar */}
        {timeLimit > 0 && (
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#EFE9DD]">
            <div
              className={`h-full transition-all duration-300 ${
                remainingSec <= 3 ? 'bg-[#C53D2F]' : 'bg-[#2E7D5B]'
              }`}
              style={{ width: `${timePct}%` }}
            />
          </div>
        )}
      </div>

      {/* Question Card */}
      <div className="washi-card rounded-2xl p-5 sm:p-6">
        <span className="inline-block rounded-md bg-[#C53D2F]/10 px-2.5 py-0.5 text-[11px] font-extrabold text-[#C53D2F]">
          {currentQuestion.badge}
        </span>

        <h2 className="mt-2.5 text-base font-extrabold leading-snug text-[#1C2536] sm:text-lg">
          {currentQuestion.prompt}
        </h2>

        {currentQuestion.kanbun && (
          <div className="mt-3 rounded-xl border border-[#E6DFD3] bg-[#FAF8F4] p-4 text-center font-kanbun text-lg font-bold text-[#1C2536] sm:text-xl leading-relaxed">
            {currentQuestion.kanbun}
          </div>
        )}

        {/* Options */}
        <div className="mt-4 grid gap-2.5">
          {currentQuestion.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            const isRight = idx === currentQuestion.correctIndex;
            let style =
              'border-[#E6DFD3] bg-white text-[#1C2536] hover:border-[#1C2536] hover:bg-[#FAF8F4]';
            if (isAnswered) {
              if (isRight) {
                style =
                  'border-[#2E7D5B] bg-[#2E7D5B]/10 text-[#1F5940] ring-1 ring-[#2E7D5B]';
              } else if (isSelected) {
                style = 'border-[#C53D2F] bg-[#C53D2F]/10 text-[#991B1B]';
              } else {
                style = 'border-[#EFE9DD] bg-[#FAF8F4]/60 text-[#8A94A6]';
              }
            }
            return (
              <button
                key={idx}
                id={`drill-option-${idx + 1}`}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-xs font-bold transition sm:text-sm cursor-pointer disabled:cursor-default ${style}`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#1C2536]/8 text-xs font-extrabold">
                  {idx + 1}
                </span>
                <span className="flex-1 leading-snug">{opt}</span>
              </button>
            );
          })}
        </div>

        {/* Instant Feedback & Explanation */}
        {isAnswered && (
          <div className="mt-5 space-y-3 border-t border-[#EFE9DD] pt-4">
            <div
              className={`rounded-xl p-4 ${
                isCorrect
                  ? 'bg-[#2E7D5B]/10 border border-[#2E7D5B]/25'
                  : 'bg-[#C53D2F]/10 border border-[#C53D2F]/25'
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-extrabold">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-[#2E7D5B]" />
                    <span className="text-[#1F5940]">正解！素晴らしい即答力！</span>
                  </>
                ) : timedOut ? (
                  <>
                    <AlertTriangle className="h-5 w-5 text-[#C53D2F]" />
                    <span className="text-[#991B1B]">
                      時間切れ…自動で「要復習」に登録しました！
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-[#C53D2F]" />
                    <span className="text-[#991B1B]">
                      不正解…自動で「要復習」に登録しました！
                    </span>
                  </>
                )}
              </div>

              {currentQuestion.kakikudashiAnswer && (
                <div className="mt-2.5 rounded-lg bg-white/85 px-3 py-2 text-sm">
                  <span className="mr-2 text-[11px] font-bold text-[#526075]">
                    書き下し：
                  </span>
                  <IgayomiText text={currentQuestion.kakikudashiAnswer} />
                </div>
              )}

              <p className="mt-2 text-xs leading-relaxed text-[#1C2536]">
                {currentQuestion.explanation}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              {isCorrect &&
                (currentQuestion.sourceKind === 'formula' ||
                  currentQuestion.sourceKind === 'kanji') && (
                  <button
                    type="button"
                    onClick={() => {
                      if (currentQuestion.sourceKind === 'formula') {
                        setFormulaStatus(currentQuestion.sourceId, 'mastered');
                      } else {
                        setKanjiStatus(currentQuestion.sourceId, 'mastered');
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#2E7D5B]/35 bg-[#2E7D5B]/8 px-3 py-1.5 text-xs font-bold text-[#2E7D5B] hover:bg-[#2E7D5B]/15 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    この項目を「習得済」にする
                  </button>
                )}

              <button
                id="drill-next-btn"
                type="button"
                onClick={handleNext}
                className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-[#1C2536] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#2A374F] cursor-pointer"
              >
                {currentIdx + 1 >= questions.length ? '結果を見る' : '次の問題へ [Enter]'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
