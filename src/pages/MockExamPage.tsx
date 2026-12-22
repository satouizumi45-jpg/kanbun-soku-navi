import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  Pause,
  Play,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import { MOCK_EXAMS } from '../data/mockExams';
import { IgayomiText } from '../components/IgayomiText';
import type { StudyStore } from '../hooks/useStudyStore';
import type { MockExamSet } from '../types/kanbun';

interface MockExamPageProps {
  store: StudyStore;
}

const EXAM_DURATION_SEC = 15 * 60; // 15 minutes = 900 seconds

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MockExamPage: React.FC<MockExamPageProps> = ({ store }) => {
  const { state, addHistory } = store;

  const [activeExam, setActiveExam] = useState<MockExamSet | null>(null);
  const [examPhase, setExamPhase] = useState<'list' | 'taking' | 'result'>('list');

  // Taking state
  const [remainingSec, setRemainingSec] = useState(EXAM_DURATION_SEC);
  const [isRunning, setIsRunning] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [mobileTab, setMobileTab] = useState<'passage' | 'questions'>('passage');
  const [mobileAccordionOpen, setMobileAccordionOpen] = useState(false);
  const [showUnansweredWarn, setShowUnansweredWarn] = useState(false);

  // Result state
  const [elapsedSec, setElapsedSec] = useState(0);
  const [showFullTranslation, setShowFullTranslation] = useState(false);

  const startExam = (exam: MockExamSet) => {
    setActiveExam(exam);
    setAnswers({});
    setRemainingSec(EXAM_DURATION_SEC);
    setIsRunning(true);
    setMobileTab('passage');
    setMobileAccordionOpen(false);
    setShowUnansweredWarn(false);
    setShowFullTranslation(false);
    setExamPhase('taking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finalizeExam = (currentRemaining: number) => {
    if (!activeExam) return;
    setIsRunning(false);
    const used = Math.max(1, EXAM_DURATION_SEC - currentRemaining);
    setElapsedSec(used);

    const maxScore = activeExam.questions.reduce((s, q) => s + q.points, 0);
    const earnedScore = activeExam.questions.reduce(
      (s, q) => s + (answers[q.id] === q.correctIndex ? q.points : 0),
      0,
    );
    const accuracy = Math.round((earnedScore / maxScore) * 100);
    const passedTarget = earnedScore >= 41 && used <= EXAM_DURATION_SEC;

    addHistory({
      kind: 'mock',
      examId: activeExam.id,
      title: activeExam.title,
      score: earnedScore,
      maxScore,
      accuracy,
      durationSec: used,
      passedTarget,
    });

    setShowUnansweredWarn(false);
    setExamPhase('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Strict leak-proof 15-minute countdown timer
  useEffect(() => {
    if (examPhase !== 'taking' || !isRunning) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      window.clearInterval(id);
    };
  }, [examPhase, isRunning]);

  // EXAM SELECTION LIST
  if (examPhase === 'list' || !activeExam) {
    return (
      <div className="space-y-5">
        <div className="washi-card rounded-2xl p-5 sm:p-6">
          <h1 className="text-xl font-extrabold tracking-tight text-[#1C2536] sm:text-2xl">
            共テ9割 15分模擬演習（第5問・45点満点）
          </h1>
          <p className="mt-1 text-xs text-[#526075] sm:text-sm">
            大学入学共通テスト第5問の配点（6問・45点満点）とジャンルを再現したオリジナル模試3セット。41点以上＆15分以内でクリア！
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {MOCK_EXAMS.map((exam) => {
            const past = state.history.filter(
              (h) => h.kind === 'mock' && h.examId === exam.id,
            );
            const best =
              past.length > 0 ? Math.max(...past.map((p) => p.score)) : null;
            const cleared = past.some((p) => p.passedTarget);
            const totalPts = exam.questions.reduce((s, q) => s + q.points, 0);

            return (
              <article
                key={exam.id}
                className="washi-card washi-card-hover flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[#1C2536]/8 px-2.5 py-0.5 text-[11px] font-extrabold text-[#1C2536]">
                      {exam.genre}
                    </span>
                    {cleared ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#2E7D5B]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#2E7D5B]">
                        <Award className="h-3 w-3" />
                        9割クリア
                      </span>
                    ) : best !== null ? (
                      <span className="text-xs font-bold text-[#526075]">
                        最高 {best}/{totalPts}点
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-[#8A94A6]">
                        未受験
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 text-base font-extrabold text-[#1C2536]">
                    {exam.title}
                  </h2>
                  <p className="mt-1 text-[11px] font-semibold text-[#8A94A6]">
                    {exam.sourceLabel}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#526075]">
                    {exam.intro}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {exam.questions.map((q) => (
                      <span
                        key={q.id}
                        className="rounded border border-[#E6DFD3] bg-[#FAF8F4] px-2 py-0.5 text-[10px] font-semibold text-[#526075]"
                      >
                        問{q.number}:{q.category}({q.points}点)
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  id={`start-${exam.id}`}
                  type="button"
                  onClick={() => startExam(exam)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C53D2F] py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#A53024] cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  15分タイマーで開始する
                </button>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // RESULT / GRADING SCREEN
  if (examPhase === 'result') {
    const maxScore = activeExam.questions.reduce((s, q) => s + q.points, 0);
    const earnedScore = activeExam.questions.reduce(
      (s, q) => s + (answers[q.id] === q.correctIndex ? q.points : 0),
      0,
    );
    const passedScore = earnedScore >= 41;
    const passedTime = elapsedSec <= EXAM_DURATION_SEC;
    const clearedBoth = passedScore && passedTime;

    return (
      <div className="space-y-5">
        {/* Score Summary Banner */}
        <section className="washi-card rounded-2xl p-5 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-bold text-[#526075]">
                採点結果｜{activeExam.title}
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span
                  className={`text-5xl font-extrabold tracking-tight ${
                    passedScore ? 'text-[#2E7D5B]' : 'text-[#C53D2F]'
                  }`}
                >
                  {earnedScore}
                </span>
                <span className="text-lg font-bold text-[#526075]">
                  / {maxScore}点（{Math.round((earnedScore / maxScore) * 100)}%）
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-bold">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 ${
                    clearedBoth
                      ? 'bg-[#2E7D5B] text-white'
                      : 'bg-[#D97706]/15 text-[#B45309]'
                  }`}
                >
                  <Award className="h-3.5 w-3.5" />
                  {clearedBoth
                    ? '9割（41点以上）＆15分以内クリア達成！'
                    : !passedScore && !passedTime
                      ? 'あと一歩！41点以上＆15分以内を目指そう'
                      : !passedScore
                        ? `目標41点まであと${41 - earnedScore}点！`
                        : '得点は9割超え！次は15分以内を目指そう'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F4] border border-[#E6DFD3] px-3 py-1 text-[#1C2536]">
                  <Clock className="h-3.5 w-3.5 text-[#526075]" />
                  所要時間：{formatTimer(elapsedSec)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => startExam(activeExam)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C2536] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#2A374F] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                もう一度解く
              </button>
              <button
                type="button"
                onClick={() => setExamPhase('list')}
                className="rounded-xl border border-[#E6DFD3] bg-white px-4 py-2.5 text-xs font-bold text-[#1C2536] hover:bg-[#FAF8F4] cursor-pointer"
              >
                模試一覧へ
              </button>
            </div>
          </div>

          {/* Full Kakikudashi & Translation Toggle */}
          <div className="mt-5 border-t border-[#EFE9DD] pt-4">
            <button
              type="button"
              onClick={() => setShowFullTranslation((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#C53D2F] hover:underline cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              {showFullTranslation
                ? '全文の書き下し・現代語訳を閉じる'
                : '全文の書き下し・現代語訳を確認する'}
              {showFullTranslation ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>

            {showFullTranslation && (
              <div className="mt-3 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl bg-[#FAF8F4] p-4 border border-[#EFE9DD]">
                  <div className="text-xs font-extrabold text-[#1C2536]">
                    全文書き下し
                  </div>
                  <p className="mt-2 font-kanbun text-xs leading-loose text-[#1C2536] sm:text-sm">
                    {activeExam.fullKakikudashi}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF8F4] p-4 border border-[#EFE9DD]">
                  <div className="text-xs font-extrabold text-[#1C2536]">
                    全文現代語訳
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#526075] sm:text-sm">
                    {activeExam.fullTranslation}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Detailed Question Explanations */}
        <section className="space-y-3.5">
          <h2 className="text-base font-extrabold text-[#1C2536] px-1">
            全問の詳しい解説
          </h2>
          {activeExam.questions.map((q) => {
            const userChoice = answers[q.id];
            const isCorrect = userChoice === q.correctIndex;
            return (
              <article
                key={q.id}
                className="washi-card rounded-2xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 text-[#2E7D5B]" />
                    ) : (
                      <XCircle className="h-5 w-5 text-[#C53D2F]" />
                    )}
                    <span className="text-sm font-extrabold text-[#1C2536]">
                      問{q.number}（{q.category}）
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                      isCorrect
                        ? 'bg-[#2E7D5B]/12 text-[#2E7D5B]'
                        : 'bg-[#C53D2F]/10 text-[#C53D2F]'
                    }`}
                  >
                    {isCorrect ? `+${q.points}点` : `0 / ${q.points}点`}
                  </span>
                </div>

                <p className="text-xs font-bold text-[#1C2536] sm:text-sm">
                  {q.stem}
                </p>

                <div className="grid gap-1.5 text-xs">
                  <div className="rounded-lg bg-[#2E7D5B]/8 px-3 py-2 text-[#1F5940]">
                    <span className="font-extrabold">正解（{q.correctIndex + 1}）：</span>
                    {q.options[q.correctIndex]}
                  </div>
                  {!isCorrect && (
                    <div className="rounded-lg bg-[#C53D2F]/8 px-3 py-2 text-[#991B1B]">
                      <span className="font-extrabold">あなたの解答：</span>
                      {userChoice !== undefined
                        ? `(${userChoice + 1}) ${q.options[userChoice]}`
                        : '未解答'}
                    </div>
                  )}
                </div>

                {q.keyKakikudashi && (
                  <div className="rounded-lg bg-[#FAF8F4] px-3 py-2 border border-[#EFE9DD] text-xs sm:text-sm">
                    <span className="mr-1.5 text-[11px] font-bold text-[#526075]">
                      いがよみ確認：
                    </span>
                    <IgayomiText text={q.keyKakikudashi} />
                  </div>
                )}

                <p className="text-xs leading-relaxed text-[#526075] sm:text-sm">
                  {q.explanation}
                </p>
              </article>
            );
          })}
        </section>
      </div>
    );
  }

  // TAKING EXAM VIEW
  const answeredCount = Object.keys(answers).length;
  const isDangerTime = remainingSec <= 120; // <= 2 minutes -> red warning!

  const passageBlock = (
    <div className="washi-card rounded-2xl p-5 space-y-4">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="shrink-0 whitespace-nowrap rounded-md bg-[#1C2536]/8 px-2 py-0.5 text-[11px] font-bold text-[#1C2536]">
            {activeExam.genre}
          </span>
          <span className="text-[11px] font-semibold text-[#8A94A6]">
            {activeExam.sourceLabel}
          </span>
        </div>
        <h2 className="mt-2 text-base font-extrabold text-[#1C2536]">
          {activeExam.title}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[#526075]">
          {activeExam.intro}
        </p>
      </div>

      <div className="space-y-3.5 border-y border-[#EFE9DD] py-4">
        {activeExam.passageParagraphs.map((para) => (
          <div key={para.id} className="space-y-1">
            {para.highlightLabel && (
              <div className="text-xs font-extrabold text-[#C53D2F]">
                【{para.highlightLabel}】
              </div>
            )}
            <p className="font-kanbun whitespace-pre-line text-sm leading-[2.1] text-[#1C2536] sm:text-[15px]">
              {para.kunten}
            </p>
          </div>
        ))}
      </div>

      {/* Vocabulary Notes */}
      <div>
        <div className="text-xs font-extrabold text-[#1C2536]">注釈（先読み必須！）</div>
        <dl className="mt-2 grid gap-1.5 text-xs">
          {activeExam.notes.map((n) => (
            <div key={n.marker} className="flex gap-2">
              <dt className="shrink-0 font-bold text-[#C53D2F]">
                {n.marker} {n.term}
              </dt>
              <dd className="text-[#526075]">… {n.meaning}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Sticky Exam Timer Toolbar */}
      <div
        className={`sticky top-14 sm:top-16 z-30 rounded-2xl border p-3 sm:px-5 shadow-xs backdrop-blur-md transition-colors ${
          isDangerTime
            ? 'border-[#C53D2F] bg-[#FEF2F2]/96'
            : 'border-[#E6DFD3] bg-white/95'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              id="mock-timer-display"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-base font-extrabold tabular-nums ${
                isDangerTime
                  ? 'bg-[#C53D2F] text-white'
                  : 'bg-[#1C2536] text-[#FAF8F4]'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatTimer(remainingSec)}
            </span>
            {isDangerTime && (
              <span className="text-xs font-extrabold text-[#C53D2F]">
                {remainingSec === 0 ? '時間終了！採点してください' : '残り2分以内！'}
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              disabled={remainingSec === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E6DFD3] bg-[#FAF8F4] px-2.5 py-1.5 text-xs font-bold text-[#1C2536] hover:bg-[#EFE9DD] disabled:opacity-40 cursor-pointer"
            >
              {isRunning ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  一時停止
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  再開
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#526075]">
              解答済 {answeredCount} / {activeExam.questions.length}
            </span>
            <button
              id="mock-submit-btn"
              type="button"
              onClick={() => {
                if (answeredCount < activeExam.questions.length) {
                  setShowUnansweredWarn(true);
                } else {
                  finalizeExam(remainingSec);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2E7D5B] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#236548] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              採点する
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setExamPhase('list');
              }}
              className="text-xs font-bold text-[#8A94A6] hover:text-[#1C2536] cursor-pointer"
            >
              終了
            </button>
          </div>
        </div>

        {showUnansweredWarn && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D97706]/40 bg-[#FFFBEB] px-3.5 py-2 text-xs">
            <span className="flex items-center gap-1.5 font-bold text-[#92400E]">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              未解答の設問が {activeExam.questions.length - answeredCount}問 あります。このまま採点しますか？
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowUnansweredWarn(false)}
                className="rounded-lg border border-[#E6DFD3] bg-white px-2.5 py-1 font-bold text-[#1C2536] cursor-pointer"
              >
                戻る
              </button>
              <button
                type="button"
                onClick={() => finalizeExam(remainingSec)}
                className="rounded-lg bg-[#C53D2F] px-3 py-1 font-bold text-white cursor-pointer"
              >
                このまま採点
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Tab Switcher (Passage / Questions) */}
      <div className="grid grid-cols-2 gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab('passage')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition cursor-pointer ${
            mobileTab === 'passage'
              ? 'bg-[#1C2536] text-white'
              : 'border border-[#E6DFD3] bg-white text-[#526075]'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          本文・注釈
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('questions')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition cursor-pointer ${
            mobileTab === 'questions'
              ? 'bg-[#C53D2F] text-white'
              : 'border border-[#E6DFD3] bg-white text-[#526075]'
          }`}
        >
          <FileText className="h-4 w-4" />
          設問 ({answeredCount}/{activeExam.questions.length})
        </button>
      </div>

      {/* Desktop 2-Column / Mobile Switched Layout */}
      <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left: Sticky Passage on Desktop */}
        <div
          className={`lg:col-span-6 lg:sticky lg:top-36 lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto ${
            mobileTab === 'passage' ? 'block' : 'hidden lg:block'
          }`}
        >
          {passageBlock}
        </div>

        {/* Right: Questions */}
        <div
          className={`lg:col-span-6 space-y-4 ${
            mobileTab === 'questions' ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* Quick passage peek accordion on mobile while on Questions tab */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setMobileAccordionOpen((v) => !v)}
              className="flex w-full items-center justify-between rounded-xl border border-[#E6DFD3] bg-[#FAF8F4] px-4 py-2.5 text-xs font-bold text-[#1C2536] cursor-pointer"
            >
              <span>本文・注釈をここで確認する</span>
              {mobileAccordionOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
            {mobileAccordionOpen && <div className="mt-2">{passageBlock}</div>}
          </div>

          {activeExam.questions.map((q) => {
            const picked = answers[q.id];
            return (
              <section
                key={q.id}
                className="washi-card rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-[#1C2536] px-2.5 py-0.5 text-xs font-extrabold text-white">
                    問{q.number}
                  </span>
                  <span className="text-xs font-bold text-[#526075]">
                    {q.category}・{q.points}点
                  </span>
                </div>

                <p className="text-xs font-bold leading-relaxed text-[#1C2536] sm:text-sm">
                  {q.stem}
                </p>

                {q.excerpt && (
                  <div className="rounded-lg border border-[#EFE9DD] bg-[#FAF8F4] px-3 py-2 font-kanbun text-sm font-bold text-[#1C2536]">
                    {q.excerpt}
                  </div>
                )}

                <div className="grid gap-2">
                  {q.options.map((opt, idx) => {
                    const isSelected = picked === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: idx }))
                        }
                        className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition cursor-pointer ${
                          isSelected
                            ? 'border-[#C53D2F] bg-[#C53D2F]/8 text-[#1C2536] ring-1 ring-[#C53D2F]'
                            : 'border-[#E6DFD3] bg-white text-[#1C2536] hover:border-[#1C2536]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold ${
                            isSelected
                              ? 'bg-[#C53D2F] text-white'
                              : 'bg-[#FAF8F4] text-[#526075] border border-[#DFD7C8]'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}

          <button
            type="button"
            onClick={() => {
              if (answeredCount < activeExam.questions.length) {
                setShowUnansweredWarn(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                finalizeExam(remainingSec);
              }
            }}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#2E7D5B] py-3.5 text-sm font-extrabold text-white shadow-sm hover:bg-[#236548] cursor-pointer"
          >
            <Send className="h-4 w-4" />
            解答を提出して採点する（45点満点）
          </button>
        </div>
      </div>
    </div>
  );
};
