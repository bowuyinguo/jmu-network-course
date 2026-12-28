import { useState } from 'react';
import { Grid3X3 } from 'lucide-react';
import { CrcCalculation } from '../../utils/crc';

interface CrcLongDivisionGridProps {
  calc: CrcCalculation;
  /** Optional controlled active step index (0-based) for syncing with animation */
  activeStep?: number;
  /** Optional click callback when a step row is clicked */
  onSelectStep?: (idx: number) => void;
  /** Compact note style for printable notebook paper */
  variant?: 'lab' | 'note';
  /** Show the gridlines toggle button */
  showToolbar?: boolean;
}

export function CrcLongDivisionGrid({
  calc,
  activeStep,
  onSelectStep,
  variant = 'note',
  showToolbar = true,
}: CrcLongDivisionGridProps) {
  const [showGrid, setShowGrid] = useState(true);
  const [hoveredCol, setHoveredCol] = useState<number | null>(null);
  const [localActiveStep, setLocalActiveStep] = useState<number | null>(null);

  const k = calc.generator.length;
  const r = k - 1;
  const dataLen = calc.dataBits.length;
  const totalCols = calc.paddedData.length;
  const divisorCols = k;

  const effectiveStep = activeStep ?? localActiveStep;
  const isNote = variant === 'note';

  // Dynamic CSS Grid: [divisor zone] [bracket gap] [N equal bit columns] [annotation column]
  const cellPx = isNote ? 30 : 28;
  const divPx = isNote ? 24 : 22;
  const gridTemplateColumns = `repeat(${divisorCols}, ${divPx}px) 12px repeat(${totalCols}, ${cellPx}px) minmax(190px, 1fr)`;

  const vLineClass = showGrid
    ? 'border-r border-slate-200/85 dark:border-slate-700/75'
    : 'border-r border-transparent';

  const hLineClass = showGrid
    ? 'border-b border-dashed border-slate-200/80 dark:border-slate-800/90'
    : '';

  const colHighlight = (colIdx: number) =>
    hoveredCol === colIdx ? 'bg-sky-100/80 dark:bg-sky-900/40' : '';

  const handleStepClick = (idx: number) => {
    if (onSelectStep) {
      onSelectStep(idx);
    } else {
      setLocalActiveStep((prev) => (prev === idx ? null : idx));
    }
  };

  return (
    <div
      className={`rounded-xl border overflow-hidden ${
        isNote
          ? 'bg-white/95 dark:bg-slate-900/95 border-slate-300/90 dark:border-slate-700'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
      }`}
    >
      {showToolbar && (
        <div className="no-print px-4 py-2.5 bg-slate-50/90 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-600 dark:text-slate-300">
            对齐网格竖式 ·{' '}
            <span className="text-slate-400">悬停任意列整列对齐追踪，点击步骤行高亮</span>
          </span>
          <button
            type="button"
            onClick={() => setShowGrid((v) => !v)}
            aria-pressed={showGrid}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-medium transition-colors whitespace-nowrap ${
              showGrid
                ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            <span>{showGrid ? '辅助横竖线：开' : '辅助横竖线：关'}</span>
          </button>
        </div>
      )}

      <div className="overflow-x-auto px-4 py-4">
        <div
          className="grid font-mono tabular-nums text-[13px] leading-none min-w-fit select-text"
          style={{ gridTemplateColumns }}
          onMouseLeave={() => setHoveredCol(null)}
        >
          {/* 1. Column index guide row */}
          <div
            style={{ gridColumn: `1 / span ${divisorCols}` }}
            className="pb-2 flex items-end justify-end pr-1 text-[10px] text-slate-400 font-sans"
          >
            位序
          </div>
          <div className="pb-2" />
          {calc.paddedData.split('').map((_, col) => {
            const isPad = col >= dataLen;
            return (
              <div
                key={`hdr-${col}`}
                onMouseEnter={() => setHoveredCol(col)}
                className={`pb-2 h-6 flex items-end justify-center text-[10px] font-medium transition-colors cursor-crosshair ${
                  col === dataLen - 1 && showGrid
                    ? 'border-r-2 border-dashed border-amber-400/80 dark:border-amber-500/65'
                    : vLineClass
                } ${isPad ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'} ${colHighlight(col)}`}
              >
                {isPad ? `补${col - dataLen + 1}` : col + 1}
              </div>
            );
          })}
          <div className="pb-2 pl-3 flex items-end text-[10px] text-slate-400 font-sans">
            步进说明（异或：同 0 异 1）
          </div>

          {/* 2. Quotient row (each quotient bit aligned directly above rightmost bit of its step) */}
          <div
            style={{ gridColumn: `1 / span ${divisorCols}` }}
            className={`h-8 flex items-center justify-end pr-1 text-[11px] font-semibold text-sky-700 dark:text-sky-400 font-sans ${hLineClass}`}
          >
            商 Q
          </div>
          <div className={hLineClass} />
          {calc.paddedData.split('').map((_, col) => {
            const stepIdxForCol = col - (k - 1);
            const hasQuotient = stepIdxForCol >= 0 && stepIdxForCol < calc.steps.length;
            const qBit = hasQuotient ? calc.steps[stepIdxForCol].quotientBit : '';
            const isStepActive = effectiveStep === stepIdxForCol;

            return (
              <div
                key={`q-${col}`}
                onMouseEnter={() => setHoveredCol(col)}
                onClick={() => hasQuotient && handleStepClick(stepIdxForCol)}
                className={`h-8 flex items-center justify-center font-bold transition-colors ${
                  col === dataLen - 1 && showGrid
                    ? 'border-r-2 border-dashed border-amber-400/80 dark:border-amber-500/65'
                    : vLineClass
                } ${hLineClass} ${
                  isStepActive
                    ? 'bg-sky-600 text-white rounded-t-sm'
                    : hasQuotient
                      ? 'text-sky-700 dark:text-sky-400 cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-950/50'
                      : ''
                } ${!isStepActive ? colHighlight(col) : ''}`}
              >
                {qBit}
              </div>
            );
          })}
          <div
            className={`h-8 pl-3 flex items-center text-[11px] text-sky-700 dark:text-sky-400 font-mono whitespace-nowrap ${hLineClass}`}
          >
            Q = {calc.steps.map((s) => s.quotientBit).join('')}
          </div>

          {/* 3. Divisor ) Dividend row with real CSS division bracket */}
          {calc.generator.split('').map((dBit, i) => (
            <div
              key={`div-${i}`}
              className={`h-9 flex items-center justify-center font-bold text-slate-900 dark:text-slate-100 ${hLineClass}`}
            >
              {dBit}
            </div>
          ))}
          <div className="h-9 flex items-center justify-end">
            <div className="w-2.5 h-8 border-t-2 border-r-2 border-slate-800 dark:border-slate-200 rounded-tr-lg -mt-0.5" />
          </div>
          {calc.paddedData.split('').map((bit, col) => {
            const isPad = col >= dataLen;
            const inFirstWindow = col < k;
            const isActiveFirst = effectiveStep === 0 && inFirstWindow;
            return (
              <div
                key={`dvd-${col}`}
                onMouseEnter={() => setHoveredCol(col)}
                className={`h-9 flex items-center justify-center font-bold border-t-2 border-slate-800 dark:border-slate-200 transition-colors cursor-crosshair ${
                  col === dataLen - 1 && showGrid
                    ? 'border-r-2 border-dashed border-amber-400/80 dark:border-amber-500/65'
                    : vLineClass
                } ${hLineClass} ${
                  isActiveFirst
                    ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-100'
                    : isPad
                      ? 'bg-amber-50/85 dark:bg-amber-950/35 text-amber-700 dark:text-amber-300'
                      : 'text-slate-900 dark:text-slate-100'
                } ${!isActiveFirst ? colHighlight(col) : ''}`}
              >
                {bit}
              </div>
            );
          })}
          <div
            className={`h-9 pl-3 flex items-center text-[11px] font-sans text-slate-500 dark:text-slate-400 whitespace-nowrap ${hLineClass}`}
          >
            被除数（末尾补 {r} 个 0）
          </div>

          {/* 4. Every step (window + XOR row + crisp subtraction horizontal rule) */}
          {calc.steps.map((step, sIdx) => {
            const isCurrent = effectiveStep === sIdx;
            const isLast = sIdx === calc.steps.length - 1;
            const broughtCol = sIdx + k - 1;
            const isPadBrought = broughtCol >= dataLen;

            const stepNote =
              sIdx === 0
                ? `#1 首位 ${step.windowBits[0]} → 上商 ${step.quotientBit}`
                : `#${sIdx + 1} 下移${
                    isPadBrought ? `补 ${broughtCol - dataLen + 1}` : `第 ${broughtCol + 1} 位`
                  } (${step.windowBits[k - 1]})，首位 ${step.windowBits[0]} → 商 ${step.quotientBit}`;

            return (
              <div key={`step-grp-${sIdx}`} className="contents">
                {sIdx > 0 && (
                  <>
                    <div
                      style={{ gridColumn: `1 / span ${divisorCols}` }}
                      className={`h-7 flex items-center justify-end pr-1 text-[10px] text-slate-400 font-sans ${hLineClass}`}
                    >
                      #{sIdx + 1}
                    </div>
                    <div className={hLineClass} />
                    {Array.from({ length: totalCols }, (_, col) => {
                      const inWin = col >= step.position && col < step.position + k;
                      const isBrought = col === broughtCol;
                      const ch = inWin ? step.windowBits[col - step.position] : '';
                      return (
                        <div
                          key={`w-${sIdx}-${col}`}
                          onMouseEnter={() => setHoveredCol(col)}
                          onClick={() => handleStepClick(sIdx)}
                          className={`h-7 flex items-center justify-center font-semibold transition-colors cursor-pointer ${
                            col === dataLen - 1 && showGrid
                              ? 'border-r-2 border-dashed border-amber-400/80 dark:border-amber-500/65'
                              : vLineClass
                          } ${hLineClass} ${
                            isCurrent && inWin
                              ? 'bg-sky-50 dark:bg-sky-950/55 text-slate-900 dark:text-slate-100'
                              : isBrought
                                ? 'bg-amber-100/80 dark:bg-amber-900/45 text-amber-800 dark:text-amber-300 font-bold'
                                : inWin
                                  ? 'text-slate-800 dark:text-slate-200'
                                  : ''
                          } ${!(isCurrent && inWin) && !isBrought ? colHighlight(col) : ''}`}
                        >
                          {ch}
                        </div>
                      );
                    })}
                    <div
                      onClick={() => handleStepClick(sIdx)}
                      className={`h-7 pl-3 flex items-center text-[11px] font-sans cursor-pointer transition-colors whitespace-nowrap ${hLineClass} ${
                        isCurrent
                          ? 'text-sky-700 dark:text-sky-400 font-semibold'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {stepNote}
                    </div>
                  </>
                )}

                {/* XOR row with exact horizontal underline */}
                <div
                  style={{ gridColumn: `1 / span ${divisorCols}` }}
                  className="h-7 flex items-center justify-end pr-1 text-[10px] text-slate-400 font-mono"
                >
                  {sIdx === 0 ? '#1 ⊕' : '⊕'}
                </div>
                <div />
                {Array.from({ length: totalCols }, (_, col) => {
                  const inWin = col >= step.position && col < step.position + k;
                  const ch = inWin ? step.xorBits[col - step.position] : '';
                  const isZeroXor = step.quotientBit === '0';
                  return (
                    <div
                      key={`x-${sIdx}-${col}`}
                      onMouseEnter={() => setHoveredCol(col)}
                      onClick={() => handleStepClick(sIdx)}
                      className={`h-7 flex items-center justify-center transition-colors cursor-pointer ${
                        col === dataLen - 1 && showGrid
                          ? 'border-r-2 border-dashed border-amber-400/80 dark:border-amber-500/65'
                          : vLineClass
                      } ${
                        inWin
                          ? `border-b-2 ${
                              isCurrent
                                ? 'border-sky-600 dark:border-sky-400 bg-sky-50/75 dark:bg-sky-950/45'
                                : 'border-slate-700 dark:border-slate-300'
                            } ${
                              isZeroXor
                                ? 'text-slate-400 dark:text-slate-500'
                                : 'text-sky-700 dark:text-sky-400 font-semibold'
                            }`
                          : ''
                      } ${!inWin ? colHighlight(col) : ''}`}
                    >
                      {ch}
                    </div>
                  );
                })}
                <div
                  onClick={() => handleStepClick(sIdx)}
                  className={`h-7 pl-3 flex items-center text-[11px] font-sans cursor-pointer whitespace-nowrap ${
                    isCurrent
                      ? 'text-sky-700 dark:text-sky-400 font-semibold'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {sIdx === 0
                    ? stepNote
                    : isLast
                      ? `异或得余数 ${calc.fcs}`
                      : `→ 留后 ${r} 位 ${step.resultBits.slice(1)}`}
                </div>
              </div>
            );
          })}

          {/* 5. Final Remainder Row */}
          <div
            style={{ gridColumn: `1 / span ${divisorCols}` }}
            className="mt-1.5 h-8 flex items-center justify-end pr-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 font-sans"
          >
            余数
          </div>
          <div className="mt-1.5" />
          {Array.from({ length: totalCols }, (_, col) => {
            const remStart = totalCols - r;
            const inRem = col >= remStart;
            const ch = inRem ? calc.fcs[col - remStart] : '';
            return (
              <div
                key={`rem-${col}`}
                onMouseEnter={() => setHoveredCol(col)}
                className={`mt-1.5 h-8 flex items-center justify-center font-bold text-sm transition-colors ${
                  col === dataLen - 1 && showGrid
                    ? 'border-r-2 border-dashed border-amber-400/80 dark:border-amber-500/65'
                    : vLineClass
                } ${
                  inRem
                    ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-y-2 border-emerald-500 dark:border-emerald-400'
                    : colHighlight(col)
                } ${
                  col === remStart
                    ? 'border-l-2 border-emerald-500 dark:border-emerald-400 rounded-l-md'
                    : ''
                } ${
                  col === totalCols - 1
                    ? 'border-r-2 border-emerald-500 dark:border-emerald-400 rounded-r-md'
                    : ''
                }`}
              >
                {ch}
              </div>
            );
          })}
          <div className="mt-1.5 h-8 pl-3 flex items-center text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
            ← FCS = {calc.fcs}（共 {r} 位）
          </div>
        </div>
      </div>

      <div className="px-4 py-2 bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-sky-600/80 inline-block" />
          商位 Q / 除数异或
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-amber-300/80 dark:bg-amber-700 inline-block" />
          末尾补 0 / 下移位（虚线左侧为原数据，右侧为补 0）
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400/80 dark:bg-emerald-600 inline-block" />
          最终余数 FCS（{calc.fcs}）
        </span>
      </div>
    </div>
  );
}
