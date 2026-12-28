import { useEffect, useState } from 'react';
import { Binary, ChevronDown, Pause, Play, RotateCcw } from 'lucide-react';

const PRESETS = ['HELLO', 'NET24', 'DATA!', 'TCP/IP'];

interface FrameByte {
  label: string;
  byteVal: number;
  hex: string;
  bin: string;
  kind: 'soh' | 'data' | 'eot';
}

function buildFrameBytes(payload: string): FrameByte[] {
  const safe = payload.slice(0, 12);
  const chars = Array.from(safe).map((ch) => {
    const code = ch.charCodeAt(0);
    return {
      label: ch === ' ' ? '␣' : ch,
      byteVal: code,
      hex: `0x${code.toString(16).toUpperCase().padStart(2, '0')}`,
      bin: code.toString(2).padStart(8, '0'),
      kind: 'data' as const,
    };
  });
  return [
    { label: 'SOH', byteVal: 0x01, hex: '0x01', bin: '00000001', kind: 'soh' },
    ...chars,
    { label: 'EOT', byteVal: 0x04, hex: '0x04', bin: '00000100', kind: 'eot' },
  ];
}

export function FramingLab() {
  const [payload, setPayload] = useState('HELLO');
  const [scanIndex, setScanIndex] = useState<number>(0);
  const [isScanning, setIsScanning] = useState<boolean>(true);
  const [showRawEncoding, setShowRawEncoding] = useState<boolean>(false);

  const frameBytes = buildFrameBytes(payload);
  const totalBytes = frameBytes.length;
  const activeIdx = Math.min(scanIndex, totalBytes - 1);
  const activeByte = frameBytes[activeIdx];

  useEffect(() => {
    if (!isScanning) return;
    const timer = window.setInterval(() => {
      setScanIndex((prev) => (prev + 1) % totalBytes);
    }, 680);
    return () => window.clearInterval(timer);
  }, [isScanning, totalBytes]);

  const statusText =
    activeByte.kind === 'soh'
      ? '识别到帧开始符 SOH (0x01)，准备开始接收载荷。'
      : activeByte.kind === 'eot'
        ? '识别到帧结束符 EOT (0x04)，一帧完整收齐，向上交网络层！'
        : `正在顺序读取数据载荷字节：${activeByte.label} (${activeByte.hex})`;

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5 flex-1 max-w-md">
          <label
            htmlFor="framing-payload"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            输入网络层传下来的数据（最多 12 个英文/数字字符）
          </label>
          <input
            id="framing-payload"
            type="text"
            maxLength={12}
            value={payload}
            onChange={(e) => {
              const filtered = e.target.value.replace(/[^\x20-\x7E]/g, '');
              setPayload(filtered);
              setScanIndex(0);
            }}
            placeholder="例如 HELLO"
            className="w-full px-3.5 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setPayload(preset);
                setScanIndex(0);
              }}
              className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md border transition-colors whitespace-nowrap ${
                payload === preset
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Live Frame Visual Strip */}
      <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>封装后的比特流帧结构（帧定界：首部 SOH + 载荷 + 尾部 EOT）</span>
          <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
            总长 {totalBytes} 字节 · 数据 {Math.max(0, totalBytes - 2)} / MTU 1500 字节
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {frameBytes.map((byte, idx) => {
            const isCurrent = idx === activeIdx;
            const styleClass =
              byte.kind === 'soh'
                ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-400 dark:border-sky-600 text-sky-900 dark:text-sky-200'
                : byte.kind === 'eot'
                  ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 dark:border-amber-600 text-amber-900 dark:text-amber-200'
                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100';

            return (
              <button
                key={`${byte.kind}-${idx}`}
                type="button"
                onClick={() => {
                  setIsScanning(false);
                  setScanIndex(idx);
                }}
                className={`min-w-[54px] px-2.5 py-2.5 rounded-lg border text-center transition-all ${styleClass} ${
                  isCurrent
                    ? 'ring-2 ring-slate-900 dark:ring-slate-100 -translate-y-0.5 shadow-sm'
                    : 'opacity-90 hover:opacity-100'
                }`}
              >
                <div className="font-mono text-sm font-semibold">{byte.label}</div>
                <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  {byte.hex}
                </div>
                <div className="text-[10px] mt-1 font-medium text-slate-500 dark:text-slate-400">
                  {byte.kind === 'soh' ? '帧头' : byte.kind === 'eot' ? '帧尾' : `第${idx}字`}
                </div>
              </button>
            );
          })}
        </div>

        {/* Receiver readout bar + Raw Binary/Hex toggle */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-4 border-t border-slate-200 dark:border-slate-700">
          <div className="text-sm text-slate-700 dark:text-slate-300">
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 mr-2 tabular-nums">
              [{activeIdx + 1}/{totalBytes}]
            </span>
            {statusText}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowRawEncoding((v) => !v)}
              aria-expanded={showRawEncoding}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-md transition-colors whitespace-nowrap ${
                showRawEncoding
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Binary className="w-3.5 h-3.5" />
              <span>{showRawEncoding ? '隐藏原始编码' : '查看二进制 / 十六进制'}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  showRawEncoding ? 'rotate-180' : ''
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => setIsScanning((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 whitespace-nowrap"
            >
              {isScanning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isScanning ? '暂停扫描' : '继续扫描'}</span>
            </button>
            <button
              type="button"
              onClick={() => setScanIndex(0)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>从头</span>
            </button>
          </div>
        </div>

        {/* Collapsible Raw HEX & Binary View (Animated, hidden by default) */}
        <div
          aria-hidden={!showRawEncoding}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            showRawEncoding ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div
              className={`pt-4 border-t border-slate-200 dark:border-slate-700 space-y-3 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                showRawEncoding ? 'translate-y-0' : '-translate-y-1.5'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>原始十六进制流（HEX · 空格按字节分隔）</span>
                  <span className="font-mono tabular-nums">{totalBytes} Bytes</span>
                </div>
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg font-mono text-xs leading-relaxed flex flex-wrap gap-x-2 gap-y-1 tabular-nums">
                  {frameBytes.map((b, idx) => (
                    <span
                      key={`hex-${idx}`}
                      className={`px-1 rounded transition-colors duration-150 ${
                        idx === activeIdx
                          ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold'
                          : b.kind === 'soh'
                            ? 'text-sky-700 dark:text-sky-400 font-semibold'
                            : b.kind === 'eot'
                              ? 'text-amber-700 dark:text-amber-400 font-semibold'
                              : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {b.hex}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>原始二进制比特流（BIN · 物理层真实传输的 0/1 序列）</span>
                  <span className="font-mono tabular-nums">{totalBytes * 8} bits</span>
                </div>
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg font-mono text-xs leading-relaxed flex flex-wrap gap-x-2.5 gap-y-1.5 tabular-nums">
                  {frameBytes.map((b, idx) => (
                    <span
                      key={`bin-${idx}`}
                      title={`${b.label} (${b.hex})`}
                      className={`px-1.5 py-0.5 rounded transition-colors duration-150 ${
                        idx === activeIdx
                          ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold'
                          : b.kind === 'soh'
                            ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300'
                            : b.kind === 'eot'
                              ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {b.bin}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Key intuition */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            为什么不能直接发原始比特流？
          </p>
          <p className="mt-1.5 text-slate-700 dark:text-slate-300 leading-relaxed">
            物理层只管搬运一串连续的 0 和 1，如果不在前后贴上「帧头 + 帧尾」，接收端根本分不清哪一段属于同一个数据包，也没法按帧做校验和重传。
          </p>
        </div>
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">帧的长度有限制吗？</p>
          <p className="mt-1.5 text-slate-700 dark:text-slate-300 leading-relaxed">
            有！为了防止一帧太长占满信道、也便于缓存和检错，协议规定了
            <strong className="text-slate-900 dark:text-slate-100">最大传送单元 MTU</strong>
            （例如以太网数据载荷上限为 <strong className="text-slate-900 dark:text-slate-100">1500 字节</strong>）。
          </p>
        </div>
      </div>
    </div>
  );
}
