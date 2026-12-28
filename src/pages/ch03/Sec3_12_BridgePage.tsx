import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Printer,
} from 'lucide-react';
import { AppRoute } from '../../data/assignments';
import { DualBridgeProblemLab } from '../../components/datalink/DualBridgeProblemLab';
import { OpenSourceBridgeCard } from '../../components/datalink/OpenSourceBridgeCard';
import { GlossaryCard } from '../../components/GlossaryCard';
import { GLOSSARY_3_12 } from '../../data/glossary';
import { smoothScrollToElement } from '../../utils/smoothScroll';

interface Sec3_12_BridgePageProps {
  onBackToHub: () => void;
  onNavigate?: (route: AppRoute) => void;
}

const CONCISE_ANSWER = `3.12 透明网桥 · 参考答案（精简手写版）

一、论述题（转发表填写与处理过程）
顺序 | 网桥1新增(地址/接口) | 网桥2新增(地址/接口) | 网桥1处理 | 网桥2处理
1. A→D | A / 1 | A / 1 | 登记A(1)，向口2转发(泛洪) | 登记A(1)，向口2转发(泛洪)
2. C→B | C / 2 | C / 1 | 登记C(2)，向口1转发(泛洪) | 登记C(1)，向口2转发(泛洪)
3. D→A | D / 2 | D / 2 | 登记D(2)，查表向口1转发 | 登记D(2)，查表向口1转发
4. B→A | B / 1 | —（未收到） | 登记B(1)，丢弃(同口过滤) | 无（未收到该帧）

注：原题最后一列表头误印为“网桥1的处理”，实为“网桥2的处理”。

二、简答题（透明网桥的工作原理和特点）
1. 工作原理：自学习算法（即“逆向学习”）。每收到一帧，先登记「源 MAC → 入口端口」并刷新老化时间；再查「目的 MAC」：查不到或为广播帧则向除入口外的所有端口泛洪转发，查到不同端口则精准转发，查到同一入口端口则丢弃（过滤）。
2. 主要特点：
   （1）“透明”性：即插即用，局域网主机无需做任何配置，感觉不到网桥存在；
   （2）能隔离冲突域、提高总吞吐，但不能隔离广播域；
   （3）遇到物理环路会引发广播风暴，需配合生成树协议（STP）消除环路。`;

const FULL_ANSWER = `3.12 透明网桥 · 参考答案（完整采分版）

一、论述题：双网桥自学习转发表补充（初始为空表）
注：原题表头最后一列印作“网桥 1 的处理”，依据题意应为“网桥 2 的处理”。

1. 发送 A → D（A 位于 LAN 1）：
   - 网桥 1（自接口 1 收到）：登记「A → 接口 1」；表内无 D，向除入口外的接口 2（LAN 2）泛洪转发。
   - 网桥 2（自接口 1 收到）：登记「A → 接口 1」；表内无 D，向接口 2（LAN 3）泛洪转发，D 接收、E 丢弃。
   - 累计转发表：网桥 1 {A:1}；网桥 2 {A:1}。

2. 发送 C → B（C 位于 LAN 2，两座网桥同时收到）：
   - 网桥 1（自接口 2 收到）：登记「C → 接口 2」；表内无 B，向接口 1（LAN 1）泛洪转发，B 接收。
   - 网桥 2（自接口 1 收到）：登记「C → 接口 1」；表内无 B，向接口 2（LAN 3）泛洪转发（D、E 收到后丢弃）。
   - 累计转发表：网桥 1 {A:1, C:2}；网桥 2 {A:1, C:1}。

3. 发送 D → A（D 位于 LAN 3）：
   - 网桥 2（自接口 2 收到）：登记「D → 接口 2」；查表命中 A 在接口 1（不同口），精准转发至 LAN 2。
   - 网桥 1（自接口 2 收到）：登记「D → 接口 2」；查表命中 A 在接口 1（不同口），精准转发至 LAN 1，A 接收。
   - 累计转发表：网桥 1 {A:1, C:2, D:2}；网桥 2 {A:1, C:1, D:2}。

4. 发送 B → A（B 位于 LAN 1）：
   - 网桥 1（自接口 1 收到）：登记「B → 接口 1」；查表命中 A 也在接口 1（同口），直接丢弃（过滤），不向 LAN 2 转发。
   - 网桥 2：因帧已在 LAN 1 被网桥 1 过滤拦截，故收不到该帧，转发表不变、无任何处理。
   - 累计转发表：网桥 1 {A:1, C:2, D:2, B:1}；网桥 2 {A:1, C:1, D:2}（E 从未发送过帧，故不在两张表中）。

二、简答题：透明网桥的工作原理和特点是什么？
1. 工作原理（基于自学习与转发过滤）：
   ① 自学习源地址：每收到一帧，把「源 MAC 地址 → 接收接口编号」写入转发表（并记下时间戳，设置老化时间定期删除过期表项，以适应拓扑变化）。
   ② 查表转发目的地址：
      - 若目的地址在表中查不到（未知单播）或为广播地址，则向除入口外的所有接口泛洪转发；
      - 若查到且对应接口与入口接口相同，则说明源和目的在同一网段，直接丢弃（过滤）；
      - 若查到且对应接口与入口接口不同，则仅从该对应接口转发出去。
2. 主要特点：
   ① 对站点透明、即插即用：站点无需知道网桥的存在，也无需修改软硬件配置即可通信；
   ② 隔离冲突域、扩展局域网范围：每个接口是独立冲突域，过滤同网段通信，减轻主干流量并提高吞吐率；
   ③ 默认不隔离广播域：遇到广播帧仍会转发至其他网段；
   ④ 需防止二层环路：多个网桥互联形成环路时会引发广播风暴，必须采用生成树协议（STP，IEEE 802.1D）逻辑阻塞冗余链路以消除环路。`;

const LINUX_BRIDGE_MAP = [
  {
    step: '1. 收帧截获',
    func: 'br_handle_frame()',
    file: 'net/bridge/br_input.c',
    desc: '网卡或 veth 收到帧后，发现该口归网桥（如 br-lan / docker0）管，截获进入网桥流程。',
  },
  {
    step: '2. 登记源 MAC',
    func: 'br_fdb_update()',
    file: 'net/bridge/br_fdb.c',
    desc: '将「源 MAC + VID → 入口端口」写入哈希转发表 FDB，刷新时间戳用于 300s 老化清理。',
  },
  {
    step: '3. 查表转发/泛洪',
    func: 'br_fdb_find_rcu() / br_flood()',
    file: 'net/bridge/br_forward.c',
    desc: '未知目的或广播走 br_flood() 泛洪克隆；命中异口走 br_forward() 精准单播递出。',
  },
  {
    step: '4. 同口过滤丢弃',
    func: 'should_deliver()',
    file: 'net/bridge/br_forward.c',
    desc: '发现出口就是入口端口时直接返回 false 拦截丢弃——对应本题第 4 步 B→A！',
  },
];

export function Sec3_12_BridgePage({ onBackToHub, onNavigate }: Sec3_12_BridgePageProps) {
  const [showAnalogy, setShowAnalogy] = useState(false);
  const [answerMode, setAnswerMode] = useState<'concise' | 'full'>('concise');
  const [copied, setCopied] = useState(false);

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
          <span className="font-mono text-slate-700 dark:text-slate-300">3.12 透明网桥</span>
          <span aria-hidden="true">·</span>
          <span>论述题 1 · 简答题 2</span>
        </div>

        <h1
          className="text-3xl sm:text-[2.1rem] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
          style={{ textWrap: 'balance' }}
        >
          透明网桥：双网桥转发表推演与工作原理
        </h1>

        <p className="max-w-3xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
          这一节完整收录 3.12 的两道原题：<strong>论述题 1（LAN1–LAN3 双网桥 4 步填空）</strong> 与 <strong>简答题 2（透明网桥工作原理和特点）</strong>。核心只有一句口诀：
          <strong className="text-sky-700 dark:text-sky-400">记源 MAC → 查目的 MAC（未知泛洪 / 异口转发 / 同口丢弃）</strong>。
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
            <span>纯小白用「三栋楼之间的两个门卫」10 秒看懂</span>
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
            <div className="mt-1 p-5 bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800/80 rounded-xl grid grid-cols-1 gap-4 md:grid-cols-3 text-sm">
              <div className="space-y-1">
                <p className="font-mono text-xs text-sky-700 dark:text-sky-400">
                  网桥 = 默默拿小本本的门卫
                </p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  不问来历，只记寄件人从哪扇门进来
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  A 托人从左门递出一封信给 D，门卫 1 偷偷在小本本写下“A 住在左门”，但不知道 D 住哪，只好往右门喊一嗓子（泛洪）。
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
                  熟门熟路 = 精准直投
                </p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  等 D 回信给 A，门卫早记住 A 了
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  第 3 步 D 给 A 回信时，两座门卫小本本上都记着 A 在左门，直接按图精准递过去，不再乱喊。
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-rose-600 dark:text-rose-400">
                  同门拦截 = 不添乱
                </p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  B 和 A 同住 1 号楼，门卫 2 根本不知道
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  第 4 步 B 喊 A，A 在本楼早就听到了；门卫 1 看到“寄收都在左门”直接拦下扔掉（丢弃），门卫 2 压根没听到！
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Block 01: Dual-Bridge Animated Problem Lab + Q2 Short Answer + Copy Box */}
      <section id="exam" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">
              01 · 论述题 1 动画推演表 + 简答题 2 精讲 + 一键复制
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想应试看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            先连播看懂 4 步帧流向，再直接抄下方精简/完整答案
          </p>
        </div>

        {/* Interactive Lab reproducing exact exam problem */}
        <DualBridgeProblemLab />

        {/* Question 2 Short Answer Breakdown */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
          <div>
            <span className="font-mono text-xs font-medium text-sky-700 dark:text-sky-400">
              二、简答题 2
            </span>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              透明网桥的工作原理和特点是什么？
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-2">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                ① 工作原理（自学习 + 查表处理）
              </p>
              <ul className="space-y-1.5 text-slate-600 dark:text-slate-300 leading-relaxed list-disc pl-4">
                <li>
                  <strong>自学习源地址：</strong>收帧必先记录「源 MAC → 入口接口」，并附带老化时间定期清理过期表项。
                </li>
                <li>
                  <strong>未知 / 广播 → 泛洪：</strong>查不到目的 MAC 或为广播帧，向除入口外的所有接口转发。
                </li>
                <li>
                  <strong>异口命中 → 转发：</strong>查到目的 MAC 在另一个接口，仅向该接口精准转发。
                </li>
                <li>
                  <strong>同口命中 → 丢弃：</strong>目的 MAC 与入口是同一接口，直接过滤丢弃不转发。
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-2">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                ② 四大核心特点
              </p>
              <ul className="space-y-1.5 text-slate-600 dark:text-slate-300 leading-relaxed list-disc pl-4">
                <li>
                  <strong>对主机透明、即插即用：</strong>站点无需感知网桥存在，也不必做任何软硬件配置。
                </li>
                <li>
                  <strong>隔离冲突域：</strong>把大局域网切成多个独立冲突域，过滤同网段帧，提升总吞吐。
                </li>
                <li>
                  <strong>不隔离广播域：</strong>广播帧仍会跨网桥泛洪到其余网段。
                </li>
                <li>
                  <strong>需 STP 防环：</strong>多网桥接成物理环路会引发广播风暴，必须启用生成树协议（STP）逻辑阻塞冗余口。
                </li>
              </ul>
            </div>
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
                精简版（手写友好）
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
                完整版（采分点全）
              </button>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-white transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? '已复制答案' : '一键复制两题答案'}</span>
            </button>
          </div>
          <pre className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-xs leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans max-h-[380px] overflow-y-auto">
            {answerMode === 'concise' ? CONCISE_ANSWER : FULL_ANSWER}
          </pre>
        </div>
      </section>

      {/* Block 02: Real-World Industrial Mapping (Linux net/bridge, Switch ASIC, OpenWrt) */}
      <section id="industry" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">
              02 · 教材双网桥逻辑 = 真实 Linux 内核 net/bridge/ 源码
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想学真实工业看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            OpenWrt br-lan、Docker docker0 和硬路由芯片都是同一套算法
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              课本上的 4 步 vs Linux 内核源码真实函数
            </h3>
            <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
              linux/net/bridge/
            </span>
          </div>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl px-4">
            <table className="w-full min-w-[640px] text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-3">教材步骤</th>
                  <th className="py-2.5 px-3">内核核心函数</th>
                  <th className="py-2.5 px-3">源码文件</th>
                  <th className="py-2.5 pl-3">干的事情</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {LINUX_BRIDGE_MAP.map((row) => (
                  <tr key={row.step}>
                    <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.step}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-sky-700 dark:text-sky-400 whitespace-nowrap">
                      {row.func}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {row.file}
                    </td>
                    <td className="py-2.5 pl-3">{row.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <OpenSourceBridgeCard />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-sky-700 dark:text-sky-400">历史到今天</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              独立网桥 → 多口交换机 ASIC
            </p>
            <p className="leading-relaxed text-slate-600 dark:text-slate-400">
              80 年代真有 2～4 口的独立网桥盒子；如今已把自学习逻辑刻进交换机专用 ASIC 芯片，并扩展到 24/48 个全双工端口。
            </p>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">硬路由卸载</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              DSA / switchdev 零 CPU 转发
            </p>
            <p className="leading-relaxed text-slate-600 dark:text-slate-400">
              家用硬路由（如 OpenWrt 设备）和企业交换机通过 Linux <strong>DSA / switchdev</strong> 把 FDB 转发表下发进物理交换芯片，千兆/万兆跑满也不占 CPU。
            </p>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-amber-700 dark:text-amber-400">防环升级</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              STP → RSTP（秒级切换）
            </p>
            <p className="leading-relaxed text-slate-600 dark:text-slate-400">
              传统 802.1D STP 断线收敛要 30~50 秒，现实设备普遍使用 <strong>RSTP（802.1w）</strong>秒级恢复，大型云机房则升级为 Leaf-Spine + EVPN。
            </p>
          </div>
        </div>
      </section>

      {/* Block 03: Summary Matrix + Glossary + Printable Handwritten Note */}
      <section id="notes" className="scroll-mt-24 space-y-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-end justify-between gap-4 no-print">
          <div>
            <p className="font-mono text-xs text-slate-400">03 · 考点总表与手抄稿</p>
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
                <th className="py-3.5 pr-4">知识点</th>
                <th className="py-3.5 px-4">生活比喻</th>
                <th className="py-3.5 px-4">应试教材口径</th>
                <th className="py-3.5 pl-4">真实工业实现</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  自学习转发表
                </td>
                <td className="py-3.5 px-4">门卫偷记寄件人住哪门</td>
                <td className="py-3.5 px-4">按源 MAC 登记「地址→接口」，带老化时间</td>
                <td className="py-3.5 pl-4 font-mono text-xs">Linux br_fdb_update() (300s 老化)</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  转发 / 泛洪 / 丢弃
                </td>
                <td className="py-3.5 px-4">熟门直投、不知就喊、同门拦下</td>
                <td className="py-3.5 px-4">异口转发、未知/广播泛洪、同口丢弃</td>
                <td className="py-3.5 pl-4 font-mono text-xs">br_forward / br_flood / should_deliver</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  冲突域 vs 广播域
                </td>
                <td className="py-3.5 px-4">隔开对讲频道，不隔大群喊话</td>
                <td className="py-3.5 px-4">隔离冲突域，默认不隔离广播域</td>
                <td className="py-3.5 pl-4">需靠 VLAN（802.1Q）或路由器隔广播</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  环路防风暴
                </td>
                <td className="py-3.5 px-4">软件假装拔掉多余网线</td>
                <td className="py-3.5 px-4">生成树协议 STP（802.1D）</td>
                <td className="py-3.5 pl-4">RSTP（802.1w）；云网用 Leaf-Spine</td>
              </tr>
            </tbody>
          </table>
        </div>

        <GlossaryCard terms={GLOSSARY_3_12} />

        {/* Printable Handwritten Copy Note */}
        <article className="notebook-paper border border-slate-300/90 dark:border-slate-700 rounded-xl px-6 sm:px-8 py-7 text-slate-800 dark:text-slate-200 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-300/80 dark:border-slate-700 pb-2">
            <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              3.12 透明网桥 · 手抄笔记
            </h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              论述题 1 + 简答题 2
            </span>
          </div>

          <div className="space-y-3 text-[15px] leading-[32px]">
            <p>
              <strong>① 论述题 1 答案（每步新增）：</strong><br />
              • <span className="font-mono">A→D</span>：桥1登记 <span className="font-mono">A(1)</span> 泛洪口2；桥2登记 <span className="font-mono">A(1)</span> 泛洪口2。<br />
              • <span className="font-mono">C→B</span>：桥1登记 <span className="font-mono">C(2)</span> 泛洪口1；桥2登记 <span className="font-mono">C(1)</span> 泛洪口2。<br />
              • <span className="font-mono">D→A</span>：桥2登记 <span className="font-mono">D(2)</span> 查表转发口1；桥1登记 <span className="font-mono">D(2)</span> 查表转发口1。<br />
              • <span className="font-mono">B→A</span>：桥1登记 <span className="font-mono">B(1)</span>，<strong>同口丢弃</strong>；<strong>桥2收不到（无记录无操作）</strong>。
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              易错提示：原题最后一列表头误印成“网桥1的处理”，实为“网桥2的处理”；E 从未发帧，故不在两张表中。
            </p>
            <p>
              <strong>② 简答题 2（原理与特点）：</strong>
              原理是<strong>自学习算法</strong>（收帧记源 MAC + 入口，设老化时间）并查目的 MAC（未知/广播→<strong>泛洪</strong>，异口→<strong>转发</strong>，同口→<strong>丢弃</strong>）。特点：<strong>对主机透明/即插即用</strong>、<strong>隔离冲突域不隔离广播域</strong>、需 <strong>STP</strong> 防环路广播风暴。
            </p>
          </div>
        </article>

        {onNavigate && (
          <div className="flex flex-wrap items-center justify-between gap-3 no-print">
            <button
              type="button"
              onClick={() => onNavigate(AppRoute.CH03_3_11)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>上一节：3.11 以太网的 MAC 帧</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate(AppRoute.CH03_3_15)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-white transition-colors"
            >
              <span>去看 3.15 全章总结（含 VLAN / STP 动画）</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
