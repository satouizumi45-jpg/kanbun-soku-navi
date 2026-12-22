import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  List,
  RotateCw,
  Search,
  Shuffle,
  X,
} from 'lucide-react';
import { KANJI_91, KANJI_CATEGORIES } from '../data/kanji91';
import { IgayomiText } from '../components/IgayomiText';
import type { StudyStore } from '../hooks/useStudyStore';
import type { KanjiCategoryId, MasteryStatus } from '../types/kanbun';

interface Kanji91PageProps {
  store: StudyStore;
}

type ViewMode = 'list' | 'flashcard';
type StatusFilter = 'all' | 'unlearned' | 'review' | 'mastered';

export const Kanji91Page: React.FC<Kanji91PageProps> = ({ store }) => {
  const { state, setKanjiStatus, stats } = store;
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [category, setCategory] = useState<KanjiCategoryId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');

  // Flashcard state
  const [deckOrder, setDeckOrder] = useState<string[]>(() => KANJI_91.map((k) => k.id));
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [swipeFeedback, setSwipeFeedback] = useState<'left' | 'right' | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return KANJI_91.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      const st: MasteryStatus = state.kanjiStatus[item.id] ?? 'unlearned';
      if (statusFilter !== 'all' && st !== statusFilter) return false;
      if (q) {
        const hay = `${item.char} ${item.igayomi} ${item.meaning} ${item.trapPoint} ${item.exampleHakubun}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, statusFilter, query, state.kanjiStatus]);

  // Active flashcard deck respects current category/status filters & optional shuffle order
  const flashcardDeck = useMemo(() => {
    const idSet = new Set(filteredList.map((item) => item.id));
    const map = new Map(filteredList.map((item) => [item.id, item]));
    const ordered = deckOrder
      .filter((id) => idSet.has(id))
      .map((id) => map.get(id)!);
    return ordered;
  }, [filteredList, deckOrder]);

  const safeCardIndex =
    flashcardDeck.length === 0 ? 0 : Math.min(cardIndex, flashcardDeck.length - 1);
  const currentCard = flashcardDeck[safeCardIndex] ?? null;

  const goNext = useCallback(() => {
    if (flashcardDeck.length === 0) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % flashcardDeck.length);
  }, [flashcardDeck.length]);

  const goPrev = useCallback(() => {
    if (flashcardDeck.length === 0) return;
    setIsFlipped(false);
    setCardIndex((prev) => (prev - 1 + flashcardDeck.length) % flashcardDeck.length);
  }, [flashcardDeck.length]);

  const handleMarkAndNext = useCallback(
    (status: MasteryStatus) => {
      if (!currentCard) return;
      setKanjiStatus(currentCard.id, status);
      setSwipeFeedback(status === 'mastered' ? 'right' : 'left');
      setTimeout(() => setSwipeFeedback(null), 260);
      setIsFlipped(false);
      // If filtering by a specific status that removes the card, stay at same index
      if (statusFilter === 'all' || statusFilter === status) {
        setCardIndex((prev) =>
          flashcardDeck.length > 0 ? (prev + 1) % flashcardDeck.length : 0,
        );
      }
    },
    [currentCard, setKanjiStatus, statusFilter, flashcardDeck.length],
  );

  const handleShuffle = () => {
    const next = [...KANJI_91.map((k) => k.id)];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setDeckOrder(next);
    setCardIndex(0);
    setIsFlipped(false);
  };

  // Keyboard shortcuts in flashcard mode: Space = flip, 1 = review, 2 = next, 3 = mastered, Arrows = prev/next
  useEffect(() => {
    if (viewMode !== 'flashcard') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((v) => !v);
      } else if (e.key === '1') {
        e.preventDefault();
        handleMarkAndNext('review');
      } else if (e.key === '2' || e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === '3') {
        e.preventDefault();
        handleMarkAndNext('mastered');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, handleMarkAndNext, goNext, goPrev]);

  // Mobile swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx > 0) {
        handleMarkAndNext('mastered');
      } else {
        handleMarkAndNext('review');
      }
    }
  };

  const getCategoryShort = (catId: KanjiCategoryId) =>
    KANJI_CATEGORIES.find((c) => c.id === catId)?.shortLabel ?? '';

  return (
    <div className="space-y-5">
      {/* Header + Mode Switch */}
      <div className="washi-card rounded-2xl p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#1C2536] sm:text-2xl">
              コレだけ漢字91
            </h1>
            <p className="mt-1 text-xs text-[#526075] sm:text-sm">
              共テ漢文の最頻出91字を重複なしで完全収録。一覧検索と高速フラッシュカードを自在に切替！
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-[#E6DFD3] bg-[#FAF8F4] p-1 self-start">
            <button
              id="kanji-mode-list"
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#1C2536] text-white shadow-2xs'
                  : 'text-[#526075] hover:text-[#1C2536]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              一覧モード
            </button>
            <button
              id="kanji-mode-flashcard"
              type="button"
              onClick={() => {
                setViewMode('flashcard');
                setCardIndex(0);
                setIsFlipped(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                viewMode === 'flashcard'
                  ? 'bg-[#C53D2F] text-white shadow-2xs'
                  : 'text-[#526075] hover:text-[#1C2536]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              フラッシュカード
            </button>
          </div>
        </div>

        {/* Category Chips */}
        <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0">
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setCardIndex(0);
            }}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              category === 'all'
                ? 'bg-[#1C2536] text-white'
                : 'border border-[#E6DFD3] bg-[#FAF8F4] text-[#526075] hover:text-[#1C2536]'
            }`}
          >
            すべて ({KANJI_91.length})
          </button>
          {KANJI_CATEGORIES.map((cat) => {
            const count = KANJI_91.filter((k) => k.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(cat.id);
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  category === cat.id
                    ? 'bg-[#1C2536] text-white'
                    : 'border border-[#E6DFD3] bg-[#FAF8F4] text-[#526075] hover:text-[#1C2536]'
                }`}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Search & Status Filter */}
        <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between border-t border-[#EFE9DD] pt-3">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A94A6]" />
            <input
              id="kanji-search-input"
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCardIndex(0);
              }}
              placeholder="漢字・いがよみ・意味で検索（例：いまだ、まさに、反語）"
              className="w-full rounded-xl border border-[#E6DFD3] bg-[#FAF8F4] py-2 pl-9 pr-8 text-xs font-medium text-[#1C2536] placeholder:text-[#8A94A6] focus:border-[#1C2536] focus:bg-white focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="検索をクリア"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A94A6] hover:text-[#1C2536] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: '全ステータス' },
                { id: 'review', label: `要復習 (${stats.kanjiReview})` },
                {
                  id: 'unlearned',
                  label: `未習得 (${KANJI_91.length - stats.kanjiMastered - stats.kanjiReview})`,
                },
                { id: 'mastered', label: `習得済 (${stats.kanjiMastered})` },
              ] as { id: StatusFilter; label: string }[]
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setStatusFilter(st.id);
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  statusFilter === st.id
                    ? 'bg-[#C53D2F] text-white'
                    : 'bg-[#FAF8F4] text-[#526075] border border-[#E6DFD3] hover:text-[#1C2536]'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* LIST MODE */}
      {viewMode === 'list' && (
        <>
          <div className="flex items-center justify-between text-xs font-bold text-[#526075] px-1">
            <span>表示中：{filteredList.length} / {KANJI_91.length}字</span>
            <span>習得済：{stats.kanjiMastered}字</span>
          </div>

          {filteredList.length === 0 ? (
            <div className="washi-card rounded-2xl p-8 text-center">
              <p className="text-sm font-bold text-[#1C2536]">
                条件に一致する漢字が見つかりません。
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setStatusFilter('all');
                  setQuery('');
                }}
                className="mt-3 rounded-lg bg-[#1C2536] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                絞り込みを解除
              </button>
            </div>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredList.map((item) => {
                const st: MasteryStatus = state.kanjiStatus[item.id] ?? 'unlearned';
                return (
                  <article
                    key={item.id}
                    className="washi-card washi-card-hover flex flex-col justify-between rounded-2xl p-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <span className="flex h-12 min-w-12 items-center justify-center rounded-xl bg-[#FAF8F4] border border-[#E6DFD3] px-2 font-kanbun text-2xl font-bold text-[#1C2536]">
                            {item.char}
                          </span>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-bold text-[#8A94A6]">
                                #{String(item.order).padStart(2, '0')}
                              </span>
                              <span className="rounded bg-[#1C2536]/6 px-1.5 py-0.5 text-[10px] font-bold text-[#526075]">
                                {getCategoryShort(item.category)}
                              </span>
                            </div>
                            <div className="mt-0.5 font-kanbun text-sm font-extrabold text-[#C53D2F]">
                              {item.igayomi}
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setKanjiStatus(
                                item.id,
                                st === 'mastered' ? 'unlearned' : 'mastered',
                              )
                            }
                            title="習得済にする"
                            className={`rounded-lg p-1.5 transition cursor-pointer ${
                              st === 'mastered'
                                ? 'bg-[#2E7D5B] text-white'
                                : 'bg-[#FAF8F4] text-[#8A94A6] hover:text-[#2E7D5B]'
                            }`}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setKanjiStatus(
                                item.id,
                                st === 'review' ? 'unlearned' : 'review',
                              )
                            }
                            title="要復習にする"
                            className={`rounded-lg p-1.5 transition cursor-pointer ${
                              st === 'review'
                                ? 'bg-[#D97706] text-white'
                                : 'bg-[#FAF8F4] text-[#8A94A6] hover:text-[#D97706]'
                            }`}
                          >
                            <AlertCircle className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <p className="mt-2.5 text-xs font-bold text-[#1C2536]">
                        意味：{item.meaning}
                      </p>

                      <div className="mt-2.5 rounded-xl bg-[#FAF8F4] p-2.5 border border-[#EFE9DD]">
                        <div className="font-kanbun text-xs font-semibold text-[#526075]">
                          {item.exampleKunten}
                        </div>
                        <div className="mt-1 text-xs">
                          <IgayomiText text={item.exampleKakikudashi} />
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#526075]">
                          訳：{item.exampleTranslation}
                        </div>
                      </div>
                    </div>

                    <div className="mt-2.5 rounded-lg bg-[#FFFBEB] px-2.5 py-2 text-[11px] leading-relaxed text-[#78350F] border border-[#D97706]/20">
                      <span className="font-extrabold text-[#B45309]">狙われポイント：</span>
                      {item.trapPoint}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* HIGH-SPEED FLASHCARD MODE */}
      {viewMode === 'flashcard' && (
        <div className="mx-auto max-w-xl space-y-4">
          {flashcardDeck.length === 0 || !currentCard ? (
            <div className="washi-card rounded-2xl p-8 text-center">
              <p className="text-sm font-bold text-[#1C2536]">
                この条件のカードはありません。
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setStatusFilter('all');
                  setQuery('');
                }}
                className="mt-3 rounded-lg bg-[#1C2536] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                全91字のデッキに戻す
              </button>
            </div>
          ) : (
            <>
              {/* Deck Progress + Shuffle */}
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-extrabold text-[#1C2536]">
                  カード {safeCardIndex + 1} / {flashcardDeck.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    id="flashcard-shuffle-btn"
                    type="button"
                    onClick={handleShuffle}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E6DFD3] bg-white px-2.5 py-1 text-xs font-bold text-[#1C2536] hover:bg-[#FAF8F4] cursor-pointer"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    シャッフル
                  </button>
                </div>
              </div>

              {/* Flashcard Surface */}
              <div
                id="kanji-flashcard-surface"
                onClick={() => setIsFlipped((v) => !v)}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setIsFlipped((v) => !v);
                }}
                className={`washi-card relative min-h-[340px] sm:min-h-[360px] rounded-3xl p-6 sm:p-8 flex flex-col justify-between cursor-pointer select-none transition-all duration-200 ${
                  swipeFeedback === 'right'
                    ? 'ring-4 ring-[#2E7D5B]/50 translate-x-2'
                    : swipeFeedback === 'left'
                      ? 'ring-4 ring-[#D97706]/50 -translate-x-2'
                      : ''
                }`}
              >
                {/* Top Meta Row */}
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-[#FAF8F4] border border-[#E6DFD3] px-2.5 py-1 text-[11px] font-bold text-[#526075]">
                    #{String(currentCard.order).padStart(2, '0')}{' '}
                    {getCategoryShort(currentCard.category)}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      state.kanjiStatus[currentCard.id] === 'mastered'
                        ? 'bg-[#2E7D5B]/12 text-[#2E7D5B]'
                        : state.kanjiStatus[currentCard.id] === 'review'
                          ? 'bg-[#D97706]/15 text-[#B45309]'
                          : 'bg-[#1C2536]/6 text-[#526075]'
                    }`}
                  >
                    {state.kanjiStatus[currentCard.id] === 'mastered'
                      ? '習得済'
                      : state.kanjiStatus[currentCard.id] === 'review'
                        ? '要復習'
                        : '未習得'}
                  </span>
                </div>

                {/* Front or Back Content */}
                {!isFlipped ? (
                  <div className="my-auto py-8 text-center">
                    <div className="font-kanbun text-7xl font-bold text-[#1C2536] sm:text-8xl">
                      {currentCard.char}
                    </div>
                    <p className="mt-5 font-kanbun text-sm text-[#526075]">
                      ヒント例文：{currentCard.exampleHakubun}
                    </p>
                    <div className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F4] px-3.5 py-1.5 text-xs font-bold text-[#8A94A6] border border-[#E6DFD3]">
                      <RotateCw className="h-3.5 w-3.5" />
                      タップ または Space で裏返す
                    </div>
                  </div>
                ) : (
                  <div className="my-auto py-2 space-y-4">
                    <div className="flex items-baseline gap-3 border-b border-[#EFE9DD] pb-3">
                      <span className="font-kanbun text-4xl font-bold text-[#1C2536]">
                        {currentCard.char}
                      </span>
                      <div>
                        <div className="font-kanbun text-xl font-extrabold text-[#C53D2F]">
                          {currentCard.igayomi}
                        </div>
                        <div className="text-xs font-bold text-[#1C2536] mt-0.5">
                          {currentCard.meaning}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#FAF8F4] p-3.5 border border-[#EFE9DD]">
                      <div className="font-kanbun text-xs font-semibold text-[#526075]">
                        {currentCard.exampleKunten}
                      </div>
                      <div className="mt-1 text-base">
                        <IgayomiText text={currentCard.exampleKakikudashi} />
                      </div>
                      <div className="mt-1 text-xs text-[#526075]">
                        訳：{currentCard.exampleTranslation}
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#FFFBEB] p-3 text-xs leading-relaxed text-[#78350F] border border-[#D97706]/25">
                      <span className="font-extrabold text-[#B45309]">共テ狙われポイント：</span>
                      {currentCard.trapPoint}
                    </div>
                  </div>
                )}

                {/* Bottom Hint */}
                <div className="flex items-center justify-between text-[11px] font-medium text-[#8A94A6] pt-2">
                  <span>← 左スワイプ：要復習</span>
                  <span>右スワイプ：即答OK →</span>
                </div>
              </div>

              {/* Action Buttons (1 / 2 / 3) */}
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  id="fc-btn-review"
                  type="button"
                  onClick={() => handleMarkAndNext('review')}
                  className="flex flex-col items-center justify-center rounded-2xl border border-[#D97706]/35 bg-[#FFFBEB] py-3 text-[#B45309] transition hover:bg-[#FEF3C7] active:scale-[0.98] cursor-pointer"
                >
                  <span className="text-xs font-extrabold">要復習</span>
                  <span className="mt-0.5 text-[10px] font-semibold opacity-75">
                    キー [1]
                  </span>
                </button>
                <button
                  id="fc-btn-next"
                  type="button"
                  onClick={goNext}
                  className="flex flex-col items-center justify-center rounded-2xl border border-[#E6DFD3] bg-white py-3 text-[#1C2536] transition hover:bg-[#FAF8F4] active:scale-[0.98] cursor-pointer"
                >
                  <span className="text-xs font-extrabold">次へスキップ</span>
                  <span className="mt-0.5 text-[10px] font-semibold text-[#8A94A6]">
                    キー [2]
                  </span>
                </button>
                <button
                  id="fc-btn-mastered"
                  type="button"
                  onClick={() => handleMarkAndNext('mastered')}
                  className="flex flex-col items-center justify-center rounded-2xl bg-[#2E7D5B] py-3 text-white transition hover:bg-[#24664A] active:scale-[0.98] cursor-pointer"
                >
                  <span className="text-xs font-extrabold">即答OK！</span>
                  <span className="mt-0.5 text-[10px] font-semibold text-white/80">
                    キー [3]
                  </span>
                </button>
              </div>

              {/* Prev / Next micro nav */}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={goPrev}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#526075] hover:text-[#1C2536] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  前のカード
                </button>
                <span className="hidden sm:inline text-[11px] text-[#8A94A6]">
                  ショートカット：Space 裏返す ／ 1 要復習 ／ 2 次へ ／ 3 即答OK
                </span>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#526075] hover:text-[#1C2536] cursor-pointer"
                >
                  次のカード
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
