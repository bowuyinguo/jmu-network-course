import { useState } from 'react';
import { ArrowLeft, ChevronDown, Pause, Play, Printer, RotateCcw, StepForward } from 'lucide-react';
import {
  CDMA_STATIONS,
  CHANNELS,
  formatChipVector,
  MULTIPLEXING_LIST,
  MultiplexingId,
} from '../../data/multiplexing';
import { useAnimationClock } from '../../hooks/useAnimationClock';
import { FdmSimulation } from '../../components/simulations/FdmSimulation';
import { TdmMode, TdmSimulation } from '../../components/simulations/TdmSimulation';
import { WdmSimulation } from '../../components/simulations/WdmSimulation';
import { CdmSimulation, StationBit } from '../../components/simulations/CdmSimulation';
import { ComparisonAndDraft } from '../../components/ComparisonAndDraft';
import { GlossaryCard } from '../../components/GlossaryCard';
import { GLOSSARY_2_11 } from '../../data/glossary';

const SPEED_OPTIONS = [0.5, 1, 1.5, 2] as const;

interface MultiplexingPageProps {
  isDark: boolean;
  onBackToHub: () => void;
}

export function MultiplexingPage({
  isDark,
  onBackToHub,
}: MultiplexingPageProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [showAnalogy, setShowAnalogy] = useState(false);
  const [activeId, setActiveId] = useState<MultiplexingId>(MultiplexingId.FDM);
  const [speed, setSpeed] = useState<number>(1);

  const [activeChannels, setActiveChannels] = useState<Record<'A' | 'B' | 'C' | 'D', boolean>>({
    A: true,
    B: true,
    C: true,
    D: true,
  });
  const [guardBandMHz, setGuardBandMHz] = useState<number>(8);
  const [tdmMode, setTdmMode] = useState<TdmMode>(TdmMode.SYNC);
  const [wdmDense, setWdmDense] = useState<boolean>(false);
  const [cdmBits, setCdmBits] = useState<Record<'A' | 'B' | 'C', StationBit>>({
    A: 1,
    B: -1,
    C: 1,
  });
  const [cdmListenTarget, setCdmListenTarget] = useState<'A' | 'B' | 'C'>('A');

  const { timeRef, tick, resetClock, stepOnce } = useAnimationClock(isPlaying, speed);
  const activeInfo = MULTIPLEXING_LIST.find((m) => m.id === activeId)!;

  const toggleChannel = (id: 'A' | 'B' | 'C' | 'D') => {
    setActiveChannels((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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
          <span className="font-mono text-slate-700 dark:text-slate-300">2.11 第三次练兵</span>
          <span aria-hidden="true">·</span>
          <span>讨论题：常见的复用技术之我见</span>
        </div>

        <h1
          className="text-3xl sm:text-[2.15rem] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
          style={{ textWrap: 'balance' }}
        >
          一条共享信道，怎么同时传很多路信号？
        </h1>

        <p className="max-w-3xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
          切换下方四种经典复用技术，边看动态波形边调参数；同样分成「想应试 / 看真实工业 / 总结笔记」三个板块。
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
            <span>纯小白用 4 个生活比喻 10 秒看懂</span>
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
            <div className="mt-1 p-5 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800/80 rounded-xl grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
              {MULTIPLEXING_LIST.map((m) => (
                <div key={m.id} className="space-y-1">
                  <p className="font-mono text-xs text-sky-700 dark:text-sky-400">
                    {m.id.toUpperCase()} · {m.dimension}
                  </p>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{m.analogyTitle}</p>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {m.oneLiner}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Block 01: Exam Prep & Interactive Animations */}
      <section id="exam" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs text-slate-400">01 · 四组互动演示与讨论题草稿</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想应试看这里
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="选择复用技术"
            className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-xl overflow-x-auto self-start lg:self-end shrink-0"
          >
            {MULTIPLEXING_LIST.map((item) => {
              const selected = activeId === item.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveId(item.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-all whitespace-nowrap shrink-0 ${
                    selected
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.shortName}
                </button>
              );
            })}
          </div>
        </div>

        <div id="sandbox" className="scroll-mt-20 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-xs font-medium text-slate-400 tabular-nums">
                    {activeInfo.number}
                  </span>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {activeInfo.name}
                  </h3>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
                    {activeInfo.englishName}
                  </span>
                </div>
                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                  {activeInfo.oneLiner}
                </p>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                划分维度：
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {activeInfo.dimension}
                </span>
              </div>
            </div>

            <div className="p-2 sm:p-4 bg-white dark:bg-slate-900">
              {activeId === MultiplexingId.FDM && (
                <FdmSimulation
                  activeChannels={activeChannels}
                  guardBandMHz={guardBandMHz}
                  timeRef={timeRef}
                  isPlaying={isPlaying}
                  tick={tick}
                  isDark={isDark}
                />
              )}
              {activeId === MultiplexingId.TDM && (
                <TdmSimulation
                  mode={tdmMode}
                  activeChannels={activeChannels}
                  timeRef={timeRef}
                  isPlaying={isPlaying}
                  tick={tick}
                  isDark={isDark}
                />
              )}
              {activeId === MultiplexingId.WDM && (
                <WdmSimulation
                  activeChannels={activeChannels}
                  denseMode={wdmDense}
                  timeRef={timeRef}
                  isPlaying={isPlaying}
                  tick={tick}
                  isDark={isDark}
                />
              )}
              {activeId === MultiplexingId.CDM && (
                <CdmSimulation
                  stationBits={cdmBits}
                  listenTarget={cdmListenTarget}
                  timeRef={timeRef}
                  isPlaying={isPlaying}
                  tick={tick}
                  isDark={isDark}
                />
              )}
            </div>

            <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-md hover:bg-slate-800 dark:hover:bg-white transition-colors whitespace-nowrap"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? '暂停演示' : '播放演示'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    stepOnce(
                      activeId === MultiplexingId.TDM
                        ? 0.72
                        : activeId === MultiplexingId.CDM
                          ? 1.06
                          : 0.28,
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <StepForward className="w-3.5 h-3.5" />
                  <span>单步推进</span>
                </button>
                <button
                  type="button"
                  onClick={resetClock}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>重置时间</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="whitespace-nowrap">播放速度</span>
                <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-slate-800 p-0.5 rounded-md">
                  {SPEED_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSpeed(opt)}
                      className={`px-2 py-1 font-mono tabular-nums rounded text-[11px] font-medium transition-colors ${
                        speed === opt
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {opt}×
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  实验参数控制
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">实时生效</span>
              </div>

              {activeId !== MultiplexingId.CDM && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span>开关各路发送用户</span>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveChannels(
                          activeChannels.B || activeChannels.D
                            ? { A: true, B: false, C: true, D: false }
                            : { A: true, B: true, C: true, D: true },
                        )
                      }
                      className="text-sky-700 dark:text-sky-400 hover:text-sky-900 dark:hover:text-sky-300 font-medium"
                    >
                      {activeChannels.B || activeChannels.D ? '仅留 A/C' : '全部开启'}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {CHANNELS.map((ch) => {
                      const on = activeChannels[ch.id];
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => toggleChannel(ch.id)}
                          aria-pressed={on}
                          className={`flex items-center justify-between px-3 py-2 text-xs font-medium rounded-lg border transition-colors ${
                            on
                              ? 'border-slate-900 dark:border-slate-100 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                          }`}
                        >
                          <span>{ch.label}</span>
                          <span className="font-mono text-[11px] opacity-85">
                            {on ? '发送中' : '空闲'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeId === MultiplexingId.FDM && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="guard-band"
                      className="font-medium text-slate-700 dark:text-slate-300"
                    >
                      保护频带宽度
                    </label>
                    <span
                      className={`font-mono font-semibold tabular-nums ${
                        guardBandMHz < 4
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {guardBandMHz} MHz
                    </span>
                  </div>
                  <input
                    id="guard-band"
                    type="range"
                    min={0}
                    max={14}
                    step={1}
                    value={guardBandMHz}
                    onChange={(e) => setGuardBandMHz(Number(e.target.value))}
                    className="lab-slider w-full"
                  />
                  <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                    <span>0（串扰）</span>
                    <span>4（临界）</span>
                    <span>14（宽隔离）</span>
                  </div>
                </div>
              )}

              {activeId === MultiplexingId.TDM && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    复用调度方式
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setTdmMode(TdmMode.SYNC)}
                      className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        tdmMode === TdmMode.SYNC
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      同步 TDM
                    </button>
                    <button
                      type="button"
                      onClick={() => setTdmMode(TdmMode.STAT)}
                      className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        tdmMode === TdmMode.STAT
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      统计 TDM
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    点上方「仅留 A/C」，切换同步与统计对比空时隙浪费。
                  </p>
                </div>
              )}

              {activeId === MultiplexingId.WDM && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    波长密度模式
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setWdmDense(false)}
                      className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        !wdmDense
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      常规 WDM
                    </button>
                    <button
                      type="button"
                      onClick={() => setWdmDense(true)}
                      className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        wdmDense
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      密集 DWDM
                    </button>
                  </div>
                </div>
              )}

              {activeId === MultiplexingId.CDM && (
                <div className="space-y-4">
                  <div className="space-y-2.5">
                    <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      设置各站发送数据
                    </span>
                    {CDMA_STATIONS.map((st) => (
                      <div
                        key={st.id}
                        className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-b-0"
                      >
                        <div>
                          <div className="text-xs font-semibold" style={{ color: st.color }}>
                            {st.name}
                          </div>
                          <div className="font-mono text-[10px] text-slate-400">
                            {formatChipVector(st.code)}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-md">
                          {(
                            [
                              { val: 1 as StationBit, label: '发 1' },
                              { val: -1 as StationBit, label: '发 0' },
                              { val: 0 as StationBit, label: '静默' },
                            ]
                          ).map((opt) => (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() =>
                                setCdmBits((prev) => ({ ...prev, [st.id]: opt.val }))
                              }
                              className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                                cdmBits[st.id] === opt.val
                                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      接收端解码目标站
                    </span>
                    <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                      {CDMA_STATIONS.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setCdmListenTarget(st.id)}
                          className={`px-2 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                            cdmListenTarget === st.id
                              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          监听 {st.id}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">三步工作原理</p>
              <ol className="space-y-2">
                {activeInfo.steps.map((step, i) => (
                  <li
                    key={step.title}
                    className="text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                  >
                    <span className="font-mono text-xs text-slate-400 mr-1.5 tabular-nums">
                      {i + 1}.
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {step.title}：
                    </span>
                    <span className="text-slate-600 dark:text-slate-400">{step.detail}</span>
                  </li>
                ))}
              </ol>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 gap-2.5 text-xs">
                <div>
                  <span className="font-medium text-emerald-700 dark:text-emerald-400">优点：</span>
                  <span className="text-slate-600 dark:text-slate-400">{activeInfo.pros.join('；')}</span>
                </div>
                <div>
                  <span className="font-medium text-rose-700 dark:text-rose-400">局限：</span>
                  <span className="text-slate-600 dark:text-slate-400">{activeInfo.cons.join('；')}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Assignment reply draft generator stays inside Exam block */}
        <ComparisonAndDraft activeId={activeId} onSelectTech={setActiveId} />
      </section>

      {/* Block 02: Real Industrial Deployments */}
      <section id="industry" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">02 · 现代通信工程怎么组合使用</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想学真实工业看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            实际工程很少单独用一种，而是把频分/时分/波分叠加起来用
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-sky-700 dark:text-sky-400">4G / 5G · Wi-Fi 6</p>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              OFDMA 频时联合
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              正交子载波允许频谱部分重叠却不串扰（去掉传统保护频带浪费），再按毫秒切时隙动态分配给不同手机。
            </p>
          </div>
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">骨干网 / 海底光缆</p>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              DWDM + EDFA 光放
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              一根单模光纤内按 50 GHz / 100 GHz 间隔塞进上百路激光，配合掺铒光纤放大器直接光域放大传输上千公里。
            </p>
          </div>
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-amber-700 dark:text-amber-400">路由器 / 交换机</p>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              统计复用的现代形态
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              传统 PCM/E1 电话网用同步 TDM，而现代互联网的分组交换队列本质就是<strong>统计 TDM</strong>：谁有包谁就发，包头自带地址。
            </p>
          </div>
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-rose-700 dark:text-rose-400">卫星导航 / 抗干扰</p>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              CDM 扩频通信
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              GPS、北斗和军用抗干扰电台仍重度依赖扩频码分技术，能从极低信噪比环境中精准提取目标信号。
            </p>
          </div>
        </div>
      </section>

      {/* Block 03: Handwritten Note */}
      <section id="notes" className="scroll-mt-24 space-y-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-end justify-between gap-4 no-print">
          <div>
            <p className="font-mono text-xs text-slate-400">03 · 复习提纲</p>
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

        <GlossaryCard terms={GLOSSARY_2_11} />

        <article className="notebook-paper border border-slate-300/90 dark:border-slate-700 rounded-xl px-6 sm:px-8 py-7 text-slate-800 dark:text-slate-200 space-y-4">
          <div className="flex items-baseline justify-between gap-2 border-b border-slate-300/80 dark:border-slate-700 pb-2">
            <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              2.11 常见复用技术之我见 · 简洁手写笔记
            </h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              口诀：频 · 时 · 波 · 码
            </span>
          </div>

          <div className="space-y-3 text-[15px] leading-[32px]">
            <p>
              <strong>① FDM（频分）：</strong>按频率划子信道 + 保护频带；所有用户同时发，典型如 FM 广播、有线电视（现代演化：OFDMA）。
            </p>
            <p>
              <strong>② TDM（时分）：</strong>按时间片轮流发；同步 TDM 空闲浪费，统计 TDM 按需填满并带地址头（如路由器队列）。
            </p>
            <p>
              <strong>③ WDM（波分）：</strong>本质是光频段 FDM；多波长激光合波进单根光纤（DWDM 可上百路），用于骨干网与海底光缆。
            </p>
            <p>
              <strong>④ CDM（码分）：</strong>同时同频发送，靠正交码片内积筛选；抗干扰保密强，用于 3G、GPS/北斗定位。
            </p>
          </div>
        </article>
      </section>
    </div>
  );
}
