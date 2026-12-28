import { useState } from 'react';
import { ChevronDown, Languages } from 'lucide-react';

export interface GlossaryPart {
  word: string;
  meaning: string;
}

export interface GlossaryTerm {
  abbr: string;
  full: string;
  zh: string;
  parts?: GlossaryPart[];
  tip?: string;
}

interface GlossaryCardProps {
  terms: GlossaryTerm[];
  title?: string;
  defaultOpen?: boolean;
}

export function GlossaryCard({
  terms,
  title = '核心英文缩写与词义拆解',
  defaultOpen = true,
}: GlossaryCardProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden no-print">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200/80 dark:border-sky-800/70 flex items-center justify-center shrink-0">
            <Languages className="w-4 h-4 text-sky-700 dark:text-sky-400" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {title}
              </span>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                ENGLISH GLOSSARY · {terms.length} 词
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              看懂英文原词，考场默写和区别相似缩写不容易混淆
            </p>
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <div
        aria-hidden={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-5 pb-5 pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 gap-3 md:grid-cols-2">
            {terms.map((item) => (
              <div
                key={item.abbr}
                className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/45 border border-slate-200/90 dark:border-slate-700/80 space-y-2"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <span className="font-mono text-sm font-bold text-sky-700 dark:text-sky-400">
                    {item.abbr}
                  </span>
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {item.zh}
                  </span>
                </div>

                <p className="font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 break-words">
                  {item.full}
                </p>

                {item.parts && item.parts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {item.parts.map((p, idx) => (
                      <span
                        key={`${item.abbr}-${p.word}-${idx}`}
                        className="inline-flex items-baseline gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px]"
                      >
                        <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                          {p.word}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">{p.meaning}</span>
                      </span>
                    ))}
                  </div>
                )}

                {item.tip && (
                  <p className="text-[11px] leading-relaxed text-amber-800 dark:text-amber-300/90 pt-0.5">
                    提示：{item.tip}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
