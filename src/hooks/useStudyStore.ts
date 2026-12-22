import { useCallback, useEffect, useMemo, useState } from 'react';
import { FORMULAS } from '../data/formulas';
import { KANJI_91 } from '../data/kanji91';
import type { DrillHistoryEntry, MasteryStatus, StudyStoreState } from '../types/kanbun';

const STORAGE_KEY = 'kanbun_soku_navi_v1';

const createDefaultState = (): StudyStoreState => ({
  version: 1,
  formulaStatus: {},
  kanjiStatus: {},
  drillWrongIds: [],
  history: [],
  urawazaChecked: {},
  lastUpdated: new Date().toISOString(),
});

function safeLoadState(): StudyStoreState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<StudyStoreState>;
    if (!parsed || typeof parsed !== 'object') return createDefaultState();
    return {
      version: 1,
      formulaStatus:
        parsed.formulaStatus && typeof parsed.formulaStatus === 'object'
          ? parsed.formulaStatus
          : {},
      kanjiStatus:
        parsed.kanjiStatus && typeof parsed.kanjiStatus === 'object'
          ? parsed.kanjiStatus
          : {},
      drillWrongIds: Array.isArray(parsed.drillWrongIds)
        ? parsed.drillWrongIds.filter((id): id is string => typeof id === 'string')
        : [],
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 50) : [],
      urawazaChecked:
        parsed.urawazaChecked && typeof parsed.urawazaChecked === 'object'
          ? parsed.urawazaChecked
          : {},
      lastUpdated:
        typeof parsed.lastUpdated === 'string'
          ? parsed.lastUpdated
          : new Date().toISOString(),
    };
  } catch {
    return createDefaultState();
  }
}

function safeSaveState(state: StudyStoreState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

export interface ScoreBreakdown {
  total: number; // 0 - 45
  formulaPoints: number; // max 18
  kanjiPoints: number; // max 15
  recentPoints: number; // max 12
  formulaMastered: number;
  formulaReview: number;
  kanjiMastered: number;
  kanjiReview: number;
  recentAccuracy: number | null;
  totalReviewCount: number;
  bestMockScore: number | null;
  mockClearedCount: number;
}

export function useStudyStore() {
  const [state, setState] = useState<StudyStoreState>(() => safeLoadState());

  useEffect(() => {
    safeSaveState(state);
  }, [state]);

  const setFormulaStatus = useCallback((id: string, status: MasteryStatus) => {
    setState((prev) => ({
      ...prev,
      formulaStatus: { ...prev.formulaStatus, [id]: status },
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const setKanjiStatus = useCallback((id: string, status: MasteryStatus) => {
    setState((prev) => ({
      ...prev,
      kanjiStatus: { ...prev.kanjiStatus, [id]: status },
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const markDrillWrong = useCallback((id: string) => {
    setState((prev) => {
      if (prev.drillWrongIds.includes(id)) return prev;
      return {
        ...prev,
        drillWrongIds: [...prev.drillWrongIds, id],
        lastUpdated: new Date().toISOString(),
      };
    });
  }, []);

  const clearDrillWrong = useCallback((id: string) => {
    setState((prev) => {
      if (!prev.drillWrongIds.includes(id)) return prev;
      return {
        ...prev,
        drillWrongIds: prev.drillWrongIds.filter((x) => x !== id),
        lastUpdated: new Date().toISOString(),
      };
    });
  }, []);

  const addHistory = useCallback((entry: Omit<DrillHistoryEntry, 'id' | 'dateIso'>) => {
    const fullEntry: DrillHistoryEntry = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      dateIso: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      history: [fullEntry, ...prev.history].slice(0, 50),
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const toggleUrawazaCheck = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      urawazaChecked: {
        ...prev.urawazaChecked,
        [id]: !prev.urawazaChecked[id],
      },
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const resetUrawazaChecks = useCallback(() => {
    setState((prev) => ({
      ...prev,
      urawazaChecked: {},
      lastUpdated: new Date().toISOString(),
    }));
  }, []);

  const exportJson = useCallback((): string => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importJson = useCallback((rawText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(rawText) as Partial<StudyStoreState>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'JSONの形式が正しくありません。' };
      }
      if (
        !('formulaStatus' in parsed) &&
        !('kanjiStatus' in parsed) &&
        !('history' in parsed)
      ) {
        return {
          ok: false,
          error: '漢文早覚え速答ナビのバックアップデータではないようです。',
        };
      }
      const next: StudyStoreState = {
        version: 1,
        formulaStatus:
          parsed.formulaStatus && typeof parsed.formulaStatus === 'object'
            ? parsed.formulaStatus
            : {},
        kanjiStatus:
          parsed.kanjiStatus && typeof parsed.kanjiStatus === 'object'
            ? parsed.kanjiStatus
            : {},
        drillWrongIds: Array.isArray(parsed.drillWrongIds)
          ? parsed.drillWrongIds.filter((id): id is string => typeof id === 'string')
          : [],
        history: Array.isArray(parsed.history) ? parsed.history.slice(0, 50) : [],
        urawazaChecked:
          parsed.urawazaChecked && typeof parsed.urawazaChecked === 'object'
            ? parsed.urawazaChecked
            : {},
        lastUpdated: new Date().toISOString(),
      };
      setState(next);
      return { ok: true };
    } catch {
      return { ok: false, error: 'JSONの読み込みに失敗しました。構文を確認してください。' };
    }
  }, []);

  const resetAllData = useCallback(() => {
    const fresh = createDefaultState();
    setState(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const stats: ScoreBreakdown = useMemo(() => {
    const formulaMastered = FORMULAS.filter(
      (f) => state.formulaStatus[f.id] === 'mastered',
    ).length;
    const formulaReview = FORMULAS.filter(
      (f) => state.formulaStatus[f.id] === 'review',
    ).length;

    const kanjiMastered = KANJI_91.filter(
      (k) => state.kanjiStatus[k.id] === 'mastered',
    ).length;
    const kanjiReview = KANJI_91.filter(
      (k) => state.kanjiStatus[k.id] === 'review',
    ).length;

    const recentSlice = state.history.slice(0, 5);
    const recentAccuracy =
      recentSlice.length > 0
        ? Math.round(
            recentSlice.reduce((sum, item) => sum + item.accuracy, 0) /
              recentSlice.length,
          )
        : null;

    const formulaPoints = Number(((formulaMastered / FORMULAS.length) * 18).toFixed(1));
    const kanjiPoints = Number(((kanjiMastered / KANJI_91.length) * 15).toFixed(1));
    const recentPoints =
      recentAccuracy !== null
        ? Number(((recentAccuracy / 100) * 12).toFixed(1))
        : 0;

    const total = Math.min(45, Math.round(formulaPoints + kanjiPoints + recentPoints));

    const mockEntries = state.history.filter((h) => h.kind === 'mock');
    const bestMockScore =
      mockEntries.length > 0
        ? Math.max(...mockEntries.map((m) => m.score))
        : null;
    const clearedExamIds = new Set(
      mockEntries.filter((m) => m.passedTarget && m.examId).map((m) => m.examId),
    );

    return {
      total,
      formulaPoints,
      kanjiPoints,
      recentPoints,
      formulaMastered,
      formulaReview,
      kanjiMastered,
      kanjiReview,
      recentAccuracy,
      totalReviewCount: formulaReview + kanjiReview + state.drillWrongIds.length,
      bestMockScore,
      mockClearedCount: clearedExamIds.size,
    };
  }, [state]);

  return {
    state,
    stats,
    setFormulaStatus,
    setKanjiStatus,
    markDrillWrong,
    clearDrillWrong,
    addHistory,
    toggleUrawazaCheck,
    resetUrawazaChecks,
    exportJson,
    importJson,
    resetAllData,
  };
}

export type StudyStore = ReturnType<typeof useStudyStore>;
