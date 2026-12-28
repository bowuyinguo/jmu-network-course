import { useEffect, useMemo, useState } from 'react';
import { Lightbulb, Pause, Play, RotateCcw, StepForward, Zap } from 'lucide-react';
import { CrcCalculation, calculateCrc } from '../../utils/crc';

type MoldMode = 'sender' | 'receiver';

interface CrcSwitchMoldLabProps {
  calc?: CrcCalculation;
}

const DEFAULT_CALC = calculateCrc('11001010', '1011');

function computeStateAfterSteps(
  init: number[],
  mold: number[],
  stepsDone: number,
): {
  lamps: number[];
  quotient: string[];
  lastFlipped: number[];
} {
  const arr = init.slice();
  const quotient: string[] = [];
  let lastFlipped: number[] = [];

  for (let pos = 0; pos < stepsDone; pos++) {
    if (arr[pos] === 1) {
      quotient.push('1');
      const flipped: number[] = [];
      mold.forEach((bump, offset) => {
        if (bump === 1) {
          arr[pos + offset] = arr[pos + offset] === 1 ? 0 : 1;
          flipped.push(pos + offset);
        }
      });
      if (pos === stepsDone - 1) lastFlipped = flipped;
    } else {
      quotient.push('0');
      if (pos === stepsDone - 1) lastFlipped = [];
    }
  }

  return { lamps: arr, quotient, lastFlipped };
}

export function CrcSwitchMoldLab({ calc = DEFAULT_CALC }: CrcSwitchMoldLabProps) {
  const [mode, setMode] = useState<MoldMode>('sender');
  const [noiseIdx, setNoiseIdx] = useState<number | null>(null);
  const [stepsDone, setStepsDone] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [pressing, setPressing] = useState<boolean>(false);

  const dataLen = calc.dataBits.length;
  const k = calc.generator.length;
  const r = k - 1;
  const totalLamps = calc.paddedData.length;
  const totalPositions = totalLamps - k + 1;

  const moldPattern = useMemo(
    () => calc.generator.split('').map((c) => (c === '1' ? 1 : 0)),
    [calc.generator],
  );

  // Reset animation smoothly whenever the problem data/generator changes
  useEffect(() => {
    setNoiseIdx(null);
    setStepsDone(0);
    setIsPlaying(false);
    setPressing(false);
  }, [calc.dataBits, calc.generator]);

  const bumpLabels = useMemo(() => {
    const idxs: number[] = [];
    moldPattern.forEach((b, i) => {
      if (b === 1) idxs.push(i + 1);
    });
    return idxs.join('、');
  }, [moldPattern]);

  const baseInit = useMemo(() => {
    const srcStr = mode === 'sender' ? calc.paddedData : calc.transmitted;
    const src = srcStr.split('').map((c) => (c === '1' ? 1 : 0));
    if (mode === 'receiver' && noiseIdx !== null && noiseIdx < src.length) {
      src[noiseIdx] = src[noiseIdx] === 1 ? 0 : 1;
    }
    return src;
  }, [mode, calc.paddedData, calc.transmitted, noiseIdx]);

  const { lamps, quotient, lastFlipped } = useMemo(
    () => computeStateAfterSteps(baseInit, moldPattern, Math.min(stepsDone, totalPositions)),
    [baseInit, moldPattern, stepsDone, totalPositions],
  );

  const isFinished = stepsDone >= totalPositions;
  const cursorPos = Math.min(stepsDone, Math.max(0, totalPositions - 1));
  const leftmostLit = !isFinished && lamps[cursorPos] === 1;
  const finalRem = lamps.slice(dataLen).join('');
  const isAllOff = /^0+$/.test(finalRem);

  const triggerStep = () => {
    if (stepsDone >= totalPositions) return;
    if (lamps[stepsDone] === 1) {
      setPressing(true);
      window.setTimeout(() => setPressing(false), 260);
    }
    setStepsDone((s) => Math.min(totalPositions, s + 1));
  };

  useEffect(() => {
    if (!isPlaying) return;
    if (stepsDone >= totalPositions) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      triggerStep();
    }, 860);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, stepsDone, totalPositions]);

  const switchMode = (next: MoldMode) => {
    setMode(next);
    setNoiseIdx(null);
    setStepsDone(0);
    setIsPlaying(false);
    setPressing(false);
  };

  const reset = () => {
    setStepsDone(0);
    setIsPlaying(false);
    setPressing(false);
  };

  const togglePlay = () => {
    if (isFinished) {
      setStepsDone(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((v) => !v);
    }
  };

  const cellW = 46;
  const gapW = 6;
  const stride = cellW + gapW;

  return (
    <div className="bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700 rounded-xl p-4 sm:p-5 space-y-5">
      {/* Top Row: Title + Sender/Receiver Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <span>电灯开关 + 按板模具演示（为什么模 2 = 拨开关）</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            把 <span className="font-mono">{calc.paddedData}</span> 想成 {totalLamps} 盏灯，
            <span className="font-mono">{calc.generator}</span> 是只在第 {bumpLabels} 格有凸起的按板。
            <strong>只看最左灯：亮就按（商 1），灭跳过（商 0）</strong>。
          </p>
        </div>

        <div className="inline-flex p-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs shrink-0 self-start sm:self-center">
          <button
            type="button"
            onClick={() => switchMode('sender')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap ${
              mode === 'sender'
                ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            发端算余数 (补{'0'.repeat(r)})
          </button>
          <button
            type="button"
            onClick={() => switchMode('receiver')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap ${
              mode === 'receiver'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            收端验算 (填{calc.fcs})
          </button>
        </div>
      </div>

      {/* Main Interactive Lamp Strip + Sliding Mold */}
      <div className="overflow-x-auto pb-2">
        <div
          className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-5 pt-5 pb-6"
          style={{ width: `${stride * totalLamps - gapW + 40}px` }}
        >
          {/* Header bit labels */}
          <div className="flex mb-2" style={{ gap: `${gapW}px` }}>
            {lamps.map((_, idx) => {
              const isPad = idx >= dataLen;
              return (
                <div
                  key={`lbl-${idx}`}
                  style={{ width: `${cellW}px` }}
                  className={`text-center font-mono text-[10px] ${
                    isPad
                      ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                      : 'text-slate-400'
                  }`}
                >
                  {isPad ? (mode === 'sender' ? `补${idx - dataLen + 1}` : `F${idx - dataLen + 1}`) : idx + 1}
                </div>
              );
            })}
          </div>

          {/* Light Switches */}
          <div className="flex" style={{ gap: `${gapW}px` }}>
            {lamps.map((bit, idx) => {
              const isLit = bit === 1;
              const isLeftEdge = !isFinished && idx === cursorPos;
              const isJustFlipped = lastFlipped.includes(idx);
              const isNoisy = mode === 'receiver' && noiseIdx === idx;
              const inFinalRem = isFinished && idx >= dataLen;

              return (
                <button
                  key={`lamp-${idx}`}
                  type="button"
                  disabled={mode !== 'receiver' || stepsDone > 0}
                  onClick={() => {
                    if (mode === 'receiver' && stepsDone === 0) {
                      setNoiseIdx((prev) => (prev === idx ? null : idx));
                    }
                  }}
                  title={
                    mode === 'receiver' && stepsDone === 0
                      ? '点击模拟路上被干扰翻转这一盏灯'
                      : undefined
                  }
                  style={{ width: `${cellW}px` }}
                  className={`relative h-16 rounded-xl border-2 flex flex-col items-center justify-center gap-1 font-mono transition-all duration-300 ${
                    inFinalRem
                      ? isAllOff
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-700 dark:text-rose-300'
                      : isLit
                        ? 'bg-amber-100 dark:bg-amber-500/20 border-amber-400 dark:border-amber-400 text-amber-900 dark:text-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.35)]'
                        : 'bg-slate-100/90 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                  } ${
                    isLeftEdge
                      ? 'ring-2 ring-sky-500 ring-offset-2 ring-offset-white dark:ring-offset-slate-900'
                      : ''
                  } ${isJustFlipped ? 'scale-105' : ''} ${
                    mode === 'receiver' && stepsDone === 0
                      ? 'cursor-pointer hover:-translate-y-0.5'
                      : 'cursor-default'
                  }`}
                >
                  {isNoisy && (
                    <span className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center shadow">
                      <Zap className="w-2.5 h-2.5" />
                    </span>
                  )}
                  <span
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      inFinalRem && isAllOff
                        ? 'bg-emerald-500/30 border border-emerald-500'
                        : isLit
                          ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]'
                          : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  />
                  <span className="text-sm font-bold tabular-nums">{bit}</span>
                </button>
              );
            })}
          </div>

          {/* Sliding Physical Mold */}
          <div className="relative h-16 mt-3">
            <div
              className="absolute top-0 left-0 flex transition-transform duration-350 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                gap: `${gapW}px`,
                transform: `translateX(${cursorPos * stride}px) translateY(${
                  pressing ? '-10px' : '0px'
                })`,
                opacity: isFinished ? 0.35 : 1,
              }}
            >
              {moldPattern.map((bump, offset) => {
                const isFirstSlot = offset === 0;
                return (
                  <div
                    key={`mold-${offset}`}
                    style={{ width: `${cellW}px` }}
                    className={`h-14 rounded-lg border-2 flex flex-col items-center justify-center font-mono transition-colors ${
                      bump === 1
                        ? leftmostLit
                          ? 'bg-sky-600 border-sky-700 text-white shadow-sm'
                          : 'bg-slate-200 dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-300'
                        : 'bg-transparent border-dashed border-slate-300 dark:border-slate-600 text-slate-400'
                    }`}
                  >
                    <span className="text-[11px] font-bold">{bump}</span>
                    <span className="text-[9px] font-sans opacity-90">
                      {bump === 1 ? (isFirstSlot ? '看这盏' : '拨开关') : '空槽'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mold status readout */}
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
            <span>
              已得出商 Q：
              <strong className="text-sky-700 dark:text-sky-400">
                {quotient.join('') || '（尚未开始）'}
              </strong>
              {!isFinished && (
                <span className="text-slate-300 dark:text-slate-600">
                  {'·'.repeat(Math.max(0, totalPositions - stepsDone))}
                </span>
              )}
            </span>
            <span>
              {mode === 'sender' ? `当前最右 ${r} 灯：` : '验算结果：'}
              <strong
                className={
                  isFinished
                    ? mode === 'receiver'
                      ? isAllOff
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-800 dark:text-slate-200'
                }
              >
                {finalRem}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Live narration + Action Buttons */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          {isFinished ? (
            mode === 'sender' ? (
              <span>
                全部 {totalPositions} 格滑完！最右边剩下的 {r} 盏灯是{' '}
                <strong className="font-mono text-emerald-700 dark:text-emerald-400">{finalRem}</strong>
                ，这就是余数 <strong>FCS</strong>。切到<strong>「收端验算 (填{calc.fcs})」</strong>看看最后能不能全灭！
              </span>
            ) : isAllOff ? (
              <span>
                验算通过！把末尾填成 <span className="font-mono">{calc.fcs}</span> 后，用同一块{' '}
                <span className="font-mono">{calc.generator}</span> 按板滑完，最后 {r} 盏灯刚好{' '}
                <strong className="font-mono text-emerald-700 dark:text-emerald-400">{'0'.repeat(r)} 全灭</strong>——无差错接收！
              </span>
            ) : (
              <span>
                检测到误码！第 {noiseIdx !== null ? noiseIdx + 1 : ''} 盏灯在路上被翻转了，滑完后最后 {r} 盏灯没全灭（剩下{' '}
                <strong className="font-mono text-rose-600 dark:text-rose-400">{finalRem}</strong>），直接丢弃该帧！
              </span>
            )
          ) : leftmostLit ? (
            <span>
              第 <strong>{stepsDone + 1}/{totalPositions}</strong> 格：最左边灯<strong>亮着 (1)</strong> →{' '}
              <strong className="text-sky-700 dark:text-sky-400">按一下按板（商 1）</strong>，把第 {bumpLabels} 格开关各拨一下，最左灯必灭！
            </span>
          ) : (
            <span>
              第 <strong>{stepsDone + 1}/{totalPositions}</strong> 格：最左边灯<strong>灭着 (0)</strong> →{' '}
              <strong>别按按板（商 0）</strong>，直接右滑 1 格！
            </span>
          )}
          {mode === 'receiver' && stepsDone === 0 && (
            <span className="ml-2 text-amber-700 dark:text-amber-400">
              （开始前可点任意一盏灯模拟路上雷击误码）
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={isFinished}
            onClick={triggerStep}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap disabled:opacity-40 ${
              leftmostLit
                ? 'bg-sky-600 hover:bg-sky-500 text-white'
                : 'bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900'
            }`}
          >
            <StepForward className="w-3.5 h-3.5" />
            <span>
              {isFinished ? '已完成' : leftmostLit ? '按一下并右移 (商1)' : '跳过并右移 (商0)'}
            </span>
          </button>
          <button
            type="button"
            onClick={togglePlay}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? '暂停' : isFinished ? '重播' : '自动演示'}</span>
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            <span>重置</span>
          </button>
        </div>
      </div>
    </div>
  );
}
