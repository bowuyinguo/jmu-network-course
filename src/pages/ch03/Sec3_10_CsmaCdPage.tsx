import { useEffect, useState } from 'react';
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
import { CsmaCdLab } from '../../components/datalink/CsmaCdLab';
import { smoothScrollToElement } from '../../utils/smoothScroll';
import { GlossaryCard } from '../../components/GlossaryCard';
import { GLOSSARY_3_10 } from '../../data/glossary';
import { BandwidthMechanismsCard } from '../../components/datalink/BandwidthMechanismsCard';

export type CsmaCdConceptTab = 'why2tau' | 'frame' | 'payload' | 'mechanisms';

interface Sec3_10_CsmaCdPageProps {
  onBackToHub: () => void;
  onNavigate?: (route: AppRoute) => void;
  initialTab?: CsmaCdConceptTab;
  jumpToken?: number;
}

interface McqItem {
  id: 'q1' | 'q2';
  num: string;
  stem: string;
  note?: string;
  options: { key: string; label: string; correct?: boolean }[];
  correctKey: string;
  correctExplain: string;
  wrongHint: string;
}

const MCQ_ITEMS: McqItem[] = [
  {
    id: 'q1',
    num: '单选题 1',
    stem: '以太网媒体访问控制技术 CSMA/CD 的机制是（　）。',
    options: [
      { key: 'A', label: '争用带宽', correct: true },
      { key: 'B', label: '预约带宽' },
      { key: 'C', label: '循环使用带宽' },
      { key: 'D', label: '按优先级分配带宽' },
    ],
    correctKey: 'A',
    correctExplain:
      'CSMA/CD 是随机接入 / 争用型协议（Contention-based）：没有中心调度员，谁监听到信道空闲就抢着发（争用带宽），撞了就随机退避重发。',
    wrongHint:
      '区分：预约带宽（B）是预留时隙；循环使用（C）是令牌环轮询；按优先级（D）是 QoS/仲裁调度。以太网 CSMA/CD 是 A（争用带宽）。',
  },
  {
    id: 'q2',
    num: '单选题 2',
    stem: '对于 CSMA/CD 而言，为了确保发送站点在传输时能检测到可能存在的冲突，数据帧的传输时延至少要等于信号传播时延的（　）。',
    options: [
      { key: 'A', label: '1 倍' },
      { key: 'B', label: '2 倍', correct: true },
      { key: 'C', label: '4 倍' },
      { key: 'D', label: '2.5 倍' },
    ],
    correctKey: 'B',
    correctExplain:
      '因为两端有终端电阻消除了反射，最坏碰撞发生在相距最远的那台机器附近（单程最大传播时延 τ）；异常信号返回还要 τ，故争用期为 2τ，传输时延 Tf ≥ 2τ。',
    wrongHint:
      '注意「去程 τ + 回程 τ」：信号快到最远端（耗时 τ）时撞车，撞车异常信号返回发送端还需要 τ，合起来是 2τ。正确答案是 B（2 倍）。',
  },
];

const CONCISE_ANSWER = `3.10 CSMA/CD 协议 · 勤学苦练（2 题速查）
1.【单选】A（争用带宽）—— CSMA/CD 无中心调度，靠监听空闲随机抢线发送。
2.【单选】B（2 倍）—— 最坏情况往返争用期 2τ，帧传输时延 Tf ≥ 2τ。`;

const FULL_ANSWER = `3.10 CSMA/CD 协议 · 勤学苦练（完整解析版）

1. 答案：A（争用带宽）
   解析：CSMA/CD（Carrier Sense Multiple Access with Collision Detection）属于随机接入 / 争用型（Contention-based）介质访问控制机制——先听后发、边发边听、冲突停发、随机重发。预约带宽（B）偏预留，循环使用带宽（C）对应令牌环，按优先级分配（D）对应 QoS 或仲裁总线。

2. 答案：B（2 倍）
   解析：
   ① 先分清两个时延：传播时延 τ（Signal Propagation Delay）是信号跑到总线上最远端可能碰撞机器的最大单程时间；传输时延 Tf（Frame Transmission Delay）是站 A 把一整帧塞进网线的持续时间。
   ② 两端有端接器防止信号反射，因此最坏碰撞只发生在相距最远的另一台机器附近：t=0 时 A 发帧，t=τ−ε 时 B 误判空闲抢发撞车，冲突异常信号再传回 A 需约 τ，故 A 最迟在 t≈2τ 察觉冲突。
   ③ 为保证 A 发完帧前必检冲突，必须满足 Tf ≥ 2τ（争用期 / 碰撞窗口），经典 10 Mbps 以太网由此推出最小帧长 64 字节（51.2 μs × 10 Mbps = 512 bit）。`;

const LAYER_UNITS = [
  { layer: '运输层 (TCP / UDP)', unit: '报文段 (Segment)', desc: '按端口切好的消息块' },
  { layer: '网络层 (IP)', unit: '分组 / 数据报 (Packet)', desc: '装上 IP 地址、准备跨网路由的信封' },
  {
    layer: '数据链路层',
    unit: '帧 (Frame)',
    desc: '装上 MAC 首部 + CRC 尾部、在相邻设备间传的快递箱',
    highlight: true,
  },
  { layer: '物理层', unit: '比特 (bit)', desc: '变成电信号 / 光信号在网线里跑的 0 和 1' },
];

const PAYLOAD_SCENARIOS = [
  {
    scene: '计网 · 以太网帧',
    wrapper: 'MAC 首部 (14B) + FCS 尾部 (4B)',
    payload: '中间的 46~1500B 数据（IP 包）',
  },
  {
    scene: '前后端 · HTTP / API',
    wrapper: '请求行、Header（Content-Type、Cookie）',
    payload: 'Body 里的 JSON（DevTools 里就叫 Payload 栏）',
  },
  {
    scene: 'C/C++ 图形引擎 / 联机',
    wrapper: '轻量协议头（type / magic / length）',
    payload: '二进制 struct、顶点数组、帧数据（需注意对齐/大小端）',
  },
  {
    scene: '前端状态 / 事件',
    wrapper: 'type: "ADD_CART"（动作名/事件名）',
    payload: '{ id: 42, count: 1 }（附带业务参数）',
  },
  {
    scene: '登录鉴权 · JWT',
    wrapper: 'Header（算法）+ Signature（防篡改签名）',
    payload: '中间 Base64 里的 userId、过期时间 exp',
  },
  {
    scene: '网络安全 · 渗透',
    wrapper: 'Exploit（撬门用的漏洞触发壳）',
    payload: '突破防御后真正投递执行的命令/代码',
  },
];

export function Sec3_10_CsmaCdPage({
  onBackToHub,
  onNavigate,
  initialTab,
  jumpToken,
}: Sec3_10_CsmaCdPageProps) {
  const [showAnalogy, setShowAnalogy] = useState(false);
  const [pickedMap, setPickedMap] = useState<Record<string, string>>({
    q1: 'A',
    q2: 'B',
  });
  const [answerMode, setAnswerMode] = useState<'concise' | 'full'>('concise');
  const [conceptTab, setConceptTab] = useState<CsmaCdConceptTab>(initialTab ?? 'why2tau');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!initialTab || !jumpToken) return;
    setConceptTab(initialTab);
    const timer = window.setTimeout(() => {
      const targetId = initialTab === 'why2tau' ? 'csmacd-lab' : 'concept-tabs';
      const el = document.getElementById(targetId);
      if (el) smoothScrollToElement(el, 84);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [initialTab, jumpToken]);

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
            3.10 CSMA/CD 协议
          </span>
          <span aria-hidden="true">·</span>
          <span>勤学苦练 · 单选题 1–2（同步涵盖 3.8 第 1、3 题）</span>
        </div>

        <h1
          className="text-3xl sm:text-[2.1rem] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
          style={{ textWrap: 'balance' }}
        >
          CSMA/CD 争用机制、2τ 与最小帧长
        </h1>

        <p className="max-w-3xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
          速记两题答案：
          <strong className="font-mono text-emerald-700 dark:text-emerald-400">
            1. A（争用带宽） · 2. B（2 倍）
          </strong>
          。核心直觉：<strong>在发完这一帧之前，必须先熬过最远端“撞车回声”飞回来的时间</strong>（
          <strong className="font-mono text-emerald-700 dark:text-emerald-400">Tf ≥ 2τ</strong>
          ），否则会提前松手以为发成功了。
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
            <span>纯小白用「漆黑长走廊喊话」10 秒看懂 2τ</span>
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
                <p className="font-mono text-xs text-sky-700 dark:text-sky-400">① 去程 τ：声音还在路上</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">对面误以为没人说话</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  走廊长到声音飞过去要 1 秒（τ）。第 0.99 秒对面还没听见，于是也开口喊——两句话迎面撞上！
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-amber-700 dark:text-amber-400">② 回程 τ：撞声“回声”返回</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">不是确认包，是撞车杂音</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  异常电压再从撞车点传回耳朵又花 1 秒（τ），最早要到 <strong>2 秒（2τ）</strong>才知道撞车了。
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">③ 所以必须 Tf ≥ 2τ</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">没发完前先等“回声”</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  只喊 1 秒就闭嘴走人会以为早成功了；至少喊满 <strong>2 秒</strong>，才能抓现行停发重发。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Block 01: Quiz Card + Interactive 2τ Lab + Concept Clarifier */}
      <section id="exam" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">01 · 原题作答与 2τ 碰撞动画</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想应试看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            支持 0.25×~2× 调速与进度条拖拽 · 附「帧」与两个时延辨析
          </p>
        </div>

        {/* Interactive Question Cards: 勤学苦练 2 题 */}
        <div className="space-y-4">
          {MCQ_ITEMS.map((q) => {
            const picked = pickedMap[q.id];
            const isCorrect = picked === q.correctKey;
            return (
              <div
                key={q.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
              >
                <div className="space-y-1.5">
                  <span className="font-mono text-xs font-medium text-sky-700 dark:text-sky-400">
                    勤学苦练 · {q.num}
                  </span>
                  <p className="text-[15px] font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                    {q.stem}
                  </p>
                  {q.note && (
                    <p className="text-[11px] text-slate-400">{q.note}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                  {q.options.map((opt) => {
                    const isPicked = picked === opt.key;
                    const style = isPicked
                      ? opt.correct
                        ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/45 text-emerald-900 dark:text-emerald-200'
                        : 'border-rose-400 bg-rose-50/80 dark:bg-rose-950/45 text-rose-900 dark:text-rose-200'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500';

                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setPickedMap((prev) => ({ ...prev, [q.id]: opt.key }))}
                        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left text-sm transition-colors ${style}`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="w-6 h-6 rounded-full border border-current/30 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                            {opt.key}
                          </span>
                          <span className="font-medium truncate">{opt.label}</span>
                        </span>
                        {isPicked &&
                          (opt.correct ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                          ))}
                      </button>
                    );
                  })}
                </div>

                {picked && (
                  <div
                    className={`p-3 rounded-lg border text-xs sm:text-sm leading-relaxed ${
                      isCorrect
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                        : 'bg-rose-50/60 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                    }`}
                  >
                    <strong>{isCorrect ? '回答正确！' : '再想一想：'}</strong>
                    {isCorrect ? q.correctExplain : q.wrongHint}
                  </div>
                )}
              </div>
            );
          })}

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
                  2 题速查版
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
                <span>{copied ? '已复制 2 题' : '一键复制'}</span>
              </button>
            </div>
            <pre className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-xs leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans">
              {answerMode === 'concise' ? CONCISE_ANSWER : FULL_ANSWER}
            </pre>
          </div>
        </div>

        {/* Interactive CSMA/CD 2τ Lab (with speed control + timeline scrubber) */}
        <div id="csmacd-lab" className="scroll-mt-24">
          <CsmaCdLab />
        </div>

        {/* Deep-dive Q&A Card: Why 2τ, Frame, Payload & 4 Mechanisms */}
        <div
          id="concept-tabs"
          className="scroll-mt-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
        >
          <div className="px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-x-5 gap-y-1">
            {[
              { id: 'why2tau' as const, title: '易混拆解：为什么非得 2τ？', sub: '两个时延 + 提前发完的后果' },
              { id: 'frame' as const, title: '基础补课：到底什么是“帧”？', sub: '以太网 64B 结构 + 四层对比' },
              { id: 'payload' as const, title: '扩展直觉：Payload 与「剥洋葱」', sub: 'JSON / C 结构体 / 封装解封装' },
              { id: 'mechanisms' as const, title: '机制对比：四种带宽分配例子', sub: '争用 / 预约 / 循环 / 优先级' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setConceptTab(tab.id)}
                className={`py-4 text-left border-b-2 transition-colors ${
                  conceptTab === tab.id
                    ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <div className="text-sm font-semibold">{tab.title}</div>
                <div className="text-[11px] font-mono text-slate-400 mt-0.5">{tab.sub}</div>
              </button>
            ))}
          </div>

          <div className="p-5 sm:p-6">
            {conceptTab === 'why2tau' ? (
              <div className="space-y-5 text-sm">
                {/* Most common confusion: Propagation vs Transmission delay */}
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/80 space-y-1">
                    <p className="font-mono text-xs font-semibold text-amber-800 dark:text-amber-300">
                      传播时延 τ · Signal Propagation Delay
                    </p>
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      信号在电线上从 A 跑到 B 的<strong>路程时间</strong>（取决于线有多长，d / v）。就像声音飞过一条长走廊需要 1 秒。
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/80 space-y-1">
                    <p className="font-mono text-xs font-semibold text-sky-800 dark:text-sky-300">
                      传输时延 Tf · Frame Transmission Delay
                    </p>
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      站 A 把一整帧从头到尾<strong>塞进电线的持续时间</strong>（也叫 Sending Delay，取决于帧长 / 带宽 L / R）。就像把一句话完整喊完要花几秒。
                    </p>
                  </div>
                </div>

                {/* 1-second concrete timeline */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs leading-relaxed">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    代入 τ = 1 秒走一遍最倒霉时间线：
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-4 font-mono">
                    {[
                      { t: '0.00 s', d: 'A 听见安静，开喊' },
                      { t: '0.99 s', d: '声音差一点到 B，B 以为安静也开喊' },
                      { t: '1.00 s', d: '两股信号在 B 门口迎面撞成杂音' },
                      { t: '2.00 s', d: '撞车杂音（“回声”）飞回 A 耳朵' },
                    ].map((row) => (
                      <div
                        key={row.t}
                        className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                      >
                        <div className="font-bold text-sky-700 dark:text-sky-400">{row.t}</div>
                        <div className="font-sans text-slate-600 dark:text-slate-300 mt-0.5">{row.d}</div>
                      </div>
                    ))}
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 pt-1">
                    <strong>关键结论：</strong>如果 A 只喊 1 秒就闭嘴撤手，会误以为“发送成功”把数据扔了；只有喊满 <strong>2 秒（2τ）</strong>，杂音回来时 A 还在发，才能抓现行停发并重传！
                    （小提醒：这里的“回声”不是对方的确认包，而是<strong>撞车后的异常电压沿导线传回来的时间</strong>。）
                  </p>
                </div>
              </div>
            ) : conceptTab === 'frame' ? (
              <div className="space-y-5 text-sm">
                <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <strong>帧（Frame）</strong>就是数据链路层「<strong>打包好开头和结尾、有明确边界的一串比特流</strong>」。就像把传送带上零散的 0 和 1 装进贴好面单和封条的快递箱：
                </p>

                {/* Visual Ethernet 64B minimum frame layout */}
                <div className="space-y-2">
                  <div className="flex flex-col sm:flex-row gap-2 text-xs font-mono">
                    <div className="sm:flex-[14] p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 space-y-1">
                      <div className="font-bold text-sky-800 dark:text-sky-300">首部 · 14 B</div>
                      <div className="font-sans text-slate-600 dark:text-slate-300">
                        目的 MAC / 源 MAC / 类型（快递面单）
                      </div>
                    </div>
                    <div className="sm:flex-[46] p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 space-y-1">
                      <div className="font-bold text-emerald-800 dark:text-emerald-300">
                        数据载荷 · 46 ~ 1500 B
                      </div>
                      <div className="font-sans text-slate-600 dark:text-slate-300">
                        里面装着上层的 IP 包（箱子里的真货）
                      </div>
                    </div>
                    <div className="sm:flex-[10] p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 space-y-1">
                      <div className="font-bold text-amber-800 dark:text-amber-300">尾部 · 4 B</div>
                      <div className="font-sans text-slate-600 dark:text-slate-300">
                        FCS / CRC 校验码（封口防伪码）
                      </div>
                    </div>
                  </div>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400 text-right tabular-nums">
                    最小总长：14 + 46 + 4 = <strong className="text-sky-700 dark:text-sky-400">64 字节</strong>（正好呼应争用期 2τ 推出的下限！）
                  </p>
                </div>

                {/* 4-layer data unit comparison */}
                <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl px-4">
                  <table className="w-full min-w-[460px] text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                        <th className="py-2.5 pr-3">层次</th>
                        <th className="py-2.5 px-3">数据单位叫法</th>
                        <th className="py-2.5 pl-3">大白话理解</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                      {LAYER_UNITS.map((row) => (
                        <tr
                          key={row.layer}
                          className={row.highlight ? 'bg-sky-50/50 dark:bg-sky-950/25' : ''}
                        >
                          <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {row.layer}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-semibold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                            {row.unit}
                          </td>
                          <td className="py-2.5 pl-3">{row.desc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : conceptTab === 'mechanisms' ? (
              <BandwidthMechanismsCard embedded />
            ) : (
              <div className="space-y-5 text-sm">
                <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <strong>Payload（载荷 / 有效载荷）</strong>源自航天：火箭外壳和燃料只是运载工具，真正要送入轨道的那颗<strong>卫星</strong>才叫 Payload。搬到计算机里，就是<strong>“剥掉外面的头尾壳子后，这一层真正关心的里层干货”</strong>——不限于 JSON，C/C++ 图形引擎里的二进制 <span className="font-mono">struct</span>、顶点数组、音频流统统都能叫 Payload。
                </p>

                {/* Nested Onion Encapsulation / Decapsulation Diagram */}
                <div className="p-3 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <span>发时包洋葱（Encapsulation）→</span>
                    <span>← 收时剥洋葱（Decapsulation）</span>
                  </div>

                  {/* Layer 2: Ethernet Frame */}
                  <div className="p-2.5 sm:p-3 rounded-xl border-2 border-amber-400/80 dark:border-amber-600/80 bg-amber-50/60 dark:bg-amber-950/25 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-mono">
                      <span className="font-bold text-amber-800 dark:text-amber-300">
                        L2 以太网帧 Frame：MAC 首部
                      </span>
                      <span className="text-amber-700/90 dark:text-amber-400">尾部 FCS (CRC)</span>
                    </div>

                    {/* Layer 3: IP Packet */}
                    <div className="p-2.5 sm:p-3 rounded-xl border-2 border-emerald-400/80 dark:border-emerald-600/80 bg-emerald-50/70 dark:bg-emerald-950/30 space-y-2">
                      <div className="text-[11px] font-mono font-bold text-emerald-800 dark:text-emerald-300">
                        L3 IP 分组 Packet（在 L2 眼里整个就是 Payload）：IP 首部
                      </div>

                      {/* Layer 4: TCP Segment */}
                      <div className="p-2.5 sm:p-3 rounded-xl border-2 border-sky-400/80 dark:border-sky-600/80 bg-sky-50/70 dark:bg-sky-950/35 space-y-2">
                        <div className="text-[11px] font-mono font-bold text-sky-800 dark:text-sky-300">
                          L4 TCP 报文段 Segment（在 L3 眼里是 Payload）：端口 / 序号首部
                        </div>

                        {/* Application Layer Core Payload */}
                        <div className="px-3.5 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-mono text-center font-semibold">
                          应用层业务干货（JSON / C struct / 顶点缓冲 / 图片字节）
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cross-domain Payload table */}
                <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl px-4">
                  <table className="w-full min-w-[540px] text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                        <th className="py-2.5 pr-3">常见场景</th>
                        <th className="py-2.5 px-3">外层包装（非 Payload）</th>
                        <th className="py-2.5 pl-3">Payload（真正的干货）</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                      {PAYLOAD_SCENARIOS.map((row) => (
                        <tr key={row.scene}>
                          <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {row.scene}
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">
                            {row.wrapper}
                          </td>
                          <td className="py-2.5 pl-3 font-medium text-emerald-800 dark:text-emerald-300">
                            {row.payload}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Block 02: Real Industrial Reality */}
      <section id="industry" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">02 · 今天的以太网和 Wi-Fi 还跑 CSMA/CD 吗？</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想学真实工业看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            有线已退役、无线用 CA，但 64 字节历史遗产一直留到今天
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">现代有线以太网</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              交换机 + 全双工 → 告别冲突
            </p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              如今每台设备独享一条连向交换机的全双工通道（收发各用独立线对），每个端口都是独立冲突域，根本不会撞车——所以万兆/千兆以太网标准里已不再使用 CSMA/CD。
            </p>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-sky-700 dark:text-sky-400">Wi-Fi（IEEE 802.11）</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              为什么改用 CSMA/CA（避免而非检测）？
            </p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              无线电发声时自己的信号比远处来波强百万倍，做不到「边发边听」；加上存在「隐蔽站问题」，因此 Wi-Fi 改用 <strong>CSMA/CA</strong>（退避等待 + ACK 确认 + 可选 RTS/CTS）。
            </p>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-amber-700 dark:text-amber-400">历史遗产仍在生效</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              最小帧长 64 字节依然没改
            </p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              就算今天的千兆/万兆全双工网不用 CSMA/CD，以太网帧格式依然规定总长至少 <strong>64 字节</strong>（46B 载荷 + 18B 首尾），为了完全兼容几十年来的协议栈与网卡硬件。
            </p>
          </div>
        </div>
      </section>

      {/* Block 03: Summary Matrix + Printable Handwritten Note */}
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
                <th className="py-3.5 pr-4">核心概念</th>
                <th className="py-3.5 px-4">生活比喻</th>
                <th className="py-3.5 px-4">应试教材公式 / 口径</th>
                <th className="py-3.5 pl-4">真实工业现状</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  争用期（碰撞窗口）
                </td>
                <td className="py-3.5 px-4">喊声去一趟再撞回来</td>
                <td className="py-3.5 px-4 font-mono">2τ（往返传播时延）</td>
                <td className="py-3.5 pl-4">全双工交换网无争用期</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  必检冲突条件
                </td>
                <td className="py-3.5 px-4">发完前让“撞车回声”先回来</td>
                <td className="py-3.5 px-4 font-mono text-emerald-700 dark:text-emerald-400">
                  Tf ≥ 2τ（本题选 B. 2 倍）
                </td>
                <td className="py-3.5 pl-4">Wi-Fi 改用 CSMA/CA 退避避免</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  以太网最小帧长
                </td>
                <td className="py-3.5 px-4">每箱包裹至少发够 2τ 时间</td>
                <td className="py-3.5 px-4 font-mono">L_min = 2τ × R = 64 字节</td>
                <td className="py-3.5 pl-4">14B 首 + 46B 载荷 + 4B FCS</td>
              </tr>
            </tbody>
          </table>
        </div>

        <GlossaryCard terms={GLOSSARY_3_10} />

        {/* Printable Handwritten-style Copy Note */}
        <article className="notebook-paper border border-slate-300/90 dark:border-slate-700 rounded-xl px-6 sm:px-8 py-7 text-slate-800 dark:text-slate-200 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-300/80 dark:border-slate-700 pb-2">
            <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              3.10 CSMA/CD 协议 · 手抄笔记
            </h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              勤学苦练：1.A（争用带宽）· 2.B（2 倍）
            </span>
          </div>

          <div className="space-y-3 text-[15px] leading-[32px]">
            <p>
              <strong>① 单选 1（机制）+ 口诀：</strong>CSMA/CD 是<strong>争用带宽</strong>（<span className="font-mono text-xs">Contention-based</span>，选{' '}
              <strong className="font-mono text-emerald-800 dark:text-emerald-400">A</strong>）；十六字口诀：
              <span className="underline decoration-sky-500/70 underline-offset-4 font-semibold">
                先听后发、边发边听、冲突停发、随机重发
              </span>
              。
            </p>
            <p>
              <strong>② 先分清两个时延：</strong>
              <strong>传播时延 τ</strong>（<span className="font-mono text-xs">Signal Propagation Delay</span>）= 因两端防反射无回波，指信号跑到<strong>最远可能碰撞机器附近</strong>的最大单程时间；
              <strong>传输时延 Tf</strong>（<span className="font-mono text-xs">Frame Transmission Delay</span>）= 把一整帧（首部+数据+尾部的有界比特流）塞进线路的持续时间。
            </p>
            <p>
              <strong>③ 为什么至少要 2 倍？（核心直觉）：</strong>
              A 在 <span className="font-mono">t=0</span> 发送 → 信号快到最远端 B（<span className="font-mono">t≈τ</span>）时 B 抢发撞车 → 撞车杂音传回 A 再花 <span className="font-mono">τ</span> → 合计{' '}
              <strong className="font-mono">2τ</strong>。必须在发完帧之前先等回这声异常信号，否则会以为成功、提前松手漏检！
            </p>
            <p>
              <strong>④ 单选 2 核心结论：</strong>
              <strong className="font-mono text-emerald-800 dark:text-emerald-400 underline decoration-emerald-500/70 underline-offset-4">
                Tf ≥ 2τ
              </strong>
              ，选{' '}
              <strong className="font-mono text-emerald-800 dark:text-emerald-400">B. 2 倍</strong>
              （<span className="font-mono">2τ</span> 称为<strong>争用期</strong>{' '}
              <span className="font-mono text-xs">Contention Period</span> / <strong>碰撞窗口</strong>{' '}
              <span className="font-mono text-xs">Collision Window</span>）。
            </p>
            <p>
              <strong>⑤ 顺带必考公式（最小帧长）：</strong>
              <span className="font-mono font-semibold">L_min = 争用期 2τ × 速率 R</span>{' '}
              （<span className="font-mono text-xs">Contention Period 2τ × Bit Rate R</span>；
              <span className="font-mono text-xs">τ=tau</span>，<span className="font-mono text-xs">R=Rate</span>，<span className="font-mono text-xs">L=Length</span>）。
              例：10 Mbps 以太网规定 <span className="font-mono">2τ = 51.2 μs</span> →{' '}
              <span className="font-mono">51.2 μs × 10 Mbps = 512 bit = </span>
              <strong className="font-mono">64 字节</strong>（首部 14B + 最小载荷 46B + 尾部 FCS 4B）。
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              补充区分：仅适用于半双工总线/共享介质以太网；现代全双工交换机网络无冲突，Wi-Fi 无线网使用 CSMA/CA。各层单位速记：报文段(运输) / 分组(网络) / <strong>帧(链路)</strong> / 比特(物理)。
            </p>
          </div>
        </article>

        {onNavigate && (
          <div className="flex flex-wrap items-center justify-between gap-3 no-print">
            <button
              type="button"
              onClick={() => onNavigate(AppRoute.CH03_3_8)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>上一节：3.8 局域网的数据链路层（四大拓扑图解）</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate(AppRoute.CH03_3_11)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 transition-colors"
            >
              <span>下一节：3.11 以太网的 MAC 帧（48 位地址与帧结构）</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
