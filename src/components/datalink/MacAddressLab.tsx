import { useMemo, useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';

interface MacPreset {
  label: string;
  mac: string;
  tag: string;
  note: string;
}

const MAC_PRESETS: MacPreset[] = [
  {
    label: '厂商网卡（全球单播）',
    mac: '00:1A:2B:3C:4D:5E',
    tag: 'OUI + 厂商编号',
    note: '第 0 字节二进制最低两位是 00：全球唯一管理（出厂烧录）+ 单播地址。',
  },
  {
    label: '手机随机 MAC（防追踪）',
    mac: '02:A4:7C:19:8E:01',
    tag: '本地管理 U/L=1',
    note: '第 0 字节 0x02 次低位为 1（本地管理）：iOS / Android 连公共 Wi-Fi 时自动生成的假 MAC。',
  },
  {
    label: '局域网广播地址',
    mac: 'FF:FF:FF:FF:FF:FF',
    tag: '全 1 广播',
    note: 'ARP 问“谁的 IP 是 192.168.1.1？”时用它向同一局域网所有设备喊话。',
  },
  {
    label: 'IPv4 组播（mDNS）',
    mac: '01:00:5E:00:00:FB',
    tag: '组播 I/G=1',
    note: '第 0 字节最低位为 1（组播）：局域网设备发现（AirDrop/打印机）等一对多场景。',
  },
  {
    label: 'Docker 容器网桥（示例 LAA）',
    mac: 'DE:6F:3A:00:00:01',
    tag: '本地管理 LAA',
    note: '首字节 0xDE 二进制末尾第二位为 1（LAA），由内核/Docker 随机生成，不走 IEEE 厂商库。',
  },
];

interface EtherTypeInfo {
  code: string;
  name: string;
  desc: string;
}

const ETHER_TYPES: EtherTypeInfo[] = [
  { code: '0x0800', name: 'IPv4', desc: '常见网页、视频、游戏数据包，拆封后交给 IPv4 协议栈。' },
  { code: '0x0806', name: 'ARP', desc: '地址解析协议：根据目标 IP 问出对面网卡的 48 位 MAC 地址。' },
  { code: '0x86DD', name: 'IPv6', desc: '新一代 128 位 IP 分组，拆封后交给 IPv6 协议栈。' },
  { code: '0x8100', name: 'VLAN (802.1Q)', desc: '带 4 字节虚拟局域网标签与 802.1p 优先级字段（办公网常见）。' },
];

function parseMacBytes(raw: string): number[] | null {
  const clean = raw.replace(/[^0-9a-fA-F]/g, '');
  if (clean.length !== 12) return null;
  const bytes: number[] = [];
  for (let i = 0; i < 12; i += 2) {
    bytes.push(parseInt(clean.slice(i, i + 2), 16));
  }
  return bytes;
}

function toHex2(n: number): string {
  return n.toString(16).toUpperCase().padStart(2, '0');
}

function toBin8(n: number): string {
  return n.toString(2).padStart(8, '0');
}

interface MacAddressLabProps {
  macInput?: string;
  onMacInputChange?: (next: string) => void;
}

export function MacAddressLab({
  macInput: controlledMac,
  onMacInputChange,
}: MacAddressLabProps = {}) {
  const [internalMac, setInternalMac] = useState<string>('00:1A:2B:3C:4D:5E');
  const macInput = controlledMac ?? internalMac;
  const setMacInput = onMacInputChange ?? setInternalMac;
  const [showRawBin, setShowRawBin] = useState<boolean>(false);
  const [showPreamble, setShowPreamble] = useState<boolean>(false);
  const [payloadBytes, setPayloadBytes] = useState<number>(20);
  const [etherTypeIdx, setEtherTypeIdx] = useState<number>(0);

  const bytes = useMemo(() => parseMacBytes(macInput), [macInput]);
  const isValid = bytes !== null;
  const byte0 = bytes ? bytes[0] : 0;
  const isBroadcast = bytes ? bytes.every((b) => b === 0xff) : false;
  const igBit = bytes ? byte0 & 1 : 0; // bit 0 (LSB): 0 = Unicast, 1 = Multicast
  const ulBit = bytes ? (byte0 >> 1) & 1 : 0; // bit 1: 0 = Globally unique, 1 = Locally administered

  const actualPayload = Math.max(46, Math.min(1500, payloadBytes));
  const paddedBytes = actualPayload - payloadBytes > 0 ? actualPayload - payloadBytes : 0;
  const macFrameTotal = 6 + 6 + 2 + actualPayload + 4;
  const wireTotal = macFrameTotal + 8; // + 7B Preamble + 1B SFD
  const activeType = ETHER_TYPES[etherTypeIdx];

  return (
    <div className="space-y-6">
      {/* Lab 1: 48-bit MAC Address Anatomy */}
      <div
        id="mac-lab"
        className="scroll-mt-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              交互拆解 ①：48 位以太网 MAC 地址（6 字节 = 12 个十六进制数）
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              牢记 <strong>24 + 24 bit</strong>（<strong>前 6 位 + 后 6 位</strong>十六进制）——别掉进 C 选项「前 8 + 后 8」的坑！
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {MAC_PRESETS.map((p) => {
              const active = macInput.toUpperCase() === p.mac;
              return (
                <button
                  key={p.mac}
                  type="button"
                  onClick={() => setMacInput(p.mac)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom MAC Input */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <label className="text-xs font-medium text-slate-600 dark:text-slate-400 shrink-0" htmlFor="mac-input">
            输入任意 MAC：
          </label>
          <input
            id="mac-input"
            type="text"
            value={macInput}
            onChange={(e) => setMacInput(e.target.value)}
            placeholder="例如 00:1A:2B:3C:4D:5E 或 00-1A-2B-3C-4D-5E"
            className={`w-full sm:max-w-xs px-3 py-1.5 text-sm font-mono rounded-lg border bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40 ${
              isValid
                ? 'border-slate-300 dark:border-slate-700'
                : 'border-rose-400 dark:border-rose-500'
            }`}
          />
          {!isValid ? (
            <span className="text-xs text-rose-600 dark:text-rose-400">
              请输入 12 位十六进制字符（0–9 / A–F，支持冒号或短横线分隔）。
            </span>
          ) : (
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              已解析：6 字节 = 12 个 Hex = <strong className="text-emerald-700 dark:text-emerald-400">48 bit</strong>
            </span>
          )}
        </div>

        {/* Two-half visual split: OUI (24 bit) vs NIC Specific (24 bit) */}
        {bytes && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {/* Left 24 bit: OUI */}
              <div className="p-4 rounded-xl bg-sky-50/75 dark:bg-sky-950/35 border border-sky-200 dark:border-sky-800 space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-sky-800 dark:text-sky-300">
                    前 3 字节 · OUI（IEEE 统一分配）
                  </span>
                  <span className="font-mono text-[11px] text-sky-700/80 dark:text-sky-400 tabular-nums">
                    6 位十六进制 = 24 bit
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {bytes.slice(0, 3).map((b, idx) => (
                    <div
                      key={idx}
                      className="py-2.5 px-2 rounded-lg bg-white dark:bg-slate-900 border border-sky-200/80 dark:border-sky-700/70 text-center"
                    >
                      <div className="font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                        {toHex2(b)}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                        Byte {idx}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-sky-900/80 dark:text-sky-200/80">
                  组织唯一标识符（Organizationally Unique Identifier），相当于“厂商代码”。
                </p>
              </div>

              {/* Right 24 bit: NIC Specific */}
              <div className="p-4 rounded-xl bg-emerald-50/75 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-emerald-800 dark:text-emerald-300">
                    后 3 字节 · 厂商自行分配
                  </span>
                  <span className="font-mono text-[11px] text-emerald-700/80 dark:text-emerald-400 tabular-nums">
                    6 位十六进制 = 24 bit
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {bytes.slice(3, 6).map((b, idx) => (
                    <div
                      key={idx}
                      className="py-2.5 px-2 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200/80 dark:border-emerald-700/70 text-center"
                    >
                      <div className="font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                        {toHex2(b)}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                        Byte {idx + 3}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-emerald-900/80 dark:text-emerald-200/80">
                  同一厂商可独自编号 <span className="font-mono">2²⁴ = 16,777,216</span> 块网卡不重样。
                </p>
              </div>
            </div>

            {/* Decoded Flags Summary */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <Info className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                <strong>类型判定：</strong>
                {isBroadcast ? (
                  <span className="font-mono font-semibold text-amber-700 dark:text-amber-400">
                    全 1 广播地址（Broadcast）
                  </span>
                ) : igBit === 1 ? (
                  <span className="font-mono font-semibold text-indigo-700 dark:text-indigo-400">
                    组播地址（Multicast, I/G=1）
                  </span>
                ) : (
                  <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                    单播地址（Unicast, I/G=0）
                  </span>
                )}
              </span>
              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">|</span>
              <span className="text-slate-700 dark:text-slate-300">
                <strong>管理位（U/L）：</strong>
                {ulBit === 0 ? (
                  <span className="font-mono text-sky-700 dark:text-sky-400">
                    0 = 全球唯一管理（出厂烧录）
                  </span>
                ) : (
                  <span className="font-mono text-amber-700 dark:text-amber-400">
                    1 = 本地管理（如手机随机 MAC / 虚拟机）
                  </span>
                )}
              </span>
            </div>

            {/* Collapsible Raw 48-bit Binary View (default hidden per AGENTS.md) */}
            <div>
              <button
                type="button"
                onClick={() => setShowRawBin((v) => !v)}
                aria-expanded={showRawBin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-slate-400 transition-colors"
              >
                <span>{showRawBin ? '收起' : '查看'}原始 48 位二进制（BIN）与 I/G、U/L 标志位</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    showRawBin ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <div
                aria-hidden={!showRawBin}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  showRawBin ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="mt-2.5 p-4 rounded-xl bg-slate-950 text-slate-100 border border-slate-800 space-y-2.5 font-mono text-xs overflow-x-auto">
                    <div className="flex flex-wrap gap-2">
                      {bytes.map((b, idx) => {
                        const bin = toBin8(b);
                        return (
                          <div
                            key={idx}
                            className={`px-2.5 py-2 rounded-lg border ${
                              idx < 3
                                ? 'border-sky-500/50 bg-sky-950/50'
                                : 'border-emerald-500/50 bg-emerald-950/40'
                            }`}
                          >
                            <div className="text-[10px] text-slate-400 mb-1">
                              Byte {idx} ({toHex2(b)})
                            </div>
                            <div className="tracking-wider tabular-nums">
                              {idx === 0 ? (
                                <>
                                  <span>{bin.slice(0, 6)}</span>
                                  <span
                                    title="U/L 位：0=全球唯一 / 1=本地管理"
                                    className="px-0.5 rounded bg-amber-500/35 text-amber-200 font-bold"
                                  >
                                    {bin[6]}
                                  </span>
                                  <span
                                    title="I/G 位：0=单播 / 1=组播"
                                    className="px-0.5 rounded bg-rose-500/35 text-rose-200 font-bold"
                                  >
                                    {bin[7]}
                                  </span>
                                </>
                              ) : (
                                bin
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <p className="font-sans text-[11px] text-slate-400">
                      Byte 0 末尾两位：<span className="text-amber-300 font-mono">U/L</span>（黄底，0 全球 / 1 本地随机）与{' '}
                      <span className="text-rose-300 font-mono">I/G</span>（红底，0 单播 / 1 组播）。因为以太网最低位先发，所以“第一字节末尾两位”就是最先判定的两个标志位。
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Lab 2: Interactive Ethernet II MAC Frame Layout */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              交互拆解 ②：以太网 II（Ethernet II）MAC 帧格式与 64~1518B 边界
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              对应本节第二个知识点「MAC 帧」：拖动载荷字节数，看不足 46B 时网卡如何自动填充（Padding）。
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              checked={showPreamble}
              onChange={(e) => setShowPreamble(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-600 accent-sky-600"
            />
            <span>显示物理层 8B 前导码 + SFD</span>
          </label>
        </div>

        {/* Visual Frame Bar */}
        <div className="flex flex-col md:flex-row gap-2 text-xs font-mono">
          {showPreamble && (
            <div className="md:flex-[8] p-3 rounded-xl border border-dashed border-slate-400 dark:border-slate-600 bg-slate-100/80 dark:bg-slate-800/60 space-y-1">
              <div className="font-bold text-slate-600 dark:text-slate-300">前导+SFD · 8B</div>
              <div className="font-sans text-[11px] text-slate-500 dark:text-slate-400">
                7B 同步 + 1B 帧开始（不算帧长）
              </div>
            </div>
          )}
          <div className="md:flex-[9] p-3 rounded-xl bg-sky-50 dark:bg-sky-950/45 border border-sky-200 dark:border-sky-800 space-y-1">
            <div className="font-bold text-sky-800 dark:text-sky-300">目的 MAC · 6B</div>
            <div className="font-sans text-[11px] text-slate-600 dark:text-slate-300">下一跳收件人</div>
          </div>
          <div className="md:flex-[9] p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/45 border border-indigo-200 dark:border-indigo-800 space-y-1">
            <div className="font-bold text-indigo-800 dark:text-indigo-300">源 MAC · 6B</div>
            <div className="font-sans text-[11px] text-slate-600 dark:text-slate-300">本跳寄件人</div>
          </div>
          <div className="md:flex-[6] p-3 rounded-xl bg-violet-50 dark:bg-violet-950/45 border border-violet-200 dark:border-violet-800 space-y-1">
            <div className="font-bold text-violet-800 dark:text-violet-300">类型 · 2B</div>
            <div className="font-sans text-[11px] text-slate-600 dark:text-slate-300">
              {activeType.code} ({activeType.name})
            </div>
          </div>
          <div className="md:flex-[22] p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/45 border border-emerald-200 dark:border-emerald-800 space-y-1">
            <div className="font-bold text-emerald-800 dark:text-emerald-300 tabular-nums">
              数据载荷 · {actualPayload}B
              {paddedBytes > 0 ? `（含填 0 补齐 ${paddedBytes}B）` : ''}
            </div>
            <div className="font-sans text-[11px] text-slate-600 dark:text-slate-300">
              范围 46 ~ 1500B（MTU）
            </div>
          </div>
          <div className="md:flex-[6] p-3 rounded-xl bg-amber-50 dark:bg-amber-950/45 border border-amber-200 dark:border-amber-800 space-y-1">
            <div className="font-bold text-amber-800 dark:text-amber-300">FCS · 4B</div>
            <div className="font-sans text-[11px] text-slate-600 dark:text-slate-300">CRC-32 校验</div>
          </div>
        </div>

        {/* Controls: Payload Slider + EtherType Selector */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono tabular-nums">
              <span className="text-slate-600 dark:text-slate-400">上层传入数据量</span>
              <strong className="text-slate-900 dark:text-slate-100">{payloadBytes} B</strong>
            </div>
            <input
              type="range"
              min={8}
              max={1500}
              step={1}
              value={payloadBytes}
              onChange={(e) => setPayloadBytes(Number(e.target.value))}
              aria-label="上层传入数据字节数"
              className="w-full lab-slider"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
              <div className="flex gap-1.5">
                {[20, 46, 1500].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setPayloadBytes(v)}
                    className={`px-2 py-0.5 rounded border transition-colors ${
                      payloadBytes === v
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {v}B
                  </button>
                ))}
              </div>
              <span>
                MAC 帧总长：<strong className="text-emerald-700 dark:text-emerald-400">{macFrameTotal} B</strong>
                {showPreamble && <span>（含前导 {wireTotal} B）</span>}
              </span>
            </div>
            {paddedBytes > 0 && (
              <p className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                不足 46B 时网卡自动补 <strong>{paddedBytes} 个字节的 0</strong>，确保帧总长 ≥ <strong>64 字节</strong>（正好呼应 3.10 节 CSMA/CD 争用期 2τ 推出的下限！）。
              </p>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700 space-y-2.5">
            <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
              切换 2B「类型（EtherType）」字段看拆封去向：
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ETHER_TYPES.map((et, idx) => (
                <button
                  key={et.code}
                  type="button"
                  onClick={() => setEtherTypeIdx(idx)}
                  className={`px-2.5 py-1 rounded-lg border font-mono text-[11px] transition-colors ${
                    etherTypeIdx === idx
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                  }`}
                >
                  {et.code} · {et.name}
                </button>
              ))}
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              <strong className="font-mono text-violet-700 dark:text-violet-400">{activeType.code}</strong>：
              {activeType.desc}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
