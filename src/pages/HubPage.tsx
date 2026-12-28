import { ArrowRight, BookOpen, Cpu, FileText, Sparkles } from 'lucide-react';
import { AppRoute, ASSIGNMENTS, AssignmentMeta } from '../data/assignments';

interface HubPageProps {
  onNavigate: (route: AppRoute) => void;
}

function parseSectionOrder(code: string): number {
  const parts = code.split('.').map((p) => Number(p) || 0);
  return (parts[0] ?? 0) * 1000 + (parts[1] ?? 0);
}

const FEATURES = [
  {
    icon: Sparkles,
    title: '看得见的互动动画',
    desc: '复用波形、8 码片内积扫描、帧定界字节流与 CRC 模 2 长除法均可单步推演与动手调参。',
    color: 'text-sky-600 dark:text-sky-400',
    bg: 'bg-sky-50 dark:bg-sky-950/60 border-sky-200/80 dark:border-sky-800/70',
  },
  {
    icon: Cpu,
    title: '应试与真实工业分开讲',
    desc: '每节固定「想应试看这里 / 想学真实工业看这里 / 总结与笔记」，既拿满分又不把教学简化当工程真相。',
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/80 dark:border-emerald-800/70',
  },
  {
    icon: FileText,
    title: '一键复制与手抄笔记',
    desc: '提供学习通直抄的精简/完整答案模板，底部附横线纸风格笔记，支持浏览器直接打印或存 PDF。',
    color: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/60 border-amber-200/80 dark:border-amber-800/70',
  },
];

export function HubPage({ onNavigate }: HubPageProps) {
  const sorted = [...ASSIGNMENTS].sort((a, b) => {
    if (a.chapterNum !== b.chapterNum) return a.chapterNum - b.chapterNum;
    return parseSectionOrder(a.sectionCode) - parseSectionOrder(b.sectionCode);
  });

  const chaptersMap = new Map<number, { title: string; items: AssignmentMeta[] }>();
  for (const item of sorted) {
    const group = chaptersMap.get(item.chapterNum);
    if (group) {
      group.items.push(item);
    } else {
      chaptersMap.set(item.chapterNum, { title: item.chapterTitle, items: [item] });
    }
  }
  const chapters = Array.from(chaptersMap.entries()).sort((a, b) => a[0] - b[0]);

  const scrollToCatalog = () => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-20 pb-8">
      {/* VitePress-style Hero Section */}
      <section className="pt-6 sm:pt-12 lg:pt-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="space-y-2">
              <p className="font-mono text-xs font-medium tracking-wide text-sky-700 dark:text-sky-400">
                Computer Networks · Interactive Study Notes
              </p>
              <h1
                className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.12] text-slate-900 dark:text-slate-100"
                style={{ textWrap: 'balance' }}
              >
                <span className="bg-gradient-to-r from-sky-600 via-cyan-600 to-emerald-600 dark:from-sky-400 dark:via-cyan-300 dark:to-emerald-400 bg-clip-text text-transparent">
                  计网作业笔记
                </span>
                <span className="block mt-1.5 text-2xl sm:text-3xl lg:text-[2.1rem] font-bold text-slate-800 dark:text-slate-200">
                  把《计算机网络》变成看得懂的互动实验
                </span>
              </h1>
            </div>

            <p className="max-w-xl mx-auto lg:mx-0 text-base leading-relaxed text-slate-600 dark:text-slate-400">
              严格按学习通章节目录整理，覆盖物理层复用、码分内积、数据链路层封装与 CRC 差错检测。打开就能点、能算、能直接抄笔记。
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
              <button
                type="button"
                onClick={scrollToCatalog}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors shadow-sm"
              >
                <BookOpen className="w-4 h-4" />
                <span>浏览全部 {ASSIGNMENTS.length} 节目录</span>
              </button>
            </div>
          </div>

          {/* Right side VitePress-style geometric emblem */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
              <div className="absolute inset-6 rounded-full bg-gradient-to-tr from-sky-500/20 via-cyan-400/15 to-emerald-500/20 dark:from-sky-500/25 dark:via-cyan-400/15 dark:to-emerald-500/20 blur-2xl" />
              <div className="relative w-full h-full rounded-3xl bg-white/85 dark:bg-slate-900/85 border border-slate-200/90 dark:border-slate-800 shadow-lg p-6 flex flex-col justify-between backdrop-blur-sm">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>PACKET · FRAME</span>
                  <span className="text-emerald-600 dark:text-emerald-400">FCS 100</span>
                </div>

                {/* Stylized layered protocol stack diagram */}
                <div className="space-y-2.5">
                  <div className="px-3.5 py-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 flex items-center justify-between font-mono text-xs">
                    <span className="font-semibold text-sky-900 dark:text-sky-200">L3 · IP</span>
                    <span className="text-sky-700/80 dark:text-sky-400">分组载荷</span>
                  </div>
                  <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between font-mono text-xs">
                    <span className="font-semibold text-emerald-900 dark:text-emerald-200">
                      L2 · Frame
                    </span>
                    <span className="text-emerald-700/80 dark:text-emerald-400">成帧 · CRC</span>
                  </div>
                  <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-between font-mono text-xs">
                    <span className="font-semibold text-amber-900 dark:text-amber-200">
                      L1 · Bits
                    </span>
                    <span className="text-amber-700/80 dark:text-amber-400">FDM / CDM</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  <span>11001010100</span>
                  <span>0x7E · 1011</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VitePress-style 3-Column Feature Cards */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, desc, color, bg }) => (
          <div
            key={title}
            className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${bg}`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{title}</h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{desc}</p>
          </div>
        ))}
      </section>

      {/* Chapter Catalog Index */}
      <section id="catalog" className="scroll-mt-24 space-y-8 pt-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <p className="font-mono text-xs text-slate-400">COURSE OUTLINE</p>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-0.5">
              按章节浏览已整理笔记
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            进入任意一节后，左侧会自动展开可伸缩章节目录
          </p>
        </div>

        <div className="space-y-8">
          {chapters.map(([chapterNum, group]) => (
            <div key={chapterNum} className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {group.title}
                </h3>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {group.items.length} 节
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="group text-left p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-slate-400 dark:hover:border-slate-600 transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold text-sky-700 dark:text-sky-400 tabular-nums">
                          {item.sectionCode} · {item.questionLabel}
                        </span>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                      </div>
                      <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                        {item.title}
                      </h4>
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {item.summary}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-2 border-t border-slate-100 dark:border-slate-800 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {item.highlights.map((h) => (
                        <span key={h}>· {h}</span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
