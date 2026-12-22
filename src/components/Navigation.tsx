import React from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Database,
  Home,
  Languages,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { PageTab } from '../types/kanbun';

interface NavigationProps {
  activeTab: PageTab;
  onSelectTab: (tab: PageTab) => void;
  reviewCount: number;
  onOpenDataModal: () => void;
}

const NAV_ITEMS: {
  id: PageTab;
  label: string;
  shortLabel: string;
  shortcut: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'ホーム', shortLabel: 'ホーム', shortcut: 'H', icon: Home },
  {
    id: 'formulas',
    label: '10公式',
    shortLabel: '10公式',
    shortcut: '1',
    icon: BookOpen,
  },
  {
    id: 'kanji',
    label: '漢字91',
    shortLabel: '漢字91',
    shortcut: '2',
    icon: Languages,
  },
  {
    id: 'drill',
    label: '即答ドリル',
    shortLabel: 'ドリル',
    shortcut: '3',
    icon: Zap,
  },
  {
    id: 'mock',
    label: '15分模試',
    shortLabel: '模試',
    shortcut: '4',
    icon: ClipboardCheck,
  },
  {
    id: 'urawaza',
    label: 'ウラわざ',
    shortLabel: 'ウラわざ',
    shortcut: '5',
    icon: Sparkles,
  },
];

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onSelectTab,
  reviewCount,
  onOpenDataModal,
}) => {
  return (
    <>
      {/* Desktop & Tablet Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#E6DFD3] bg-[#FAF8F4]/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:h-16 sm:px-6">
          <button
            id="nav-brand-home"
            type="button"
            onClick={() => onSelectTab('home')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1C2536] font-kanbun text-lg font-bold text-[#FAF8F4] ring-1 ring-[#C53D2F]/60 shadow-xs transition-transform group-hover:scale-105">
              漢
            </span>
            <div className="leading-tight">
              <div className="text-sm font-extrabold tracking-tight text-[#1C2536] sm:text-base">
                漢文早覚え速答ナビ
              </div>
              <div className="hidden text-[11px] font-medium text-[#526075] sm:block">
                共テ第5問 41/45点・15分突破
              </div>
            </div>
          </button>

          {/* Desktop Navigation Tabs */}
          <nav
            aria-label="メインナビゲーション"
            className="hidden md:flex items-center gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`desktop-nav-${item.id}`}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#1C2536] text-[#FAF8F4] shadow-xs'
                      : 'text-[#526075] hover:bg-[#EFE9DD] hover:text-[#1C2536]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {item.id === 'drill' && reviewCount > 0 && (
                    <span
                      className={`ml-0.5 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 text-[10px] font-bold ${
                        isActive
                          ? 'bg-[#C53D2F] text-white'
                          : 'bg-[#D97706]/15 text-[#B45309]'
                      }`}
                    >
                      {reviewCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Backup / Settings Button */}
          <button
            id="open-data-modal-btn"
            type="button"
            onClick={onOpenDataModal}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6DFD3] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1C2536] shadow-2xs transition hover:border-[#C53D2F]/40 hover:bg-[#FAF8F4] cursor-pointer"
            title="学習データのバックアップ・復元・リセット"
          >
            <Database className="h-3.5 w-3.5 text-[#526075]" />
            <span className="hidden sm:inline">データ管理</span>
          </button>
        </div>
      </header>

      {/* Mobile Fixed Bottom Navigation (One-Handed Operation) */}
      <nav
        aria-label="モバイルナビゲーション"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E6DFD3] bg-white/96 backdrop-blur-md md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="grid grid-cols-6">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`mobile-nav-${item.id}`}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative flex flex-col items-center justify-center py-2 text-[10px] font-bold transition-colors cursor-pointer ${
                  isActive ? 'text-[#C53D2F]' : 'text-[#526075]'
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 inset-x-3 h-0.5 rounded-full bg-[#C53D2F]" />
                )}
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {item.id === 'drill' && reviewCount > 0 && (
                    <span className="absolute -right-2 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D97706] px-1 text-[9px] font-bold text-white">
                      {reviewCount > 99 ? '99+' : reviewCount}
                    </span>
                  )}
                </div>
                <span className="mt-0.5 leading-none">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
