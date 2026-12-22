import { useCallback, useEffect, useState } from 'react';
import { DataModal } from './components/DataModal';
import { Navigation } from './components/Navigation';
import { useStudyStore } from './hooks/useStudyStore';
import { DrillPage } from './pages/DrillPage';
import { FormulasPage } from './pages/FormulasPage';
import { HomePage } from './pages/HomePage';
import { Kanji91Page } from './pages/Kanji91Page';
import { MockExamPage } from './pages/MockExamPage';
import { UrawazaPage } from './pages/UrawazaPage';
import type { DrillMode, PageTab } from './types/kanbun';

export function App() {
  const store = useStudyStore();
  const [activeTab, setActiveTab] = useState<PageTab>('home');
  const [pendingDrillMode, setPendingDrillMode] = useState<DrillMode | null>(null);
  const [dataModalOpen, setDataModalOpen] = useState(false);

  const handleNavigate = useCallback((tab: PageTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLaunchDrill = useCallback((mode: DrillMode) => {
    setPendingDrillMode(mode);
    setActiveTab('drill');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Global PC navigation shortcut: Alt + 0..5
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      const map: Record<string, PageTab> = {
        '0': 'home',
        '1': 'formulas',
        '2': 'kanji',
        '3': 'drill',
        '4': 'mock',
        '5': 'urawaza',
      };
      const target = map[e.key];
      if (target) {
        e.preventDefault();
        handleNavigate(target);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNavigate]);

  return (
    <div className="min-h-dvh flex flex-col">
      <Navigation
        activeTab={activeTab}
        onSelectTab={handleNavigate}
        reviewCount={store.stats.totalReviewCount}
        onOpenDataModal={() => setDataModalOpen(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-safe-nav sm:px-6 sm:pt-7 md:pb-12">
        {activeTab === 'home' && (
          <HomePage
            store={store}
            onNavigate={handleNavigate}
            onLaunchDrill={handleLaunchDrill}
            onOpenDataModal={() => setDataModalOpen(true)}
          />
        )}
        {activeTab === 'formulas' && <FormulasPage store={store} />}
        {activeTab === 'kanji' && <Kanji91Page store={store} />}
        {activeTab === 'drill' && (
          <DrillPage
            store={store}
            initialMode={pendingDrillMode}
            onClearInitialMode={() => setPendingDrillMode(null)}
          />
        )}
        {activeTab === 'mock' && <MockExamPage store={store} />}
        {activeTab === 'urawaza' && <UrawazaPage store={store} />}
      </main>

      <footer className="hidden md:block border-t border-[#E6DFD3] bg-[#FAF8F4] py-4 text-center text-[11px] text-[#8A94A6]">
        漢文早覚え速答ナビ｜共通テスト国語 第5問（45点満点・15分）高速反復学習アプリ
        <span className="mx-2">•</span>
        ショートカット：Alt+0〜5 で画面切替
      </footer>

      <DataModal
        isOpen={dataModalOpen}
        onClose={() => setDataModalOpen(false)}
        exportJson={store.exportJson}
        importJson={store.importJson}
        resetAllData={store.resetAllData}
      />
    </div>
  );
}

export default App;
