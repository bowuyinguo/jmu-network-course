import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronDown, LayoutGrid, Search, X } from 'lucide-react';
import { AppRoute, ASSIGNMENTS, AssignmentMeta } from '../data/assignments';

interface SidebarNavProps {
  currentRoute: AppRoute;
  isDesktopOpen: boolean;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onCollapseDesktop: () => void;
  onNavigate: (route: AppRoute) => void;
}

interface ChapterGroup {
  chapterNum: number;
  chapterTitle: string;
  items: AssignmentMeta[];
}

function parseSectionOrder(code: string): number {
  const parts = code.split('.').map((p) => Number(p) || 0);
  return (parts[0] ?? 0) * 1000 + (parts[1] ?? 0);
}

export function SidebarNav({
  currentRoute,
  isDesktopOpen,
  isMobileOpen,
  onCloseMobile,
  onCollapseDesktop,
  onNavigate,
}: SidebarNavProps) {
  const [query, setQuery] = useState('');
  const [collapsedChapters, setCollapsedChapters] = useState<Record<number, boolean>>({});

  const chapterGroups = useMemo<ChapterGroup[]>(() => {
    const q = query.trim().toLowerCase();
    const filtered = ASSIGNMENTS.filter((item) => {
      if (!q) return true;
      return (
        item.sectionCode.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.chapterTitle.toLowerCase().includes(q) ||
        item.questionLabel.toLowerCase().includes(q) ||
        item.highlights.some((h) => h.toLowerCase().includes(q))
      );
    });

    const map = new Map<number, ChapterGroup>();
    for (const item of filtered) {
      const existing = map.get(item.chapterNum);
      if (existing) {
        existing.items.push(item);
      } else {
        map.set(item.chapterNum, {
          chapterNum: item.chapterNum,
          chapterTitle: item.chapterTitle,
          items: [item],
        });
      }
    }

    return Array.from(map.values())
      .sort((a, b) => a.chapterNum - b.chapterNum)
      .map((group) => ({
        ...group,
        items: group.items.sort(
          (a, b) => parseSectionOrder(a.sectionCode) - parseSectionOrder(b.sectionCode),
        ),
      }));
  }, [query]);

  const toggleChapter = (chapterNum: number) => {
    setCollapsedChapters((prev) => ({
      ...prev,
      [chapterNum]: !prev[chapterNum],
    }));
  };

  const handleSelect = (route: AppRoute) => {
    onNavigate(route);
    onCloseMobile();
  };

  const sidebarInner = (
    <div className="flex h-full flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      {/* Sidebar header */}
      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">课程目录</p>
          <p className="font-mono text-[10px] text-slate-400 tabular-nums mt-0.5">
            已整理 {ASSIGNMENTS.length} 节作业笔记
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onCollapseDesktop();
            onCloseMobile();
          }}
          aria-label="收起侧边目录"
          title="收起目录"
          className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
        >
          <X className="w-4 h-4 lg:hidden" />
          <ChevronDown className="w-4 h-4 hidden lg:block rotate-90" />
        </button>
      </div>

      {/* Search bar */}
      <div className="px-3.5 py-3 shrink-0">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索节号、题名或考点..."
            aria-label="搜索课程目录"
            className="w-full pl-8 pr-7 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/35 focus:border-sky-500 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="清空搜索"
              className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 absolute right-2 top-1/2 -translate-y-1/2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable chapter tree */}
      <nav aria-label="课程章节目录" className="flex-1 overflow-y-auto px-2.5 pb-6 space-y-3">
        {/* Hub / Overview link */}
        <button
          type="button"
          onClick={() => handleSelect(AppRoute.HUB)}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-xs font-medium transition-colors ${
            currentRoute === AppRoute.HUB
              ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">总览目录</span>
        </button>

        {chapterGroups.length === 0 ? (
          <div className="px-3 py-6 text-center text-xs text-slate-400">
            没有匹配「{query}」的章节
          </div>
        ) : (
          chapterGroups.map((group) => {
            const isExpanded = query.trim().length > 0 || !collapsedChapters[group.chapterNum];
            return (
              <div key={group.chapterNum} className="space-y-1">
                <button
                  type="button"
                  onClick={() => toggleChapter(group.chapterNum)}
                  aria-expanded={isExpanded}
                  className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
                >
                  <span className="truncate">{group.chapterTitle}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                      {group.items.length}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                        isExpanded ? 'rotate-0' : '-rotate-90'
                      }`}
                    />
                  </div>
                </button>

                <div
                  aria-hidden={!isExpanded}
                  className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="space-y-0.5 pl-1 pt-0.5">
                      {group.items.map((item) => {
                        const active = currentRoute === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelect(item.id)}
                            className={`w-full flex items-start justify-between gap-2 px-3 py-2.5 rounded-lg text-left transition-colors ${
                              active
                                ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-100 ring-1 ring-inset ring-sky-200 dark:ring-sky-800/80'
                                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                            }`}
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex items-baseline gap-1.5">
                                <span
                                  className={`font-mono text-[11px] font-semibold tabular-nums shrink-0 ${
                                    active
                                      ? 'text-sky-700 dark:text-sky-400'
                                      : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {item.sectionCode}
                                </span>
                                <span className="text-xs font-medium truncate">
                                  {item.title}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate pl-0.5">
                                {item.questionLabel}
                              </p>
                            </div>
                            <CheckCircle2
                              className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                active
                                  ? 'text-sky-600 dark:text-sky-400'
                                  : 'text-emerald-600/80 dark:text-emerald-400/75'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop collapsible sticky rail */}
      <aside
        aria-label="桌面侧边目录"
        className={`no-print hidden lg:block sticky top-16 h-[calc(100vh-4rem)] shrink-0 overflow-hidden transition-[width,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isDesktopOpen ? 'w-[280px] opacity-100' : 'w-0 opacity-0 pointer-events-none'
        }`}
      >
        <div className="w-[280px] h-full">{sidebarInner}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      <div
        className={`no-print lg:hidden fixed inset-0 z-50 transition-opacity duration-250 ${
          isMobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!isMobileOpen}
      >
        <div
          className="absolute inset-0 bg-slate-950/45 backdrop-blur-[1px]"
          onClick={onCloseMobile}
        />
        <aside
          aria-label="移动侧边目录"
          className={`absolute inset-y-0 left-0 w-[288px] max-w-[85vw] shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isMobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {sidebarInner}
        </aside>
      </div>
    </>
  );
}
