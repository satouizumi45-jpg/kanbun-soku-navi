import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';
import { FORMULAS } from '../data/formulas';
import { IgayomiText } from '../components/IgayomiText';
import type { StudyStore } from '../hooks/useStudyStore';
import type { MasteryStatus } from '../types/kanbun';

interface FormulasPageProps {
  store: StudyStore;
}

type FormulaFilter = 'all' | 'unlearned' | 'review';

export const FormulasPage: React.FC<FormulasPageProps> = ({ store }) => {
  const { state, setFormulaStatus, stats } = store;
  const [filter, setFilter] = useState<FormulaFilter>('all');
  const [hideAnswers, setHideAnswers] = useState(false);
  const [showHakubun, setShowHakubun] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(FORMULAS[0].id);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const filteredFormulas = useMemo(() => {
    return FORMULAS.filter((f) => {
      const st: MasteryStatus = state.formulaStatus[f.id] ?? 'unlearned';
      if (filter === 'unlearned') return st === 'unlearned';
      if (filter === 'review') return st === 'review';
      return true;
    });
  }, [filter, state.formulaStatus]);

  const handleToggleStatus = (id: string, target: MasteryStatus) => {
    const current = state.formulaStatus[id] ?? 'unlearned';
    setFormulaStatus(id, current === target ? 'unlearned' : target);
  };

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="washi-card rounded-2xl p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#1C2536] sm:text-2xl">
              10の「いがよみ」公式
            </h1>
            <p className="mt-1 text-xs text-[#526075] sm:text-sm">
              漢字以外の読み（<span className="igayomi-mark">朱色＋下線</span>）を0.5秒で反応できるように高速反復しよう。
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="rounded-lg bg-[#2E7D5B]/10 px-2.5 py-1.5 text-[#2E7D5B]">
              習得 {stats.formulaMastered}/10
            </span>
            <span className="rounded-lg bg-[#D97706]/12 px-2.5 py-1.5 text-[#B45309]">
              要復習 {stats.formulaReview}
            </span>
          </div>
        </div>

        {/* Filter & Study Mode Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#EFE9DD] pt-4">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `すべて (${FORMULAS.length})` },
                {
                  id: 'unlearned',
                  label: `未習得 (${FORMULAS.length - stats.formulaMastered - stats.formulaReview})`,
                },
                { id: 'review', label: `要復習 (${stats.formulaReview})` },
              ] as { id: FormulaFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                id={`formula-filter-${tab.id}`}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#1C2536] text-white'
                    : 'bg-[#FAF8F4] text-[#526075] border border-[#E6DFD3] hover:text-[#1C2536]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="formula-toggle-hakubun"
              type="button"
              onClick={() => setShowHakubun((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                showHakubun
                  ? 'border-[#1C2536] bg-[#1C2536]/8 text-[#1C2536]'
                  : 'border-[#E6DFD3] bg-white text-[#526075]'
              }`}
            >
              {showHakubun ? '白文表示中' : '訓点表示中'}
            </button>

            <button
              id="formula-toggle-redsheet"
              type="button"
              onClick={() => setHideAnswers((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                hideAnswers
                  ? 'border-[#C53D2F] bg-[#C53D2F]/10 text-[#C53D2F]'
                  : 'border-[#E6DFD3] bg-white text-[#526075]'
              }`}
            >
              {hideAnswers ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  書き下し隠す中
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  暗記シートOFF
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Formula Cards */}
      {filteredFormulas.length === 0 ? (
        <div className="washi-card rounded-2xl p-8 text-center">
          <p className="text-sm font-bold text-[#1C2536]">
            該当する公式はありません。
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="mt-3 rounded-lg bg-[#1C2536] px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            すべての公式を表示
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredFormulas.map((formula) => {
            const status: MasteryStatus = state.formulaStatus[formula.id] ?? 'unlearned';
            const isExpanded = expandedId === formula.id;
            const selectedOption = quizAnswers[formula.id];
            const isQuizAnswered = selectedOption !== undefined;
            const isQuizCorrect = selectedOption === formula.miniQuiz.correctIndex;

            return (
              <article
                key={formula.id}
                id={`card-${formula.id}`}
                className="washi-card overflow-hidden rounded-2xl transition-shadow"
              >
                {/* Card Header (Always Visible) */}
                <div className="p-4 sm:p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : formula.id)}
                      className="flex items-start gap-3.5 text-left flex-1 cursor-pointer group"
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-extrabold text-sm ${
                          status === 'mastered'
                            ? 'bg-[#2E7D5B] text-white'
                            : status === 'review'
                              ? 'bg-[#D97706] text-white'
                              : 'bg-[#1C2536] text-[#FAF8F4]'
                        }`}
                      >
                        {String(formula.number).padStart(2, '0')}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-lg font-extrabold text-[#1C2536] group-hover:text-[#C53D2F] transition-colors">
                            公式{formula.number}：{formula.title}
                          </h2>
                          <span className="rounded-md bg-[#C53D2F]/10 px-2.5 py-0.5 font-kanbun text-xs font-bold text-[#C53D2F]">
                            {formula.igayomiCore}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-semibold text-[#526075] sm:text-sm">
                          {formula.catchphrase}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-semibold text-[#8A94A6]">
                            代表漢字：
                          </span>
                          {formula.keyKanji.map((k) => (
                            <span
                              key={k}
                              className="rounded border border-[#E6DFD3] bg-[#FAF8F4] px-2 py-0.5 font-kanbun text-xs font-bold text-[#1C2536]"
                            >
                              {k}
                            </span>
                          ))}
                        </div>
                      </div>
                    </button>

                    {/* Status Toggles + Expand Button */}
                    <div className="flex items-center justify-end gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(formula.id, 'mastered')}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                          status === 'mastered'
                            ? 'bg-[#2E7D5B] text-white'
                            : 'border border-[#E6DFD3] bg-[#FAF8F4] text-[#526075] hover:border-[#2E7D5B] hover:text-[#2E7D5B]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        習得済
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(formula.id, 'review')}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                          status === 'review'
                            ? 'bg-[#D97706] text-white'
                            : 'border border-[#E6DFD3] bg-[#FAF8F4] text-[#526075] hover:border-[#D97706] hover:text-[#B45309]'
                        }`}
                      >
                        <AlertCircle className="h-3.5 w-3.5" />
                        要復習
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : formula.id)}
                        aria-label={isExpanded ? '折りたたむ' : '詳細を開く'}
                        className="rounded-lg border border-[#E6DFD3] bg-white p-1.5 text-[#526075] hover:bg-[#FAF8F4] cursor-pointer"
                      >
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Body */}
                {isExpanded && (
                  <div className="border-t border-[#EFE9DD] bg-[#FAF8F4]/60 p-4 sm:p-5 space-y-4">
                    {/* Summary */}
                    <p className="text-xs leading-relaxed text-[#1C2536] sm:text-sm">
                      {formula.summary}
                    </p>

                    {/* 2 Examples */}
                    <div className="grid gap-3 md:grid-cols-2">
                      {formula.examples.map((ex, exIdx) => (
                        <div
                          key={exIdx}
                          className="rounded-xl border border-[#E6DFD3] bg-white p-4"
                        >
                          <div className="flex items-center justify-between text-[11px] font-bold text-[#8A94A6]">
                            <span>例文 {exIdx + 1}</span>
                            {ex.source && <span>出典：{ex.source}</span>}
                          </div>
                          <div className="mt-2 font-kanbun text-base font-bold text-[#1C2536] sm:text-lg leading-relaxed">
                            {showHakubun ? ex.hakubun : ex.kunten}
                          </div>
                          {!showHakubun && (
                            <div className="mt-1 font-kanbun text-xs text-[#8A94A6]">
                              白文：{ex.hakubun}
                            </div>
                          )}

                          <div className="mt-3 border-t border-[#F2ECE0] pt-2.5">
                            <div className="text-[11px] font-bold text-[#526075]">
                              書き下し（いがよみ強調）
                            </div>
                            <div
                              className={`mt-1 text-sm sm:text-base transition ${
                                hideAnswers
                                  ? 'select-none blur-sm hover:blur-none cursor-pointer'
                                  : ''
                              }`}
                            >
                              <IgayomiText text={ex.kakikudashi} />
                            </div>
                            <div
                              className={`mt-1.5 text-xs text-[#526075] transition ${
                                hideAnswers
                                  ? 'select-none blur-sm hover:blur-none cursor-pointer'
                                  : ''
                              }`}
                            >
                              訳：{ex.translation}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Kyotsu Test Trap Point */}
                    <div className="rounded-xl border border-[#D97706]/30 bg-[#FFFBEB] p-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#B45309]">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        共テひっかけポイント
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#78350F] sm:text-sm">
                        {formula.trapPoint}
                      </p>
                    </div>

                    {/* Instant Mini Quiz */}
                    <div className="rounded-xl border border-[#E6DFD3] bg-white p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1C2536]">
                          <HelpCircle className="h-4 w-4 text-[#C53D2F]" />
                          その場で即答ミニクイズ
                        </div>
                        {isQuizAnswered && (
                          <button
                            type="button"
                            onClick={() =>
                              setQuizAnswers((prev) => {
                                const next = { ...prev };
                                delete next[formula.id];
                                return next;
                              })
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#526075] hover:text-[#1C2536] cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" />
                            やり直す
                          </button>
                        )}
                      </div>

                      <p className="mt-2 text-xs font-bold text-[#1C2536] sm:text-sm">
                        {formula.miniQuiz.question}
                      </p>
                      {formula.miniQuiz.promptKanbun && (
                        <div className="mt-1.5 rounded-lg bg-[#FAF8F4] px-3 py-2 font-kanbun text-sm font-bold text-[#1C2536] border border-[#EFE9DD]">
                          {formula.miniQuiz.promptKanbun}
                        </div>
                      )}

                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        {formula.miniQuiz.options.map((opt, optIdx) => {
                          const isSelected = selectedOption === optIdx;
                          const isRight = optIdx === formula.miniQuiz.correctIndex;
                          let btnClass =
                            'border-[#E6DFD3] bg-[#FAF8F4] text-[#1C2536] hover:border-[#1C2536]';
                          if (isQuizAnswered) {
                            if (isRight) {
                              btnClass =
                                'border-[#2E7D5B] bg-[#2E7D5B]/10 text-[#1F5940]';
                            } else if (isSelected) {
                              btnClass =
                                'border-[#C53D2F] bg-[#C53D2F]/10 text-[#A53024]';
                            } else {
                              btnClass =
                                'border-[#EFE9DD] bg-white text-[#8A94A6]';
                            }
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={isQuizAnswered}
                              onClick={() => {
                                setQuizAnswers((prev) => ({
                                  ...prev,
                                  [formula.id]: optIdx,
                                }));
                                if (optIdx !== formula.miniQuiz.correctIndex) {
                                  setFormulaStatus(formula.id, 'review');
                                }
                              }}
                              className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition cursor-pointer disabled:cursor-default ${btnClass}`}
                            >
                              <span className="mr-1.5 inline-block font-bold">
                                {optIdx + 1}.
                              </span>
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {isQuizAnswered && (
                        <div
                          className={`mt-3 rounded-xl p-3 text-xs leading-relaxed ${
                            isQuizCorrect
                              ? 'bg-[#2E7D5B]/10 text-[#1F5940]'
                              : 'bg-[#C53D2F]/10 text-[#991B1B]'
                          }`}
                        >
                          <div className="font-extrabold">
                            {isQuizCorrect
                              ? '正解！0.5秒で即答できる感覚をキープしよう。'
                              : '不正解…自動で「要復習」に登録しました！'}
                          </div>
                          <p className="mt-1">{formula.miniQuiz.explanation}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
