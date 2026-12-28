import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Binary,
  CheckCircle2,
  ChevronDown,
  Plus,
  RotateCcw,
} from 'lucide-react';

type TokenKind = 'SOH' | 'EOT' | 'ESC' | 'DATA';

interface PayloadToken {
  id: number;
  label: string;
  kind: TokenKind;
}

const INITIAL_TOKENS: PayloadToken[] = [
  { id: 1, label: 'H', kind: 'DATA' },
  { id: 2, label: 'I', kind: 'DATA' },
  { id: 3, label: 'EOT', kind: 'EOT' },
  { id: 4, label: 'ESC', kind: 'ESC' },
  { id: 5, label: 'O', kind: 'DATA' },
  { id: 6, label: 'K', kind: 'DATA' },
];

function tokenToByte(label: string, kind: TokenKind | 'STUFFED_ESC'): number {
  if (kind === 'SOH' || label === 'SOH') return 0x01;
  if (kind === 'EOT' || label === 'EOT') return 0x04;
  if (kind === 'ESC' || kind === 'STUFFED_ESC' || label === 'ESC') return 0x1b;
  return label.charCodeAt(0);
}

export function TransparencyLab() {
  const [tokens, setTokens] = useState<PayloadToken[]>(INITIAL_TOKENS);
  const [stuffingEnabled, setStuffingEnabled] = useState<boolean>(false);
  const [showRawEncoding, setShowRawEncoding] = useState<boolean>(false);

  const appendToken = (label: string, kind: TokenKind) => {
    setTokens((prev) => {
      if (prev.length >= 10) return prev;
      return [...prev, { id: Date.now() + Math.random(), label, kind }];
    });
  };

  const removeLast = () => {
    setTokens((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  const reset = () => {
    setTokens(INITIAL_TOKENS);
    setStuffingEnabled(false);
  };

  const simulation = useMemo(() => {
    const wireTokens: {
      label: string;
      kind: TokenKind | 'STUFFED_ESC';
      note?: string;
      hex: string;
      bin: string;
    }[] = [
      { label: 'SOH', kind: 'SOH', note: '真帧头', hex: '0x01', bin: '00000001' },
    ];

    tokens.forEach((tk) => {
      const isSpecial = tk.kind === 'SOH' || tk.kind === 'EOT' || tk.kind === 'ESC';
      if (stuffingEnabled && isSpecial) {
        wireTokens.push({
          label: 'ESC',
          kind: 'STUFFED_ESC',
          note: '插入转义',
          hex: '0x1B',
          bin: '00011011',
        });
      }
      const code = tokenToByte(tk.label, tk.kind);
      wireTokens.push({
        label: tk.label,
        kind: tk.kind,
        note: isSpecial ? (stuffingEnabled ? '已转义' : '碰撞危险') : undefined,
        hex: `0x${code.toString(16).toUpperCase().padStart(2, '0')}`,
        bin: code.toString(2).padStart(8, '0'),
      });
    });

    wireTokens.push({ label: 'EOT', kind: 'EOT', note: '真帧尾', hex: '0x04', bin: '00000100' });

    const receivedLabels: string[] = [];
    let truncatedAt: number | null = null;
    let skipEscape = false;

    for (let i = 1; i < wireTokens.length; i++) {
      const cur = wireTokens[i];
      if (skipEscape) {
        receivedLabels.push(cur.label);
        skipEscape = false;
        continue;
      }
      if (stuffingEnabled && cur.kind === 'STUFFED_ESC') {
        skipEscape = true;
        continue;
      }
      if (cur.kind === 'EOT') {
        if (i < wireTokens.length - 1) {
          truncatedAt = i;
        }
        break;
      }
      if (cur.kind === 'ESC' && !stuffingEnabled) {
        receivedLabels.push(cur.label);
        continue;
      }
      receivedLabels.push(cur.label);
    }

    const originalLabels = tokens.map((t) => t.label);
    const isExactMatch =
      truncatedAt === null &&
      receivedLabels.length === originalLabels.length &&
      receivedLabels.every((v, idx) => v === originalLabels[idx]);

    return { wireTokens, receivedLabels, truncatedAt, isExactMatch, originalLabels };
  }, [tokens, stuffingEnabled]);

  return (
    <div className="space-y-6">
      {/* Mode Switch & Token Buttons */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setStuffingEnabled(false)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              !stuffingEnabled
                ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            未做转义（会出错）
          </button>
          <button
            type="button"
            onClick={() => setStuffingEnabled(true)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              stuffingEnabled
                ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            字节填充 ESC（正确）
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 dark:text-slate-400 mr-1">往数据里插入：</span>
          <button
            type="button"
            onClick={() => appendToken('EOT', 'EOT')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 font-mono font-medium bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 rounded-md hover:bg-amber-100 dark:hover:bg-amber-900/50"
          >
            <Plus className="w-3 h-3" /> EOT
          </button>
          <button
            type="button"
            onClick={() => appendToken('ESC', 'ESC')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 font-mono font-medium bg-violet-50 dark:bg-violet-950/60 text-violet-800 dark:text-violet-300 border border-violet-300 dark:border-violet-700 rounded-md hover:bg-violet-100 dark:hover:bg-violet-900/50"
          >
            <Plus className="w-3 h-3" /> ESC
          </button>
          <button
            type="button"
            onClick={() => appendToken('SOH', 'SOH')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 font-mono font-medium bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-700 rounded-md hover:bg-sky-100 dark:hover:bg-sky-900/50"
          >
            <Plus className="w-3 h-3" /> SOH
          </button>
          <button
            type="button"
            onClick={() => appendToken('A', 'DATA')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 font-mono font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Plus className="w-3 h-3" /> A
          </button>
          <button
            type="button"
            onClick={removeLast}
            className="px-2.5 py-1.5 font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
          >
            删末尾
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <RotateCcw className="w-3 h-3" /> 重置
          </button>
        </div>
      </div>

      {/* Wire Frame Display */}
      <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">发送端实际发往信道的帧序列</span>
          <div className="flex items-center gap-3">
            <span className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
              共 {simulation.wireTokens.length} 字节
              {stuffingEnabled
                ? `（含 ${simulation.wireTokens.filter((w) => w.kind === 'STUFFED_ESC').length} 个填充 ESC）`
                : ''}
            </span>
            <button
              type="button"
              onClick={() => setShowRawEncoding((v) => !v)}
              aria-expanded={showRawEncoding}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium border rounded-md transition-colors whitespace-nowrap ${
                showRawEncoding
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 dark:border-slate-100'
                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Binary className="w-3 h-3" />
              <span>{showRawEncoding ? '隐藏原始编码' : '查看 HEX / BIN'}</span>
              <ChevronDown
                className={`w-3 h-3 transition-transform duration-200 ${
                  showRawEncoding ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {simulation.wireTokens.map((tk, idx) => {
            const isAfterTrunc = simulation.truncatedAt !== null && idx > simulation.truncatedAt;
            const isTruncPoint = simulation.truncatedAt === idx;
            let cls =
              'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100';

            if (tk.kind === 'SOH' && idx === 0)
              cls =
                'bg-sky-50 dark:bg-sky-950/60 border-sky-400 dark:border-sky-600 text-sky-900 dark:text-sky-200';
            else if (tk.kind === 'EOT' && idx === simulation.wireTokens.length - 1)
              cls =
                'bg-amber-50 dark:bg-amber-950/60 border-amber-400 dark:border-amber-600 text-amber-900 dark:text-amber-200';
            else if (tk.kind === 'STUFFED_ESC')
              cls = 'bg-emerald-600 border-emerald-700 text-white';
            else if (tk.kind === 'EOT' || tk.kind === 'SOH' || tk.kind === 'ESC')
              cls = isTruncPoint
                ? 'bg-rose-600 border-rose-700 text-white ring-2 ring-rose-300'
                : 'bg-amber-100 dark:bg-amber-950/80 border-amber-400 dark:border-amber-600 text-amber-900 dark:text-amber-200';

            return (
              <div
                key={`${tk.label}-${idx}`}
                className={`min-w-[54px] px-2.5 py-2 rounded-lg border text-center transition-all ${cls} ${
                  isAfterTrunc ? 'opacity-35 line-through' : ''
                }`}
              >
                <div className="font-mono text-xs font-semibold">{tk.label}</div>
                <div
                  className={`text-[10px] mt-0.5 ${
                    tk.kind === 'STUFFED_ESC' || isTruncPoint
                      ? 'text-white/90'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {isTruncPoint ? '误判帧尾!' : isAfterTrunc ? '被丢弃' : tk.note ?? '数据'}
                </div>
              </div>
            );
          })}
        </div>

        {/* Collapsible Raw HEX & BIN Panel (Animated, hidden by default) */}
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
              <div className="space-y-1">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  十六进制序列（HEX · ESC = 0x1B）
                </div>
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg font-mono text-xs flex flex-wrap gap-x-2 gap-y-1 tabular-nums">
                  {simulation.wireTokens.map((tk, idx) => (
                    <span
                      key={`h-${idx}`}
                      className={
                        tk.kind === 'STUFFED_ESC'
                          ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                          : tk.kind === 'SOH' && idx === 0
                            ? 'text-sky-700 dark:text-sky-400 font-semibold'
                            : tk.kind === 'EOT' && idx === simulation.wireTokens.length - 1
                              ? 'text-amber-700 dark:text-amber-400 font-semibold'
                              : 'text-slate-700 dark:text-slate-300'
                      }
                    >
                      {tk.hex}
                    </span>
                  ))}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  二进制比特流（BIN · 共 {simulation.wireTokens.length * 8} bits）
                </div>
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg font-mono text-xs flex flex-wrap gap-x-2 gap-y-1.5 tabular-nums">
                  {simulation.wireTokens.map((tk, idx) => (
                    <span
                      key={`b-${idx}`}
                      title={`${tk.label} (${tk.hex})`}
                      className={`px-1.5 py-0.5 rounded ${
                        tk.kind === 'STUFFED_ESC'
                          ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 font-semibold'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {tk.bin}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Receiver Comparison Result */}
        <div
          className={`p-4 rounded-lg border flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between ${
            simulation.isExactMatch
              ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
              : 'bg-rose-50/70 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
          }`}
        >
          <div className="flex items-start gap-2.5 text-sm">
            {simulation.isExactMatch ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-semibold">
                {simulation.isExactMatch
                  ? '接收端成功还原，实现透明传输'
                  : '接收端提前截断帧，后半段数据丢失！'}
              </div>
              <div className="mt-1 font-mono text-xs">
                原始数据：[{simulation.originalLabels.join(' ')}] → 接收结果：[
                {simulation.receivedLabels.join(' ')}]
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Note on Bit Stuffing */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <span className="font-semibold text-slate-900 dark:text-slate-100">
          考点补充 · 零比特填充法：
        </span>
        除了面向字节的 <span className="font-mono text-slate-800 dark:text-slate-200">ESC</span> 字符填充外，HDLC / PPP
        等面向比特的协议使用标志字段{' '}
        <span className="font-mono text-slate-800 dark:text-slate-200">01111110</span>{' '}
        作为帧定界符：发送端在数据里<strong>每遇到 5 个连续的 1 就自动插 1 个 0</strong>
        ，接收端再删掉这 1 个 0，同样实现完美的透明传输。
      </div>
    </div>
  );
}
