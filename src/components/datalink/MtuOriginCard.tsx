import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface MtuPreset {
  value: number;
  label: string;
  tag: string;
  note: string;
}

const MTU_PRESETS: MtuPreset[] = [
  {
    value: 46,
    label: '46 B',
    tag: '最小帧载荷',
    note: '为了凑够 64B 最小帧长（CSMA/CD 2τ 下限），光首尾与线缆间隙就要 38B，有效占比太低。',
  },
  {
    value: 576,
    label: '576 B',
    tag: '早期 IP 基准',
    note: 'RFC 791 规定的 IPv4 最小必须能接收的分组长度（512B 数据 + 64B 头部余量），适合低速拨号链路。',
  },
  {
    value: 1492,
    label: '1492 B',
    tag: '家用 PPPoE',
    note: '宽带拨号 PPPoE 要在以太网载荷里再占 8B（6B PPPoE + 2B PPP），所以留给 IP 的 MTU 变成 1500 − 8 = 1492B。',
  },
  {
    value: 1500,
    label: '1500 B',
    tag: '标准以太网',
    note: '1980 年 DIX 以太网定下的黄金平衡点：装得进当年 2KB 网卡缓存、线缆有效率达 97.5%，10Mbps 霸线仅约 1.23ms。',
  },
  {
    value: 9000,
    label: '9000 B',
    tag: '巨型帧 Jumbo',
    note: '现代全双工数据中心/存储内网手动开启：有效率升至 99.6%，减少 CPU 中断，但公网路由器默认不兼容。',
  },
];

const ORIGIN_REASONS = [
  {
    title: '① 1980 年代网卡内存贵（≤ 2KB）',
    body: '早期 SRAM 非常昂贵，一块网卡收发缓冲区常只有 2KB（2048B）。1500B 载荷 + 18B 首尾 + 8B 前导码 = 1526B，刚好塞进 2KB 芯片还留有余量。',
  },
  {
    title: '② 共享总线公平性（别一直霸线）',
    body: '在 10Mbps 半双工同轴缆上，发一个 1500B 帧约占 1.23ms。如果定成几万字节，一台机传大文件就会长时间堵死总线，别人发小包/键盘响应全卡住。',
  },
  {
    title: '③ 效率够高 + 坏包重传代价小',
    body: '帧太短，固定 38B 开销（18B 帧头尾 + 8B 前导 + 12B 帧间间隔）占比太高；到 1500B 时线缆效率已达 97.5%，再放大到 9000B 只多赚 2.1%，且出错重传更亏。',
  },
  {
    title: '④ 为什么不是 1024？还撞出 0x0600',
    body: '1024B 偏小，1500B 是人类好记的十进制整数。后来 IEEE 802.3 顺势把大于 1500 的首个整十六进制百位 0x0600（1536）定为“长度 / 类型”分界线！',
  },
];

export function MtuOriginCard() {
  const [payload, setPayload] = useState<number>(1500);
  const [showBreakdown, setShowBreakdown] = useState<boolean>(false);

  const macOverhead = 18; // 6B dst + 6B src + 2B type + 4B FCS
  const phyOverhead = 20; // 7B preamble + 1B SFD + 12B IFG
  const totalFrame = payload + macOverhead;
  const totalWire = totalFrame + phyOverhead;

  const macEfficiency = (payload / totalFrame) * 100;
  const wireEfficiency = (payload / totalWire) * 100;
  const occupyMs10M = (totalWire * 8) / 10000; // ms on 10 Mbps Ethernet
  const fits2Kb = payload + macOverhead + 8 <= 2048;

  const activePreset = MTU_PRESETS.find((p) => p.value === payload);

  // TCP/IP overhead deduction hint
  const tcpMss = Math.max(0, payload - 40);

  return (
    <div
      id="mtu-origin"
      className="scroll-mt-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <p className="font-mono text-xs text-sky-700 dark:text-sky-400">
            常见追问 · 以太网历史上的工程权衡
          </p>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
            MTU 1500 字节到底是怎么来的？（不是 1024，也不是拍脑袋）
          </h3>
        </div>
        <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
          DIX Ethernet · 1980
        </span>
      </div>

      {/* 4 concise historical reasons */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {ORIGIN_REASONS.map((item) => (
          <div
            key={item.title}
            className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-1.5"
          >
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              {item.title}
            </p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {item.body}
            </p>
          </div>
        ))}
      </div>

      {/* Interactive MTU Efficiency & Latency Sandbox */}
      <div className="p-4 sm:p-5 rounded-xl bg-slate-50/70 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {MTU_PRESETS.map((p) => {
              const active = payload === p.value;
              return (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPayload(p.value)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                    active
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                  }`}
                >
                  {p.label} · {p.tag}
                </button>
              );
            })}
          </div>

          <span className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
            当前载荷：<strong className="text-sky-700 dark:text-sky-400">{payload} B</strong>
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            <span>拖动体验载荷大小（46 B ~ 9000 B）</span>
            <span>MAC 帧总长：{totalFrame} B / 线缆总占用：{totalWire} B</span>
          </div>
          <input
            type="range"
            min={46}
            max={9000}
            step={2}
            value={payload}
            onChange={(e) => setPayload(Number(e.target.value))}
            aria-label="MTU 载荷字节数"
            className="w-full lab-slider"
          />
        </div>

        {/* Visual Efficiency Bar */}
        <div className="space-y-1.5">
          <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
            <div
              className="h-full bg-emerald-500 transition-all duration-150"
              style={{ width: `${wireEfficiency}%` }}
              title={`有效载荷 ${wireEfficiency.toFixed(1)}%`}
            />
            <div
              className="h-full bg-amber-500 transition-all duration-150"
              style={{ width: `${((macOverhead + phyOverhead) / totalWire) * 100}%` }}
              title={`固定开销 ${(100 - wireEfficiency).toFixed(1)}%`}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <span>
              有效载荷占比（绿）：<strong className="text-emerald-700 dark:text-emerald-400">{wireEfficiency.toFixed(1)}%</strong>
              {' '}· 固定“税费” 38B（黄）：{(100 - wireEfficiency).toFixed(1)}%
            </span>
            <span>仅计 MAC 帧 18B 开销：{macEfficiency.toFixed(1)}%</span>
          </div>
        </div>

        {/* 4 Key Metrics */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 text-xs">
          <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-0.5">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">线缆有效率</div>
            <div className="font-mono text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {wireEfficiency.toFixed(1)}%
            </div>
            <div className="text-[10px] text-slate-400">含 8B 前导 + 12B IFG</div>
          </div>

          <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-0.5">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">10Mbps 占线时长</div>
            <div className="font-mono text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {occupyMs10M.toFixed(2)} ms
            </div>
            <div className="text-[10px] text-slate-400">单帧发完所需时间</div>
          </div>

          <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-0.5">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">1980 年 2KB 缓存</div>
            <div
              className={`font-mono text-sm font-bold tabular-nums pt-0.5 ${
                fits2Kb
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {fits2Kb ? '✓ 装得下' : '× 超出 2048B'}
            </div>
            <div className="text-[10px] text-slate-400 tabular-nums">
              需 {payload + macOverhead + 8} B 缓冲
            </div>
          </div>

          <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-0.5">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">TCP 实际 MSS</div>
            <div className="font-mono text-base font-bold text-slate-900 dark:text-slate-100 tabular-nums">
              {tcpMss} B
            </div>
            <div className="text-[10px] text-slate-400">扣除 20B IP + 20B TCP</div>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {activePreset ? (
            <>
              <strong className="text-slate-900 dark:text-slate-100">
                {activePreset.label}（{activePreset.tag}）：
              </strong>
              {activePreset.note}
            </>
          ) : payload > 1500 ? (
            <>
              超过标准 1500B 后，虽然有效率从 97.5% 缓慢涨到{' '}
              <strong className="font-mono">{wireEfficiency.toFixed(1)}%</strong>，但边际收益已经很小；当年既塞不进 2KB 缓存、也会让 10Mbps 共享网延迟暴增，因此如今只在封闭高速内网才手动开启巨型帧。
            </>
          ) : (
            <>
              当前载荷偏小：固定 38B 开销占比偏高，有效率仅{' '}
              <strong className="font-mono">{wireEfficiency.toFixed(1)}%</strong>。对比 1500B 的 97.5%，你就明白为什么以太网既不能太短也不能太长。
            </>
          )}
        </p>
      </div>

      {/* Collapsible practical chain note: 1500 -> 1492 -> 1460 */}
      <div>
        <button
          type="button"
          onClick={() => setShowBreakdown((v) => !v)}
          aria-expanded={showBreakdown}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-slate-400 transition-colors"
        >
          <span>{showBreakdown ? '收起' : '展开'}日常抓包/宽带常见数字连环套：1518 → 1500 → 1492 → 1460</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-200 ${
              showBreakdown ? 'rotate-180' : ''
            }`}
          />
        </button>

        <div
          aria-hidden={!showBreakdown}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            showBreakdown ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="mt-2.5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs leading-relaxed text-slate-600 dark:text-slate-300 space-y-1.5">
              <p>
                • <strong className="font-mono text-slate-900 dark:text-slate-100">1518 B</strong>：标准 Ethernet II MAC 帧上限（6B 目的 + 6B 源 + 2B 类型 + 1500B 载荷 + 4B FCS）。若带 802.1Q VLAN 标签则是 <strong className="font-mono">1522 B</strong>。
              </p>
              <p>
                • <strong className="font-mono text-slate-900 dark:text-slate-100">1500 B（MTU）</strong>：剥掉以太网首尾后，留给网络层 <strong>IPv4 数据报</strong>的最大总长度（不含 MAC 头尾）。
              </p>
              <p>
                • <strong className="font-mono text-slate-900 dark:text-slate-100">1492 B（PPPoE MTU）</strong>：家用宽带 PPPoE 拨号多套了一层 8B 头部（6B PPPoE + 2B PPP 协议号），所以常见路由器拨号 MTU 会设为 1492B。
              </p>
              <p>
                • <strong className="font-mono text-slate-900 dark:text-slate-100">1460 B（TCP MSS）</strong>：从 1500B 再扣掉 20B IPv4 首部 + 20B TCP 首部，才是你网页/文件数据真正单次能装下的净载荷（若是 PPPoE 则是 1452B）。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
