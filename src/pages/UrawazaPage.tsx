import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  XCircle,
} from 'lucide-react';
import {
  HIRAGANA_QUIZ_ITEMS,
  KAERITEN_EXAMPLES,
  KANSHI_RULES,
  TIMELINE_STEPS,
} from '../data/urawaza';
import { IgayomiText } from '../components/IgayomiText';
import type { StudyStore } from '../hooks/useStudyStore';

interface UrawazaPageProps {
  store: StudyStore;
}

type UrawazaSection = 'timeline' | 'hiragana' | 'kanshi' | 'visualizer';

export const UrawazaPage: React.FC<UrawazaPageProps> = ({ store }) => {
  const { state, toggleUrawazaCheck, resetUrawazaChecks } = store;
  const [section, setSection] = useState<UrawazaSection>('timeline');

  // Hiragana Quiz State
  const [hqIndex, setHqIndex] = useState(0);
  const [hqChoice, setHqChoice] = useState<boolean | null>(null);
  const [hqScore, setHqScore] = useState(0);
  const [hqAnswered, setHqAnswered] = useState(0);

  // Kaeriten Visualizer State
  const [visExampleIdx, setVisExampleIdx] = useState(0);
  const [visStep, setVisStep] = useState(0); // 0 = before start, 1..steps.length = active step
  const [visPlaying, setVisPlaying] = useState(false);

  const currentExample = KAERITEN_EXAMPLES[visExampleIdx];
  const totalVisSteps = currentExample.steps.length;

  // Auto-play interval for Kaeriten Visualizer with strict cleanup
  useEffect(() => {
    if (!visPlaying) return;
    const id = window.setInterval(() => {
      setVisStep((prev) => {
        if (prev >= totalVisSteps) {
          setVisPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1150);
    return () => {
      window.clearInterval(id);
    };
  }, [visPlaying, totalVisSteps]);

  const checkedCount = TIMELINE_STEPS.filter(
    (s) => state.urawazaChecked[s.id],
  ).length;

  const currentHq = HIRAGANA_QUIZ_ITEMS[hqIndex];

  const handleHqAnswer = (pickHiragana: boolean) => {
    if (hqChoice !== null) return;
    setHqChoice(pickHiragana);
    setHqAnswered((n) => n + 1);
    if (pickHiragana === currentHq.shouldBeHiragana) {
      setHqScore((s) => s + 1);
    }
  };

  const handleHqNext = () => {
    setHqChoice(null);
    setHqIndex((idx) => (idx + 1) % HIRAGANA_QUIZ_ITEMS.length);
  };

  const handleHqReset = () => {
    setHqIndex(0);
    setHqChoice(null);
    setHqScore(0);
    setHqAnswered(0);
  };

  const handleSelectVisualizer = (idx: number) => {
    setVisPlaying(false);
    setVisExampleIdx(idx);
    setVisStep(0);
  };

  return (
    <div className="space-y-5">
      {/* Header + Sub-nav */}
      <div className="washi-card rounded-2xl p-5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#C53D2F]" />
          <h1 className="text-xl font-extrabold tracking-tight text-[#1C2536] sm:text-2xl">
            受験のウラわざ（直前チェックシート）
          </h1>
        </div>
        <p className="mt-1 text-xs text-[#526075] sm:text-sm">
          共テ本番で「あと5点・あと3分」をもぎ取る実戦テクニック4本立て。試験会場の直前確認にも最適です。
        </p>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#EFE9DD] pt-4">
          {(
            [
              { id: 'timeline', label: '① 15分タイムマネジメント' },
              { id: 'hiragana', label: '② ひらがな化即答クイズ' },
              { id: 'kanshi', label: '③ 漢詩ルール早見表' },
              { id: 'visualizer', label: '④ 返り点・再読ビジュアライザー' },
            ] as { id: UrawazaSection; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              id={`urawaza-tab-${tab.id}`}
              type="button"
              onClick={() => {
                setVisPlaying(false);
                setSection(tab.id);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                section === tab.id
                  ? 'bg-[#1C2536] text-white shadow-2xs'
                  : 'border border-[#E6DFD3] bg-[#FAF8F4] text-[#526075] hover:text-[#1C2536]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: 15-MIN TIME MANAGEMENT CHECKLIST */}
      {section === 'timeline' && (
        <section className="washi-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#1C2536] sm:text-lg">
                第5問 15分タイムマネジメント手順
              </h2>
              <p className="text-xs text-[#526075] mt-0.5">
                本番で毎回この順番を体に染み込ませれば、15分以内で安定して9割が狙える！
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="rounded-full bg-[#2E7D5B]/12 px-3 py-1 text-xs font-extrabold text-[#2E7D5B]">
                確認済 {checkedCount} / {TIMELINE_STEPS.length}
              </span>
              {checkedCount > 0 && (
                <button
                  type="button"
                  onClick={resetUrawazaChecks}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#526075] hover:text-[#1C2536] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  リセット
                </button>
              )}
            </div>
          </div>

          <div className="space-y-3">
            {TIMELINE_STEPS.map((step) => {
              const checked = Boolean(state.urawazaChecked[step.id]);
              return (
                <div
                  key={step.id}
                  onClick={() => toggleUrawazaCheck(step.id)}
                  role="checkbox"
                  aria-checked={checked}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.code === 'Space') {
                      e.preventDefault();
                      toggleUrawazaCheck(step.id);
                    }
                  }}
                  className={`flex items-start gap-3.5 rounded-2xl border p-4 transition cursor-pointer ${
                    checked
                      ? 'border-[#2E7D5B]/40 bg-[#2E7D5B]/5'
                      : 'border-[#E6DFD3] bg-white hover:border-[#1C2536]/40'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {checked ? (
                      <CheckSquare className="h-5 w-5 text-[#2E7D5B]" />
                    ) : (
                      <Square className="h-5 w-5 text-[#8A94A6]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#1C2536] px-2 py-0.5 font-mono text-[11px] font-bold text-[#FAF8F4]">
                        <Clock className="h-3 w-3" />
                        {step.timeRange}（{step.minutes}）
                      </span>
                      <h3
                        className={`text-sm font-extrabold ${
                          checked ? 'text-[#2E7D5B] line-through' : 'text-[#1C2536]'
                        }`}
                      >
                        {step.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#526075] sm:text-sm">
                      {step.detail}
                    </p>
                    <div className="mt-2 rounded-lg bg-[#FFFBEB] px-3 py-1.5 text-xs font-semibold text-[#78350F] border border-[#D97706]/20">
                      <span className="font-extrabold text-[#B45309]">ウラわざ：</span>
                      {step.proTip}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 2: HIRAGANA CONVERSION INSTANT QUIZ */}
      {section === 'hiragana' && (
        <section className="mx-auto max-w-2xl washi-card rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#1C2536] sm:text-lg">
                書き下し文「ひらがな化」即答クイズ
              </h2>
              <p className="text-xs text-[#526075] mt-0.5">
                大原則：助詞・助動詞・置字・指示代名詞「之」は【ひらがな】／名詞（所・者・所以・故）は【漢字のまま】！
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-[#FAF8F4] border border-[#E6DFD3] px-2.5 py-1 text-xs font-extrabold text-[#1C2536]">
                第 {hqIndex + 1} / {HIRAGANA_QUIZ_ITEMS.length} 問
              </span>
              <span className="rounded-lg bg-[#2E7D5B]/10 px-2.5 py-1 text-xs font-extrabold text-[#2E7D5B]">
                正解 {hqScore}/{hqAnswered}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E6DFD3] bg-[#FAF8F4] p-5 text-center space-y-2.5">
            <div className="text-xs font-bold text-[#526075]">
              {currentHq.contextHint}
            </div>
            <div className="font-kanbun text-lg font-bold text-[#1C2536] sm:text-xl">
              {currentHq.kanbun}
            </div>
            <div className="pt-2">
              <span className="inline-flex items-baseline gap-2 rounded-xl bg-white border border-[#E6DFD3] px-4 py-2 shadow-2xs">
                <span className="font-kanbun text-3xl font-extrabold text-[#C53D2F]">
                  {currentHq.targetChar}
                </span>
                <span className="text-sm font-bold text-[#526075]">
                  （{currentHq.reading}）は書き下しで…
                </span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              id="hq-btn-hiragana"
              type="button"
              disabled={hqChoice !== null}
              onClick={() => handleHqAnswer(true)}
              className={`rounded-2xl border py-4 text-center text-sm font-extrabold transition cursor-pointer disabled:cursor-default ${
                hqChoice === null
                  ? 'border-[#C53D2F]/40 bg-[#C53D2F]/6 text-[#C53D2F] hover:bg-[#C53D2F] hover:text-white'
                  : currentHq.shouldBeHiragana
                    ? 'border-[#2E7D5B] bg-[#2E7D5B] text-white'
                    : hqChoice === true
                      ? 'border-[#C53D2F] bg-[#C53D2F]/15 text-[#991B1B]'
                      : 'border-[#EFE9DD] bg-[#FAF8F4] text-[#8A94A6]'
              }`}
            >
              ひらがなにする
            </button>

            <button
              id="hq-btn-kanji"
              type="button"
              disabled={hqChoice !== null}
              onClick={() => handleHqAnswer(false)}
              className={`rounded-2xl border py-4 text-center text-sm font-extrabold transition cursor-pointer disabled:cursor-default ${
                hqChoice === null
                  ? 'border-[#1C2536]/30 bg-[#1C2536]/5 text-[#1C2536] hover:bg-[#1C2536] hover:text-white'
                  : !currentHq.shouldBeHiragana
                    ? 'border-[#2E7D5B] bg-[#2E7D5B] text-white'
                    : hqChoice === false
                      ? 'border-[#C53D2F] bg-[#C53D2F]/15 text-[#991B1B]'
                      : 'border-[#EFE9DD] bg-[#FAF8F4] text-[#8A94A6]'
              }`}
            >
              漢字のまま残す
            </button>
          </div>

          {hqChoice !== null && (
            <div className="space-y-3">
              <div
                className={`rounded-xl p-4 ${
                  hqChoice === currentHq.shouldBeHiragana
                    ? 'bg-[#2E7D5B]/10 border border-[#2E7D5B]/25'
                    : 'bg-[#C53D2F]/10 border border-[#C53D2F]/25'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-extrabold">
                  {hqChoice === currentHq.shouldBeHiragana ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-[#2E7D5B]" />
                      <span className="text-[#1F5940]">正解！</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-[#C53D2F]" />
                      <span className="text-[#991B1B]">
                        惜しい！正解は「
                        {currentHq.shouldBeHiragana ? 'ひらがな' : '漢字のまま'}」
                      </span>
                    </>
                  )}
                </div>
                <div className="mt-2 rounded-lg bg-white/85 px-3 py-2 text-sm">
                  <IgayomiText text={currentHq.kakikudashi} />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#1C2536]">
                  {currentHq.explanation}
                </p>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleHqReset}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#526075] hover:text-[#1C2536] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  スコアをリセット
                </button>
                <button
                  id="hq-next-btn"
                  type="button"
                  onClick={handleHqNext}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1C2536] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#2A374F] cursor-pointer"
                >
                  次の問題へ
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* SECTION 3: KANSHI RULES CHEATSHEET */}
      {section === 'kanshi' && (
        <section className="space-y-4">
          <div className="washi-card rounded-2xl p-5 sm:p-6">
            <h2 className="text-base font-extrabold text-[#1C2536] sm:text-lg">
              漢詩（近体詩）必出ルール早見表
            </h2>
            <p className="mt-1 text-xs text-[#526075]">
              共通テストで漢詩が出たら、まず「何言・何句か」を見て押韻と対句の位置を一瞬で確定させる！
            </p>

            {/* Desktop & Scrollable Table */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-[#1C2536] bg-[#FAF8F4] text-[#1C2536]">
                    <th className="py-2.5 px-3 font-extrabold">形式</th>
                    <th className="py-2.5 px-3 font-extrabold">構成</th>
                    <th className="py-2.5 px-3 font-extrabold">押韻の位置</th>
                    <th className="py-2.5 px-3 font-extrabold">対句の位置</th>
                    <th className="py-2.5 px-3 font-extrabold">展開</th>
                    <th className="py-2.5 px-3 font-extrabold">共テ攻略ポイント</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE9DD]">
                  {KANSHI_RULES.map((row) => (
                    <tr key={row.form} className="hover:bg-[#FAF8F4]/70">
                      <td className="py-3 px-3 font-kanbun text-sm font-extrabold text-[#1C2536]">
                        {row.form}
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#526075]">
                        {row.charsPerLine}字×{row.lines}句（{row.totalChars}字）
                      </td>
                      <td className="py-3 px-3 font-bold text-[#C53D2F]">
                        {row.rhymeLines}
                      </td>
                      <td className="py-3 px-3 font-bold text-[#2E7D5B]">
                        {row.coupletLines}
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#1C2536]">
                        {row.structure}
                      </td>
                      <td className="py-3 px-3 leading-relaxed text-[#526075]">
                        {row.examPoint}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Visual Diagram for Zekku vs Risshi */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="washi-card rounded-2xl p-5">
              <h3 className="text-sm font-extrabold text-[#1C2536]">
                絶句（4句）の黄金イメージ：起・承・転・結
              </h3>
              <div className="mt-3 space-y-2">
                {[
                  { num: 1, label: '起句', rhyme: '七言は原則◯ / 五言は△', note: '情景・導入を提示' },
                  { num: 2, label: '承句', rhyme: '必ず押韻 ◯', note: '起句を受けて深める' },
                  { num: 3, label: '転句', rhyme: '押韻しない ×', note: '場面・視点が大きく転換！' },
                  { num: 4, label: '結句', rhyme: '必ず押韻 ◯', note: '作者の心情・余韻で締める' },
                ].map((line) => (
                  <div
                    key={line.num}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#EFE9DD] bg-[#FAF8F4] px-3.5 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-[#1C2536]">
                        第{line.num}句（{line.label}）
                      </span>
                      <span className="text-[#526075]">{line.note}</span>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
                        line.rhyme.includes('×')
                          ? 'bg-[#1C2536]/8 text-[#526075]'
                          : 'bg-[#C53D2F]/12 text-[#C53D2F]'
                      }`}
                    >
                      {line.rhyme}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="washi-card rounded-2xl p-5">
              <h3 className="text-sm font-extrabold text-[#1C2536]">
                律詩（8句）の対句＆押韻マップ
              </h3>
              <div className="mt-3 space-y-2">
                {[
                  { label: '首聯（1・2句）', couplet: '対句なし', rhyme: '2句末◯（七言は1句も◯）' },
                  { label: '頷聯（3・4句）', couplet: '必ず対句！', rhyme: '4句末◯' },
                  { label: '頸聯（5・6句）', couplet: '必ず対句！', rhyme: '6句末◯' },
                  { label: '尾聯（7・8句）', couplet: '対句なし', rhyme: '8句末◯' },
                ].map((ren) => (
                  <div
                    key={ren.label}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EFE9DD] bg-[#FAF8F4] px-3.5 py-2 text-xs"
                  >
                    <span className="font-extrabold text-[#1C2536]">{ren.label}</span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
                          ren.couplet.includes('必ず')
                            ? 'bg-[#2E7D5B]/15 text-[#2E7D5B]'
                            : 'bg-white text-[#8A94A6] border border-[#E6DFD3]'
                        }`}
                      >
                        {ren.couplet}
                      </span>
                      <span className="rounded-md bg-[#C53D2F]/10 px-2 py-0.5 text-[10px] font-extrabold text-[#C53D2F]">
                        {ren.rhyme}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 4: KAERITEN & SAIDOKU READING-ORDER VISUALIZER */}
      {section === 'visualizer' && (
        <section className="washi-card rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-extrabold text-[#1C2536] sm:text-lg">
              返り点・再読文字 読み順ビジュアライザー
            </h2>
            <p className="mt-1 text-xs text-[#526075]">
              1文字ずつステップ再生しながら、レ点・一二点・上下点・再読文字のジャンプの動きを目で完全理解しよう！
            </p>
          </div>

          {/* Example Selector Tabs */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {KAERITEN_EXAMPLES.map((ex, idx) => (
              <button
                key={ex.id}
                id={`vis-example-${idx + 1}`}
                type="button"
                onClick={() => handleSelectVisualizer(idx)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  visExampleIdx === idx
                    ? 'bg-[#C53D2F] text-white'
                    : 'border border-[#E6DFD3] bg-[#FAF8F4] text-[#526075] hover:text-[#1C2536]'
                }`}
              >
                {ex.tag}：{ex.title.split('（')[0]}
              </button>
            ))}
          </div>

          {/* Example Detail Box */}
          <div className="rounded-2xl border border-[#E6DFD3] bg-[#FAF8F4] p-4 sm:p-6 space-y-5">
            <div>
              <h3 className="text-sm font-extrabold text-[#1C2536] sm:text-base">
                {currentExample.title}
              </h3>
              <p className="mt-1 text-xs text-[#526075]">{currentExample.summary}</p>
            </div>

            {/* Interactive Kanji Tiles */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 py-2">
              {currentExample.chars.map((item, charIdx) => {
                // Find all step numbers (1-indexed) where this character is read
                const stepNums = currentExample.steps
                  .map((s, i) => (s.charIndex === charIdx ? i + 1 : -1))
                  .filter((n) => n > 0);
                const activeStepObj =
                  visStep > 0 ? currentExample.steps[visStep - 1] : null;
                const isCurrent = activeStepObj?.charIndex === charIdx;
                const visitedCount = currentExample.steps
                  .slice(0, visStep)
                  .filter((s) => s.charIndex === charIdx).length;
                const hasBeenRead = visitedCount > 0;

                return (
                  <div
                    key={charIdx}
                    className={`relative flex h-24 w-20 sm:h-28 sm:w-24 flex-col items-center justify-center rounded-2xl border-2 transition-all duration-200 ${
                      isCurrent
                        ? 'scale-108 border-[#C53D2F] bg-[#FFF5F5] shadow-md'
                        : item.isOkiji
                          ? 'border-dashed border-[#D5CBB8] bg-white/60 opacity-75'
                          : hasBeenRead
                            ? 'border-[#2E7D5B] bg-[#2E7D5B]/8'
                            : 'border-[#E6DFD3] bg-white'
                    }`}
                  >
                    {/* Step order badge(s) at top */}
                    <div className="absolute -top-2.5 flex gap-1">
                      {item.isOkiji ? (
                        <span className="rounded-full bg-[#8A94A6] px-2 py-0.5 text-[10px] font-extrabold text-white">
                          置字
                        </span>
                      ) : (
                        stepNums.map((num) => (
                          <span
                            key={num}
                            className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-extrabold ${
                              visStep === num
                                ? 'bg-[#C53D2F] text-white'
                                : visStep > num
                                  ? 'bg-[#2E7D5B] text-white'
                                  : 'bg-[#E6DFD3] text-[#526075]'
                            }`}
                          >
                            {num}
                          </span>
                        ))
                      )}
                    </div>

                    {/* Main Kanji */}
                    <span
                      className={`font-kanbun text-3xl sm:text-4xl font-bold ${
                        isCurrent
                          ? 'text-[#C53D2F]'
                          : item.isOkiji
                            ? 'text-[#8A94A6]'
                            : 'text-[#1C2536]'
                      }`}
                    >
                      {item.char}
                    </span>

                    {/* Okurigana (top-right / bottom-right style) */}
                    {item.okurigana && (
                      <span className="mt-1 text-[10px] font-bold text-[#526075]">
                        {item.okurigana}
                      </span>
                    )}

                    {/* Kaeriten badge at bottom-left */}
                    {item.kaeriten && (
                      <span className="absolute bottom-1.5 left-1.5 rounded bg-[#1C2536] px-1.5 py-0.5 font-kanbun text-[10px] font-extrabold text-[#FAF8F4]">
                        {item.kaeriten}
                      </span>
                    )}

                    {/* Saidoku badge at bottom-right */}
                    {item.isSaidoku && (
                      <span className="absolute bottom-1.5 right-1.5 rounded bg-[#C53D2F]/15 px-1 py-0.5 text-[9px] font-extrabold text-[#C53D2F]">
                        再読
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Playback Controls */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setVisPlaying(false);
                  setVisStep(0);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E6DFD3] bg-white px-3 py-2 text-xs font-bold text-[#1C2536] hover:bg-[#FAF8F4] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                最初へ
              </button>
              <button
                type="button"
                disabled={visStep <= 0}
                onClick={() => {
                  setVisPlaying(false);
                  setVisStep((s) => Math.max(0, s - 1));
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E6DFD3] bg-white px-3 py-2 text-xs font-bold text-[#1C2536] hover:bg-[#FAF8F4] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                戻る
              </button>
              <button
                id="vis-play-btn"
                type="button"
                onClick={() => {
                  if (visStep >= totalVisSteps) {
                    setVisStep(1);
                    setVisPlaying(true);
                  } else {
                    if (!visPlaying && visStep === 0) setVisStep(1);
                    setVisPlaying((p) => !p);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#C53D2F] px-5 py-2 text-xs font-extrabold text-white hover:bg-[#A53024] cursor-pointer"
              >
                {visPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    一時停止
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    {visStep >= totalVisSteps ? 'もう一度再生' : '自動ステップ再生'}
                  </>
                )}
              </button>
              <button
                id="vis-step-next-btn"
                type="button"
                disabled={visStep >= totalVisSteps}
                onClick={() => {
                  setVisPlaying(false);
                  setVisStep((s) => Math.min(totalVisSteps, s + 1));
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-[#1C2536] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#2A374F] disabled:opacity-40 cursor-pointer"
              >
                1ステップ進む
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Live Assembled Kakikudashi & Step Narration */}
            <div className="rounded-xl border border-[#E6DFD3] bg-white p-4 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#526075]">
                <span>組み立て中の書き下し文</span>
                <span>
                  ステップ {visStep} / {totalVisSteps}
                </span>
              </div>
              <div className="min-h-8 font-kanbun text-lg font-bold text-[#1C2536]">
                {visStep === 0 ? (
                  <span className="text-sm font-normal text-[#8A94A6]">
                    「1ステップ進む」または「自動ステップ再生」を押して読み順を確認しよう！
                  </span>
                ) : (
                  currentExample.steps.slice(0, visStep).map((st, idx) => (
                    <span
                      key={idx}
                      className={
                        st.isIgayomi ? 'igayomi-mark mx-0.5' : 'mx-0.5'
                      }
                    >
                      {st.readText}
                    </span>
                  ))
                )}
              </div>

              {visStep > 0 && (
                <div className="rounded-lg bg-[#FAF8F4] px-3.5 py-2.5 text-xs leading-relaxed text-[#1C2536] border border-[#EFE9DD]">
                  <span className="mr-1.5 rounded bg-[#C53D2F] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                    手順{visStep}
                  </span>
                  {currentExample.steps[visStep - 1].note}
                </div>
              )}

              {visStep >= totalVisSteps && (
                <div className="rounded-lg bg-[#2E7D5B]/8 px-3.5 py-2.5 text-xs text-[#1F5940] border border-[#2E7D5B]/25">
                  <div className="font-extrabold">
                    完成：<IgayomiText text={currentExample.finalKakikudashi} />
                  </div>
                  <div className="mt-0.5">現代語訳：{currentExample.translation}</div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
