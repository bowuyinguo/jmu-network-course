import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { calculateCrc, computeMod2Division, flipBitAt } from '../../utils/crc';
import { CH03_3_6_CONCISE_ANSWER, CH03_3_6_FULL_ANSWER } from '../../data/assignments';
import { CrcLongDivisionGrid } from './CrcLongDivisionGrid';
import { CrcSwitchMoldLab } from './CrcSwitchMoldLab';

const PRESETS = [
  { id: 'hw', label: '本题：11001010 ÷ 1011', data: '11001010', gen: '1011' },
  { id: 'tb1', label: '教材例题：101001 ÷ 1101', data: '101001', gen: '1101' },
  { id: 'tb2', label: '练习：11010110 ÷ 10011', data: '11010110', gen: '10011' },
];

type LabTab = 'mold' | 'derive' | 'verify' | 'reliable';

const POLY_TERMS_X3 = [
  { deg: 3, label: 'x³', bit: '1', note: '题里有 X³ → 填 1' },
  { deg: 2, label: 'x²', bit: '0', note: '题里缺 X² → 必须补 0！' },
  { deg: 1, label: 'x¹', bit: '1', note: '题里有 X → 填 1' },
  { deg: 0, label: 'x⁰', bit: '1', note: '题里有常数 1 → 填 1' },
];

const RELIABILITY_ISSUES = [
  {
    id: 'loss',
    title: '帧丢失（CRC 发现错直接扔）',
    badge: '缺包',
    sent: ['帧 1', '帧 2 (误码)', '帧 3'],
    received: ['帧 1', '— 已丢弃 —', '帧 3'],
    reason: 'CRC 算到帧 2 余数 ≠ 0 就默默丢掉。如果不重传，收方永远少了第 2 帧。',
  },
  {
    id: 'dup',
    title: '帧重复（确认丢失引发重发）',
    badge: '重包',
    sent: ['帧 1', '帧 2', '帧 2 (重发)'],
    received: ['帧 1', '帧 2 ✓', '帧 2 ✓'],
    reason: '两份帧 2 都没有比特错误，CRC 两次都算出 000 照收不误。需要序号去重。',
  },
  {
    id: 'order',
    title: '帧失序（后发先至）',
    badge: '乱序',
    sent: ['帧 1', '帧 2', '帧 3'],
    received: ['帧 1 ✓', '帧 3 ✓', '帧 2 ✓'],
    reason: '每帧自身校验都通过，CRC 根本看不出顺序颠倒。需要序号重组。',
  },
] as const;

export function CrcProblemLab() {
  const [tab, setTab] = useState<LabTab>('mold');
  const [dataInput, setDataInput] = useState('11001010');
  const [genInput, setGenInput] = useState('1011');

  // Step-by-step animation cursor for mod-2 division
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  // Receiver bit-flip simulator
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);

  // Reliable vs error-free interactive selector
  const [issueIdx, setIssueIdx] = useState<number>(0);

  // Answer copy controls
  const [answerMode, setAnswerMode] = useState<'concise' | 'full'>('full');
  const [copied, setCopied] = useState(false);
  const [showPolyHelp, setShowPolyHelp] = useState(true);
  const [stepView, setStepView] = useState<'grid' | 'table'>('grid');

  const calc = useMemo(() => calculateCrc(dataInput, genInput), [dataInput, genInput]);
  const totalSteps = calc.steps.length;
  const activeStep = Math.min(stepIdx, Math.max(0, totalSteps - 1));
  const curStep = calc.steps[activeStep];
  const r = calc.generator.length - 1;

  // Compute quotient up to activeStep
  const quotientSoFar = calc.steps
    .slice(0, activeStep + 1)
    .map((s) => s.quotientBit)
    .join('');

  const fullQuotient = calc.steps.map((s) => s.quotientBit).join('');

  useEffect(() => {
    if (tab !== 'derive' || !isPlaying || totalSteps <= 1) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % totalSteps);
    }, 920);
    return () => window.clearInterval(timer);
  }, [tab, isPlaying, totalSteps]);

  // Receiver verification
  const receivedBits = useMemo(() => {
    let bits = calc.transmitted;
    flippedIndices.forEach((idx) => {
      if (idx < bits.length) bits = flipBitAt(bits, idx);
    });
    return bits;
  }, [calc.transmitted, flippedIndices]);

  const rxCheck = useMemo(
    () => computeMod2Division(receivedBits, calc.generator),
    [receivedBits, calc.generator],
  );
  const isRxOk = /^0+$/.test(rxCheck.remainder);

  const handleCopy = async () => {
    const text = answerMode === 'concise' ? CH03_3_6_CONCISE_ANSWER : CH03_3_6_FULL_ANSWER;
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
    window.setTimeout(() => setCopied(false), 1600);
  };

  const applyPreset = (data: string, gen: string) => {
    setDataInput(data);
    setGenInput(gen);
    setStepIdx(0);
    setFlippedIndices([]);
    setIsPlaying(true);
  };

  const currentIssue = RELIABILITY_ISSUES[issueIdx];
  const isDefaultHw = calc.dataBits === '11001010' && calc.generator === '1011';

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {/* Top bar: Presets + Tabs */}
        <div className="px-5 sm:px-6 pt-5 border-b border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {PRESETS.map((p) => {
                const active = calc.dataBits === p.data && calc.generator === p.gen;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p.data, p.gen)}
                    className={`px-3 py-1.5 text-xs font-mono font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <span>M</span>
                <input
                  type="text"
                  maxLength={10}
                  value={dataInput}
                  onChange={(e) => {
                    setDataInput(e.target.value.replace(/[^01]/g, ''));
                    setStepIdx(0);
                    setFlippedIndices([]);
                  }}
                  aria-label="自定义待发送数据二进制"
                  className="w-28 px-2.5 py-1.5 font-mono text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                />
              </label>
              <label className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <span>P</span>
                <input
                  type="text"
                  maxLength={6}
                  value={genInput}
                  onChange={(e) => {
                    setGenInput(e.target.value.replace(/[^01]/g, ''));
                    setStepIdx(0);
                    setFlippedIndices([]);
                  }}
                  aria-label="自定义生成多项式除数二进制"
                  className="w-20 px-2.5 py-1.5 font-mono text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 sm:gap-7">
            {(
              [
                { id: 'mold', label: '01 开关模具直觉', sub: '10 秒懂模 2 异或' },
                { id: 'derive', label: '02 模 2 长除法竖式', sub: '对齐网格算出 100' },
                { id: 'verify', label: '03 接收端翻转误码', sub: '点任意比特看余数' },
                { id: 'reliable', label: '04 无差错 ≠ 可靠传输', sub: '丢包 / 重复 / 失序' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`pb-3 text-left border-b-2 transition-colors whitespace-nowrap ${
                  tab === t.id
                    ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <div className="text-sm font-semibold">{t.label}</div>
                <div className="text-[11px] font-mono text-slate-400 mt-0.5">{t.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* TAB 01: Switch & Sliding Mold Intuition Lab */}
        {tab === 'mold' && (
          <div className="p-5 sm:p-6">
            <CrcSwitchMoldLab calc={calc} />
          </div>
        )}

        {/* TAB 02: Polynomial Mapper + Animated Mod-2 Long Division */}
        {tab === 'derive' && (
          <div className="p-5 sm:p-6 space-y-6">
            {/* Step 0: Polynomial -> Binary (collapsible for default hw) */}
            {isDefaultHw && (
              <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-3">
                <button
                  type="button"
                  onClick={() => setShowPolyHelp((v) => !v)}
                  className="w-full flex items-center justify-between gap-2 text-left"
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    第 0 步（最易踩坑）：多项式 <span className="font-mono">P(x) = x³ + x + 1</span> 怎么变成除数{' '}
                    <span className="font-mono text-sky-700 dark:text-sky-400">1011</span>？
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                      showPolyHelp ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <div
                  aria-hidden={!showPolyHelp}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    showPolyHelp ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="pt-1 grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {POLY_TERMS_X3.map((term) => {
                        const isMissing = term.bit === '0';
                        return (
                          <div
                            key={term.deg}
                            className={`p-3 rounded-lg border text-center space-y-1 ${
                              isMissing
                                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                              {term.label} 系数
                            </div>
                            <div
                              className={`font-mono text-xl font-bold tabular-nums ${
                                isMissing
                                  ? 'text-amber-700 dark:text-amber-400'
                                  : 'text-sky-700 dark:text-sky-400'
                              }`}
                            >
                              {term.bit}
                            </div>
                            <div className="text-[11px] text-slate-600 dark:text-slate-400">
                              {term.note}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Playback Controls + Result Chips */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums">
                <span className="text-slate-500 dark:text-slate-400">
                  补 <strong className="text-slate-900 dark:text-slate-100">{r}</strong> 个 0 →{' '}
                  <strong className="text-slate-900 dark:text-slate-100">{calc.dataBits}</strong>
                  <strong className="text-amber-600 dark:text-amber-400">{'0'.repeat(r)}</strong>
                </span>
                <span className="text-slate-300 dark:text-slate-700">|</span>
                <span className="text-slate-500 dark:text-slate-400">
                  余数 FCS ={' '}
                  <strong className="text-emerald-700 dark:text-emerald-400 text-sm">
                    {calc.fcs}
                  </strong>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((p) => (p + totalSteps - 1) % totalSteps);
                  }}
                  aria-label="上一步"
                  className="p-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-md hover:bg-slate-800 dark:hover:bg-white whitespace-nowrap"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? '暂停推演' : '自动推演'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((p) => (p + 1) % totalSteps);
                  }}
                  aria-label="下一步"
                  className="p-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStepIdx(0);
                    setIsPlaying(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>从头</span>
                </button>
              </div>
            </div>

            {/* Stacked View: Compact Single-Step XOR Zoom + Full-Width Aligned Long Division Grid */}
            <div className="space-y-5">
              {/* Top: Animated single-step XOR zoom card */}
              <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    第 {activeStep + 1} / {totalSteps} 步 · 当前异或窗口放大
                  </span>
                  <div className="flex items-center gap-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    <span>
                      已得商：<strong className="text-sky-700 dark:text-sky-400">{quotientSoFar}</strong>
                      <span className="text-slate-300 dark:text-slate-600">
                        {'·'.repeat(Math.max(0, totalSteps - activeStep - 1))}
                      </span>
                    </span>
                    <span className="text-sky-700 dark:text-sky-400 font-semibold">
                      本步商位 = {curStep?.quotientBit}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-center">
                  {/* Sliding dividend window strip */}
                  <div className="lg:col-span-6 space-y-2">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      滑动窗口（当前在第 {(curStep?.position ?? 0) + 1}–{(curStep?.position ?? 0) + calc.generator.length} 位）
                    </p>
                    <div className="overflow-x-auto pb-1">
                      <div className="inline-flex items-center gap-1 font-mono text-xs tabular-nums">
                        {calc.paddedData.split('').map((b, i) => {
                          const inWindow =
                            i >= (curStep?.position ?? 0) &&
                            i < (curStep?.position ?? 0) + calc.generator.length;
                          const isPad = i >= calc.dataBits.length;
                          return (
                            <div
                              key={i}
                              className={`w-7 h-8 rounded flex items-center justify-center border font-semibold transition-all duration-250 ${
                                inWindow
                                  ? 'bg-sky-600 text-white border-sky-600 -translate-y-0.5 shadow-sm'
                                  : isPad
                                    ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                                    : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              {b}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Big XOR Calculation */}
                  {curStep && (
                    <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-2 font-mono tabular-nums">
                      <div className="grid gap-1 text-center text-base font-bold tracking-widest">
                        <div className="grid grid-cols-[44px_1fr] items-center">
                          <span className="text-[11px] font-sans font-normal text-slate-400 text-left">
                            窗口
                          </span>
                          <div className="flex justify-center gap-3 text-slate-900 dark:text-slate-100">
                            {curStep.windowBits.split('').map((b, i) => (
                              <span key={i} className="w-7">{b}</span>
                            ))}
                          </div>
                        </div>
                        <div className="grid grid-cols-[44px_1fr] items-center">
                          <span className="text-[11px] font-sans font-normal text-slate-400 text-left">
                            XOR
                          </span>
                          <div className="flex justify-center gap-3 text-sky-700 dark:text-sky-400 border-b border-slate-300 dark:border-slate-600 pb-1">
                            {curStep.xorBits.split('').map((b, i) => (
                              <span key={i} className="w-7">{b}</span>
                            ))}
                          </div>
                        </div>
                        <div className="grid grid-cols-[44px_1fr] items-center pt-0.5">
                          <span className="text-[11px] font-sans font-normal text-slate-400 text-left">
                            结果
                          </span>
                          <div className="flex justify-center gap-3">
                            {curStep.resultBits.split('').map((b, i) => (
                              <span
                                key={i}
                                className={`w-7 ${
                                  i === 0
                                    ? 'text-slate-300 dark:text-slate-600'
                                    : 'text-emerald-700 dark:text-emerald-400'
                                }`}
                              >
                                {b}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <p className="text-[11px] font-sans text-slate-500 dark:text-slate-400 text-center pt-0.5">
                        规则：<strong>同 0 异 1</strong> · 最终商 Q = <strong className="font-mono">{fullQuotient}</strong>
                        {activeStep === totalSteps - 1
                          ? ` · 余数 FCS = ${calc.fcs}`
                          : ' · 丢弃首位 0 后右移拉下 1 位'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom: Full-width Toggleable Aligned Vertical Grid / Compact Table */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    同步竖式对照（点击任意步骤定位）
                  </span>
                  <div className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-[11px]">
                    <button
                      type="button"
                      onClick={() => setStepView('grid')}
                      className={`px-2 py-0.5 rounded font-medium transition-colors ${
                        stepView === 'grid'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      对齐网格竖式
                    </button>
                    <button
                      type="button"
                      onClick={() => setStepView('table')}
                      className={`px-2 py-0.5 rounded font-medium transition-colors ${
                        stepView === 'table'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      简表
                    </button>
                  </div>
                </div>

                {stepView === 'grid' ? (
                  <CrcLongDivisionGrid
                    calc={calc}
                    variant="lab"
                    activeStep={activeStep}
                    onSelectStep={(idx) => {
                      setIsPlaying(false);
                      setStepIdx(idx);
                    }}
                  />
                ) : (
                  <div className="overflow-x-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-4">
                    <table className="w-full min-w-[380px] text-left font-mono text-xs tabular-nums border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-400">
                          <th className="py-1.5 pr-2">步</th>
                          <th className="py-1.5 px-2">窗口</th>
                          <th className="py-1.5 px-2">商</th>
                          <th className="py-1.5 px-2">异或减数</th>
                          <th className="py-1.5 pl-2">异或后</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {calc.steps.map((st, idx) => {
                          const isCur = idx === activeStep;
                          const isPast = idx < activeStep;
                          return (
                            <tr
                              key={idx}
                              onClick={() => {
                                setIsPlaying(false);
                                setStepIdx(idx);
                              }}
                              className={`cursor-pointer transition-colors ${
                                isCur
                                  ? 'bg-sky-50 dark:bg-sky-950/60 text-slate-900 dark:text-slate-100 font-semibold'
                                  : isPast
                                    ? 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                                    : 'text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                              }`}
                            >
                              <td className="py-2 pr-2">#{idx + 1}</td>
                              <td className="py-2 px-2">{st.windowBits}</td>
                              <td className="py-2 px-2 text-sky-700 dark:text-sky-400 font-bold">
                                {st.quotientBit}
                              </td>
                              <td className="py-2 px-2">{st.xorBits}</td>
                              <td
                                className={`py-2 pl-2 ${
                                  idx === totalSteps - 1
                                    ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                                    : ''
                                }`}
                              >
                                {st.resultBits}
                                {idx === totalSteps - 1 && (
                                  <span className="ml-1.5 font-sans text-[10px]">
                                    (余数 {calc.fcs})
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="bg-slate-900 dark:bg-slate-950 text-white rounded-lg px-4 py-3 font-mono text-xs sm:text-sm tabular-nums flex flex-wrap items-center justify-between gap-2 border border-transparent dark:border-slate-700">
                  <span>
                    发送帧 = {calc.dataBits}
                    <span className="text-emerald-400 font-bold">{calc.fcs}</span>
                  </span>
                  <span className="font-sans text-xs text-emerald-300 font-semibold">
                    应添加余数：{calc.fcs}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 02: Receiver Verification & Error Bit Flip */}
        {tab === 'verify' && (
          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-slate-600 dark:text-slate-300">
                点击下方发送帧的<strong>任意一位比特</strong>模拟信道干扰翻转（0↔1），看看接收端用{' '}
                <span className="font-mono font-semibold">{calc.generator}</span> 除完是否能抓到错：
              </span>
              <button
                type="button"
                onClick={() => setFlippedIndices([])}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>清除干扰</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {receivedBits.split('').map((bit, idx) => {
                const isFcs = idx >= calc.dataBits.length;
                const isFlipped = flippedIndices.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setFlippedIndices((prev) =>
                        prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx],
                      )
                    }
                    className={`w-10 sm:w-11 py-2.5 rounded-lg border text-center transition-all hover:-translate-y-0.5 ${
                      isFlipped
                        ? 'bg-rose-600 border-rose-700 text-white ring-2 ring-rose-300 dark:ring-rose-500/40'
                        : isFcs
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
                          : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <div className="font-mono text-base font-bold tabular-nums">{bit}</div>
                    <div
                      className={`text-[9px] font-mono mt-0.5 ${
                        isFlipped
                          ? 'text-white/90'
                          : isFcs
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-400'
                      }`}
                    >
                      {isFlipped ? '误码' : isFcs ? 'FCS' : `M${idx + 1}`}
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              className={`p-4 rounded-xl border flex items-start gap-3 text-sm ${
                isRxOk
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-rose-50/70 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
              }`}
            >
              {isRxOk ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <p className="font-semibold">
                  {isRxOk
                    ? `余数 R = ${rxCheck.remainder}（全 0）→ 判定无比特差错，接收该帧！`
                    : `余数 R = ${rxCheck.remainder}（≠ 0）→ 检测到传输差错，直接丢弃该帧！`}
                </p>
                <p className="font-mono text-xs tabular-nums opacity-90">
                  {receivedBits} ÷ {calc.generator} → 余数 {rxCheck.remainder}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 03: Why Error-free != Reliable Transmission */}
        {tab === 'reliable' && (
          <div className="p-5 sm:p-6 space-y-5">
            <div className="p-4 bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-sm leading-relaxed text-rose-900 dark:text-rose-200">
              <strong>第二问标准结论：不是！</strong>采用了 CRC 校验只能实现
              <strong className="underline decoration-rose-400 underline-offset-4">
                「无比特差错接收」
              </strong>
              ，不能把数据链路层变成「可靠传输」。点下面 3 个反例看 CRC 管不到什么：
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {RELIABILITY_ISSUES.map((item, idx) => {
                const active = idx === issueIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIssueIdx(idx)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      active
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                        : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <div className="font-mono text-[10px] opacity-70">{item.badge}</div>
                    <div className="text-xs font-semibold mt-0.5">{item.title}</div>
                  </button>
                );
              })}
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">发送端发出</p>
                  <div className="flex flex-wrap gap-2">
                    {currentIssue.sent.map((pkt, i) => (
                      <div
                        key={i}
                        className="px-3.5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200"
                      >
                        {pkt}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">接收端结果</p>
                  <div className="flex flex-wrap gap-2">
                    {currentIssue.received.map((pkt, i) => (
                      <div
                        key={i}
                        className={`px-3.5 py-2.5 rounded-lg border font-mono text-xs font-semibold ${
                          pkt.includes('丢弃')
                            ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 border-dashed'
                            : 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {pkt}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {currentIssue.reason}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Copyable Chaoxing Answer Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-xs text-slate-400">学习通填写答案参考</p>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              一键复制标准作答模板
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <div className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setAnswerMode('concise')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  answerMode === 'concise'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                精简版
              </button>
              <button
                type="button"
                onClick={() => setAnswerMode('full')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  answerMode === 'full'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                完整采分版
              </button>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-white whitespace-nowrap"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? '已复制' : '复制答案'}</span>
            </button>
          </div>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line font-sans">
          {answerMode === 'concise' ? CH03_3_6_CONCISE_ANSWER : CH03_3_6_FULL_ANSWER}
        </div>
      </div>
    </div>
  );
}
