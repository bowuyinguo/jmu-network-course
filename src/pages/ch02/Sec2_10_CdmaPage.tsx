import { useState } from 'react';
import { ArrowLeft, ChevronDown, Printer } from 'lucide-react';
import { PhysicalLayerLab } from '../../components/cdma/PhysicalLayerLab';
import { CdmaInnerProductLab } from '../../components/cdma/CdmaInnerProductLab';
import { IndustrialCdmaLab } from '../../components/cdma/IndustrialCdmaLab';
import { GlossaryCard } from '../../components/GlossaryCard';
import { GLOSSARY_2_10 } from '../../data/glossary';

interface Sec2_10_CdmaPageProps {
  onBackToHub: () => void;
  onGoTo211: () => void;
}

export function Sec2_10_CdmaPage({ onBackToHub, onGoTo211 }: Sec2_10_CdmaPageProps) {
  const [showAnalogy, setShowAnalogy] = useState(false);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-14">
      {/* Header + Anchors + Collapsible Analogy */}
      <section className="space-y-4 no-print">
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>返回章节目录</span>
        </button>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>第 2 章 · 物理层</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-slate-700 dark:text-slate-300">
            2.10 我的地盘我做主：码分复用技术
          </span>
          <span aria-hidden="true">·</span>
          <span>简答题 1–2 · 单选题 3</span>
        </div>

        <h1
          className="text-3xl sm:text-[2.1rem] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
          style={{ textWrap: 'balance' }}
        >
          2.10 作业整理与第 3 题码片内积验算
        </h1>

        <p className="max-w-3xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
          你的三道题思路基本都抓得很准，第 3 题选{' '}
          <strong className="text-slate-900 dark:text-slate-100">D（站 c）</strong>{' '}
          完全正确！下面把简答题和单选验算全部做成了可点、可拖、可实时动画演示的互动实验。
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {[
            { id: 'exam', label: '01 想应试看这里' },
            { id: 'industry', label: '02 想学真实工业看这里' },
            { id: 'notes', label: '03 总结与笔记' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => scrollTo(btn.id)}
              className="px-3.5 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-slate-400 dark:hover:border-slate-500 transition-colors whitespace-nowrap"
            >
              {btn.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setShowAnalogy((v) => !v)}
            aria-expanded={showAnalogy}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 rounded-lg hover:bg-sky-100 dark:hover:bg-sky-900/50 transition-colors whitespace-nowrap"
          >
            <span>纯小白用「同屋说暗号」10 秒看懂</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                showAnalogy ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        <div
          aria-hidden={!showAnalogy}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            showAnalogy ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div
              className={`mt-1 p-5 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800/80 rounded-xl grid grid-cols-1 gap-4 md:grid-cols-3 text-sm transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                showAnalogy ? 'translate-y-0' : '-translate-y-1.5'
              }`}
            >
              <div className="space-y-1">
                <p className="font-mono text-xs text-sky-700 dark:text-sky-400">① 物理层</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">修路与规定插座</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  只管把声音/电平准确传出去，不管内容意思；规定网线长什么样、多少伏代表 1。
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">② 信道复用</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">一条路跑多批车</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  口诀「频时波码」：分车道（FDM）、轮流开（TDM）、分颜色光（WDM）、用暗号（CDM）。
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-amber-700 dark:text-amber-400">③ 码分正交内积</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">用暗号抵消噪音</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  每个人同时说，你拿「站 c 的暗号」去对齐乘加，别人的话正负刚好抵消成 0，只剩 c 的声音。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Block 01: Exam Prep (Interactive Q1/Q2 + Animated Q3 Lab) */}
      <section id="exam" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">01 · 简答互动与单选动画验算</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想应试看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            点亮四大特性与波形 · 逐位扫描 8 码片内积 · 自己动手合成 S
          </p>
        </div>

        <PhysicalLayerLab onGoTo211={onGoTo211} />
        <CdmaInnerProductLab />
      </section>

      {/* Block 02: Real Industrial Standards */}
      <section id="industry" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">02 · 物理层与 CDMA 落地在哪</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想学真实工业看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            题里的 8 位码片是最小正交模型，真实系统还要处理负信噪比、功控与同步头
          </p>
        </div>

        <IndustrialCdmaLab />
      </section>

      {/* Block 03: Summary Matrix + Handwritten Note */}
      <section id="notes" className="scroll-mt-24 space-y-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-end justify-between gap-4 no-print">
          <div>
            <p className="font-mono text-xs text-slate-400">03 · 一眼串起考点与工程</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              总结与手写笔记
            </h2>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>打印 / 存 PDF</span>
          </button>
        </div>

        <div className="overflow-x-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5 no-print">
          <table className="w-full min-w-[680px] text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3.5 pr-4">知识点</th>
                <th className="py-3.5 px-4">生活比喻</th>
                <th className="py-3.5 px-4">应试教材</th>
                <th className="py-3.5 pl-4">真实工业</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  物理层任务
                </td>
                <td className="py-3.5 px-4">修路与插座标准</td>
                <td className="py-3.5 px-4">四大特性 + 透明传输比特流</td>
                <td className="py-3.5 pl-4">RJ-45 / SFP+、PAM4、64B/66B 编码</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  四大复用
                </td>
                <td className="py-3.5 px-4">车道/叫号/棱镜/暗号</td>
                <td className="py-3.5 px-4">FDM / TDM / WDM（Wavelength）/ CDM</td>
                <td className="py-3.5 pl-4">OFDMA、DWDM 光纤、统计复用</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  CDMA 解调
                </td>
                <td className="py-3.5 px-4">用暗号抵消噪音</td>
                <td className="py-3.5 px-4">规格化内积：+1→1、−1→0、0→静默</td>
                <td className="py-3.5 pl-4">GPS/北斗 Gold 码扩频、3G 功率控制</td>
              </tr>
            </tbody>
          </table>
        </div>

        <GlossaryCard terms={GLOSSARY_2_10} />

        <article className="notebook-paper border border-slate-300/90 dark:border-slate-700 rounded-xl px-6 sm:px-8 py-7 text-slate-800 dark:text-slate-200 space-y-4">
          <div className="flex items-baseline justify-between gap-2 border-b border-slate-300/80 dark:border-slate-700 pb-2">
            <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              2.10 物理层与码分复用 · 简洁手写笔记
            </h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              口诀：频 · 时 · 波 · 码
            </span>
          </div>

          <div className="space-y-3 text-[15px] leading-[32px]">
            <p>
              <strong>1. 物理层核心任务：</strong>定义四大接口特性（
              <strong className="underline decoration-sky-500/60 underline-offset-4">
                机械、电气、功能、过程
              </strong>
              ），透明传输比特流，屏蔽硬件差异。
            </p>
            <p>
              <strong>2. 复用技术目的与英文：</strong>提高利用率、降成本；
              <span className="font-mono">FDM</span>（Frequency）、
              <span className="font-mono">TDM</span>（Time）、
              <span className="font-mono">WDM</span>（<strong>Wavelength</strong>）、
              <span className="font-mono">CDM</span>（Code）。
            </p>
            <p>
              <strong>3. CDMA 内积判别：</strong>收到序列 <span className="font-mono">S</span> 与某站码片做内积 ÷ 码片长度 m：
              <span className="font-mono text-emerald-800 dark:text-emerald-400 font-semibold">+1</span> 发 1，
              <span className="font-mono text-rose-800 dark:text-rose-400 font-semibold">−1</span> 发 0，
              <span className="font-mono text-slate-600 dark:text-slate-400 font-semibold">0</span> 未发送。本题结论：c = +1（选 D）。
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 pt-1">
              口径提示：计算前确保各站码片两两正交（互积为 0、自积 ÷ m = 1）；下一节 2.11 用动态画布对比「频时波码」四兄弟。
            </p>
          </div>
        </article>
      </section>
    </div>
  );
}
