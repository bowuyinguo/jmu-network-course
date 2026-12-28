import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, RotateCcw } from 'lucide-react';
import { calculateCrc, computeMod2Division, flipBitAt } from '../../utils/crc';

const GENERATORS = [
  { bits: '1101', label: '1101 (x³+x²+1)' },
  { bits: '1011', label: '1011 (x³+x+1)' },
  { bits: '10011', label: '10011 (x⁴+x+1)' },
];

export function CrcLab() {
  const [dataInput, setDataInput] = useState('1011001');
  const [generator, setGenerator] = useState('1101');
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [showSteps, setShowSteps] = useState(false);

  const txResult = useMemo(
    () => calculateCrc(dataInput, generator),
    [dataInput, generator],
  );

  const receivedBits = useMemo(() => {
    let bits = txResult.transmitted;
    flippedIndices.forEach((idx) => {
      if (idx < bits.length) {
        bits = flipBitAt(bits, idx);
      }
    });
    return bits;
  }, [txResult.transmitted, flippedIndices]);

  const rxCheck = useMemo(
    () => computeMod2Division(receivedBits, txResult.generator),
    [receivedBits, txResult.generator],
  );

  const isZeroRemainder = /^0+$/.test(rxCheck.remainder);

  const toggleFlip = (idx: number) => {
    setFlippedIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx],
    );
  };

  return (
    <div className="space-y-6">
      {/* Inputs */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 items-end">
        <div className="md:col-span-5 space-y-1.5">
          <label
            htmlFor="crc-data"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            待发送数据 M（二进制，最多 10 位）
          </label>
          <input
            id="crc-data"
            type="text"
            maxLength={10}
            value={dataInput}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/[^01]/g, '');
              setDataInput(cleaned);
              setFlippedIndices([]);
            }}
            className="w-full px-3.5 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-600 tabular-nums"
          />
        </div>

        <div className="md:col-span-5 space-y-1.5">
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            生成多项式除数 P
          </span>
          <div className="flex flex-wrap gap-1.5">
            {GENERATORS.map((g) => (
              <button
                key={g.bits}
                type="button"
                onClick={() => {
                  setGenerator(g.bits);
                  setFlippedIndices([]);
                }}
                className={`px-3 py-2 text-xs font-mono font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  generator === g.bits
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-2 flex md:justify-end">
          <button
            type="button"
            onClick={() => setFlippedIndices([])}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>清除干扰</span>
          </button>
        </div>
      </div>

      {/* Interactive Channel Bit Strip */}
      <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            发送帧 = 数据 M + 冗余码 FCS（<strong className="text-slate-700 dark:text-slate-200">点击任意一位比特</strong>模拟信道噪声翻转）
          </span>
          <span className="font-mono text-slate-700 dark:text-slate-300 tabular-nums">
            补 {txResult.generator.length - 1} 个 0 → 算出 FCS ={' '}
            <strong className="text-sky-700 dark:text-sky-400">{txResult.fcs}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {receivedBits.split('').map((bit, idx) => {
            const isFcs = idx >= txResult.dataBits.length;
            const isFlipped = flippedIndices.includes(idx);

            let cls = isFcs
              ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-400 dark:border-sky-600 text-sky-900 dark:text-sky-200'
              : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100';
            if (isFlipped) {
              cls = 'bg-rose-600 border-rose-700 text-white ring-2 ring-rose-300';
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleFlip(idx)}
                title={`点击翻转第 ${idx + 1} 位`}
                className={`w-11 py-2.5 rounded-lg border text-center transition-all hover:-translate-y-0.5 ${cls}`}
              >
                <div className="font-mono text-base font-semibold tabular-nums">{bit}</div>
                <div
                  className={`text-[9px] font-mono mt-0.5 ${
                    isFlipped
                      ? 'text-white/90'
                      : isFcs
                        ? 'text-sky-700 dark:text-sky-400'
                        : 'text-slate-400'
                  }`}
                >
                  {isFlipped ? '误码' : isFcs ? 'FCS' : `M${idx + 1}`}
                </div>
              </button>
            );
          })}
        </div>

        {/* Receiver Verification Outcome */}
        <div
          className={`p-4 rounded-lg border flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
            isZeroRemainder
              ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50/70 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
          }`}
        >
          <div className="flex items-start gap-2.5 text-sm">
            {isZeroRemainder ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-semibold">
                {isZeroRemainder
                  ? '余数 R = ' + rxCheck.remainder + ' · 判定无差错，接收该帧'
                  : '余数 R = ' + rxCheck.remainder + ' ≠ 0 · 检测到比特差错，丢弃该帧'}
              </div>
              <div className="mt-1 font-mono text-xs tabular-nums">
                接收端算式：{receivedBits} ÷ {txResult.generator}（模 2 除 / 异或）→ 余数{' '}
                {rxCheck.remainder}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSteps((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/90 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 rounded-md hover:bg-white dark:hover:bg-slate-800 whitespace-nowrap self-start sm:self-center"
          >
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                showSteps ? 'rotate-180' : ''
              }`}
            />
            <span>{showSteps ? '收起发送端算式' : '看模 2 除法步骤'}</span>
          </button>
        </div>

        {/* Expandable Step-by-Step Mod-2 Derivation (Animated) */}
        <div
          aria-hidden={!showSteps}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            showSteps ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div
              className={`pt-4 border-t border-slate-200 dark:border-slate-700 space-y-2 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                showSteps ? 'translate-y-0' : '-translate-y-1.5'
              }`}
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">
                发送端计算 FCS 的模 2 除法过程（规则：同 0 异 1，不借位不进位）：被除数{' '}
                <span className="font-mono text-slate-900 dark:text-slate-100">
                  {txResult.paddedData}
                </span>{' '}
                ÷ 除数{' '}
                <span className="font-mono text-slate-900 dark:text-slate-100">
                  {txResult.generator}
                </span>
              </p>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[420px] text-left font-mono text-xs tabular-nums border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                      <th className="py-1.5 pr-3">步骤</th>
                      <th className="py-1.5 px-3">当前窗口</th>
                      <th className="py-1.5 px-3">商位</th>
                      <th className="py-1.5 px-3">异或减数</th>
                      <th className="py-1.5 pl-3">异或结果</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700 text-slate-700 dark:text-slate-300">
                    {txResult.steps.map((st, idx) => (
                      <tr key={idx}>
                        <td className="py-1.5 pr-3 text-slate-400">#{idx + 1}</td>
                        <td className="py-1.5 px-3">{st.windowBits}</td>
                        <td className="py-1.5 px-3 font-semibold text-sky-700 dark:text-sky-400">
                          {st.quotientBit}
                        </td>
                        <td className="py-1.5 px-3">{st.xorBits}</td>
                        <td className="py-1.5 pl-3 font-semibold">{st.resultBits}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Important exam warning */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <span className="font-semibold text-slate-900 dark:text-slate-100">高频易错提醒：</span>
        CRC 只能实现<strong className="text-slate-900 dark:text-slate-100">无比特差错接收</strong>，
        <strong className="text-slate-900 dark:text-slate-100">不负责纠错</strong>
        （发现错直接丢弃）。而且“无差错接收 ≠ 可靠传输”——它不保证数据不丢失、不重复、不失序，这些通常由上层（如 TCP）补充确认和重传机制完成。
      </div>
    </div>
  );
}
