import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Binary,
  CheckCircle2,
  ChevronDown,
  Plus,
  RotateCcw,
} from 'lucide-react';

enum IndustrialTab {
  PPP = 'ppp',
  HDLC = 'hdlc',
  ETHERNET = 'ethernet',
}

interface PppByte {
  id: number;
  val: number;
}

const INITIAL_PPP: PppByte[] = [
  { id: 1, val: 0x48 }, // H
  { id: 2, val: 0x7e }, // Flag collision
  { id: 3, val: 0x7d }, // Escape collision
  { id: 4, val: 0x49 }, // I
];

const toHex = (n: number) => n.toString(16).toUpperCase().padStart(2, '0');
const toBin = (n: number) => n.toString(2).padStart(8, '0');

function applyBitStuffing(rawBits: string): {
  stuffed: { bit: string; inserted: boolean }[];
  unstuffed: string;
} {
  const stuffed: { bit: string; inserted: boolean }[] = [];
  let ones = 0;

  for (const ch of rawBits) {
    stuffed.push({ bit: ch, inserted: false });
    if (ch === '1') {
      ones += 1;
      if (ones === 5) {
        stuffed.push({ bit: '0', inserted: true });
        ones = 0;
      }
    } else {
      ones = 0;
    }
  }

  // Receiver removes the 0 immediately following five consecutive 1s
  let unstuffed = '';
  let rxOnes = 0;
  let skipNextZero = false;
  for (const item of stuffed) {
    if (skipNextZero) {
      skipNextZero = false;
      if (item.bit === '0') continue;
    }
    unstuffed += item.bit;
    if (item.bit === '1') {
      rxOnes += 1;
      if (rxOnes === 5) {
        skipNextZero = true;
        rxOnes = 0;
      }
    } else {
      rxOnes = 0;
    }
  }

  return { stuffed, unstuffed };
}

export function IndustrialProtocolsLab() {
  const [tab, setTab] = useState<IndustrialTab>(IndustrialTab.PPP);

  // PPP state
  const [pppBytes, setPppBytes] = useState<PppByte[]>(INITIAL_PPP);
  const [pppStuffing, setPppStuffing] = useState<boolean>(true);
  const [showPppBin, setShowPppBin] = useState<boolean>(false);

  // HDLC state
  const [hdlcBits, setHdlcBits] = useState<string>('011111101111101');

  const pppResult = useMemo(() => {
    const wire: { hex: string; bin: string; kind: 'flag' | 'esc' | 'xor' | 'data' | 'bad' }[] = [
      { hex: '7E', bin: toBin(0x7e), kind: 'flag' },
    ];

    pppBytes.forEach((b) => {
      if (b.val === 0x7e || b.val === 0x7d) {
        if (pppStuffing) {
          wire.push({ hex: '7D', bin: toBin(0x7d), kind: 'esc' });
          const xored = b.val ^ 0x20;
          wire.push({ hex: toHex(xored), bin: toBin(xored), kind: 'xor' });
        } else {
          wire.push({ hex: toHex(b.val), bin: toBin(b.val), kind: b.val === 0x7e ? 'bad' : 'data' });
        }
      } else {
        wire.push({ hex: toHex(b.val), bin: toBin(b.val), kind: 'data' });
      }
    });

    wire.push({ hex: '7E', bin: toBin(0x7e), kind: 'flag' });

    const truncatedAt = wire.findIndex((item, idx) => idx > 0 && idx < wire.length - 1 && item.kind === 'bad');
    return { wire, truncatedAt };
  }, [pppBytes, pppStuffing]);

  const hdlcResult = useMemo(() => applyBitStuffing(hdlcBits), [hdlcBits]);
  const insertedCount = hdlcResult.stuffed.filter((item) => item.inserted).length;

  const appendPpp = (val: number) => {
    setPppBytes((prev) => (prev.length >= 8 ? prev : [...prev, { id: Date.now() + Math.random(), val }]));
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      {/* Sub-navigation */}
      <div className="border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 pt-4 flex items-center gap-2 overflow-x-auto">
        {[
          { id: IndustrialTab.PPP, label: 'PPP 字节填充', sub: '0x7E / 7D 5E' },
          { id: IndustrialTab.HDLC, label: 'HDLC 零比特填充', sub: '逢 5 个 1 插 0' },
          { id: IndustrialTab.ETHERNET, label: '以太网 / Wi-Fi', sub: '前导码 · CRC-32 · ACK/FEC' },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`pb-3.5 px-3 text-left border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <div className="text-sm font-semibold">{item.label}</div>
              <div className="font-mono text-[11px] font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                {item.sub}
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-5 sm:p-6">
        {/* PPP View */}
        {tab === IndustrialTab.PPP && (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg self-start">
                <button
                  type="button"
                  onClick={() => setPppStuffing(false)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    !pppStuffing
                      ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  未填充（会截断）
                </button>
                <button
                  type="button"
                  onClick={() => setPppStuffing(true)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    pppStuffing
                      ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  PPP 填充（7D 5E / 5D）
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-slate-500 dark:text-slate-400">插入字节：</span>
                <button
                  type="button"
                  onClick={() => appendPpp(0x7e)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 font-mono bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 rounded-md hover:bg-amber-100"
                >
                  <Plus className="w-3 h-3" /> 7E
                </button>
                <button
                  type="button"
                  onClick={() => appendPpp(0x7d)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 font-mono bg-violet-50 dark:bg-violet-950/60 text-violet-800 dark:text-violet-300 border border-violet-300 dark:border-violet-700 rounded-md hover:bg-violet-100"
                >
                  <Plus className="w-3 h-3" /> 7D
                </button>
                <button
                  type="button"
                  onClick={() => appendPpp(0x41)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 font-mono bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Plus className="w-3 h-3" /> 41
                </button>
                <button
                  type="button"
                  onClick={() => setPppBytes(INITIAL_PPP)}
                  className="inline-flex items-center gap-1 px-2 py-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                >
                  <RotateCcw className="w-3 h-3" /> 重置
                </button>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  真实 PPP 规则：<span className="font-mono">0x7E → 7D 5E</span> ·{' '}
                  <span className="font-mono">0x7D → 7D 5D</span>（与 <span className="font-mono">0x20</span> 异或）
                </span>
                <button
                  type="button"
                  onClick={() => setShowPppBin((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Binary className="w-3 h-3" />
                  <span>{showPppBin ? '隐藏二进制' : '查看二进制'}</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-200 ${showPppBin ? 'rotate-180' : ''}`}
                  />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {pppResult.wire.map((item, idx) => {
                  const afterTrunc = pppResult.truncatedAt !== -1 && idx > pppResult.truncatedAt;
                  let cls =
                    'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100';
                  let tag = '数据';
                  if (item.kind === 'flag') {
                    cls =
                      'bg-sky-50 dark:bg-sky-950/60 border-sky-400 dark:border-sky-600 text-sky-900 dark:text-sky-200';
                    tag = idx === 0 ? '帧头' : '帧尾';
                  } else if (item.kind === 'esc') {
                    cls = 'bg-emerald-600 border-emerald-700 text-white';
                    tag = '转义符';
                  } else if (item.kind === 'xor') {
                    cls =
                      'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200';
                    tag = '异或后';
                  } else if (item.kind === 'bad') {
                    cls = 'bg-rose-600 border-rose-700 text-white ring-2 ring-rose-300';
                    tag = '误截断!';
                  }
                  return (
                    <div
                      key={`${item.hex}-${idx}`}
                      className={`min-w-[52px] px-2.5 py-2 rounded-lg border text-center ${cls} ${
                        afterTrunc ? 'opacity-35 line-through' : ''
                      }`}
                    >
                      <div className="font-mono text-xs font-semibold">0x{item.hex}</div>
                      <div
                        className={`text-[10px] mt-0.5 ${
                          item.kind === 'esc' || item.kind === 'bad'
                            ? 'text-white/90'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {afterTrunc ? '丢弃' : tag}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                aria-hidden={!showPppBin}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  showPppBin ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-700 font-mono text-xs flex flex-wrap gap-2 tabular-nums">
                    {pppResult.wire.map((item, idx) => (
                      <span
                        key={`pb-${idx}`}
                        className={`px-1.5 py-0.5 rounded ${
                          item.kind === 'flag'
                            ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300'
                            : item.kind === 'esc' || item.kind === 'xor'
                              ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 font-semibold'
                              : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {item.bin}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div
                className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
                  pppResult.truncatedAt === -1
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                    : 'bg-rose-50/70 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                }`}
              >
                {pppResult.truncatedAt === -1 ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                )}
                <span>
                  {pppResult.truncatedAt === -1
                    ? '对端收到 7D 后把下一个字节与 0x20 异或还原，完整接收无误。'
                    : '遇到正文中的 0x7E 误判为帧结束，后半段数据被提前截断！'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* HDLC View */}
        {tab === IndustrialTab.HDLC && (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1.5 flex-1 max-w-md">
                <label
                  htmlFor="hdlc-bits"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400"
                >
                  输入原始二进制数据（试试连续输入 5 个以上的 1）
                </label>
                <input
                  id="hdlc-bits"
                  type="text"
                  maxLength={24}
                  value={hdlcBits}
                  onChange={(e) => setHdlcBits(e.target.value.replace(/[^01]/g, ''))}
                  className="w-full px-3.5 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40 tabular-nums"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {['011111101111101', '11111111111', '0111101111110'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setHdlcBits(preset)}
                    className="px-2.5 py-1.5 font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-600 dark:text-slate-300 hover:border-slate-400"
                  >
                    {preset.slice(0, 8)}…
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  标志字段为 <span className="font-mono text-sky-700 dark:text-sky-400">01111110</span>（连续 6 个 1），因此数据中逢 5 个 1 自动插入 1 个{' '}
                  <strong className="text-emerald-700 dark:text-emerald-400">0</strong>
                </span>
                <span className="font-mono tabular-nums">已自动插入 {insertedCount} 个 0</span>
              </div>

              <div className="flex flex-wrap items-center gap-1 font-mono text-sm tabular-nums">
                <span className="px-2 py-1.5 rounded-md bg-sky-50 dark:bg-sky-950/60 border border-sky-400 dark:border-sky-600 text-sky-800 dark:text-sky-300 text-xs font-semibold mr-1">
                  01111110
                </span>
                {hdlcResult.stuffed.map((item, idx) => (
                  <span
                    key={idx}
                    title={item.inserted ? '发送端自动插入的填充 0' : '原始数据比特'}
                    className={`w-7 h-8 inline-flex items-center justify-center rounded border font-semibold ${
                      item.inserted
                        ? 'bg-emerald-600 border-emerald-700 text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {item.bit}
                  </span>
                ))}
                <span className="px-2 py-1.5 rounded-md bg-sky-50 dark:bg-sky-950/60 border border-sky-400 dark:border-sky-600 text-sky-800 dark:text-sky-300 text-xs font-semibold ml-1">
                  01111110
                </span>
              </div>

              <div className="text-xs font-mono text-slate-600 dark:text-slate-300 pt-3 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 tabular-nums">
                <span>接收端去掉 5 个 1 后的 0：{hdlcResult.unstuffed || '（空）'}</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-sans font-medium">
                  {hdlcResult.unstuffed === hdlcBits ? '● 与原始数据完全一致' : ''}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Ethernet / Wi-Fi / FEC View */}
        {tab === IndustrialTab.ETHERNET && (
          <div className="space-y-5">
            <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                以太网 802.3 帧结构：不靠 <span className="font-mono">0x7E</span> 夹住，而是靠<strong>前导码同步 + 帧间静默间隔（IFG）</strong>定界，省掉字节转义开销
              </p>
              <div className="flex flex-wrap items-stretch gap-2 font-mono text-xs">
                {[
                  { name: '前导码', size: '7B', cls: 'bg-sky-50 dark:bg-sky-950/60 border-sky-300 dark:border-sky-700 text-sky-900 dark:text-sky-200' },
                  { name: 'SFD 起始符', size: '1B (0xAB)', cls: 'bg-sky-100 dark:bg-sky-900/60 border-sky-400 dark:border-sky-600 text-sky-900 dark:text-sky-100' },
                  { name: '目的/源 MAC + 类型', size: '14B', cls: 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200' },
                  { name: 'IP 数据载荷', size: '46–1500B', cls: 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 flex-1 min-w-[120px]' },
                  { name: 'FCS (CRC-32)', size: '4B', cls: 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 dark:border-amber-600 text-amber-900 dark:text-amber-200' },
                  { name: 'IFG 帧间间隔', size: '静默 12B 时间', cls: 'bg-slate-100 dark:bg-slate-800 border-dashed border-slate-400 dark:border-slate-600 text-slate-600 dark:text-slate-300' },
                ].map((blk) => (
                  <div key={blk.name} className={`px-3 py-2.5 rounded-lg border text-center ${blk.cls}`}>
                    <div className="font-semibold">{blk.name}</div>
                    <div className="text-[10px] opacity-80 mt-0.5 tabular-nums">{blk.size}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-sm">
              <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl space-y-1.5">
                <p className="font-mono text-xs text-amber-700 dark:text-amber-400">检错 · CRC-32</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">以太网 / Wi-Fi 通用</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  网卡发帧时算出 32 位校验值填入帧尾 FCS，接收端重算对不上直接丢弃，不打扰操作系统。
                </p>
              </div>
              <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl space-y-1.5">
                <p className="font-mono text-xs text-sky-700 dark:text-sky-400">重传 · ARQ / ACK</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">Wi-Fi 802.11 常用</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  无线干扰大，收到好帧就回 ACK（或批量 Block ACK）；有线以太网追求高速，重传交给上层 TCP。
                </p>
              </div>
              <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl space-y-1.5">
                <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">纠错 · FEC</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">高速光传输 / 卫星</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  额外携带纠错冗余位，接收端不等重传就能当场修好少量错位，适合对时延极其敏感的链路。
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
