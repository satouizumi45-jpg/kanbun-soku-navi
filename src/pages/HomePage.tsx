import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  ClipboardCheck,
  Clock,
  Database,
  Flame,
  Languages,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { FORMULAS } from '../data/formulas';
import { KANJI_91 } from '../data/kanji91';
import { MOCK_EXAMS } from '../data/mockExams';
import { ScoreRing } from '../components/ScoreRing';
import type { StudyStore } from '../hooks/useStudyStore';
import type { DrillMode, PageTab } from '../types/kanbun';

interface HomePageProps {
  store: StudyStore;
  onNavigate: (tab: PageTab) => void;
  onLaunchDrill: (mode: DrillMode) => void;
  onOpenDataModal: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s}秒`;
  return `${m}分${s.toString().padStart(2, '0')}秒`;
}

function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${d
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;
  } catch {
    return '';
  }
}

export const HomePage: React.FC<HomePageProps> = ({
  store,
  onNavigate,
  onLaunchDrill,
  onOpenDataModal,
}) => {
  const { stats, state } = store;

  const formulaPct = Math.round((stats.formulaMastered / FORMULAS.length) * 100);
  const kanjiPct = Math.round((stats.kanjiMastered / KANJI_91.length) * 100);
  const mockPct = Math.round((stats.mockClearedCount / MOCK_EXAMS.length) * 100);

  return (
    <div className="space-y-6">
      {/* Top Hero: Estimated Score & Target */}
      <section className="washi-card rounded-2xl p-5 sm:p-7">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <ScoreRing score={stats.total} maxScore={45} targetScore={41} />
            <div className="text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#1C2536]/6 px-3 py-1 text-xs font-bold text-[#1C2536]">
                <Target className="h-3.5 w-3.5 text-[#C53D2F]" />
                目標：共テ第5問 41/45点（9割）・15分以内
              </div>
              <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#1C2536] sm:text-3xl">
                見て0.5秒で即答する漢文へ
              </h1>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#526075]">
                写経は不要。「10のいがよみ公式」と「コレだけ漢字91」を高速周回し、15分模試で9割を安定獲得しましょう。
              </p>

              {/* Score breakdown mini bars */}
              <div className="mt-4 grid grid-cols-3 gap-2.5 text-left">
                <div className="rounded-xl bg-[#FAF8F4] px-3 py-2 border border-[#ECE5D9]">
                  <div className="text-[11px] font-semibold text-[#526075]">10公式</div>
                  <div className="mt-0.5 text-sm font-extrabold text-[#1C2536]">
                    {stats.formulaPoints}
                    <span className="text-[11px] font-semibold text-[#526075]">/18点</span>
                  </div>
                </div>
                <div className="rounded-xl bg-[#FAF8F4] px-3 py-2 border border-[#ECE5D9]">
                  <div className="text-[11px] font-semibold text-[#526075]">漢字91</div>
                  <div className="mt-0.5 text-sm font-extrabold text-[#1C2536]">
                    {stats.kanjiPoints}
                    <span className="text-[11px] font-semibold text-[#526075]">/15点</span>
                  </div>
                </div>
                <div className="rounded-xl bg-[#FAF8F4] px-3 py-2 border border-[#ECE5D9]">
                  <div className="text-[11px] font-semibold text-[#526075]">直近演習</div>
                  <div className="mt-0.5 text-sm font-extrabold text-[#1C2536]">
                    {stats.recentPoints}
                    <span className="text-[11px] font-semibold text-[#526075]">/12点</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Primary One-Tap Weakness Action */}
          <div className="flex flex-col gap-2.5 md:w-64 shrink-0">
            <button
              id="home-weakness-cta"
              type="button"
              onClick={() => onLaunchDrill('weakness')}
              className="group flex w-full items-center justify-between rounded-xl bg-[#C53D2F] px-4 py-3.5 text-left text-white shadow-sm transition hover:bg-[#A53024] active:scale-[0.99] cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-white/90">
                  <Flame className="h-3.5 w-3.5" />
                  ワンタップ弱点特攻
                </div>
                <div className="mt-0.5 text-sm font-extrabold">
                  要復習だけ一気に潰す
                </div>
                <div className="mt-0.5 text-[11px] text-white/85">
                  {stats.totalReviewCount > 0
                    ? `現在の要復習：${stats.totalReviewCount}件`
                    : '未習得から優先出題します'}
                </div>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5" />
            </button>

            <button
              id="home-speed-drill-cta"
              type="button"
              onClick={() => onNavigate('drill')}
              className="flex w-full items-center justify-between rounded-xl border border-[#1C2536]/15 bg-[#1C2536] px-4 py-3 text-left text-[#FAF8F4] transition hover:bg-[#27344B] cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-[#F59E0B]" />
                <div>
                  <div className="text-xs font-extrabold">即答スピードドリル</div>
                  <div className="text-[11px] text-[#FAF8F4]/75">10秒制限で反射神経を鍛える</div>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[#FAF8F4]/75" />
            </button>
          </div>
        </div>
      </section>

      {/* 3 Pillars Progress & Quick Launch */}
      <section aria-labelledby="pillars-heading">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="pillars-heading" className="text-base font-extrabold text-[#1C2536]">
            共テ9割への3本柱
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('urawaza')}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#C53D2F] hover:underline cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            受験のウラわざ・直前チェック
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {/* Pillar 1: 10 Formulas */}
          <div className="washi-card washi-card-hover flex flex-col justify-between rounded-2xl p-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#1C2536]/8 text-[#1C2536]">
                  <BookOpen className="h-5 w-5" />
                </span>
                {stats.formulaReview > 0 && (
                  <span className="rounded-full bg-[#D97706]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#B45309]">
                    要復習 {stats.formulaReview}
                  </span>
                )}
              </div>
              <h3 className="mt-3.5 text-base font-extrabold text-[#1C2536]">
                10の「いがよみ」公式
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#526075]">
                使役・受身・比較・反語・部分否定・抑揚など、最重要10句法を例文＆即答ミニクイズで完全定着。
              </p>
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#526075]">習得率</span>
                  <span className="text-[#2E7D5B]">
                    {stats.formulaMastered} / {FORMULAS.length}（{formulaPct}%）
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#EFE9DD]">
                  <div
                    className="h-full rounded-full bg-[#2E7D5B] transition-all duration-500"
                    style={{ width: `${formulaPct}%` }}
                  />
                </div>
              </div>
            </div>
            <button
              id="pillar-formulas-btn"
              type="button"
              onClick={() => onNavigate('formulas')}
              className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FAF8F4] border border-[#E6DFD3] py-2.5 text-xs font-bold text-[#1C2536] transition hover:border-[#1C2536] hover:bg-[#1C2536] hover:text-white cursor-pointer"
            >
              10公式を高速周回する
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Pillar 2: Kanji 91 */}
          <div className="washi-card washi-card-hover flex flex-col justify-between rounded-2xl p-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#C53D2F]/10 text-[#C53D2F]">
                  <Languages className="h-5 w-5" />
                </span>
                {stats.kanjiReview > 0 && (
                  <span className="rounded-full bg-[#D97706]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#B45309]">
                    要復習 {stats.kanjiReview}
                  </span>
                )}
              </div>
              <h3 className="mt-3.5 text-base font-extrabold text-[#1C2536]">
                コレだけ漢字91
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#526075]">
                再読文字・否定・反語・副詞・置字の91字を重複なしで完全収録。フラッシュカードで0.5秒即答！
              </p>
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#526075]">習得率</span>
                  <span className="text-[#2E7D5B]">
                    {stats.kanjiMastered} / {KANJI_91.length}（{kanjiPct}%）
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#EFE9DD]">
                  <div
                    className="h-full rounded-full bg-[#2E7D5B] transition-all duration-500"
                    style={{ width: `${kanjiPct}%` }}
                  />
                </div>
              </div>
            </div>
            <button
              id="pillar-kanji-btn"
              type="button"
              onClick={() => onNavigate('kanji')}
              className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FAF8F4] border border-[#E6DFD3] py-2.5 text-xs font-bold text-[#1C2536] transition hover:border-[#1C2536] hover:bg-[#1C2536] hover:text-white cursor-pointer"
            >
              漢字91カードを開く
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Pillar 3: 15-min Mock Exam */}
          <div className="washi-card washi-card-hover flex flex-col justify-between rounded-2xl p-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#2E7D5B]/10 text-[#2E7D5B]">
                  <ClipboardCheck className="h-5 w-5" />
                </span>
                {stats.bestMockScore !== null && (
                  <span className="rounded-full bg-[#2E7D5B]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#2E7D5B]">
                    最高 {stats.bestMockScore}/45点
                  </span>
                )}
              </div>
              <h3 className="mt-3.5 text-base font-extrabold text-[#1C2536]">
                共テ15分模擬演習
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#526075]">
                第5問45点満点形式の実戦模試を3セット収録（故事論説・漢詩対話・史伝問答）。15分タイマーで本番訓練。
              </p>
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#526075]">9割＆15分クリア</span>
                  <span className="text-[#2E7D5B]">
                    {stats.mockClearedCount} / {MOCK_EXAMS.length}回（{mockPct}%）
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#EFE9DD]">
                  <div
                    className="h-full rounded-full bg-[#C53D2F] transition-all duration-500"
                    style={{ width: `${mockPct}%` }}
                  />
                </div>
              </div>
            </div>
            <button
              id="pillar-mock-btn"
              type="button"
              onClick={() => onNavigate('mock')}
              className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FAF8F4] border border-[#E6DFD3] py-2.5 text-xs font-bold text-[#1C2536] transition hover:border-[#1C2536] hover:bg-[#1C2536] hover:text-white cursor-pointer"
            >
              15分模試に挑戦する
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Recent History + Backup Card */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="washi-card rounded-2xl p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#1C2536]">
              直近のドリル・模試履歴
            </h2>
            {stats.recentAccuracy !== null && (
              <span className="text-xs font-bold text-[#526075]">
                直近平均正答率：
                <span className="text-[#1C2536]">{stats.recentAccuracy}%</span>
              </span>
            )}
          </div>

          {state.history.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[#DFD7C8] bg-[#FAF8F4] p-6 text-center">
              <p className="text-sm font-bold text-[#1C2536]">
                まだ演習履歴がありません
              </p>
              <p className="mt-1 text-xs text-[#526075]">
                「即答スピードドリル」や「15分模擬演習」を解くと、点数・正答率・所要時間がここに自動記録されます。
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => onLaunchDrill('formulas')}
                  className="rounded-lg bg-[#1C2536] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#2B374F] cursor-pointer"
                >
                  10公式ドリルを始める
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('mock')}
                  className="rounded-lg border border-[#E6DFD3] bg-white px-3.5 py-2 text-xs font-bold text-[#1C2536] hover:bg-[#FAF8F4] cursor-pointer"
                >
                  15分模試へ
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-3 divide-y divide-[#EFE9DD]">
              {state.history.slice(0, 8).map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs sm:text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        entry.kind === 'mock'
                          ? 'bg-[#C53D2F]/10 text-[#C53D2F]'
                          : 'bg-[#1C2536]/8 text-[#1C2536]'
                      }`}
                    >
                      {entry.kind === 'mock' ? '15分模試' : 'ドリル'}
                    </span>
                    <div className="truncate font-bold text-[#1C2536]">
                      {entry.title}
                    </div>
                    {entry.passedTarget && (
                      <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#2E7D5B]/12 px-2 py-0.5 text-[10px] font-bold text-[#2E7D5B]">
                        <Award className="h-3 w-3" />
                        9割達成
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#526075] shrink-0">
                    <span className="font-extrabold text-[#1C2536]">
                      {entry.score}/{entry.maxScore}
                      {entry.kind === 'mock' ? '点' : '問'}
                      <span className="ml-1 font-semibold text-[#526075]">
                        ({entry.accuracy}%)
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDuration(entry.durationSec)}
                    </span>
                    <span className="hidden sm:inline text-[11px] text-[#8A94A6]">
                      {formatShortDate(entry.dateIso)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Shortcut Guide & Data Management */}
        <div className="washi-card flex flex-col justify-between rounded-2xl p-5">
          <div>
            <h2 className="text-base font-extrabold text-[#1C2536]">
              高速周回のコツ＆データ管理
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#526075]">
              <li className="flex items-start gap-2">
                <span className="mt-0.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#C53D2F]" />
                <span>
                  書き下し文の<span className="igayomi-mark mx-0.5">朱色＋下線</span>が「いがよみ」。ここだけ0.5秒で反応すれば共テは解ける！
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#2E7D5B]" />
                <span>
                  フラッシュカードは <kbd className="rounded border border-[#DFD7C8] bg-[#FAF8F4] px-1 py-0.5 font-mono text-[10px]">Space</kbd> で裏返し、<kbd className="rounded border border-[#DFD7C8] bg-[#FAF8F4] px-1 py-0.5 font-mono text-[10px]">1</kbd><kbd className="rounded border border-[#DFD7C8] bg-[#FAF8F4] px-1 py-0.5 font-mono text-[10px]">2</kbd><kbd className="rounded border border-[#DFD7C8] bg-[#FAF8F4] px-1 py-0.5 font-mono text-[10px]">3</kbd> やスマホスワイプで高速仕分け。
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]" />
                <span>
                  ドリルで間違えた問題・時間切れ問題は自動で「要復習」に登録されます。
                </span>
              </li>
            </ul>
          </div>

          <button
            id="home-open-backup-btn"
            type="button"
            onClick={onOpenDataModal}
            className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E6DFD3] bg-[#FAF8F4] py-2.5 text-xs font-bold text-[#1C2536] transition hover:border-[#1C2536] cursor-pointer"
          >
            <Database className="h-3.5 w-3.5" />
            JSONバックアップ・復元・リセット
          </button>
        </div>
      </section>
    </div>
  );
};
