import { useEffect, useMemo, useState } from 'react';
import {
  Binary,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';

export interface StationDef {
  id: 'a' | 'b' | 'c' | 'd';
  name: string;
  color: string;
  bgSoft: string;
  code: readonly number[];
}

export const STATIONS: StationDef[] = [
  {
    id: 'a',
    name: '站 a',
    color: '#0284c7',
    bgSoft: 'bg-sky-500/15',
    code: [-1, -1, -1, 1, 1, -1, 1, 1],
  },
  {
    id: 'b',
    name: '站 b',
    color: '#d97706',
    bgSoft: 'bg-amber-500/15',
    code: [-1, -1, 1, -1, 1, 1, 1, -1],
  },
  {
    id: 'c',
    name: '站 c',
    color: '#059669',
    bgSoft: 'bg-emerald-500/15',
    code: [-1, 1, -1, 1, 1, 1, -1, -1],
  },
  {
    id: 'd',
    name: '站 d',
    color: '#e11d48',
    bgSoft: 'bg-rose-500/15',
    code: [-1, 1, -1, -1, -1, -1, 1, -1],
  },
];

export const RECEIVED_S = [1, 1, -1, 3, 1, 1, -3, 1] as const;

type LabTab = 'solve' | 'sandbox' | 'orthogonal';
type TxState = -1 | 0 | 1;

function fmt(n: number): string {
  return n > 0 ? `+${n}` : `${n}`;
}

function verdictText(norm: number): string {
  if (norm === 1) return '发送 1';
  if (norm === -1) return '发送 0';
  return '未发送（静默）';
}

function bipolarBar(value: number, maxAbs: number, color: string, isHighlighted: boolean) {
  const pct = Math.min(100, (Math.abs(value) / maxAbs) * 100);
  const isPositive = value > 0;
  const isZero = value === 0;
  return (
    <div className="relative h-14 w-full flex flex-col items-center justify-center">
      {/* Zero axis */}
      <div className="absolute inset-x-0 top-1/2 h-px bg-slate-300 dark:bg-slate-600" />
      {!isZero && (
        <div
          className={`w-5 sm:w-6 rounded-sm transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isHighlighted ? 'ring-2 ring-slate-900 dark:ring-slate-100' : ''
          }`}
          style={{
            backgroundColor: color,
            opacity: isHighlighted ? 1 : 0.72,
            height: `${Math.max(12, pct * 0.46)}%`,
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            ...(isPositive ? { bottom: '50%' } : { top: '50%' }),
          }}
        />
      )}
      {isZero && (
        <div className="w-4 h-1 rounded-full bg-slate-300 dark:bg-slate-600 z-10" />
      )}
    </div>
  );
}

export function CdmaInnerProductLab() {
  const [tab, setTab] = useState<LabTab>('solve');

  // Tab 1: Step-by-step inner product scanner
  const [selectedId, setSelectedId] = useState<StationDef['id']>('c');
  const [stepIdx, setStepIdx] = useState<number>(7);
  const [isScanning, setIsScanning] = useState<boolean>(true);
  const [showExtra, setShowExtra] = useState<boolean>(false);

  // Tab 2: Interactive transmitter sandbox
  const [txMap, setTxMap] = useState<Record<StationDef['id'], TxState>>({
    a: 0,
    b: -1,
    c: 1,
    d: -1,
  });

  // Tab 3: Orthogonality pair inspector
  const [pair, setPair] = useState<[StationDef['id'], StationDef['id']]>([
    'b',
    'c',
  ]);

  useEffect(() => {
    if (tab !== 'solve' || !isScanning) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % 8);
    }, 760);
    return () => window.clearInterval(timer);
  }, [tab, isScanning]);

  const allResults = useMemo(() => {
    return STATIONS.map((st) => {
      const products = RECEIVED_S.map((sVal, i) => sVal * st.code[i]);
      const sum = products.reduce((a, b) => a + b, 0);
      const normalized = sum / 8;
      return { station: st, products, sum, normalized, verdict: verdictText(normalized) };
    });
  }, []);

  const current = allResults.find((r) => r.station.id === selectedId)!;
  const activeStep = Math.min(Math.max(stepIdx, 0), 7);
  const runningSum = useMemo(
    () => current.products.slice(0, activeStep + 1).reduce((a, b) => a + b, 0),
    [current, activeStep],
  );
  const runningPct = Math.min(100, (Math.abs(runningSum) / 8) * 100);

  // Tab 2 computed composite S
  const sandboxS = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) =>
      STATIONS.reduce((sum, st) => sum + txMap[st.id] * st.code[i], 0),
    );
  }, [txMap]);

  const sandboxDecoded = useMemo(() => {
    return STATIONS.map((st) => {
      const products = sandboxS.map((sVal, i) => sVal * st.code[i]);
      const sum = products.reduce((a, b) => a + b, 0);
      const norm = sum / 8;
      return { station: st, sum, norm, verdict: verdictText(norm) };
    });
  }, [sandboxS]);

  const isOriginalProblem =
    txMap.a === 0 && txMap.b === -1 && txMap.c === 1 && txMap.d === -1;

  // Tab 3 orthogonality pair
  const pairA = STATIONS.find((s) => s.id === pair[0])!;
  const pairB = STATIONS.find((s) => s.id === pair[1])!;
  const pairProducts = pairA.code.map((v, i) => v * pairB.code[i]);
  const pairSum = pairProducts.reduce((a, b) => a + b, 0);

  const selectStation = (id: StationDef['id']) => {
    setSelectedId(id);
    setStepIdx(0);
    setIsScanning(true);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      {/* Header + Tabs */}
      <div className="px-5 sm:px-6 pt-5 border-b border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-xs text-slate-400">二、单选题 · 第 3 题（多模式动画实验室）</p>
            <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">
              收到 S = (+1 +1 -1 +3 +1 +1 -3 +1)，哪个站发送了 1？
            </h3>
          </div>
          <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
            <CheckCircle2 className="w-4 h-4" />
            <span>正确答案：D（站 c）</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-5 sm:gap-7">
          {(
            [
              { id: 'solve', label: '01 逐位内积动画', sub: '扫描波形 + 累加器' },
              { id: 'sandbox', label: '02 动手叠加合成', sub: '切换 1 / 静默 / 0' },
              { id: 'orthogonal', label: '03 正交矩阵验算', sub: '为什么互不串扰' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`pb-3 text-left border-b-2 transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <div className="text-sm font-semibold">{item.label}</div>
              <div className="text-[11px] font-mono text-slate-400 mt-0.5">{item.sub}</div>
            </button>
          ))}
        </div>
      </div>

      {/* TAB 01: Step-by-step animated inner product */}
      {tab === 'solve' && (
        <div className="p-5 sm:p-6 space-y-6">
          {/* Station Selector Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {allResults.map(({ station, normalized, verdict }) => {
              const isSelected = station.id === selectedId;
              const isSendOne = normalized === 1;
              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => selectStation(station.id)}
                  className={`text-left p-3.5 sm:p-4 rounded-xl border transition-all duration-200 ${
                    isSelected
                      ? 'border-slate-900 dark:border-slate-100 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm -translate-y-0.5'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: station.color }}
                      />
                      {station.name}
                    </span>
                    <span
                      className={`font-mono text-sm font-bold tabular-nums ${
                        isSelected
                          ? isSendOne
                            ? 'text-emerald-300 dark:text-emerald-700'
                            : normalized === -1
                              ? 'text-rose-300 dark:text-rose-700'
                              : 'text-slate-300 dark:text-slate-600'
                          : isSendOne
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {fmt(normalized)}
                    </span>
                  </div>
                  <div
                    className={`mt-1 text-xs ${
                      isSelected
                        ? 'text-slate-300 dark:text-slate-600'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    判定：{verdict}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Animated Waveform + Multiplication Stage */}
          <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-4 sm:p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-600 dark:text-slate-300">
                正在扫描：
                <strong className="text-slate-900 dark:text-slate-100">
                  S · {current.station.name} ÷ 8
                </strong>
                <span className="ml-2 font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  [第 {activeStep + 1} / 8 位]
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsScanning(false);
                    setStepIdx((p) => (p + 7) % 8);
                  }}
                  aria-label="上一步"
                  className="p-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsScanning((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  {isScanning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isScanning ? '暂停扫描' : '继续扫描'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsScanning(false);
                    setStepIdx((p) => (p + 1) % 8);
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
                    setIsScanning(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>重播</span>
                </button>
              </div>
            </div>

            {/* 8-column Bipolar Bar Alignment */}
            <div className="overflow-x-auto pb-1">
              <div className="min-w-[640px] space-y-2">
                {/* Header index */}
                <div className="grid grid-cols-[96px_repeat(8,1fr)] gap-2 text-center font-mono text-[11px] text-slate-400">
                  <div className="text-left pl-1">码片位置</div>
                  {RECEIVED_S.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setIsScanning(false);
                        setStepIdx(i);
                      }}
                      className={`py-0.5 rounded transition-colors ${
                        i === activeStep
                          ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold'
                          : 'hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      #{i + 1}
                    </button>
                  ))}
                </div>

                {/* Row 1: Received S */}
                <div className="grid grid-cols-[96px_repeat(8,1fr)] gap-2 items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 pl-1">
                    接收信号 S
                  </div>
                  {RECEIVED_S.map((val, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setIsScanning(false);
                        setStepIdx(i);
                      }}
                      className={`rounded-md p-1 transition-all ${
                        i === activeStep
                          ? 'bg-slate-100 dark:bg-slate-800'
                          : i > activeStep
                            ? 'opacity-45'
                            : 'opacity-90'
                      }`}
                    >
                      {bipolarBar(val, 3, val >= 0 ? '#334155' : '#64748b', i === activeStep)}
                      <div className="text-center font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 tabular-nums mt-0.5">
                        {fmt(val)}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Row 2: Selected Station Code */}
                <div className="grid grid-cols-[96px_repeat(8,1fr)] gap-2 items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2">
                  <div
                    className="text-xs font-semibold pl-1"
                    style={{ color: current.station.color }}
                  >
                    {current.station.name} 码片
                  </div>
                  {current.station.code.map((val, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setIsScanning(false);
                        setStepIdx(i);
                      }}
                      className={`rounded-md p-1 transition-all ${
                        i === activeStep
                          ? 'bg-slate-100 dark:bg-slate-800'
                          : i > activeStep
                            ? 'opacity-45'
                            : 'opacity-90'
                      }`}
                    >
                      {bipolarBar(val, 1, current.station.color, i === activeStep)}
                      <div
                        className="text-center font-mono text-xs font-semibold tabular-nums mt-0.5"
                        style={{ color: current.station.color }}
                      >
                        {fmt(val)}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Row 3: Element-wise Product */}
                <div className="grid grid-cols-[96px_repeat(8,1fr)] gap-2 items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 pl-1">
                    逐位相乘
                  </div>
                  {current.products.map((prod, i) => {
                    const revealed = i <= activeStep;
                    const barColor = prod > 0 ? '#059669' : '#e11d48';
                    return (
                      <div
                        key={i}
                        className={`rounded-md p-1 text-center transition-all duration-300 ${
                          i === activeStep
                            ? 'bg-slate-100 dark:bg-slate-800 scale-[1.03]'
                            : revealed
                              ? 'opacity-100'
                              : 'opacity-25'
                        }`}
                      >
                        <div className="font-mono text-[10px] text-slate-400 tabular-nums">
                          {fmt(RECEIVED_S[i])}×{fmt(current.station.code[i])}
                        </div>
                        <div
                          className={`mt-1 py-1 rounded font-mono text-sm font-bold tabular-nums ${
                            revealed
                              ? prod > 0
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                              : 'text-slate-400'
                          }`}
                          style={
                            i === activeStep && revealed
                              ? { boxShadow: `inset 0 0 0 1.5px ${barColor}` }
                              : undefined
                          }
                        >
                          {revealed ? fmt(prod) : '·'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Running Accumulator Gauge */}
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                  本步：({fmt(RECEIVED_S[activeStep])}) × ({fmt(current.station.code[activeStep])}) ={' '}
                  <strong>{fmt(current.products[activeStep])}</strong>
                </span>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  累计和：{fmt(runningSum)} / 8 →{' '}
                  <span
                    className={
                      runningSum > 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : runningSum < 0
                          ? 'text-rose-700 dark:text-rose-400'
                          : 'text-slate-500 dark:text-slate-400'
                    }
                  >
                    {(runningSum / 8).toFixed(2)}
                  </span>
                </span>
              </div>

              {/* Center-zero horizontal progress track (-8 to +8) */}
              <div className="relative h-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full overflow-hidden">
                <div className="absolute inset-y-0 left-1/2 w-px bg-slate-400 dark:bg-slate-500 z-10" />
                <div
                  className="absolute inset-y-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] rounded-full"
                  style={{
                    backgroundColor:
                      runningSum > 0 ? '#059669' : runningSum < 0 ? '#e11d48' : '#64748b',
                    width: `${runningPct / 2}%`,
                    ...(runningSum >= 0
                      ? { left: '50%' }
                      : { right: '50%' }),
                  }}
                />
                <div className="absolute inset-0 flex items-center justify-between px-3 font-mono text-[10px] text-slate-500 dark:text-slate-400 pointer-events-none">
                  <span>−8（发 0）</span>
                  <span>0（静默）</span>
                  <span>+8（发 1）</span>
                </div>
              </div>
            </div>

            {/* Final Verdict Bar + Collapsible Extra Panel */}
            <div className="bg-slate-900 dark:bg-slate-950 text-white rounded-lg px-4 py-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between font-mono text-xs sm:text-sm tabular-nums border border-transparent dark:border-slate-700">
              <div className="overflow-x-auto">
                ({current.products.map(fmt).join(' ')}) ÷ 8 = {fmt(current.sum)} ÷ 8 ={' '}
                <strong>{fmt(current.normalized)}</strong>
              </div>
              <div
                className={`font-sans font-semibold shrink-0 ${
                  current.normalized === 1
                    ? 'text-emerald-300'
                    : current.normalized === -1
                      ? 'text-rose-300'
                      : 'text-slate-300'
                }`}
              >
                最终结论：{current.station.name} {current.verdict}
              </div>
            </div>

            {/* Smooth Animated Collapsible: Binary mapping + Inverse synthesis */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowExtra((v) => !v)}
                aria-expanded={showExtra}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Binary className="w-3.5 h-3.5" />
                <span>{showExtra ? '隐藏反向合成与比特映射' : '展开反向合成 (−b+c−d) 与 0/1 映射'}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    showExtra ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <div
                aria-hidden={!showExtra}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  showExtra ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div
                    className={`pt-2 space-y-3 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      showExtra ? 'translate-y-0' : '-translate-y-1.5'
                    }`}
                  >
                    <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg space-y-2 text-xs">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        反向逐位相加验算：a 静默(0)、b 发 0(−1)、c 发 1(+1)、d 发 0(−1)
                      </p>
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[520px] font-mono tabular-nums text-center border-collapse">
                          <thead>
                            <tr className="text-slate-400 border-b border-slate-200 dark:border-slate-700">
                              <th className="py-1.5 text-left pr-2">分量</th>
                              {RECEIVED_S.map((_, i) => (
                                <th key={i} className="py-1.5">
                                  #{i + 1}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            <tr className="text-amber-700 dark:text-amber-400">
                              <td className="py-1.5 text-left font-semibold">−b</td>
                              {STATIONS[1].code.map((v, i) => (
                                <td key={i}>{fmt(-v)}</td>
                              ))}
                            </tr>
                            <tr className="text-emerald-700 dark:text-emerald-400">
                              <td className="py-1.5 text-left font-semibold">+c</td>
                              {STATIONS[2].code.map((v, i) => (
                                <td key={i}>{fmt(v)}</td>
                              ))}
                            </tr>
                            <tr className="text-rose-700 dark:text-rose-400">
                              <td className="py-1.5 text-left font-semibold">−d</td>
                              {STATIONS[3].code.map((v, i) => (
                                <td key={i}>{fmt(-v)}</td>
                              ))}
                            </tr>
                            <tr className="font-bold text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800/70">
                              <td className="py-1.5 text-left">合计 = S</td>
                              {RECEIVED_S.map((v, i) => (
                                <td key={i}>{fmt(v)}</td>
                              ))}
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-600 dark:text-slate-300 leading-relaxed flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <span>
                        <strong>原始码片比特规则：</strong>教材里常用双极性表示，二进制{' '}
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">0</span> 写成{' '}
                        <span className="font-mono font-semibold">−1</span>，二进制{' '}
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">1</span> 写成{' '}
                        <span className="font-mono font-semibold">+1</span>。
                      </span>
                      <span className="font-mono text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                        {current.station.name} 0/1 码：{current.station.code.map((v) => (v === 1 ? '1' : '0')).join('')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 02: Interactive Transmitter Sandbox */}
      {tab === 'sandbox' && (
        <div className="p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>自由拨动 4 个站的发送状态，实时观察信道叠加信号 S 如何变化、接收端又能否 100% 还原：</span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTxMap({ a: 0, b: -1, c: 1, d: -1 })}
                className={`px-2.5 py-1 rounded-md border font-medium transition-colors ${
                  isOriginalProblem
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                还原本题 (−b+c−d)
              </button>
              <button
                type="button"
                onClick={() => setTxMap({ a: 1, b: 1, c: 1, d: 1 })}
                className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
              >
                全发 1
              </button>
              <button
                type="button"
                onClick={() => setTxMap({ a: 0, b: 0, c: 0, d: 0 })}
                className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
              >
                全静默
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {STATIONS.map((st) => {
              const mode = txMap[st.id];
              return (
                <div
                  key={st.id}
                  className="p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: st.color }} />
                      {st.name}
                    </span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      系数 {fmt(mode)}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 bg-white dark:bg-slate-900 p-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs">
                    {(
                      [
                        { val: 1, label: '发 1' },
                        { val: 0, label: '静默' },
                        { val: -1, label: '发 0' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setTxMap((prev) => ({ ...prev, [st.id]: opt.val }))}
                        className={`py-1.5 rounded-md font-medium transition-all ${
                          mode === opt.val
                            ? 'text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                        style={mode === opt.val ? { backgroundColor: st.color } : undefined}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live Composite Waveform S */}
          <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                物理信道上的合成信号 S（4 路直接相加）
              </span>
              <span className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                ({sandboxS.map(fmt).join('  ')})
                {isOriginalProblem ? '  === 本题原序列 ✓' : ''}
              </span>
            </div>

            <div className="grid grid-cols-8 gap-2">
              {sandboxS.map((val, i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-center"
                >
                  <div className="text-[10px] font-mono text-slate-400">#{i + 1}</div>
                  {bipolarBar(val, 4, val > 0 ? '#0284c7' : val < 0 ? '#e11d48' : '#94a3b8', false)}
                  <div className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                    {fmt(val)}
                  </div>
                </div>
              ))}
            </div>

            {/* Instant Receiver Verification */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 pt-2">
              {sandboxDecoded.map((d) => {
                const match = d.norm === txMap[d.station.id];
                return (
                  <div
                    key={d.station.id}
                    className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {d.station.name} 接收端
                      </div>
                      <div className="font-mono text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                        {fmt(d.sum)} ÷ 8 = <strong>{fmt(d.norm)}</strong>
                      </div>
                    </div>
                    <span
                      className={`font-semibold whitespace-nowrap ${
                        match ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600'
                      }`}
                    >
                      {d.verdict.replace('（静默）', '')} {match ? '✓' : '×'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 03: Orthogonality 4x4 Matrix */}
      {tab === 'orthogonal' && (
        <div className="p-5 sm:p-6 space-y-5">
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            为什么 4 个人同时说话还能完全听清？因为这组 8 位码片两两<strong>正交</strong>：
            <strong className="text-slate-900 dark:text-slate-100">自己乘自己 ÷ 8 = +1</strong>，
            <strong className="text-slate-900 dark:text-slate-100">乘任何别的站 ÷ 8 = 0</strong>。
            点击矩阵里的任意一格查看 8 位如何抵消：
          </p>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5 overflow-x-auto">
              <table className="w-full border-collapse text-center font-mono text-sm tabular-nums">
                <thead>
                  <tr>
                    <th className="p-2 text-xs text-slate-400">X · Y ÷ 8</th>
                    {STATIONS.map((s) => (
                      <th key={s.id} className="p-2 text-xs font-semibold" style={{ color: s.color }}>
                        {s.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {STATIONS.map((row) => (
                    <tr key={row.id}>
                      <th className="p-2 text-xs font-semibold" style={{ color: row.color }}>
                        {row.name}
                      </th>
                      {STATIONS.map((col) => {
                        const dot = row.code.reduce((acc, v, i) => acc + v * col.code[i], 0) / 8;
                        const active = pair[0] === row.id && pair[1] === col.id;
                        const isDiag = row.id === col.id;
                        return (
                          <td key={col.id} className="p-1">
                            <button
                              type="button"
                              onClick={() => setPair([row.id, col.id])}
                              className={`w-full py-3 rounded-lg border font-bold transition-all ${
                                active
                                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100 scale-[1.04]'
                                  : isDiag
                                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:border-emerald-400'
                                    : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-slate-400'
                              }`}
                            >
                              {fmt(dot)}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  正在检查：{pairA.name} · {pairB.name} ÷ 8
                </span>
                <span
                  className={`font-semibold ${
                    pairSum === 8
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {pairSum === 8 ? '完全同向（自身保留）' : '4 个 +1 和 4 个 −1 完全抵消！'}
                </span>
              </div>

              <div className="grid grid-cols-8 gap-1.5 font-mono text-xs tabular-nums text-center">
                {pairProducts.map((p, i) => (
                  <div
                    key={i}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2 space-y-1"
                  >
                    <div className="text-[10px] text-slate-400">#{i + 1}</div>
                    <div style={{ color: pairA.color }}>{fmt(pairA.code[i])}</div>
                    <div style={{ color: pairB.color }}>{fmt(pairB.code[i])}</div>
                    <div
                      className={`pt-1 border-t border-slate-100 dark:border-slate-800 font-bold ${
                        p > 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {fmt(p)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                合计 = ({pairProducts.map(fmt).join(' ')}) = <strong>{fmt(pairSum)}</strong> →{' '}
                {fmt(pairSum)} ÷ 8 = <strong>{fmt(pairSum / 8)}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
