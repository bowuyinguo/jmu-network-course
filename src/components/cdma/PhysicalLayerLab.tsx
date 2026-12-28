import { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy, Pause, Play, Radio, Waves, Zap } from 'lucide-react';

interface TraitItem {
  key: 'mech' | 'elec' | 'func' | 'proc';
  name: string;
  question: string;
  textbook: string;
  example: string;
}

const FOUR_TRAITS: TraitItem[] = [
  {
    key: 'mech',
    name: '机械特性',
    question: '接口长什么样？',
    textbook: '指明接口所用接线器的形状和尺寸、引脚数目和排列、固定和锁定装置等。',
    example: 'RJ-45 水晶头的 8 个触点卡扣、SFP+ 光模块的插拔尺寸。',
  },
  {
    key: 'elec',
    name: '电气特性',
    question: '多少伏代表 0 和 1？',
    textbook: '指明在接口电缆的各条线上出现的电压范围、阻抗匹配与传输速率约束。',
    example: '双绞线上的差分电平摆幅（PAM3/PAM4）、光纤中的光功率范围。',
  },
  {
    key: 'func',
    name: '功能特性',
    question: '每根线干什么用？',
    textbook: '指明某条线上出现的某一电平的电压的意义（数据线、控制线、地线等）。',
    example: '哪些针脚负责发送（TX+ / TX−）、哪些负责接收（RX+ / RX−）。',
  },
  {
    key: 'proc',
    name: '过程特性',
    question: '谁先说、谁后答？',
    textbook: '指明对于不同功能的各种可能事件的出现顺序（时序关系）。',
    example: '网卡上电后的自协商握手顺序、发完数据后多久等待确认电平。',
  },
];

type MediumKind = 'electric' | 'optical' | 'radio';

const MEDIUM_META: Record<
  MediumKind,
  { label: string; desc: string; highLabel: string; lowLabel: string; color: string }
> = {
  electric: {
    label: '电信号（铜线/双绞线）',
    desc: '用正/负电压跳变表示 1 和 0',
    highLabel: '+V 高电平',
    lowLabel: '−V 低电平',
    color: '#0284c7',
  },
  optical: {
    label: '光信号（光纤）',
    desc: '用光脉冲亮/灭表示 1 和 0',
    highLabel: '激光亮',
    lowLabel: '激光灭',
    color: '#059669',
  },
  radio: {
    label: '电磁波（Wi-Fi/无线）',
    desc: '用载波幅度/相位变化携带 1 和 0',
    highLabel: '有载波脉冲',
    lowLabel: '低幅载波',
    color: '#d97706',
  },
};

const MUX_CARDS = [
  {
    abbr: 'FDM',
    zh: '频分复用',
    en: 'Frequency Division Multiplexing',
    note: '按频率切车道，大家同时跑',
    ok: true,
    color: 'text-sky-700 dark:text-sky-400',
    border: 'border-sky-200 dark:border-sky-900',
  },
  {
    abbr: 'TDM',
    zh: '时分复用',
    en: 'Time Division Multiplexing',
    note: '按时间切片，轮流占整条路',
    ok: true,
    color: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-200 dark:border-amber-900',
  },
  {
    abbr: 'WDM',
    zh: '波分复用',
    en: 'Wavelength Division Multiplexing',
    note: '不同颜色的光同跑一根光纤（注意是 Wavelength，不是 Wave）',
    ok: false,
    color: 'text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-300 dark:border-emerald-700',
  },
  {
    abbr: 'CDM',
    zh: '码分复用',
    en: 'Code Division Multiplexing',
    note: '同频同时发，靠正交码片区分',
    ok: true,
    color: 'text-rose-700 dark:text-rose-400',
    border: 'border-rose-200 dark:border-rose-900',
  },
];

const Q1_CONCISE = `物理层主要解决：在传输媒体上透明地传输比特流，屏蔽硬件与媒体差异。
1. 定义接口四大特性：机械、电气、功能、过程特性；
2. 完成比特流与电/光/电磁波信号的转换；
3. 处理速率、编码调制、时钟同步、双工方式及抗干扰衰减。`;

const Q1_FULL = `物理层要解决的主要问题是：在各种传输媒体上实现透明地传输比特流，并屏蔽不同传输媒体和硬件设备的差异。具体包括：
1. 定义与传输媒体接口有关的四大特性：机械特性、电气特性、功能特性、过程特性；
2. 完成 0/1 比特流与电信号、光信号或电磁波信号之间的转换与传输；
3. 处理传输速率、编码与调制、时钟（比特）同步、单工/半双工/全双工通信方式，以及抗干扰与衰减等问题。`;

const Q2_CONCISE = `目的：让多用户共享同一条物理信道，提高利用率，降低成本。
常见四种：
1. 频分复用（FDM，Frequency Division Multiplexing）
2. 时分复用（TDM，Time Division Multiplexing）
3. 波分复用（WDM，Wavelength Division Multiplexing）
4. 码分复用（CDM，Code Division Multiplexing）`;

const Q2_FULL = `使用信道复用技术的目的：让多个用户共享同一条物理信道，提高信道（物理链路）利用率，降低通信与布线成本。
常见的四种信道复用技术：
1. 频分复用（FDM，Frequency Division Multiplexing）—— 按频带划分，多用户并行占用不同频率；
2. 时分复用（TDM，Time Division Multiplexing）—— 按时隙划分，多用户轮流使用同一信道；
3. 波分复用（WDM，Wavelength Division Multiplexing）—— 光纤中的“频分”，用不同波长的光同时传输；
4. 码分复用（CDM，Code Division Multiplexing）—— 各用户分配互为正交的码片序列，可同频同时通信。`;

interface PhysicalLayerLabProps {
  onGoTo211: () => void;
}

export function PhysicalLayerLab({ onGoTo211 }: PhysicalLayerLabProps) {
  const [activeTab, setActiveTab] = useState<'q1' | 'q2'>('q1');
  const [selectedTrait, setSelectedTrait] = useState<TraitItem['key']>('mech');
  const [medium, setMedium] = useState<MediumKind>('electric');
  const [bitString, setBitString] = useState('10110010');
  const [cursor, setCursor] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [q1Mode, setQ1Mode] = useState<'concise' | 'full'>('full');
  const [q2Mode, setQ2Mode] = useState<'concise' | 'full'>('full');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const bits = bitString.length > 0 ? bitString.split('').map((b) => (b === '1' ? 1 : 0)) : [1, 0];

  useEffect(() => {
    if (activeTab !== 'q1' || !isPlaying) return;
    const id = window.setInterval(() => {
      setCursor((c) => (c + 1) % bits.length);
    }, 620);
    return () => window.clearInterval(id);
  }, [activeTab, isPlaying, bits.length]);

  const activeCursor = Math.min(cursor, bits.length - 1);
  const trait = FOUR_TRAITS.find((t) => t.key === selectedTrait)!;
  const med = MEDIUM_META[medium];

  const handleCopy = async (key: string, text: string) => {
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
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      {/* Tabs */}
      <div className="px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-4 sm:gap-7">
        <button
          type="button"
          onClick={() => setActiveTab('q1')}
          className={`py-4 text-left border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'q1'
              ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <div className="text-sm font-semibold">简答题 1 · 物理层任务</div>
          <div className="text-[11px] font-mono text-slate-400 mt-0.5">四大特性 + 信号转换演示</div>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('q2')}
          className={`py-4 text-left border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'q2'
              ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <div className="text-sm font-semibold">简答题 2 · 信道复用目的与分类</div>
          <div className="text-[11px] font-mono text-slate-400 mt-0.5">频时波码 · 拼写纠错</div>
        </button>
      </div>

      {activeTab === 'q1' ? (
        <div className="p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Interactive 4 traits + Signal Wave */}
            <div className="lg:col-span-7 space-y-5">
              {/* 4 Traits clickable selector */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>点击切换体验：物理层接口「四大特性」</span>
                  <span className="font-mono text-emerald-700 dark:text-emerald-400">
                    原答亮点已覆盖核心要点
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {FOUR_TRAITS.map((item) => {
                    const active = item.key === selectedTrait;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setSelectedTrait(item.key)}
                        className={`p-3 rounded-lg border text-left transition-all ${
                          active
                            ? 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100 text-white dark:text-slate-900 shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500'
                        }`}
                      >
                        <div className="text-xs font-semibold">{item.name}</div>
                        <div
                          className={`mt-0.5 text-[11px] ${
                            active ? 'text-slate-300 dark:text-slate-600' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {item.question}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-xs leading-relaxed space-y-1">
                  <p className="text-slate-800 dark:text-slate-200">
                    <strong>{trait.name}：</strong>
                    {trait.textbook}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">常见例子：{trait.example}</p>
                </div>
              </div>

              {/* Animated Bit-to-Signal Converter */}
              <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'electric', icon: Zap, label: '电信号' },
                        { id: 'optical', icon: Waves, label: '光信号' },
                        { id: 'radio', icon: Radio, label: '电磁波' },
                      ] as const
                    ).map((m) => {
                      const Icon = m.icon;
                      const active = medium === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMedium(m.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                            active
                              ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                          }`}
                        >
                          <Icon className="w-3 h-3" />
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((v) => !v)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>{isPlaying ? '暂停' : '播放'}</span>
                  </button>
                </div>

                {/* Clickable bit strip */}
                <div className="flex items-center gap-1.5">
                  {bits.map((b, i) => {
                    const isActive = i === activeCursor;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          const next = bits.slice();
                          next[i] = b === 1 ? 0 : 1;
                          setBitString(next.join(''));
                          setCursor(i);
                        }}
                        title="点击翻转 0/1"
                        className={`flex-1 py-1.5 rounded-md font-mono text-xs font-semibold tabular-nums border transition-all ${
                          isActive
                            ? 'ring-2 ring-slate-900 dark:ring-slate-100 -translate-y-0.5'
                            : ''
                        } ${
                          b === 1
                            ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-300 dark:border-sky-700 text-sky-900 dark:text-sky-200'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {b}
                      </button>
                    );
                  })}
                </div>

                {/* SVG Waveform */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-3">
                  <svg viewBox={`0 0 ${bits.length * 60} 74`} className="w-full h-16 overflow-visible">
                    {/* Active highlight band */}
                    <rect
                      x={activeCursor * 60}
                      y={0}
                      width={60}
                      height={74}
                      fill={med.color}
                      fillOpacity={0.12}
                      rx={4}
                      className="transition-all duration-300 ease-out"
                    />
                    {/* Baseline */}
                    <line
                      x1={0}
                      y1={37}
                      x2={bits.length * 60}
                      y2={37}
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-700"
                      strokeDasharray="3 3"
                    />
                    {medium === 'electric' && (
                      <path
                        d={bits
                          .map((b, i) => {
                            const x0 = i * 60;
                            const x1 = x0 + 60;
                            const y = b === 1 ? 14 : 60;
                            return i === 0 ? `M ${x0} ${y} L ${x1} ${y}` : `L ${x0} ${y} L ${x1} ${y}`;
                          })
                          .join(' ')}
                        fill="none"
                        stroke={med.color}
                        strokeWidth={3}
                        strokeLinejoin="round"
                        strokeLinecap="round"
                      />
                    )}
                    {medium === 'optical' &&
                      bits.map((b, i) => (
                        <rect
                          key={i}
                          x={i * 60 + 6}
                          y={b === 1 ? 12 : 52}
                          width={48}
                          height={b === 1 ? 48 : 8}
                          rx={5}
                          fill={b === 1 ? med.color : 'currentColor'}
                          className={
                            b === 1
                              ? 'transition-all duration-300'
                              : 'text-slate-200 dark:text-slate-700 transition-all duration-300'
                          }
                          fillOpacity={b === 1 ? (i === activeCursor ? 0.95 : 0.6) : 1}
                        />
                      ))}
                    {medium === 'radio' && (
                      <path
                        d={bits
                          .flatMap((b, i) => {
                            const pts: string[] = [];
                            const amp = b === 1 ? 24 : 7;
                            const freq = b === 1 ? 3 : 1.5;
                            for (let s = 0; s <= 24; s++) {
                              const x = i * 60 + (s / 24) * 60;
                              const y = 37 - Math.sin((s / 24) * Math.PI * 2 * freq) * amp;
                              pts.push(`${i === 0 && s === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
                            }
                            return pts;
                          })
                          .join(' ')}
                        fill="none"
                        stroke={med.color}
                        strokeWidth={2.5}
                        strokeLinecap="round"
                      />
                    )}
                  </svg>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      当前第 <strong className="font-mono text-slate-800 dark:text-slate-200">{activeCursor + 1}</strong> 位：
                      <strong className="font-mono text-slate-800 dark:text-slate-200"> {bits[activeCursor]} </strong>
                      → {bits[activeCursor] === 1 ? med.highLabel : med.lowLabel}
                    </span>
                    <span>点上方任意 0/1 方块可直接翻转看波形</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Copyable Answer */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4 bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl p-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex p-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs">
                    <button
                      type="button"
                      onClick={() => setQ1Mode('concise')}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                        q1Mode === 'concise'
                          ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      精简版
                    </button>
                    <button
                      type="button"
                      onClick={() => setQ1Mode('full')}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                        q1Mode === 'full'
                          ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      完整采分版
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('q1', q1Mode === 'concise' ? Q1_CONCISE : Q1_FULL)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-white whitespace-nowrap"
                  >
                    {copiedKey === 'q1' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'q1' ? '已复制' : '复制答案'}</span>
                  </button>
                </div>

                <div className="text-xs leading-relaxed text-emerald-900 dark:text-emerald-200 bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg p-3">
                  <strong>复核你的原答：</strong>屏蔽硬件差异、光/电/电磁波转换、时钟同步、编码、速率/双工/衰减/噪声——全都抓在点子上。
                </div>

                <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
                  {q1Mode === 'concise' ? Q1_CONCISE : Q1_FULL}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: 4 mux cards with WDM spotlight */}
            <div className="lg:col-span-7 space-y-4">
              <div className="p-3.5 bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                <strong>拼写小提醒：</strong>口诀“平时播吗”记忆超稳！考试写英文全称时注意波分复用是{' '}
                <span className="font-mono font-semibold underline decoration-amber-500 underline-offset-2">
                  Wavelength
                </span>{' '}
                Division Multiplexing（不是 Wave），同时把 Time / Code 也写全。
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MUX_CARDS.map((card) => (
                  <div
                    key={card.abbr}
                    className={`p-4 rounded-xl border bg-slate-50/80 dark:bg-slate-800/50 space-y-1.5 ${card.border}`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className={`font-mono text-base font-bold ${card.color}`}>{card.abbr}</span>
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {card.zh}
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-slate-600 dark:text-slate-300">{card.en}</p>
                    <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {card.note}
                    </p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={onGoTo211}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 dark:text-sky-400 hover:text-sky-900 dark:hover:text-sky-300"
              >
                <span>去 2.11 看这 4 种复用的实时 Canvas 对比动画</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Right: Copyable Q2 Answer */}
            <div className="lg:col-span-5 bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex p-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs">
                  <button
                    type="button"
                    onClick={() => setQ2Mode('concise')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                      q2Mode === 'concise'
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    精简版
                  </button>
                  <button
                    type="button"
                    onClick={() => setQ2Mode('full')}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                      q2Mode === 'full'
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    完整采分版
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('q2', q2Mode === 'concise' ? Q2_CONCISE : Q2_FULL)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-white whitespace-nowrap"
                >
                  {copiedKey === 'q2' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'q2' ? '已复制' : '复制答案'}</span>
                </button>
              </div>
              <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
                {q2Mode === 'concise' ? Q2_CONCISE : Q2_FULL}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
