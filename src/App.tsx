import { useEffect, useState } from 'react';
import { ArrowDown, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import {
  AppRoute,
  ASSIGNMENTS,
  parseHashRoute,
  ROUTE_HASH_MAP,
} from './data/assignments';
import { useTheme } from './hooks/useTheme';
import { smoothScrollToElement, smoothScrollToY } from './utils/smoothScroll';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { SidebarNav } from './components/SidebarNav';
import { HubPage } from './pages/HubPage';
import { Sec2_10_CdmaPage } from './pages/ch02/Sec2_10_CdmaPage';
import { MultiplexingPage } from './pages/ch02/MultiplexingPage';
import { Sec3_3_DataLinkPage } from './pages/ch03/Sec3_3_DataLinkPage';
import { Sec3_6_CrcPage } from './pages/ch03/Sec3_6_CrcPage';
import { Sec3_7_DataLinkDiscussionPage } from './pages/ch03/Sec3_7_DataLinkDiscussionPage';
import { Sec3_8_TopologyPage, type Sec310TargetTab } from './pages/ch03/Sec3_8_TopologyPage';
import { Sec3_10_CsmaCdPage } from './pages/ch03/Sec3_10_CsmaCdPage';
import { Sec3_11_MacFramePage } from './pages/ch03/Sec3_11_MacFramePage';
import { Sec3_12_BridgePage } from './pages/ch03/Sec3_12_BridgePage';
import { Sec3_15_Ch3SummaryPage } from './pages/ch03/Sec3_15_Ch3SummaryPage';

const SIDEBAR_STORAGE_KEY = 'jmu-network-sidebar-open';

export default function App() {
  const { preference, setPreference, isDark } = useTheme();
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : AppRoute.HUB,
  );
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
    return saved === null ? true : saved === '1';
  });
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);
  const [isAtNotes, setIsAtNotes] = useState<boolean>(false);
  const [target310, setTarget310] = useState<{ tab?: Sec310TargetTab; token: number }>({
    token: 0,
  });

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, isDesktopSidebarOpen ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [isDesktopSidebarOpen]);

  const isHome = route === AppRoute.HUB;
  const currentMeta = ASSIGNMENTS.find((a) => a.id === route);

  useEffect(() => {
    if (isHome) {
      setIsAtNotes(false);
      return;
    }

    const updateNotesState = () => {
      const notesEl = document.getElementById('notes');
      if (!notesEl) {
        setIsAtNotes(false);
        return;
      }
      const rect = notesEl.getBoundingClientRect();
      const nearBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 80;
      const inNotesView = rect.top <= window.innerHeight * 0.45 && window.scrollY > 120;
      setIsAtNotes(inNotesView || (nearBottom && window.scrollY > 120));
    };

    updateNotesState();
    window.addEventListener('scroll', updateNotesState, { passive: true });
    window.addEventListener('resize', updateNotesState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateNotesState);
      window.removeEventListener('resize', updateNotesState);
    };
  }, [route, isHome]);

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    setIsAtNotes(false);
    window.location.hash = ROUTE_HASH_MAP[nextRoute];
    smoothScrollToY(0, 420);
  };

  const jumpTo310WithTab = (tab?: Sec310TargetTab) => {
    setTarget310((prev) => ({ tab, token: prev.token + 1 }));
    setRoute(AppRoute.CH03_3_10);
    setIsAtNotes(false);
    window.location.hash = ROUTE_HASH_MAP[AppRoute.CH03_3_10];
  };

  const handleHeaderAction = () => {
    if (isHome) {
      navigate(AppRoute.CH03_3_12);
      return;
    }
    if (isAtNotes) {
      smoothScrollToY(0);
      return;
    }
    const notesEl = document.getElementById('notes');
    if (notesEl) {
      smoothScrollToElement(notesEl, 84);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      {/* Slim Top Header: VitePress-style clean home bar / Doc bar with Sidebar toggle */}
      <header className="sticky top-0 z-30 h-16 bg-[#f8fafc]/92 dark:bg-[#0b1120]/92 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div
          className={`h-full px-4 sm:px-6 flex items-center justify-between gap-4 ${
            isHome ? 'max-w-[1200px] mx-auto' : ''
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            {!isHome && (
              <>
                <button
                  type="button"
                  onClick={() => setIsDesktopSidebarOpen((v) => !v)}
                  aria-label={isDesktopSidebarOpen ? '收起侧边目录' : '展开侧边目录'}
                  aria-expanded={isDesktopSidebarOpen}
                  title={isDesktopSidebarOpen ? '收起目录' : '展开目录'}
                  className="hidden lg:inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
                >
                  {isDesktopSidebarOpen ? (
                    <PanelLeftClose className="w-4 h-4" />
                  ) : (
                    <PanelLeftOpen className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(true)}
                  aria-label="打开课程目录"
                  className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
                >
                  <PanelLeftOpen className="w-4 h-4" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => navigate(AppRoute.HUB)}
              className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
            >
              计网作业笔记
            </button>

            {currentMeta && (
              <div className="hidden md:flex items-center gap-2 min-w-0 text-xs text-slate-500 dark:text-slate-400">
                <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                  /
                </span>
                <span className="font-mono font-medium text-slate-700 dark:text-slate-300 shrink-0 tabular-nums">
                  {currentMeta.sectionCode}
                </span>
                <span className="truncate">{currentMeta.title}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeSwitcher preference={preference} onChange={setPreference} />
            <button
              type="button"
              onClick={handleHeaderAction}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 text-xs font-medium rounded-lg transition-all duration-200 active:scale-95 whitespace-nowrap shrink-0 ${
                !isHome && isAtNotes
                  ? 'bg-sky-600 hover:bg-sky-500 text-white dark:bg-sky-500 dark:hover:bg-sky-400 dark:text-slate-950'
                  : 'text-white dark:text-slate-900 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white'
              }`}
            >
              {!isHome && (
                <ArrowDown
                  className={`w-3.5 h-3.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isAtNotes ? 'rotate-180' : 'rotate-0'
                  }`}
                />
              )}
              <span>
                {isHome ? '看 3.12 新题' : isAtNotes ? '回到顶部' : '跳到手写笔记'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Shell: VitePress Home full-width OR Docs with collapsible left Sidebar */}
      <div className="flex-1 flex min-w-0">
        {!isHome && (
          <SidebarNav
            currentRoute={route}
            isDesktopOpen={isDesktopSidebarOpen}
            isMobileOpen={isMobileDrawerOpen}
            onCloseMobile={() => setIsMobileDrawerOpen(false)}
            onCollapseDesktop={() => setIsDesktopSidebarOpen(false)}
            onNavigate={navigate}
          />
        )}

        <div className="flex-1 flex flex-col min-w-0">
          <main className="flex-1 w-full max-w-[1200px] mx-auto px-5 sm:px-8 pt-8 pb-24">
            {isHome && <HubPage onNavigate={navigate} />}
            {route === AppRoute.CH02_2_10 && (
              <Sec2_10_CdmaPage
                onBackToHub={() => navigate(AppRoute.HUB)}
                onGoTo211={() => navigate(AppRoute.CH02_2_11)}
              />
            )}
            {route === AppRoute.CH02_2_11 && (
              <MultiplexingPage
                isDark={isDark}
                onBackToHub={() => navigate(AppRoute.HUB)}
              />
            )}
            {route === AppRoute.CH03_3_3 && (
              <Sec3_3_DataLinkPage onBackToHub={() => navigate(AppRoute.HUB)} />
            )}
            {route === AppRoute.CH03_3_6 && (
              <Sec3_6_CrcPage onBackToHub={() => navigate(AppRoute.HUB)} />
            )}
            {route === AppRoute.CH03_3_7 && (
              <Sec3_7_DataLinkDiscussionPage
                onBackToHub={() => navigate(AppRoute.HUB)}
                onNavigate={navigate}
              />
            )}
            {route === AppRoute.CH03_3_8 && (
              <Sec3_8_TopologyPage
                onBackToHub={() => navigate(AppRoute.HUB)}
                onNavigate={navigate}
                onJumpTo310={jumpTo310WithTab}
              />
            )}
            {route === AppRoute.CH03_3_10 && (
              <Sec3_10_CsmaCdPage
                onBackToHub={() => navigate(AppRoute.HUB)}
                onNavigate={navigate}
                initialTab={target310.tab}
                jumpToken={target310.token}
              />
            )}
            {route === AppRoute.CH03_3_11 && (
              <Sec3_11_MacFramePage
                onBackToHub={() => navigate(AppRoute.HUB)}
                onNavigate={navigate}
              />
            )}
            {route === AppRoute.CH03_3_12 && (
              <Sec3_12_BridgePage
                onBackToHub={() => navigate(AppRoute.HUB)}
                onNavigate={navigate}
              />
            )}
            {route === AppRoute.CH03_3_15 && (
              <Sec3_15_Ch3SummaryPage
                onBackToHub={() => navigate(AppRoute.HUB)}
                onNavigate={navigate}
              />
            )}
          </main>

          <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 no-print">
            <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>计网作业笔记 · 交互讲解合集</span>
              <span>按学习通章节目录持续更新</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
