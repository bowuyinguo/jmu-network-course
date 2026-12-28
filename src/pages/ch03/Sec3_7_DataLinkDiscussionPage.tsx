import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, Copy, Printer } from 'lucide-react';
import { AppRoute } from '../../data/assignments';
import { GlossaryCard } from '../../components/GlossaryCard';
import { GLOSSARY_3_7 } from '../../data/glossary';

type TopicKey = 'framing' | 'transparent' | 'error';
type DraftStyle = 'concise' | 'detailed' | 'case';

interface TopicInfo {
  id: TopicKey;
  index: string;
  name: string;
  en: string;
  pain: string;
  solution: string;
  example: string;
  metaphor: string;
  draftParagraph: Record<DraftStyle, string>;
  jumpLabel?: string;
  jumpRoute?: AppRoute;
}

const TOPICS: TopicInfo[] = [
  {
    id: 'framing',
    index: '01',
    name: '封装成帧',
    en: 'Framing',
    pain: '物理层传来的是一长串连续的 0/1 比特流，如果不划边界，接收端分不清哪一段是一个完整数据包、也无法按帧检错和缓存。',
    solution: '在网络层传下来的 IP 数据报前后加上首部（Header）和尾部（Trailer），填入帧定界符，并受最大传送单元 MTU（如以太网 1500 字节）约束。',
    example: 'PPP 帧在首尾都放标志字节 0x7E；早期字符协议用 SOH(0x01) / EOT(0x04)；以太网依靠前导码 + SFD(0xAB) + 最小帧间间隔区分。',
    metaphor: '发快递装箱封胶带、贴起止面单',
    jumpLabel: '去 3.3 玩帧定界动画',
    jumpRoute: AppRoute.CH03_3_3,
    draftParagraph: {
      concise:
        '封装成帧：在数据前后添加首部和尾部（如 SOH/EOT 或 PPP 的 0x7E）构成帧，明确帧的起止边界，方便接收端识别与按帧检错。',
      detailed:
        '首先是封装成帧。物理层只负责透明搬运 0/1 比特流，并不知道消息从哪开始、到哪结束。数据链路层在 IP 分组前后加上首部和尾部（含帧定界符），把连续比特流切成独立的“帧”，并受 MTU（如以太网数据载荷上限 1500 字节）限制，既便于缓存管理，也为差错检测提供最小单位。',
      case:
        '以封装成帧为例：宽带拨号常见的 PPP 协议会在一帧前后加上标志字段 0x7E，构成“7E | 首部 | IP 数据报 | FCS | 7E”。接收端只要识别出起止的 0x7E，就能把一帧完整拆出；而以太网则是借助前导码、帧开始定界符 SFD（0xD5/0xAB）和帧间间隔（IFG）完成帧同步。',
    },
  },
  {
    id: 'transparent',
    index: '02',
    name: '透明传输',
    en: 'Transparent Transmission',
    pain: '如果用户数据载荷里碰巧出现了和“帧定界符”一模一样的字节/比特（例如正文里恰好有 0x7E 或 EOT），接收端就会误判提前截断整帧！',
    solution: '发送前做“转义”，接收后再还原——字节填充（插入转义符 ESC/0x7D，如 PPP）或零比特填充（逢 5 个连续 1 自动插 1 个 0，如 HDLC）。',
    example: 'PPP 同步/异步传输中把数据里的 0x7E 转成 7D 5E，把 0x7D 自身转成 7D 5D；HDLC 把 111111 拆成 1111101，绝不会误拼出 01111110。',
    metaphor: '写字符串时给引号加反斜杠 \\" 转义',
    jumpLabel: '去 3.3 玩字节填充实验',
    jumpRoute: AppRoute.CH03_3_3,
    draftParagraph: {
      concise:
        '透明传输：通过字节填充（如插入转义符 ESC 或 PPP 把 0x7E 转为 7D 5E）或零比特填充（逢 5 个 1 插 1 个 0），确保任意数据都不会被误认为帧定界符。',
      detailed:
        '其次是透明传输。所谓“透明”，是指不管上层数据里出现多么奇怪的比特组合（哪怕与定界符完全相同），都能原封不动地穿过链路层。工程上常用两种办法：面向字节时用字节填充（遇到定界符或转义符本身就在前面插转义符），面向比特时用零比特填充（发送端每遇到 5 个连续的 1 就补一个 0，接收端删掉即可还原）。',
      case:
        '透明传输最经典的案例是 PPP 和 HDLC：PPP 遇到载荷里的 0x7E 会改成 7D 5E（0x7D 改成 7D 5D），防止报文被“腰斩”；HDLC 规定定界符是 01111110（连续 6 个 1），因此发送端实行“逢 5 个 1 插 1 个 0”，接收端“逢 5 个 1 删 1 个 0”，彻底避免正文撞车。',
    },
  },
  {
    id: 'error',
    index: '03',
    name: '差错检测',
    en: 'Error Detection / Control',
    pain: '电信号、光信号和无线电在信道里传输时难免受噪声、衰减影响，造成 0→1 或 1→0 的比特差错；坏数据交上去会搞崩上层应用。',
    solution: '采用循环冗余检验（CRC）：发送端用约定生成多项式算出冗余码 FCS 贴在帧尾，接收端重算余数，为 0 接收、非 0 丢弃（无线场景再配 ACK/重传）。',
    example: '在 3.6 练习中，数据 11001010 用 P(x)=x³+x+1(1011) 算出余数 100；现实里以太网、Wi-Fi 和 PNG/ZIP 都使用 32 位 CRC-32。',
    metaphor: '快递到站先验防伪校验码，破损就拒收',
    jumpLabel: '去 3.6 看 CRC 网格竖式',
    jumpRoute: AppRoute.CH03_3_6,
    draftParagraph: {
      concise:
        '差错检测：发送端用循环冗余检验（CRC）生成冗余码 FCS 附在帧尾，接收端重算余数为 0 才接收、否则丢弃（注意 CRC 只管无比特差错接收，不保证可靠传输）。',
      detailed:
        '最后是差错检测（部分教材广义称为差错控制）。传输中难免发生比特翻转，链路层普遍使用 CRC 检错编码：发送端在数据后补 r 个 0 做模 2 除法得余数 FCS，接收端重算后余数为 0 说明极大概率无差错。需要特别区分：CRC 只检错不纠错、有错直接丢弃，因此它实现的只是“无比特差错接收”，而非包含不丢包、不重复、不失序的“可靠传输”。',
      case:
        '例如 3.6 题中，数据 11001010 除以 P(x)=x³+x+1（1011）得到余数 FCS=100，发送 11001010100，接收端再除余数为 000 即无错。现实里有线以太网误码极低，用 CRC-32 丢坏帧即可，可靠重传交给 TCP；而干扰强的 Wi-Fi 和 5G 则在链路层叠加了 ACK 重传与前向纠错（FEC）。',
    },
  },
];

const PROTOCOL_MATRIX = [
  {
    name: 'PPP（宽带拨号 / 点对点）',
    framing: '首尾 0x7E 标志字节',
    transparent: '字节填充：7E→7D 5E，7D→7D 5D',
    error: 'CRC-16 / CRC-32（丢弃错帧）',
  },
  {
    name: 'HDLC（传统同步专线）',
    framing: '首尾 01111110（6 个连 1）',
    transparent: '零比特填充：逢 5 个 1 插 1 个 0',
    error: 'CRC-16（可选 ARQ 确认重传）',
  },
  {
    name: '以太网 802.3（机房网线）',
    framing: '7B 前导码 + SFD(0xD5) + 帧间间隔',
    transparent: '靠线路编码（如 64B/66B）免冲突',
    error: 'CRC-32（只检错丢弃，重传交 TCP）',
  },
  {
    name: 'Wi-Fi 802.11（无线局域网）',
    framing: '物理层前导码 + 长度字段',
    transparent: '物理层扰码 + 长度指示',
    error: 'CRC-32 + 链路层 ACK 重传 + 纠错码',
  },
];

interface Sec3_7_DataLinkDiscussionPageProps {
  onBackToHub: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function Sec3_7_DataLinkDiscussionPage({
  onBackToHub,
  onNavigate,
}: Sec3_7_DataLinkDiscussionPageProps) {
  const [showAnalogy, setShowAnalogy] = useState(false);
  const [activeTopic, setActiveTopic] = useState<TopicKey>('framing');
  const [selectedTopics, setSelectedTopics] = useState<TopicKey[]>([
    'framing',
    'transparent',
    'error',
  ]);
  const [draftStyle, setDraftStyle] = useState<DraftStyle>('case');
  const [copied, setCopied] = useState(false);

  const curTopic = TOPICS.find((t) => t.id === activeTopic)!;

  const toggleTopicInDraft = (id: TopicKey) => {
    setSelectedTopics((prev) => {
      if (prev.includes(id)) {
        return prev.length === 1 ? prev : prev.filter((k) => k !== id);
      }
      return [...prev, id];
    });
  };

  const generatedDraft = useMemo(() => {
    const ordered = TOPICS.filter((t) => selectedTopics.includes(t.id));
    const intro =
      draftStyle === 'concise'
        ? '关于数据链路层的三大基本问题，结合本节学习整理如下：'
        : draftStyle === 'detailed'
          ? '物理层只负责把 0/1 比特流送出去，真正让相邻节点“能读懂、不被内容劫持、能发现出错”靠的是数据链路层的三大基本问题：'
          : '结合课程 3.3–3.6 的内容，我认为数据链路层的三大基本问题其实环环相扣，缺一不可：';

    const body = ordered
      .map((t, i) => `${i + 1}. ${t.draftParagraph[draftStyle]}`)
      .join('\n\n');

    const outro =
      draftStyle === 'concise'
        ? '总结一句话就是：划边界（成帧）→ 防冲突（透明）→ 查误码（CRC）。'
        : draftStyle === 'detailed'
          ? '综上，封装成帧解决“切包”，透明传输解决“转义不误判”，差错检测解决“验真伪”，三者共同打好局域网和广域网链路的基础。'
          : '从学习到工程我最大的感受是：教材教的是最干净的三条主干原则，而现实里的 PPP、以太网和 Wi-Fi 会根据信道好坏做取舍（有线求高速交上层重传，无线误码高就地加 ACK 与纠错）。';

    return `${intro}\n\n${body}\n\n${outro}`;
  }, [selectedTopics, draftStyle]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedDraft);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = generatedDraft;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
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
          <span className="font-mono text-slate-700 dark:text-slate-300">3.7 第五次练兵</span>
          <span aria-hidden="true">·</span>
          <span>讨论题：数据链路层三大基本问题之我见</span>
        </div>

        <h1
          className="text-3xl sm:text-[2.1rem] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
          style={{ textWrap: 'balance' }}
        >
          数据链路层三大基本问题之我见
        </h1>

        <p className="max-w-3xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
          这一节刚好把前面 <strong>3.3 概述 → 3.4 封装成帧 → 3.5 透明传输 → 3.6 差错检测</strong> 串成一个完整的讨论帖。你可以自由勾选想写的话题和风格，一键生成高质量回帖，底部还有可直接誊抄的<strong>手抄笔记</strong>。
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
            <span>一句话串通 3.3–3.7（纯小白版）</span>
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
            <div className="mt-1 p-5 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800/80 rounded-xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-slate-100">把发网络帧当成「寄包裹」：</strong>
              先给散装货物封箱贴头尾标签（<strong>封装成帧</strong>）→ 箱子里如果刚好印了假标签图案，先贴个防误读提示符（<strong>透明传输</strong>）→ 封箱前贴一张校验防伪码，到站核对破没破损（<strong>差错检测</strong>）。三步合起来，才让物理层那一串枯燥的 0/1 变成了可靠的“一封封信”。
            </div>
          </div>
        </div>
      </section>

      {/* Block 01: Interactive Topic Breakdown + Discussion Reply Generator */}
      <section id="exam" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">01 · 三大问题拆解与回帖生成</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想应试看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            先理清「痛点 → 解法 → 案例」，再一键生成讨论帖回复
          </p>
        </div>

        {/* Interactive 3-Topic Explorer */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-4 sm:gap-7">
            {TOPICS.map((t) => {
              const active = t.id === activeTopic;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTopic(t.id)}
                  className={`py-4 text-left border-b-2 transition-colors whitespace-nowrap ${
                    active
                      ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <div className="text-sm font-semibold">
                    {t.index} {t.name}
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 mt-0.5">{t.en}</div>
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-sm">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl space-y-1.5">
                <p className="font-mono text-xs text-rose-600 dark:text-rose-400">① 遇到了什么问题？</p>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {curTopic.pain}
                </p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl space-y-1.5">
                <p className="font-mono text-xs text-sky-700 dark:text-sky-400">② 怎么解决？</p>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {curTopic.solution}
                </p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl space-y-1.5">
                <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">③ 典型案例</p>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {curTopic.example}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                生活类比：<strong className="text-slate-800 dark:text-slate-200">{curTopic.metaphor}</strong>
              </span>
              {curTopic.jumpRoute && curTopic.jumpLabel && (
                <button
                  type="button"
                  onClick={() => onNavigate(curTopic.jumpRoute!)}
                  className="inline-flex items-center gap-1 font-medium text-sky-700 dark:text-sky-400 hover:text-sky-900 dark:hover:text-sky-300"
                >
                  <span>{curTopic.jumpLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Discussion Post Draft Generator */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-xs text-slate-400">讨论题回帖生成器</p>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                勾选想聊的要点与语气风格，直接复制到学习通讨论区
              </h3>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-white whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? '已复制回帖' : '复制讨论帖草稿'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">包含话题：</span>
              {TOPICS.map((t) => {
                const checked = selectedTopics.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTopicInDraft(t.id)}
                    aria-pressed={checked}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      checked
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {checked ? '✓ ' : ''}
                    {t.name}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs">
              {(
                [
                  { id: 'concise', label: '精简版' },
                  { id: 'detailed', label: '详尽应试' },
                  { id: 'case', label: '带真实案例' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setDraftStyle(s.id)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                    draftStyle === s.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
            {generatedDraft}
          </div>
          <div className="text-right font-mono text-[11px] text-slate-400 tabular-nums">
            约 {generatedDraft.replace(/\s+/g, '').length} 字 · 可直接微调成自己的口吻提交
          </div>
        </div>
      </section>

      {/* Block 02: Real Industrial Protocol Matrix */}
      <section id="industry" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">02 · 四大主流协议怎么落地这三件事</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想学真实工业看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            有线信道求极速转发，无线信道才在链路层补重传与纠错
          </p>
        </div>

        <div className="overflow-x-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5">
          <table className="w-full min-w-[700px] text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3.5 pr-4">实际协议</th>
                <th className="py-3.5 px-4">封装成帧</th>
                <th className="py-3.5 px-4">透明传输</th>
                <th className="py-3.5 pl-4">差错检测 / 控制</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {PROTOCOL_MATRIX.map((row) => (
                <tr key={row.name}>
                  <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.name}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs">{row.framing}</td>
                  <td className="py-3.5 px-4 text-xs">{row.transparent}</td>
                  <td className="py-3.5 pl-4 text-xs">{row.error}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Block 03: Summary + Printable Handwritten Note */}
      <section id="notes" className="scroll-mt-24 space-y-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-end justify-between gap-4 no-print">
          <div>
            <p className="font-mono text-xs text-slate-400">03 · 复习总表与手抄稿</p>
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

        <GlossaryCard terms={GLOSSARY_3_7} />

        <article className="notebook-paper border border-slate-300/90 dark:border-slate-700 rounded-xl px-6 sm:px-8 py-7 text-slate-800 dark:text-slate-200 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-300/80 dark:border-slate-700 pb-2">
            <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              3.7 数据链路层三大基本问题 · 手抄笔记
            </h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              口诀：划边界 → 防转义 → 查误码
            </span>
          </div>

          <div className="space-y-3 text-[15px] leading-[32px]">
            <p>
              <strong>① 封装成帧：</strong>在分组前后加首部、尾部（定界符），把比特流切成帧，受{' '}
              <span className="font-mono font-semibold">MTU</span> 限制（例：以太网载荷上限 1500B）。
              代表案例：PPP 首尾 <span className="font-mono">0x7E</span>，ASCII 示意 <span className="font-mono">SOH / EOT</span>。
            </p>
            <p>
              <strong>② 透明传输：</strong>不管载荷里出现什么比特组合，都不误判为定界符。
              两招：<strong>字节填充</strong>（PPP：<span className="font-mono">7E→7D 5E</span>、<span className="font-mono">7D→7D 5D</span>）与{' '}
              <strong>零比特填充</strong>（HDLC：逢 5 个连 1 插 1 个 0）。
            </p>
            <p>
              <strong>③ 差错检测：</strong>帧尾加 <span className="font-mono">CRC</span> 冗余码{' '}
              <span className="font-mono">FCS</span>，余数 = 0 收、≠ 0 丢。
              <strong className="underline decoration-rose-500/70 underline-offset-4">易错提醒</strong>：只保证“无比特差错接收”，不保证可靠传输（不丢/不重/不乱序靠 ACK + 重传 + 序号，如 TCP）。
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 pt-1">
              口径提示：谢希仁教材写「差错检测」，部分教材写「差错控制（含 ARQ/FEC）」。下一节 <strong>3.8 局域网的数据链路层</strong>开始切入共享信道（MAC 子层与以太网）。
            </p>
          </div>
        </article>
      </section>
    </div>
  );
}
