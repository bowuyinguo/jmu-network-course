import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Printer,
  XCircle,
} from 'lucide-react';
import { AppRoute } from '../../data/assignments';
import { MacAddressLab } from '../../components/datalink/MacAddressLab';
import { smoothScrollToElement } from '../../utils/smoothScroll';
import { GlossaryCard } from '../../components/GlossaryCard';
import { GLOSSARY_3_11 } from '../../data/glossary';

interface Sec3_11_MacFramePageProps {
  onBackToHub: () => void;
  onNavigate?: (route: AppRoute) => void;
}

const OPTIONS = [
  { key: 'A', label: 'MAC 地址全球唯一', correct: true },
  { key: 'B', label: 'MAC 地址 56 位' },
  {
    key: 'C',
    label: 'MAC 地址中前八位十六进制数由 IEEE 统一分配，后八位十六进制数由厂商自行分配',
  },
  { key: 'D', label: 'Internet 中每个设备都有 MAC 地址' },
];

const OPTION_BREAKDOWN = [
  {
    key: 'A',
    verdict: '正确（教材口径）',
    detail: '出厂烧录进网卡 ROM 的标准硬件地址按 IEEE 规范分配，理论上全球唯一不重样。',
    ok: true,
  },
  {
    key: 'B',
    verdict: '错（长度不对）',
    detail: '以太网 MAC 地址是 48 位（6 字节 = 12 个十六进制数），不是 56 位。',
    ok: false,
  },
  {
    key: 'C',
    verdict: '错（前后拆错）',
    detail: '总共只有 12 个十六进制数！前 6 位（24 bit，OUI）由 IEEE 统一分配，后 6 位（24 bit）由厂商自行分配。',
    ok: false,
  },
  {
    key: 'D',
    verdict: '错（范围太绝对）',
    detail: 'MAC 是以太网/局域网接口地址，点对点 PPP 串口链路或纯虚拟隧道设备没有以太网 MAC；多网卡路由器则有多个 MAC。',
    ok: false,
  },
];

const CONCISE_ANSWER = `3.11 以太网的 MAC 帧 · 登堂入室
1.【单选】A（MAC 地址全球唯一）
排除：B 错在 56 位（应为 48 位 / 6 字节）；C 错在前 8 后 8（应为前 6 位 OUI + 后 6 位厂商编号）；D 错在过于绝对（仅局域网网卡接口有 MAC，非 Internet 所有设备都有）。`;

const FULL_ANSWER = `3.11 以太网的 MAC 帧 · 登堂入室（完整解析版）

1. 答案：A（MAC 地址全球唯一）
   逐项解析：
   - A 正确：按 IEEE 802 规范，烧录在网卡硬件（ROM）中的以太网 MAC 地址（EUI-48）全球唯一，用于在同一局域网内精准识别网卡接口。
   - B 错误：以太网 MAC 地址长度为 48 bit（6 字节 = 12 个十六进制字符），不是 56 位。
   - C 错误：48 bit 平分为 24 bit + 24 bit。每 1 位十六进制对应 4 bit，因此应为“前 6 位十六进制数（OUI，组织唯一标识符）由 IEEE 统一分配，后 6 位十六进制数由厂商自行分配”，而不是前 8 位 + 后 8 位。
   - D 错误：MAC 地址属于局域网/以太网数据链路层接口概念。点对点串口 PPP、纯逻辑虚拟隧道等未必有以太网 MAC；另外一台拥有多张网卡的路由器或服务器会拥有多个 MAC 地址。

※ 工业补充：现代手机/电脑连公共 Wi-Fi 时为防追踪会启用“随机/私有 MAC”，通过把第 0 字节次低位 U/L 置为 1（本地管理地址）来临时覆盖出厂唯一地址。`;

const COMMON_OUIS = [
  { prefix: '00:50:56 / 00:0C:29', sample: '00:50:56:00:00:01', vendor: 'VMware 虚拟网卡', kind: 'UAA（虚拟机常见）' },
  { prefix: '08:00:27', sample: '08:00:27:00:00:01', vendor: 'VirtualBox 虚拟网卡', kind: 'UAA（虚拟机常见）' },
  { prefix: '52:54:00', sample: '52:54:00:00:00:01', vendor: 'QEMU / KVM / libvirt', kind: 'UAA（Linux 虚拟化）' },
  { prefix: '00:15:5D', sample: '00:15:5D:00:00:01', vendor: 'Microsoft Hyper-V / WSL', kind: 'UAA（虚拟交换机）' },
  { prefix: 'B8:27:EB / DC:A6:32', sample: 'B8:27:EB:00:00:01', vendor: 'Raspberry Pi（树莓派）', kind: 'UAA（开发板）' },
  { prefix: 'FC:34:97 / 3C:7C:3F', sample: 'FC:34:97:00:00:01', vendor: 'ASUS（华硕部分批次）', kind: 'UAA（主板/网卡）' },
];

const INTERFACE_TYPES = [
  {
    name: '物理有线/无线主口',
    example: 'Ethernet / enp* / wlan*',
    addrType: 'UAA（或手机随机 LAA）',
    role: '真实上网出口，DHCP 静态绑定 / WOL 唤醒只认它',
  },
  {
    name: 'Hyper-V / WSL 虚拟口',
    example: 'vEthernet (WSL...)',
    addrType: 'OUI 00:15:5D（UAA）',
    role: '宿主机与 WSL / 虚拟机之间的二层虚拟交换端口',
  },
  {
    name: '隧道伪接口',
    example: 'Teredo Tunneling',
    addrType: '00-00-00-00-00-00-00-E0',
    role: '8 字节占位符，不参与真实以太网帧寻址',
  },
  {
    name: '本机环回接口',
    example: 'lo（127.0.0.1）',
    addrType: '00:00:00:00:00:00',
    role: '系统协议栈自环，数据不上物理线缆',
  },
  {
    name: '容器网桥与虚拟线对',
    example: 'docker0 / br-* / veth*',
    addrType: 'LAA（首字节 U/L=1）',
    role: '宿主机内部容器二层转发，重建容器时会变',
  },
];

export function Sec3_11_MacFramePage({ onBackToHub, onNavigate }: Sec3_11_MacFramePageProps) {
  const [showAnalogy, setShowAnalogy] = useState(false);
  const [picked, setPicked] = useState<string>('A');
  const [labMac, setLabMac] = useState<string>('00:1A:2B:3C:4D:5E');
  const [answerMode, setAnswerMode] = useState<'concise' | 'full'>('concise');
  const [copied, setCopied] = useState(false);

  const inspectOuiSample = (sampleMac: string) => {
    setLabMac(sampleMac);
    const el = document.getElementById('mac-lab');
    if (el) smoothScrollToElement(el, 84);
  };

  const isCorrect = picked === 'A';

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) smoothScrollToElement(el, 84);
  };

  const handleCopy = async () => {
    const text = answerMode === 'concise' ? CONCISE_ANSWER : FULL_ANSWER;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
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
          <span>返回首页</span>
        </button>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>第 3 章 · 数据链路层</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-slate-700 dark:text-slate-300">
            3.11 以太网的 MAC 帧
          </span>
          <span aria-hidden="true">·</span>
          <span>登堂入室 · 单选题 1</span>
        </div>

        <h1
          className="text-3xl sm:text-[2.1rem] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
          style={{ textWrap: 'balance' }}
        >
          以太网 MAC 地址（48 位）与 MAC 帧结构
        </h1>

        <p className="max-w-3xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
          速记答案：选{' '}
          <strong className="font-mono text-emerald-700 dark:text-emerald-400">
            A（MAC 地址全球唯一）
          </strong>
          。同时记住三个铁数字：长度{' '}
          <strong className="font-mono text-sky-700 dark:text-sky-400">48 bit（6 字节 / 12 Hex）</strong>
          、拆分 <strong className="font-mono">前 6 位 OUI + 后 6 位厂商编号</strong>、以太网 II 帧长{' '}
          <strong className="font-mono">64 ~ 1518 字节</strong>（不含 8B 前导码）。
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {[
            { id: 'exam', label: '01 想应试看这里' },
            { id: 'industry', label: '02 想学真实工业看这里' },
            { id: 'notes', label: '03 总结与手抄笔记' },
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
            <span>纯小白用「身份证号 + 同城快递箱」10 秒看懂</span>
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
            <div
              className={`mt-1 p-5 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800/80 rounded-xl grid grid-cols-1 gap-4 md:grid-cols-3 text-sm transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                showAnalogy ? 'translate-y-0' : '-translate-y-1.5'
              }`}
            >
              <div className="space-y-1">
                <p className="font-mono text-xs text-sky-700 dark:text-sky-400">MAC 地址 ≈ 身份证号</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">前段看厂商，后段看个体</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  就像身份证前 6 位看户籍地、后面看个人编号；MAC 前 6 位十六进制（OUI）看哪家厂商，后 6 位看它家第几块网卡。
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">MAC 帧 ≈ 局域网快递箱</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">贴面单 + 写类别 + 封口码</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  箱子外面贴目的/源 MAC（6B+6B），标明里面装的是 IPv4 还是 ARP（2B），封口再贴 4B CRC-32 防伪校验码。
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-amber-700 dark:text-amber-400">和 IP 地址咋分工？</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">跨城靠 IP，送上门靠 MAC</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  包裹从北京寄到厦门，收发人的 <strong>IP 全程不变</strong>；但每换一个中转站/路由器，箱外的 <strong>MAC 都要撕掉重贴</strong>成下一跳。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Block 01: Quiz Card + Copy Box + Interactive MAC & Frame Labs */}
      <section id="exam" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">01 · 原题排雷 + MAC 地址与帧交互拆解</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想应试看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            支持输入任意 MAC 拆解 OUI / 二进制标志位与 Ethernet II 帧长填充
          </p>
        </div>

        {/* Interactive MCQ Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
          <span className="font-mono text-xs font-medium text-sky-700 dark:text-sky-400">
            登堂入室 · 单选题 1
          </span>

          <p className="text-[15px] font-medium leading-relaxed text-slate-900 dark:text-slate-100">
            以下有关以太网 MAC 地址说法正确的是（　）。
          </p>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {OPTIONS.map((opt) => {
              const active = picked === opt.key;
              const style = active
                ? opt.correct
                  ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/45 text-emerald-900 dark:text-emerald-200'
                  : 'border-rose-400 bg-rose-50/80 dark:bg-rose-950/45 text-rose-900 dark:text-rose-200'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500';
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setPicked(opt.key)}
                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border text-left text-sm transition-colors ${style}`}
                >
                  <span className="flex items-start gap-2.5 min-w-0">
                    <span className="w-6 h-6 mt-0.5 rounded-full border border-current/30 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                      {opt.key}
                    </span>
                    <span className="font-medium leading-snug">{opt.label}</span>
                  </span>
                  {active &&
                    (opt.correct ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    ))}
                </button>
              );
            })}
          </div>

          <div
            className={`p-3.5 rounded-lg border text-xs sm:text-sm leading-relaxed ${
              isCorrect
                ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                : 'bg-rose-50/60 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
            }`}
          >
            <strong>{isCorrect ? '回答正确！' : '再想一想：'}</strong>
            {isCorrect
              ? '按 IEEE 802 标准，烧录在网卡硬件里的以太网 MAC 地址（48 位 = 前 6 位 OUI + 后 6 位厂商编号）全球唯一。'
              : '正确答案是 A（MAC 地址全球唯一）。B 错在 56 位（应为 48 位），C 错在前 8 后 8（应为前 6 后 6），D 过于绝对（非所有 Internet 设备都有以太网 MAC）。'}
          </div>

          {/* Option-by-option quick debunk strip */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 pt-1">
            {OPTION_BREAKDOWN.map((item) => (
              <div
                key={item.key}
                className={`p-3 rounded-lg border text-xs space-y-1 ${
                  item.ok
                    ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/80'
                    : 'bg-slate-50/80 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/80'
                }`}
              >
                <div className="font-mono font-semibold flex items-center gap-1.5">
                  <span
                    className={
                      item.ok
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }
                  >
                    {item.key} · {item.verdict}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Focused trap explainer for Option C */}
          <div className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/80 text-xs leading-relaxed text-amber-950 dark:text-amber-200 space-y-1">
            <p className="font-semibold">
              最容易似懂非懂的干扰项：为什么 C 是“概念嫁接题”？
            </p>
            <p>
              IEEE 确实分配前缀、厂商确实分配后半段，但错在进制换算：<strong>1 位十六进制 = 4 bit</strong>，总长{' '}
              <span className="font-mono font-semibold">48 bit ÷ 4 = 12 个 Hex</span>；C 说的“前 8 + 后 8”一共有{' '}
              <span className="font-mono font-semibold">16 × 4 = 64 bit</span>，直接超长！做题先拿{' '}
              <span className="font-mono font-semibold">48 bit = 6 Byte = 12 Hex</span> 核对一遍，能秒排一半坑。
            </p>
          </div>
        </div>

        {/* Copyable Answer Box */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setAnswerMode('concise')}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  answerMode === 'concise'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                精简速查版
              </button>
              <button
                type="button"
                onClick={() => setAnswerMode('full')}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  answerMode === 'full'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                完整解析版
              </button>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-white transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? '已复制' : '一键复制'}</span>
            </button>
          </div>
          <pre className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-xs leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans">
            {answerMode === 'concise' ? CONCISE_ANSWER : FULL_ANSWER}
          </pre>
        </div>

        {/* Interactive MAC Address & Ethernet II Frame Labs */}
        <MacAddressLab macInput={labMac} onMacInputChange={setLabMac} />
      </section>

      {/* Block 02: Real Industrial Reality */}
      <section id="industry" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">02 · 教材说“全球唯一”，真实世界有哪些例外？</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想学真实工业看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            应试按 A 选，工程上还要知道随机 MAC、虚拟网卡与 DIX 帧差异
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-amber-700 dark:text-amber-400">隐私保护与虚拟化</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              手机“私有 Wi-Fi 地址”与 MAC 伪造
            </p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              iOS / Android / Win11 连公共 Wi-Fi 时默认生成<strong>随机 MAC</strong>（防商场跨店追踪轨迹），本质就是把 Byte 0 次低位{' '}
              <span className="font-mono">U/L</span> 置 1（本地管理）。云机房虚拟机、Docker 容器也同样用软件分配本地 MAC，不必买物理网卡。
            </p>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-sky-700 dark:text-sky-400">Ethernet II vs 802.3</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              现实 99% 用 DIX Ethernet II 帧
            </p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              两者头部前 12B 一模一样，差别在第 13–14 字节：<strong>Ethernet II</strong> 写「类型 EtherType」（如 <span className="font-mono">0x0800</span> IPv4），而早期 <strong>IEEE 802.3</strong> 写「长度」（≤1500）。规定 ≥<span className="font-mono">0x0600 (1536)</span> 就代表类型，两者和平共存。
            </p>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">逐跳变化与例外</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              跨路由时 IP 不变，MAC 每跳重写
            </p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              一台多网卡路由器有多个 MAC；而点对点 PPP 串口链路、WireGuard 虚拟隧道（TUN）根本没有以太网 MAC。用 Wireshark 抓包你会看到：哪怕访问千里外的网站，帧里的目的 MAC 永远只是你家<strong>下一跳路由器</strong>！
            </p>
          </div>
        </div>

        {/* Common OUI Vendor Prefixes (click to load into the 48-bit inspector) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="space-y-0.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                常见 OUI 厂商前缀速查（认认“网卡血统”）
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                抓包或看虚拟机网卡时一眼认出来源；点击任意前缀可填入上方 48 位拆解器查看。
              </p>
            </div>
            <span className="font-mono text-[11px] text-slate-400">前 3B = 前 6 Hex = OUI</span>
          </div>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl px-4">
            <table className="w-full min-w-[560px] text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-3">OUI 前缀（Hex）</th>
                  <th className="py-2.5 px-3">常见归属厂商 / 虚拟化</th>
                  <th className="py-2.5 px-3">类型</th>
                  <th className="py-2.5 pl-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {COMMON_OUIS.map((row) => (
                  <tr key={row.prefix}>
                    <td className="py-2.5 pr-3 font-mono font-semibold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                      {row.prefix}
                    </td>
                    <td className="py-2.5 px-3">{row.vendor}</td>
                    <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {row.kind}
                    </td>
                    <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => inspectOuiSample(row.sample)}
                        className="text-sky-700 dark:text-sky-400 hover:underline font-medium"
                      >
                        拆解示例
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            <strong>避坑提醒：</strong>板载或代工集成网卡有时会出现“驱动显示 Intel / Realtek，但 IEEE 库查出的 OUI 前缀是主板厂/代工厂”；而且 MAC 可被驱动/系统覆写（LAA 或手动改号），所以 OUI 只能当归属线索，不能当安全防伪认证。
          </p>
        </div>

        {/* Hands-on CLI Guide & Sanitized Interface Types */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="space-y-0.5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              实操速查：Windows 与 Linux 怎么查本机 MAC？（附虚拟接口避坑）
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Windows 的 <span className="font-mono">ipconfig</span> 默认不显示 MAC，Linux 没有 <span className="font-mono">ipconfig</span>；查到一堆地址时要分清物理口与软件虚拟口。
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 text-xs">
            <div className="p-4 rounded-xl bg-slate-950 text-slate-100 border border-slate-800 space-y-2">
              <div className="font-mono text-[11px] text-sky-400 font-semibold">
                Windows（PowerShell / 终端）
              </div>
              <pre className="font-mono text-[11px] leading-relaxed text-slate-200 whitespace-pre-wrap">{`# 1. 最快只看活动网卡（推荐）
Get-NetAdapter | Where-Object Status -eq 'Up' |
  Format-Table Name, InterfaceDescription, MacAddress

# 2. 传统命令（物理地址即 MAC）
getmac /v /fo list

# 3. 仍用 ipconfig 风格
ipconfig.exe /all | Select-String "Physical Address|物理地址"`}</pre>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 text-slate-100 border border-slate-800 space-y-2">
              <div className="font-mono text-[11px] text-emerald-400 font-semibold">
                Linux（Debian / Ubuntu）
              </div>
              <pre className="font-mono text-[11px] leading-relaxed text-slate-200 whitespace-pre-wrap">{`# 查看所有接口（物理口、网桥、Docker veth）
ip link show

# 只看指定物理网卡 MAC（示例名 enp6s0）
cat /sys/class/net/enp6s0/address

# 确认当前默认出口走哪张网卡
ip route get 192.168.1.1`}</pre>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl px-4">
            <table className="w-full min-w-[600px] text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-3">接口类型（脱敏通用示例）</th>
                  <th className="py-2.5 px-3">常见接口名</th>
                  <th className="py-2.5 px-3">地址形态</th>
                  <th className="py-2.5 pl-3">作用与注意事项</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {INTERFACE_TYPES.map((row) => (
                  <tr key={row.name}>
                    <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.name}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {row.example}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-sky-700 dark:text-sky-400 whitespace-nowrap">
                      {row.addrType}
                    </td>
                    <td className="py-2.5 pl-3">{row.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            格式小贴士：Linux 常用冒号分隔小写（<span className="font-mono">xx:xx:xx:xx:xx:xx</span>），Windows 常用短横线分隔大写（<span className="font-mono">XX-XX-XX-XX-XX-XX</span>），本质都是同一个 48 位二进制数。
          </p>
        </div>
      </section>

      {/* Block 03: Summary Matrix + Glossary + Printable Handwritten Copy Note */}
      <section id="notes" className="scroll-mt-24 space-y-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-end justify-between gap-4 no-print">
          <div>
            <p className="font-mono text-xs text-slate-400">03 · 考点对比与手抄稿</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              总结与手抄笔记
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

        <div className="overflow-x-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5 no-print">
          <table className="w-full min-w-[680px] text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3.5 pr-4">核心知识点</th>
                <th className="py-3.5 px-4">生活比喻</th>
                <th className="py-3.5 px-4">应试教材口径</th>
                <th className="py-3.5 pl-4">真实工业实现</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  MAC 地址长度与构成
                </td>
                <td className="py-3.5 px-4">前段看产地，后段看编号</td>
                <td className="py-3.5 px-4 font-mono">48 bit = 6B = 12 Hex（前 6 OUI + 后 6 厂商）</td>
                <td className="py-3.5 pl-4">EUI-48；Zigbee/6LoWPAN 另有 EUI-64</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  全球唯一性
                </td>
                <td className="py-3.5 px-4">出生刻死的身份证号</td>
                <td className="py-3.5 px-4 font-mono text-emerald-700 dark:text-emerald-400">
                  全球唯一（本题选 A）
                </td>
                <td className="py-3.5 pl-4">手机随机 MAC / 虚拟机改 U/L=1</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  Ethernet II 帧结构
                </td>
                <td className="py-3.5 px-4">面单 + 货品 + 封口校验</td>
                <td className="py-3.5 px-4 font-mono">6B 目的 + 6B 源 + 2B 类型 + 46~1500B + 4B FCS</td>
                <td className="py-3.5 pl-4">主流网卡默认使用；802.1Q 加 4B VLAN</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  帧长范围与前导码
                </td>
                <td className="py-3.5 px-4">箱子本身尺寸（不含开场鼓点）</td>
                <td className="py-3.5 px-4 font-mono">64 ~ 1518B（不含 7B 前导 + 1B SFD）</td>
                <td className="py-3.5 pl-4">不足 64B 补 0；机房巨型帧 Jumbo 可达 9000B</td>
              </tr>
            </tbody>
          </table>
        </div>

        <GlossaryCard terms={GLOSSARY_3_11} />

        {/* Printable Handwritten-style Copy Note */}
        <article className="notebook-paper border border-slate-300/90 dark:border-slate-700 rounded-xl px-6 sm:px-8 py-7 text-slate-800 dark:text-slate-200 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-300/80 dark:border-slate-700 pb-2">
            <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              3.11 以太网的 MAC 帧 · 手抄笔记
            </h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              登堂入室 · 单选 1：A
            </span>
          </div>

          <div className="space-y-3 text-[15px] leading-[32px]">
            <p>
              <strong>① 本题结论：</strong>选{' '}
              <strong className="font-mono text-emerald-800 dark:text-emerald-400 underline decoration-emerald-500/70 underline-offset-4">
                A. MAC 地址全球唯一
              </strong>
              （排坑：不是 56 位，不是前 8 后 8，也不是 Internet 所有设备都有）。
            </p>
            <p>
              <strong>② 三个必背数字（MAC 地址）：</strong>
              <span className="font-mono font-semibold">48 bit = 6 字节 = 12 个十六进制数</span>；拆成{' '}
              <strong>前 6 位</strong>（24 bit，<strong>OUI</strong>，IEEE 统一分配给厂商）+{' '}
              <strong>后 6 位</strong>（24 bit，厂商自行分配，可编 <span className="font-mono">2²⁴</span> 块）。
            </p>
            <p>
              <strong>③ 特殊地址速记：</strong>
              全 1（<span className="font-mono">FF:FF:FF:FF:FF:FF</span>）= <strong>广播</strong>；
              Byte 0 最低位 <span className="font-mono">I/G=1</span> = <strong>组播</strong>；
              次低位 <span className="font-mono">U/L=1</span> = <strong>本地管理</strong>（如手机连公共 Wi-Fi 的随机防追踪 MAC）。
            </p>
            <p>
              <strong>④ Ethernet II 帧结构：</strong>
              <span className="font-mono font-semibold">
                目的 MAC(6B) + 源 MAC(6B) + 类型(2B) + 数据(46~1500B) + FCS(4B)
              </span>
              ，总长 <span className="font-mono">64 ~ 1518 字节</span>（<strong>不含</strong>物理层 7B 前导码 + 1B 帧开始定界符 SFD）。
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              常用 EtherType：0x0800 (IPv4) / 0x0806 (ARP) / 0x86DD (IPv6)。跨路由器转发时：<strong>IP 端到端不变，MAC 每跳重写</strong>。
            </p>
          </div>
        </article>

        {onNavigate && (
          <div className="flex justify-start no-print">
            <button
              type="button"
              onClick={() => onNavigate(AppRoute.CH03_3_10)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 transition-colors"
            >
              <span>回到上一节：3.10 CSMA/CD 协议（最小帧长 64B 由来）</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
