import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Printer,
  XCircle,
} from 'lucide-react';
import { AppRoute } from '../../data/assignments';
import { TopologyLab } from '../../components/datalink/TopologyLab';
import { smoothScrollToElement } from '../../utils/smoothScroll';
import { GlossaryCard } from '../../components/GlossaryCard';
import { GLOSSARY_3_8 } from '../../data/glossary';

export type Sec310TargetTab = 'why2tau' | 'mechanisms';

interface Sec3_8_TopologyPageProps {
  onBackToHub: () => void;
  onNavigate?: (route: AppRoute) => void;
  onJumpTo310?: (tab?: Sec310TargetTab) => void;
}

interface McqQuestion {
  id: 'q2';
  num: string;
  stem: string;
  options: { key: string; label: string; correct?: boolean }[];
  correctKey: string;
  correctExplain: string;
  wrongHint: string;
}

const MCQ_QUESTIONS: McqQuestion[] = [
  {
    id: 'q2',
    num: '单选题 2',
    stem: '在计算机网络中，所有的计算机均连接到一条通信传输线路上，在线路两端连有防止信号反射的装置。这种连接结构被称为（　）。',
    options: [
      { key: 'A', label: '总线结构', correct: true },
      { key: 'B', label: '环型结构' },
      { key: 'C', label: '星型结构' },
      { key: 'D', label: '网状结构' },
    ],
    correctKey: 'A',
    correctExplain:
      '“共用一条主干通信线”+“两端装端接器 / 终端电阻（Terminator）防信号反射”，就是总线结构（Bus Topology）的标志特征。',
    wrongHint:
      '环型是闭环没有末端，星型汇集到中心交换机，网状有多条冗余链路；两端装防反射电阻的是 A（总线结构）。',
  },
];

const BLANK_DEFAULTS = ['总线型', '环型', '星型', '网状'];

const ALL_ANSWERS_CONCISE = `3.8 局域网的数据链路层 · 初出茅庐（速查）
1.【单选】B（2 倍）—— 与 3.10 勤学苦练第 2 题重复，详版见 3.10。
2.【单选】A（总线结构）—— 共用一条主干线，两端接端接器/终端电阻防反射。
3.【单选】A（争用带宽）—— 与 3.10 勤学苦练第 1 题重复，详版见 3.10。
4.【填空】总线型、环型、星型、网状（也可写：总线结构 / 环型结构 / 星型结构 / 网状结构）。`;

const ALL_ANSWERS_FULL = `3.8 局域网的数据链路层 · 初出茅庐（本页独有 2 题精讲）

2.【单选】答案：A（总线结构）
   解析：题干两大关键词“所有计算机连到一条通信传输线路上”+“两端连有防止信号反射的装置（端接器/终端电阻 Terminator）”，对应总线结构。环型无末端，星型连中心交换机，网状有多路径冗余。

4.【填空】答案：总线型、环型、星型、网状
   解析：与第 2 题选项口径一致，局域网四种典型拓扑结构为总线型（Bus）、环型（Ring）、星型（Star）与网状（Mesh）。（注：部分教材也会单独提到树型 Tree，但本套题库填写这四种。）

※ 第 1 题（B. 2 倍）与第 3 题（A. 争用带宽）同 3.10 勤学苦练完全重复，完整动画与解析已统一放在 3.10 CSMA/CD 协议页。`;

function MiniBusSvg() {
  return (
    <svg viewBox="0 0 180 76" className="w-full h-16 text-slate-800 dark:text-slate-200">
      <line x1="16" y1="38" x2="164" y2="38" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
      <rect x="8" y="30" width="8" height="16" rx="1.5" className="fill-emerald-600 dark:fill-emerald-500" />
      <rect x="164" y="30" width="8" height="16" rx="1.5" className="fill-emerald-600 dark:fill-emerald-500" />
      {[
        { x: 42, y: 16 },
        { x: 74, y: 60 },
        { x: 106, y: 16 },
        { x: 138, y: 60 },
      ].map((n, i) => (
        <g key={i}>
          <line x1={n.x} y1="38" x2={n.x} y2={n.y < 38 ? n.y + 8 : n.y - 8} stroke="currentColor" strokeWidth="1.5" />
          <circle cx={n.x} cy="38" r="2.2" fill="currentColor" />
          <rect
            x={n.x - 10}
            y={n.y - 7}
            width="20"
            height="14"
            rx="3"
            className="fill-white dark:fill-slate-900 stroke-slate-700 dark:stroke-slate-300"
            strokeWidth="1.5"
          />
        </g>
      ))}
      <text x="12" y="57" textAnchor="middle" className="text-[7px] font-sans fill-emerald-700 dark:fill-emerald-400">
        终端
      </text>
      <text x="168" y="57" textAnchor="middle" className="text-[7px] font-sans fill-emerald-700 dark:fill-emerald-400">
        终端
      </text>
    </svg>
  );
}

function MiniRingSvg() {
  const cx = 90;
  const cy = 38;
  const r = 24;
  const pts = [0, 1, 2, 3, 4].map((i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
  });
  return (
    <svg viewBox="0 0 180 76" className="w-full h-16 text-slate-800 dark:text-slate-200">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M 90 10 L 94 14 L 90 18" fill="none" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.6" />
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r="6"
          className="fill-white dark:fill-slate-900 stroke-slate-700 dark:stroke-slate-300"
          strokeWidth="1.5"
        />
      ))}
      <text x={cx} y={cy + 3} textAnchor="middle" className="text-[7px] font-sans fill-slate-500 dark:fill-slate-400">
        闭环
      </text>
    </svg>
  );
}

function MiniStarSvg() {
  const cx = 90;
  const cy = 38;
  const leaves = [
    { x: 46, y: 16 },
    { x: 134, y: 16 },
    { x: 46, y: 60 },
    { x: 134, y: 60 },
  ];
  return (
    <svg viewBox="0 0 180 76" className="w-full h-16 text-slate-800 dark:text-slate-200">
      {leaves.map((l, i) => (
        <line key={i} x1={cx} y1={cy} x2={l.x} y2={l.y} stroke="currentColor" strokeWidth="1.8" />
      ))}
      <rect x={cx - 16} y={cy - 9} width="32" height="18" rx="4" className="fill-slate-800 dark:fill-slate-200" />
      <text x={cx} y={cy + 2.5} textAnchor="middle" className="text-[7px] font-sans fill-white dark:fill-slate-900 font-bold">
        交换机
      </text>
      {leaves.map((l, i) => (
        <rect
          key={i}
          x={l.x - 10}
          y={l.y - 7}
          width="20"
          height="14"
          rx="3"
          className="fill-white dark:fill-slate-900 stroke-slate-700 dark:stroke-slate-300"
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}

function MiniMeshSvg() {
  const pts = [
    { x: 52, y: 16 },
    { x: 128, y: 16 },
    { x: 52, y: 60 },
    { x: 128, y: 60 },
    { x: 90, y: 38 },
  ];
  const edges: [number, number][] = [
    [0, 1], [0, 2], [0, 3], [0, 4],
    [1, 2], [1, 3], [1, 4],
    [2, 3], [2, 4], [3, 4],
  ];
  return (
    <svg viewBox="0 0 180 76" className="w-full h-16 text-slate-800 dark:text-slate-200">
      {edges.map(([a, b], i) => (
        <line
          key={i}
          x1={pts[a].x}
          y1={pts[a].y}
          x2={pts[b].x}
          y2={pts[b].y}
          stroke="currentColor"
          strokeWidth="1.15"
          className="opacity-65"
        />
      ))}
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r="5.5"
          className="fill-white dark:fill-slate-900 stroke-sky-600 dark:stroke-sky-400"
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}

export function Sec3_8_TopologyPage({
  onBackToHub,
  onNavigate,
  onJumpTo310,
}: Sec3_8_TopologyPageProps) {
  const [showAnalogy, setShowAnalogy] = useState(false);
  const [pickedMap, setPickedMap] = useState<Record<string, string>>({
    q2: 'A',
  });
  const [showBlankAns, setShowBlankAns] = useState(true);
  const [answerMode, setAnswerMode] = useState<'concise' | 'full'>('concise');
  const [copied, setCopied] = useState(false);

  const jumpTo310 = (tab: Sec310TargetTab) => {
    if (onJumpTo310) {
      onJumpTo310(tab);
      return;
    }
    onNavigate?.(AppRoute.CH03_3_10);
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) smoothScrollToElement(el, 84);
  };

  const handleCopy = async () => {
    const text = answerMode === 'concise' ? ALL_ANSWERS_CONCISE : ALL_ANSWERS_FULL;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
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
          <span>返回首页</span>
        </button>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>第 3 章 · 数据链路层</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-slate-700 dark:text-slate-300">
            3.8 局域网的数据链路层
          </span>
          <span aria-hidden="true">·</span>
          <span>初出茅庐 · 独有单选 2 + 填空 4（1、3 题见 3.10）</span>
        </div>

        <h1
          className="text-3xl sm:text-[2.1rem] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
          style={{ textWrap: 'balance' }}
        >
          局域网的数据链路层（四大拓扑图解）
        </h1>

        <p className="max-w-3xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
          本页精讲 3.8 独有的两题：
          <strong className="font-mono text-emerald-700 dark:text-emerald-400">
            2.A（总线结构）
          </strong>
          {' · '}
          <strong className="text-emerald-700 dark:text-emerald-400">
            4. 总线型、环型、星型、网状
          </strong>
          。与 3.10 完全重复的第 1、3 题不在此冗余展开，下方留有答案速查与直达 3.10 的跳转入口。
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {[
            { id: 'exam', label: '01 想应试看这里' },
            { id: 'industry', label: '02 想学真实工业看这里' },
            { id: 'notes', label: '03 总结与手抄笔记' },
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
            <span>纯小白用「班里拉线传纸条」10 秒记四种结构</span>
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
              className={`mt-1 p-5 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800/80 rounded-xl grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                showAnalogy ? 'translate-y-0' : '-translate-y-1.5'
              }`}
            >
              <div className="space-y-1">
                <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">总线结构</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">共用一根晾衣绳</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  全班挂在一根绳上传话，绳子两头要塞<strong>消音海绵</strong>（终端电阻），防止喊声撞到尽头弹回来。
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-amber-700 dark:text-amber-400">环型结构</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">围成一圈击鼓传花</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  首尾相连没有尽头，按顺时针逐个接力；但如果有一个人走开了，整圈传花就卡住。
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-sky-700 dark:text-sky-400">星型结构</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">都拉线给中间班长</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  谁的线断了只影响他自己，班里其他人照常聊；唯独班长（交换机）请假，全班哑火。
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-indigo-700 dark:text-indigo-400">网状结构</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">同学间互相拉专线</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  条条大路通罗马，断一条立马绕路走，最稳但绳子多到满屋子都是。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Block 01: All 4 Questions + Interactive 4-Topology Lab */}
      <section id="exam" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">01 · 独有 2 题自测 + 重复题直达 3.10</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想应试看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            与 3.10 重复的第 1、3 题统一归并到 3.10 精讲
          </p>
        </div>

        {/* Deduplicated Cross-Navigation to 3.10 for Q1 & Q3 */}
        <div className="bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/80 rounded-xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              另外 2 道 CSMA/CD 题目已合并至「3.10 CSMA/CD 协议」（避免重复）
            </p>
            <span className="font-mono text-[11px] text-sky-700 dark:text-sky-400">
              速查：1.B（2 倍） · 3.A（争用带宽）
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            <button
              type="button"
              onClick={() => jumpTo310('why2tau')}
              className="group flex items-center justify-between gap-3 p-3.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/90 hover:border-sky-400 dark:hover:border-sky-500 text-left transition-colors"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="text-slate-500 dark:text-slate-400">初出茅庐 · 单选 1</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">B. 2 倍</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 truncate">
                  同 3.10 第 2 题：帧传输时延至少等于传播时延的 2 倍（2τ 动画）
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 transition-transform group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={() => jumpTo310('mechanisms')}
              className="group flex items-center justify-between gap-3 p-3.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/90 hover:border-sky-400 dark:hover:border-sky-500 text-left transition-colors"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="text-slate-500 dark:text-slate-400">初出茅庐 · 单选 3</span>
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">A. 争用带宽</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 truncate">
                  同 3.10 第 1 题：争用 / 预约 / 循环 / 优先级四种协议例子
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        {/* Unique Questions Panel (Q2 & Q4) */}
        <div className="space-y-4">
          {MCQ_QUESTIONS.map((q) => {
            const picked = pickedMap[q.id];
            const isCorrect = picked === q.correctKey;
            return (
              <div
                key={q.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-sky-700 dark:text-sky-400">
                    初出茅庐 · {q.num}（本页独有）
                  </span>
                </div>

                <p className="text-[15px] font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                  {q.stem}
                </p>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {q.options.map((opt) => {
                    const active = picked === opt.key;
                    const style = active
                      ? opt.correct
                        ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/45 text-emerald-900 dark:text-emerald-200'
                        : 'border-rose-400 bg-rose-50/80 dark:bg-rose-950/45 text-rose-900 dark:text-rose-200'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500';
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setPickedMap((prev) => ({ ...prev, [q.id]: opt.key }))}
                        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left text-sm transition-colors ${style}`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="w-6 h-6 rounded-full border border-current/30 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                            {opt.key}
                          </span>
                          <span className="font-medium truncate">{opt.label}</span>
                        </span>
                        {active &&
                          (opt.correct ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                          ))}
                      </button>
                    );
                  })}
                </div>

                {picked && (
                  <div
                    className={`p-3 rounded-lg border text-xs sm:text-sm leading-relaxed ${
                      isCorrect
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                        : 'bg-rose-50/60 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                    }`}
                  >
                    <strong>{isCorrect ? '回答正确！' : '再想一想：'}</strong>
                    {isCorrect ? q.correctExplain : q.wrongHint}
                  </div>
                )}
              </div>
            );
          })}

          {/* Question 4: Fill-in-the-Blank Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-medium text-sky-700 dark:text-sky-400">
                初出茅庐 · 填空题 4
              </span>
              <button
                type="button"
                onClick={() => setShowBlankAns((v) => !v)}
                className="text-xs font-medium text-slate-600 dark:text-slate-300 px-3 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:border-slate-400 transition-colors"
              >
                {showBlankAns ? '隐藏答案（背诵自测）' : '显示答案'}
              </button>
            </div>

            <p className="text-[15px] font-medium leading-relaxed text-slate-900 dark:text-slate-100">
              局域网使用的四种典型拓扑结构是（　）、（　）、（　）和（　）。
            </p>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {BLANK_DEFAULTS.map((ans, idx) => (
                <div
                  key={ans}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
                >
                  <span className="font-mono text-slate-400">第 {idx + 1} 空</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    {showBlankAns ? ans : '？'}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              口径提醒：与第 2 题选项严格一致，填 <strong>总线型、环型、星型、网状</strong>（写成“总线结构/环型结构/星型结构/网状结构”同义）；少数教材另列“树型（Tree）”，以本套课程选项为准。
            </p>
          </div>

          {/* Copyable All-4-Questions Answer Box */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
                <button
                  type="button"
                  onClick={() => setAnswerMode('concise')}
                  className={`px-3 py-1 rounded-md font-medium transition-colors ${
                    answerMode === 'concise'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  4 题速查版
                </button>
                <button
                  type="button"
                  onClick={() => setAnswerMode('full')}
                  className={`px-3 py-1 rounded-md font-medium transition-colors ${
                    answerMode === 'full'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  本页 2 题解析
                </button>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-white transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? '已复制 4 题' : '一键复制全部答案'}</span>
              </button>
            </div>
            <pre className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-xs leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans">
              {answerMode === 'concise' ? ALL_ANSWERS_CONCISE : ALL_ANSWERS_FULL}
            </pre>
          </div>
        </div>

        {/* Interactive 4-Topology Diagram Lab */}
        <TopologyLab />
      </section>

      {/* Block 02: Real Industrial Topology Choices */}
      <section id="industry" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">02 · 今天的真实网络还用总线和争用吗？</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想学真实工业看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            物理布线与逻辑工作方式常常不是同一种拓扑
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-sky-700 dark:text-sky-400">宿舍 / 教室 / 公司局域网</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              物理星型 + 交换式以太网
            </p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              早期同轴电缆总线早已淘汰；现在每台电脑用双绞线单独连交换机，既方便排障又能跑满全双工千兆/万兆。如果中间插的是老式集线器（Hub），则属于「物理星型、逻辑总线」。
            </p>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">总线结构的现代活化石</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              汽车 CAN 总线（120 Ω 终端电阻）
            </p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              第 2 题说的「两端防反射电阻」今天依然天天在用！新能源汽车的刹车、雷达、电池管理系统挂在同一对双绞总线上，两端必须焊上两个 <strong>120 Ω 终端电阻</strong>消除高频反射。
            </p>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-indigo-700 dark:text-indigo-400">骨干网与数据中心</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              双环保护 + 叶脊网状（Spine-Leaf）
            </p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              城域光缆常用<strong>双环自愈</strong>（断一处立刻反向绕行）；云厂商机房与互联网骨干路由器则采用部分网状/叶脊拓扑，兼顾低延迟与抗单点故障。
            </p>
          </div>
        </div>
      </section>

      {/* Block 03: Comparison Matrix + Glossary + Printable Handwritten Copy Note */}
      <section id="notes" className="scroll-mt-24 space-y-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-end justify-between gap-4 no-print">
          <div>
            <p className="font-mono text-xs text-slate-400">03 · 四种拓扑总表与手抄稿</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              总结与手抄笔记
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
                <th className="py-3.5 pr-4">拓扑结构</th>
                <th className="py-3.5 px-4">连接方式（抓关键词）</th>
                <th className="py-3.5 px-4">抗单点故障</th>
                <th className="py-3.5 px-4">布线成本</th>
                <th className="py-3.5 pl-4">代表 / 现状</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr className="bg-emerald-50/40 dark:bg-emerald-950/20">
                <td className="py-3.5 pr-4 font-semibold text-emerald-800 dark:text-emerald-300 whitespace-nowrap">
                  总线结构（第 2 题 A）
                </td>
                <td className="py-3.5 px-4">共用一条主干 + 两端端接器防反射</td>
                <td className="py-3.5 px-4">差（主干断全瘫）</td>
                <td className="py-3.5 px-4">最低</td>
                <td className="py-3.5 pl-4">早期同轴以太网、汽车 CAN 总线</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  环型结构
                </td>
                <td className="py-3.5 px-4">首尾相连闭合环，单向令牌接力</td>
                <td className="py-3.5 px-4">单环差（双环强）</td>
                <td className="py-3.5 px-4">较低</td>
                <td className="py-3.5 pl-4">令牌环 802.5、FDDI 双环城域网</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  星型结构
                </td>
                <td className="py-3.5 px-4">各节点独立连线到中心交换机</td>
                <td className="py-3.5 px-4">单线强（中心怕挂）</td>
                <td className="py-3.5 px-4">中等</td>
                <td className="py-3.5 pl-4">现代宿舍/公司局域网主流</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  网状结构
                </td>
                <td className="py-3.5 px-4 font-mono text-xs">多路径互连，全网 n(n−1)/2 线</td>
                <td className="py-3.5 px-4">最强（自动绕行）</td>
                <td className="py-3.5 px-4">最高</td>
                <td className="py-3.5 pl-4">互联网骨干、叶脊数据中心</td>
              </tr>
            </tbody>
          </table>
        </div>

        <GlossaryCard terms={GLOSSARY_3_8} />

        {/* Printable Handwritten-style Copy Note with all 4 answers + 4 inline mini SVGs */}
        <article className="notebook-paper border border-slate-300/90 dark:border-slate-700 rounded-xl px-6 sm:px-8 py-7 text-slate-800 dark:text-slate-200 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-300/80 dark:border-slate-700 pb-2">
            <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              3.8 局域网的数据链路层 · 手抄笔记
            </h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              2.A 总线 · 4.总线/环/星/网（1.B/3.A 见 3.10）
            </span>
          </div>

          <div className="space-y-3 text-[15px] leading-[30px]">
            <p>
              <strong>① 单选 2（防信号反射）：</strong>所有计算机连到<strong>同一条传输线路</strong> + 两端装<strong>端接器/终端电阻</strong>（<span className="font-mono text-xs">Terminator</span>）→ 选{' '}
              <strong className="font-mono text-emerald-800 dark:text-emerald-400">A. 总线结构</strong>。
            </p>
            <p>
              <strong>② 填空 4（四种典型拓扑结构）：</strong>
              <strong className="underline decoration-emerald-500/70 underline-offset-4">
                总线型、环型、星型、网状
              </strong>
              （照着下面 4 张简笔画记 10 秒搞定）：
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-1">
              <div className="p-3 bg-white/85 dark:bg-slate-900/75 border border-slate-300/80 dark:border-slate-700 rounded-lg space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-emerald-800 dark:text-emerald-400">总线型 ★</span>
                  <span className="font-mono text-[10px] text-slate-400">Bus</span>
                </div>
                <MiniBusSvg />
                <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                  共用主干 + 两端电阻防反射；省线但主干断全瘫。
                </p>
              </div>

              <div className="p-3 bg-white/85 dark:bg-slate-900/75 border border-slate-300/80 dark:border-slate-700 rounded-lg space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-900 dark:text-slate-100">环型</span>
                  <span className="font-mono text-[10px] text-slate-400">Ring</span>
                </div>
                <MiniRingSvg />
                <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                  首尾闭环单向接力；无末端不反射，单环怕断点。
                </p>
              </div>

              <div className="p-3 bg-white/85 dark:bg-slate-900/75 border border-slate-300/80 dark:border-slate-700 rounded-lg space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-900 dark:text-slate-100">星型</span>
                  <span className="font-mono text-[10px] text-slate-400">Star</span>
                </div>
                <MiniStarSvg />
                <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                  现代局域网主流；断一根无妨，怕中心交换机坏。
                </p>
              </div>

              <div className="p-3 bg-white/85 dark:bg-slate-900/75 border border-slate-300/80 dark:border-slate-700 rounded-lg space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-900 dark:text-slate-100">网状</span>
                  <span className="font-mono text-[10px] text-slate-400">Mesh</span>
                </div>
                <MiniMeshSvg />
                <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                  全网需 n(n−1)/2 条线；绕行抗毁最强但最贵。
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              口诀：「总线两端防反射，环型闭环传令牌，星型中心好排障，网状多路最抗毁。」（注：初出茅庐第 1 题 <strong>B. 2 倍</strong>、第 3 题 <strong>A. 争用带宽</strong> 已合并至 3.10 笔记。）
            </p>
          </div>
        </article>

        {(onNavigate || onJumpTo310) && (
          <div className="flex justify-end no-print">
            <button
              type="button"
              onClick={() => jumpTo310('why2tau')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 transition-colors"
            >
              <span>去看下一节：3.10 CSMA/CD 协议（含 3.8 第 1、3 题详版）</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
