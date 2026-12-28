import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  buildAssignmentDraft,
  MULTIPLEXING_LIST,
  MultiplexingId,
} from '../data/multiplexing';

interface ComparisonAndDraftProps {
  onSelectTech: (id: MultiplexingId) => void;
  activeId: MultiplexingId;
}

export function ComparisonAndDraft({ onSelectTech, activeId }: ComparisonAndDraftProps) {
  const [selectedDraftIds, setSelectedDraftIds] = useState<MultiplexingId[]>([
    MultiplexingId.FDM,
    MultiplexingId.TDM,
    MultiplexingId.WDM,
    MultiplexingId.CDM,
  ]);
  const [copied, setCopied] = useState(false);

  const toggleDraftId = (id: MultiplexingId) => {
    setSelectedDraftIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const draftText = buildAssignmentDraft(selectedDraftIds);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(draftText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = draftText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-16">
      <section id="comparison" className="scroll-mt-24">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">横向总结</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              四种常见复用技术对比
            </h2>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">点击任意行可回到上方交互舞台演示</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3.5 pr-4">复用技术</th>
                <th className="py-3.5 px-4">划分维度</th>
                <th className="py-3.5 px-4">直观比喻</th>
                <th className="py-3.5 px-4">常见媒介</th>
                <th className="py-3.5 px-4">信道利用率</th>
                <th className="py-3.5 pl-4">代表应用</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {MULTIPLEXING_LIST.map((item) => {
                const isActive = item.id === activeId;
                return (
                  <tr
                    key={item.id}
                    onClick={() => {
                      onSelectTech(item.id);
                      document.getElementById('sandbox')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-sky-50/60 dark:bg-sky-950/35'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="py-4 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      <span className="font-mono text-xs text-slate-400 mr-2 tabular-nums">
                        {item.number}
                      </span>
                      {item.name}
                      <span className="ml-1.5 font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                        {item.id.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {item.dimension}
                    </td>
                    <td className="py-4 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {item.analogyTitle}
                    </td>
                    <td className="py-4 px-4 text-slate-600 dark:text-slate-400">{item.medium}</td>
                    <td className="py-4 px-4 text-slate-600 dark:text-slate-400">{item.efficiency}</td>
                    <td className="py-4 pl-4 text-slate-600 dark:text-slate-400">{item.scenarios[0]}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start border-t border-slate-200 dark:border-slate-800 pt-12">
        <div className="lg:col-span-4 space-y-4">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">作业发言辅助</p>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            组织「之我见」回答草稿
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            根据题目「可以围绕一种或几种常用的复用技术，阐述其工作原理、应用场景等」，勾选你想重点写的技术，即可生成一份结构清晰的发言参考草稿。
          </p>

          <div className="pt-2 space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">选择要写入草稿的技术</p>
            <div className="grid grid-cols-2 gap-2">
              {MULTIPLEXING_LIST.map((item) => {
                const checked = selectedDraftIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleDraftId(item.id)}
                    aria-pressed={checked}
                    className={`flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      checked
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500'
                    }`}
                  >
                    <span>{item.shortName}</span>
                    {checked && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="text-sm text-slate-500 dark:text-slate-400">
              <span>发言草稿</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="tabular-nums">约 {draftText.replace(/\s+/g, '').length} 字</span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white dark:text-slate-900 bg-slate-900 dark:bg-slate-100 rounded-lg hover:bg-slate-800 dark:hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? '已复制' : '复制草稿'}</span>
            </button>
          </div>
          <div className="mt-4 text-sm leading-7 text-slate-700 dark:text-slate-300 whitespace-pre-line">
            {draftText}
          </div>
        </div>
      </section>
    </div>
  );
}
