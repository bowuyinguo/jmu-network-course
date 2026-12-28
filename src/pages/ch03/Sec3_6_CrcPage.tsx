import { useState } from 'react';
import { ArrowLeft, ChevronDown, Printer } from 'lucide-react';
import { CrcProblemLab } from '../../components/datalink/CrcProblemLab';
import { CrcLongDivisionGrid } from '../../components/datalink/CrcLongDivisionGrid';
import { calculateCrc } from '../../utils/crc';
import { GlossaryCard } from '../../components/GlossaryCard';
import { GLOSSARY_3_6 } from '../../data/glossary';

const HW_CALC = calculateCrc('11001010', '1011');

interface Sec3_6_CrcPageProps {
  onBackToHub: () => void;
}

const INDUSTRIAL_CRCS = [
  {
    name: 'CRC-8',
    poly: '0x07 (x⁸ + x² + x + 1)',
    use: '传感器总线、ATM 信元首部 HEC 校验',
    bits: '8 bit 校验位',
  },
  {
    name: 'CRC-16-CCITT',
    poly: '0x1021 (x¹⁶ + x¹² + x⁵ + 1)',
    use: 'PPP 协议可选、Modbus、蓝牙短包',
    bits: '16 bit 校验位',
  },
  {
    name: 'CRC-32 (IEEE 802.3)',
    poly: '0x04C11DB7（32 阶）',
    use: '以太网帧 FCS、Wi-Fi、ZIP、PNG 图片校验',
    bits: '32 bit（漏检率 < 2⁻³²）',
  },
];

export function Sec3_6_CrcPage({ onBackToHub }: Sec3_6_CrcPageProps) {
  const [showAnalogy, setShowAnalogy] = useState(false);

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
          <span className="font-mono text-slate-700 dark:text-slate-300">3.6 差错检测</span>
          <span aria-hidden="true">·</span>
          <span>初学乍练 · 计算题 1</span>
        </div>

        <h1
          className="text-3xl sm:text-[2.1rem] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
          style={{ textWrap: 'balance' }}
        >
          CRC 冗余码计算与可靠传输辨析
        </h1>

        <p className="max-w-3xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
          题目数据 <strong className="font-mono text-slate-900 dark:text-slate-100">11001010</strong>，
          生成多项式 <strong className="font-mono text-slate-900 dark:text-slate-100">P(x) = x³ + x + 1</strong>。
          直接先记结论：应添加的余数为{' '}
          <strong className="font-mono text-emerald-700 dark:text-emerald-400">100</strong>，
          数据链路层<strong>并没有</strong>变成可靠传输。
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
            <span>纯小白用「凑整除贴防伪贴纸」10 秒看懂</span>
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
                <p className="font-mono text-xs text-sky-700 dark:text-sky-400">① 为什么先补 0 再算？</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">给防伪贴纸留空位</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  就像想把 12 末尾补两位变成能被 7 整除的数：先看成 1200÷7 得余数，把余数填进那两位，合起来就刚好能整除！
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">② 模 2 除法是啥？</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">一排电灯开关 + 1011 按板</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  只看奇偶（加一下 = 减一下 = 拨开关 = 异或）。最左灯亮就按 <strong>1011</strong>（商 1）把最左灯按灭；灭着就跳过（商 0）。滑到头剩下 3 盏灯 <strong>100</strong> 就是余数！
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-rose-700 dark:text-rose-400">③ 为啥不是可靠传输？</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">只管验货、不管补寄</p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  快递到站发现箱子破了直接扔掉，既不重寄也不管有没有寄重或乱序——想“可靠”还得上层签收确认和补发。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Block 01: Exam Prep & Interactive CRC Problem Lab */}
      <section id="exam" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">01 · 模 2 除法推演与标准答案</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想应试看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            多项式缺项补 0 提醒 · 逐步 XOR 动画 · 翻转比特验算 · 丢包/乱序辨析
          </p>
        </div>

        <CrcProblemLab />
      </section>

      {/* Block 02: Real Industrial Standards */}
      <section id="industry" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">02 · 真实网络里的 CRC 家族与分工</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想学真实工业看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            硬件移位寄存器线速运算，光纤低误码场景下没必要每跳都重传
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {INDUSTRIAL_CRCS.map((item) => (
            <div
              key={item.name}
              className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-sm font-bold text-sky-700 dark:text-sky-400">
                  {item.name}
                </span>
                <span className="font-mono text-[11px] text-slate-400">{item.bits}</span>
              </div>
              <p className="font-mono text-xs text-slate-700 dark:text-slate-300">{item.poly}</p>
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {item.use}
              </p>
            </div>
          ))}
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl grid grid-cols-1 gap-4 md:grid-cols-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              为什么有线以太网只用 CRC 丢包、不做逐跳重传？
            </p>
            <p>
              现代双绞线和光纤的误码率极低（&lt; 10⁻¹²），把确认和重传放到端到端的 <strong>TCP / QUIC</strong> 去做，能让交换机硬件芯片专注高速转发、不用缓存海量历史帧。
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              那什么时候会在链路层做“可靠传输”？
            </p>
            <p>
              在误码率高的<strong>无线信道</strong>（如 Wi-Fi 802.11 和 4G/5G），单靠丢包等 TCP 重传太慢，所以链路层会额外加上 <strong>ACK 确认 + 重传 / HARQ + 纠错码（LDPC/Polar）</strong>。
            </p>
          </div>
        </div>
      </section>

      {/* Block 03: Summary Matrix + Printable Handwritten Note */}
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

        <div className="overflow-x-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5 no-print">
          <table className="w-full min-w-[680px] text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3.5 pr-4">步骤 / 考点</th>
                <th className="py-3.5 px-4">生活比喻</th>
                <th className="py-3.5 px-4">本题 / 应试口径</th>
                <th className="py-3.5 pl-4">真实工业实现</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  多项式转除数
                </td>
                <td className="py-3.5 px-4">给防伪公式编号</td>
                <td className="py-3.5 px-4 font-mono">x³+x+1 → 1011（缺 x² 补 0）</td>
                <td className="py-3.5 pl-4">IEEE 802.3 固定 CRC-32 多项式</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  补 0 模 2 除
                </td>
                <td className="py-3.5 px-4">留空位算防伪码</td>
                <td className="py-3.5 px-4 font-mono">11001010000 ÷ 1011 → 余数 100</td>
                <td className="py-3.5 pl-4">网卡 LFSR 移位寄存器线速异或</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  可靠传输辨析
                </td>
                <td className="py-3.5 px-4">只验货、不补寄</td>
                <td className="py-3.5 px-4">无比特差错接收 ≠ 可靠传输</td>
                <td className="py-3.5 pl-4">有线交 TCP/QUIC；无线加 ACK/HARQ</td>
              </tr>
            </tbody>
          </table>
        </div>

        <GlossaryCard terms={GLOSSARY_3_6} />

        {/* Printable Handwritten-style Copy Note */}
        <article className="notebook-paper border border-slate-300/90 dark:border-slate-700 rounded-xl px-6 sm:px-8 py-7 text-slate-800 dark:text-slate-200 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-300/80 dark:border-slate-700 pb-2">
            <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              3.6 CRC 差错检测 · 手抄笔记
            </h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              口诀：缺项补 0 · 补 r 个 0 · 同 0 异 1
            </span>
          </div>

          <div className="space-y-3 text-[15px] leading-[32px]">
            <p>
              <strong>已知：</strong>数据 <span className="font-mono">M = 11001010</span>，生成多项式{' '}
              <span className="font-mono">P(x) = x³ + x + 1</span>（最高次幂 <span className="font-mono">r = 3</span>）。
            </p>
            <p>
              <strong>① 写除数：</strong>
              <span className="font-mono">1·x³ + 0·x² + 1·x¹ + 1·x⁰</span> →{' '}
              <strong className="font-mono underline decoration-amber-500/70 underline-offset-4">
                P = 1011
              </strong>
              （注意缺 x² 必须补 0）。
            </p>
            <p>
              <strong>② 补 0 除：</strong>在 M 后补 3 个 0 得 <span className="font-mono">11001010000</span>，与{' '}
              <span className="font-mono">1011</span> 做模 2 除法（不进借位，异或）：
            </p>

            {/* Pixel-aligned CSS Grid vertical long division with guide lines */}
            <div className="py-1">
              <CrcLongDivisionGrid calc={HW_CALC} variant="note" showToolbar />
            </div>

            <p>
              <strong>③ 答余数：</strong>应添加的余数（FCS）= <strong className="font-mono text-emerald-800 dark:text-emerald-400">100</strong>，实际发送序列为{' '}
              <span className="font-mono font-semibold">11001010100</span>（验算：<span className="font-mono">11001010100 ÷ 1011</span> 余 <span className="font-mono">000</span>）。
            </p>
            <p>
              <strong>④ 是否变成可靠传输？</strong>
              <strong className="underline decoration-rose-500/70 underline-offset-4">不是！</strong>
              CRC 只能实现<strong>无比特差错接收</strong>（有错直接丢弃，不纠错），不能保证帧<strong>不丢失、不重复、不失序</strong>；可靠传输还需序号、确认（ACK）和重传（ARQ）等机制（如 TCP）。
            </p>
          </div>
        </article>
      </section>
    </div>
  );
}
