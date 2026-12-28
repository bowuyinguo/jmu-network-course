import { useState } from 'react';
import { ArrowLeft, Check, ChevronDown, Copy, Printer } from 'lucide-react';
import { FramingLab } from '../../components/datalink/FramingLab';
import { TransparencyLab } from '../../components/datalink/TransparencyLab';
import { CrcLab } from '../../components/datalink/CrcLab';
import { IndustrialProtocolsLab } from '../../components/datalink/IndustrialProtocolsLab';
import { CH03_3_3_CONCISE_ANSWER, CH03_3_3_FULL_ANSWER } from '../../data/assignments';
import { GlossaryCard } from '../../components/GlossaryCard';
import { GLOSSARY_3_3 } from '../../data/glossary';

enum DataLinkTab {
  FRAMING = 'framing',
  TRANSPARENCY = 'transparency',
  CRC = 'crc',
}

interface Sec3_3_DataLinkPageProps {
  onBackToHub: () => void;
}

const TAB_ITEMS = [
  { id: DataLinkTab.FRAMING, num: '01', label: '封装成帧', desc: 'SOH / EOT 帧定界' },
  { id: DataLinkTab.TRANSPARENCY, num: '02', label: '透明传输', desc: 'ESC 字节填充' },
  { id: DataLinkTab.CRC, num: '03', label: '差错检测', desc: 'CRC 模 2 除法' },
];

export function Sec3_3_DataLinkPage({ onBackToHub }: Sec3_3_DataLinkPageProps) {
  const [showAnalogy, setShowAnalogy] = useState(false);
  const [activeTab, setActiveTab] = useState<DataLinkTab>(DataLinkTab.FRAMING);
  const [answerMode, setAnswerMode] = useState<'full' | 'concise'>('concise');
  const [copied, setCopied] = useState(false);

  const currentAnswer =
    answerMode === 'full' ? CH03_3_3_FULL_ANSWER : CH03_3_3_CONCISE_ANSWER;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentAnswer);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = currentAnswer;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-14">
      {/* Header + Anchor Jump Bar + Collapsible Beginner Analogy */}
      <section className="space-y-4 no-print">
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>返回章节目录</span>
        </button>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>第 3 章 · 数据链路层</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-slate-700 dark:text-slate-300">3.3 点对点信道概述</span>
          <span aria-hidden="true">·</span>
          <span>小试牛刀 · 简答题 1</span>
        </div>

        <h1
          className="text-3xl sm:text-[2.1rem] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
          style={{ textWrap: 'balance' }}
        >
          数据链路层要解决的三个基本问题是什么？
        </h1>

        <p className="max-w-3xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
          核心答案：<strong className="text-slate-900 dark:text-slate-100">封装成帧、透明传输、差错检测</strong>（部分教材广义称「差错控制」）。下面按你的目标分成三块，直接跳到想看的部分即可。
        </p>

        {/* Quick Section Jump Buttons + Beginner Fold Toggle */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {[
            { id: 'exam', label: '01 想应试看这里' },
            { id: 'industry', label: '02 想学真实工业看这里' },
            { id: 'notes', label: '03 总结与笔记' },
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
            <span>纯小白用 ★ 比喻 10 秒看懂</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                showAnalogy ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {/* Collapsible Beginner ★ Analogy (Closed by default, smooth animation) */}
        <div
          aria-hidden={!showAnalogy}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            showAnalogy ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="mt-1 p-5 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800/80 rounded-xl grid grid-cols-1 gap-4 md:grid-cols-3 text-sm">
              <div className="space-y-1">
                <p className="font-mono text-xs text-sky-700 dark:text-sky-400">① 封装成帧 · 划边界</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100 font-mono">
                  ★ 你好 ★
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  约定 <span className="font-mono">★</span> 当开头和结尾记号，朋友才知道这句话从哪读到哪。
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">② 透明传输 · 做转义</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100 font-mono">
                  ★ 我爱^★你 ★
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  正文里恰好有 <span className="font-mono">★</span>？前面加提示符{' '}
                  <span className="font-mono">^</span>（自身写成 <span className="font-mono">^^</span>），就不会误截断。
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-amber-700 dark:text-amber-400">③ 差错检测 · 核对防伪</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100 font-mono">
                  1, 2, 3 | 校验 6
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  如果路上改成 <span className="font-mono">1, 9, 3</span>，收件人一算总和 13 ≠ 6，立刻发现传错了。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Block 01: Exam Prep (Teaching Labs + Copyable Answer) */}
      <section id="exam" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">01 · 考试与作业拿分</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想应试看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            谢希仁教材经典点对点模型 · 点击按钮可展开原始 HEX / BIN 动画
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 pt-4">
            <div role="tablist" aria-label="三个基本问题" className="flex items-center gap-2 overflow-x-auto">
              {TAB_ITEMS.map((tab) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-3.5 px-3 text-left border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100'
                        : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <div className="flex items-baseline gap-1.5 text-sm font-semibold">
                      <span className="font-mono text-xs text-slate-400 tabular-nums">{tab.num}</span>
                      <span>{tab.label}</span>
                    </div>
                    <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                      {tab.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-5 sm:p-6">
            {activeTab === DataLinkTab.FRAMING && <FramingLab />}
            {activeTab === DataLinkTab.TRANSPARENCY && <TransparencyLab />}
            {activeTab === DataLinkTab.CRC && <CrcLab />}
          </div>
        </div>

        {/* Copyable Standard Exam Answer */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                学习通简答题作答模板
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                口径提示：写「差错检测」（谢希仁教材）或「差错控制」（广义教材）均表达同一模块，考前按老师 PPT 用词为准。
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setAnswerMode('concise')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    answerMode === 'concise'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  精简版
                </button>
                <button
                  type="button"
                  onClick={() => setAnswerMode('full')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    answerMode === 'full'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  完整版
                </button>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white dark:text-slate-900 bg-slate-900 dark:bg-slate-100 rounded-lg hover:bg-slate-800 dark:hover:bg-white transition-colors whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? '已复制' : '复制答案'}</span>
              </button>
            </div>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg text-sm leading-7 text-slate-700 dark:text-slate-300 whitespace-pre-line">
            {currentAnswer}
          </div>
        </div>
      </section>

      {/* Block 02: Real Industrial Protocols */}
      <section id="industry" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">02 · 真实网络协议怎么做</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想学真实工业看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            工程上不用 SOH/EOT，而是分别落地在 PPP / HDLC / 以太网 / Wi-Fi 里
          </p>
        </div>

        <IndustrialProtocolsLab />
      </section>

      {/* Block 03: Summary Matrix + Handwritten Note */}
      <section id="notes" className="scroll-mt-24 space-y-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-end justify-between gap-4 no-print">
          <div>
            <p className="font-mono text-xs text-slate-400">03 · 一眼串起全部视角</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              总结与手写笔记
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

        {/* 4-column comparison table */}
        <div className="overflow-x-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5 no-print">
          <table className="w-full min-w-[680px] text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3.5 pr-4">基本问题</th>
                <th className="py-3.5 px-4">纯小白比喻</th>
                <th className="py-3.5 px-4">应试教材（示意）</th>
                <th className="py-3.5 pl-4">真实工业协议</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  封装成帧
                </td>
                <td className="py-3.5 px-4 font-mono text-xs">★ 内容 ★</td>
                <td className="py-3.5 px-4">首 <span className="font-mono">SOH</span> + 尾 <span className="font-mono">EOT</span>（≤ MTU）</td>
                <td className="py-3.5 pl-4">PPP 用 <span className="font-mono">0x7E</span>；以太网用前导码/SFD + IFG</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  透明传输
                </td>
                <td className="py-3.5 px-4 font-mono text-xs">★ 我爱^★你 ★</td>
                <td className="py-3.5 px-4">字节填充（插 <span className="font-mono">ESC</span>）或零比特填充</td>
                <td className="py-3.5 pl-4">PPP 转义 <span className="font-mono">7D 5E / 5D</span>；HDLC 逢 5 个 1 插 0</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  差错检测 / 控制
                </td>
                <td className="py-3.5 px-4 font-mono text-xs">1,2,3 | 校验 6</td>
                <td className="py-3.5 px-4">CRC 模 2 除求 FCS，余 0 收 / 非 0 丢</td>
                <td className="py-3.5 pl-4">以太网 CRC-32；Wi-Fi ACK/ARQ；高速光通信 FEC</td>
              </tr>
            </tbody>
          </table>
        </div>

        <GlossaryCard terms={GLOSSARY_3_3} />

        {/* Handwritten-Style Study Note */}
        <article className="notebook-paper border border-slate-300/90 dark:border-slate-700 rounded-xl px-6 sm:px-8 py-7 text-slate-800 dark:text-slate-200 space-y-4">
          <div className="flex items-baseline justify-between gap-2 border-b border-slate-300/80 dark:border-slate-700 pb-2">
            <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              3.3 数据链路层 · 简洁手写笔记
            </h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">口诀：封 · 透 · 差</span>
          </div>

          <div className="space-y-3 text-[15px] leading-[32px]">
            <p>
              <strong>① 封装成帧（定界）：</strong>首 <span className="font-mono">SOH</span> + 数据 + 尾 <span className="font-mono">EOT</span>（长度 ≤ <strong>MTU</strong>）；工业常见 PPP <span className="font-mono">0x7E</span> 或以太网前导码 + SFD。
            </p>
            <p>
              <strong>② 透明传输（防误判）：</strong>字节填充（教学插 <span className="font-mono">ESC</span> / PPP 用 <span className="font-mono">7D 5E</span>）；零比特填充（HDLC 逢 5 个 1 插 0）。
            </p>
            <p>
              <strong>③ 差错检测（或广义“差错控制”）：</strong><span className="font-mono">CRC</span> 模 2 除求 <span className="font-mono">FCS</span>，余 <span className="font-mono">0</span> 收 / 非 <span className="font-mono">0</span> 丢；无线 Wi-Fi 可再加 ACK/ARQ 重传。
            </p>
            <p className="pt-2 border-t border-dashed border-slate-300 dark:border-slate-700 text-sm leading-7 text-rose-800 dark:text-rose-300">
              <strong>易错 & 预告：</strong>CRC 只检错不纠错，无差错接收 ≠ 可靠传输。后面学到局域网 / 共享介质（3.8–3.10）时，还会多出一块 <strong>MAC 介质访问控制</strong>。
            </p>
          </div>
        </article>
      </section>
    </div>
  );
}
