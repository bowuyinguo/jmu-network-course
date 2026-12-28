import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  LayoutGrid,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';

export type TopologyId = 'bus' | 'ring' | 'star' | 'mesh';

export interface TopologyMeta {
  id: TopologyId;
  name: string;
  en: string;
  tagline: string;
  feature: string;
  pros: string;
  cons: string;
  example: string;
  answerHit?: boolean;
}

export const TOPOLOGY_LIST: TopologyMeta[] = [
  {
    id: 'bus',
    name: '总线结构',
    en: 'Bus Topology',
    tagline: '所有电脑挂在同一条主干线上，两端装终端电阻防止信号反射。',
    feature: '广播通信；靠两端端接器（Terminator）吸收到达尽头的电信号。',
    pros: '布线最省、结构简单、增删节点方便。',
    cons: '主干线断则全网瘫；易发生冲突，故障排查困难。',
    example: '早期 10BASE2/10BASE5 同轴电缆以太网、现代汽车 CAN 总线。',
    answerHit: true,
  },
  {
    id: 'ring',
    name: '环型结构',
    en: 'Ring Topology',
    tagline: '节点首尾相连形成闭合圆环，数据通常沿单一方向逐站接力传递。',
    feature: '无末端所以不反射信号；常用令牌（Token）轮流控制谁能发数据。',
    pros: '点对点链路清晰、延迟可预测、无 CSMA/CD 冲突。',
    cons: '单环断一根线或一节点故障可能拖垮整环；扩容需断开环路。',
    example: '早期令牌环网（IEEE 802.5）、FDDI 光纤双环城域网。',
  },
  {
    id: 'star',
    name: '星型结构',
    en: 'Star Topology',
    tagline: '所有电脑各自拉一根独立网线，汇集到中心的交换机 / 集线器。',
    feature: '当今局域网绝对主流；单根网线坏了完全不影响其他电脑。',
    pros: '故障隔离强、便于集中管理与扩容、全双工高速交换。',
    cons: '布线量大于总线；中心设备是单点瓶颈（交换机坏则全网断）。',
    example: '宿舍路由器、教室与公司千兆/万兆交换机局域网。',
  },
  {
    id: 'mesh',
    name: '网状结构',
    en: 'Mesh Topology',
    tagline: '节点之间有多条冗余路径互连（全网状 n 节点需 n(n−1)/2 条线）。',
    feature: '一条链路断了立刻绕道其他路径，容错与可靠性天花板。',
    pros: '抗毁性极强、负载均衡、没有单一核心故障点。',
    cons: '布线和接口成本随节点数平方级飙升，路由维护复杂。',
    example: '互联网骨干路由器、数据中心叶脊网络、Zigbee 无线组网。',
  },
];

function TopologySvg({
  id,
  phase,
  faultOn,
  terminatorOn = true,
  compact = false,
}: {
  id: TopologyId;
  phase: number; // 0..1 continuous animation phase
  faultOn: boolean;
  terminatorOn?: boolean;
  compact?: boolean;
}) {
  const hClass = compact ? 'h-32' : 'h-60 sm:h-64';

  if (id === 'bus') {
    const startX = 110;
    const endX = 330;
    const bounce = !terminatorOn && phase > 0.55;
    const packetX = bounce
      ? endX - ((phase - 0.55) / 0.45) * 140
      : Math.min(endX, startX + phase * 320);

    return (
      <svg viewBox="0 0 400 180" className={`w-full ${hClass}`}>
        {/* Main bus cable */}
        <line
          x1={42}
          y1={96}
          x2={358}
          y2={96}
          stroke="currentColor"
          strokeWidth={5}
          strokeLinecap="round"
          className="text-slate-700 dark:text-slate-200"
        />

        {/* Terminators at both ends */}
        <g>
          <rect
            x={26}
            y={82}
            width={16}
            height={28}
            rx={3}
            className={
              terminatorOn
                ? 'fill-emerald-600 dark:fill-emerald-500'
                : 'fill-transparent stroke-rose-500 stroke-2'
            }
            strokeDasharray={terminatorOn ? undefined : '3 2'}
          />
          <rect
            x={358}
            y={82}
            width={16}
            height={28}
            rx={3}
            className={
              terminatorOn
                ? 'fill-emerald-600 dark:fill-emerald-500'
                : 'fill-transparent stroke-rose-500 stroke-2'
            }
            strokeDasharray={terminatorOn ? undefined : '3 2'}
          />
          <text
            x={34}
            y={128}
            textAnchor="middle"
            className={`text-[9px] font-sans ${
              terminatorOn
                ? 'fill-emerald-700 dark:fill-emerald-400'
                : 'fill-rose-600 dark:fill-rose-400 font-bold'
            }`}
          >
            {terminatorOn ? '端接器' : '缺失!'}
          </text>
          <text
            x={366}
            y={128}
            textAnchor="middle"
            className={`text-[9px] font-sans ${
              terminatorOn
                ? 'fill-emerald-700 dark:fill-emerald-400'
                : 'fill-rose-600 dark:fill-rose-400 font-bold'
            }`}
          >
            {terminatorOn ? '端接器' : '反射!'}
          </text>
        </g>

        {/* Drop cables & 4 PC nodes */}
        {[
          { x: 105, y: 40, label: 'PC1' },
          { x: 170, y: 146, label: 'PC2' },
          { x: 235, y: 40, label: 'PC3' },
          { x: 300, y: 146, label: 'PC4' },
        ].map((n, i) => (
          <g key={n.label}>
            <line
              x1={n.x}
              y1={96}
              x2={n.x}
              y2={n.y < 96 ? n.y + 18 : n.y - 18}
              stroke="currentColor"
              strokeWidth={2}
              className="text-slate-400 dark:text-slate-500"
            />
            <circle cx={n.x} cy={96} r={3.5} className="fill-slate-900 dark:fill-slate-100" />
            <rect
              x={n.x - 24}
              y={n.y - 14}
              width={48}
              height={28}
              rx={7}
              className={
                i === 0
                  ? 'fill-sky-600 stroke-sky-700'
                  : 'fill-white dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-600'
              }
              strokeWidth={1.5}
            />
            <text
              x={n.x}
              y={n.y + 4}
              textAnchor="middle"
              className={`text-[11px] font-mono font-semibold ${
                i === 0 ? 'fill-white' : 'fill-slate-800 dark:fill-slate-200'
              }`}
            >
              {n.label}
            </text>
          </g>
        ))}

        {/* Moving signal dot */}
        <circle
          cx={packetX}
          cy={96}
          r={6}
          className={bounce ? 'fill-rose-500' : 'fill-sky-500'}
        />
        {bounce && (
          <text
            x={260}
            y={76}
            textAnchor="middle"
            className="text-[10px] font-sans font-bold fill-rose-600 dark:fill-rose-400"
          >
            信号撞头反弹 → 干扰总线！
          </text>
        )}
      </svg>
    );
  }

  if (id === 'ring') {
    const cx = 200;
    const cy = 90;
    const radius = 58;
    const nodes = [0, 1, 2, 3, 4].map((i) => {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      return {
        label: `PC${i + 1}`,
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius,
      };
    });
    const pktAngle = faultOn
      ? -Math.PI / 2 + Math.min(phase * 1.4, 0.35) * Math.PI * 2
      : -Math.PI / 2 + phase * Math.PI * 2;
    const px = cx + Math.cos(pktAngle) * radius;
    const py = cy + Math.sin(pktAngle) * radius;

    return (
      <svg viewBox="0 0 400 180" className={`w-full ${hClass}`}>
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={3.5}
          className="text-slate-400 dark:text-slate-500"
        />
        {faultOn && (
          <g>
            <line
              x1={nodes[1].x + 2}
              y1={nodes[1].y + 8}
              x2={nodes[2].x - 2}
              y2={nodes[2].y - 8}
              stroke="#e11d48"
              strokeWidth={4}
              strokeDasharray="4 4"
            />
            <text
              x={278}
              y={122}
              className="text-[10px] font-sans font-bold fill-rose-600 dark:fill-rose-400"
            >
              断点：单环中断!
            </text>
          </g>
        )}
        <circle cx={px} cy={py} r={6} className={faultOn ? 'fill-rose-500' : 'fill-amber-500'} />
        {nodes.map((n) => (
          <g key={n.label}>
            <circle
              cx={n.x}
              cy={n.y}
              r={17}
              className="fill-white dark:fill-slate-800 stroke-slate-700 dark:stroke-slate-300"
              strokeWidth={1.8}
            />
            <text
              x={n.x}
              y={n.y + 4}
              textAnchor="middle"
              className="text-[10px] font-mono font-semibold fill-slate-800 dark:fill-slate-200"
            >
              {n.label}
            </text>
          </g>
        ))}
        <text
          x={cx}
          y={cy + 4}
          textAnchor="middle"
          className="text-[10px] font-sans fill-slate-500 dark:fill-slate-400"
        >
          单向令牌接力
        </text>
      </svg>
    );
  }

  if (id === 'star') {
    const cx = 200;
    const cy = 92;
    const leaves = [
      { x: 90, y: 40, label: 'PC1' },
      { x: 310, y: 40, label: 'PC2' },
      { x: 90, y: 144, label: 'PC3' },
      { x: 310, y: 144, label: 'PC4' },
    ];
    const t = phase < 0.5 ? phase * 2 : (phase - 0.5) * 2;
    const pktX =
      phase < 0.5
        ? leaves[0].x + (cx - leaves[0].x) * t
        : cx + (leaves[3].x - cx) * t;
    const pktY =
      phase < 0.5
        ? leaves[0].y + (cy - leaves[0].y) * t
        : cy + (leaves[3].y - cy) * t;

    return (
      <svg viewBox="0 0 400 180" className={`w-full ${hClass}`}>
        {leaves.map((l, i) => {
          const isBroken = faultOn && i === 1;
          return (
            <line
              key={l.label}
              x1={cx}
              y1={cy}
              x2={l.x}
              y2={l.y}
              stroke={isBroken ? '#e11d48' : 'currentColor'}
              strokeWidth={isBroken ? 2 : 2.5}
              strokeDasharray={isBroken ? '5 4' : undefined}
              className={isBroken ? '' : 'text-slate-400 dark:text-slate-500'}
            />
          );
        })}

        <circle cx={pktX} cy={pktY} r={5.5} className="fill-emerald-500" />

        {/* Central switch */}
        <rect
          x={cx - 34}
          y={cy - 18}
          width={68}
          height={36}
          rx={9}
          className="fill-slate-900 dark:fill-slate-100"
        />
        <text
          x={cx}
          y={cy + 4}
          textAnchor="middle"
          className="text-[10px] font-sans font-bold fill-white dark:fill-slate-900"
        >
          交换机
        </text>

        {leaves.map((l, i) => {
          const isBroken = faultOn && i === 1;
          return (
            <g key={l.label}>
              <rect
                x={l.x - 24}
                y={l.y - 14}
                width={48}
                height={28}
                rx={7}
                className={
                  isBroken
                    ? 'fill-rose-50 dark:fill-rose-950/60 stroke-rose-500'
                    : 'fill-white dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-600'
                }
                strokeWidth={1.6}
              />
              <text
                x={l.x}
                y={l.y + 4}
                textAnchor="middle"
                className={`text-[10px] font-mono font-semibold ${
                  isBroken ? 'fill-rose-600 dark:fill-rose-400' : 'fill-slate-800 dark:fill-slate-200'
                }`}
              >
                {isBroken ? '断线' : l.label}
              </text>
            </g>
          );
        })}

        {faultOn && (
          <text
            x={200}
            y={166}
            textAnchor="middle"
            className="text-[10px] font-sans font-semibold fill-emerald-700 dark:fill-emerald-400"
          >
            PC2 断线不影响 PC1 ↔ PC4 正常通信！
          </text>
        )}
      </svg>
    );
  }

  // Mesh topology (full mesh of 4 nodes + optional reroute around broken direct link)
  const nodes = [
    { x: 110, y: 40, label: 'R1' },
    { x: 290, y: 40, label: 'R2' },
    { x: 110, y: 140, label: 'R3' },
    { x: 290, y: 140, label: 'R4' },
    { x: 200, y: 90, label: 'R5' },
  ];
  const edges: [number, number][] = [
    [0, 1], [0, 2], [0, 4],
    [1, 3], [1, 4],
    [2, 3], [2, 4],
    [3, 4],
    [0, 3], [1, 2],
  ];
  const directBroken = faultOn;
  // Animate packet either direct R1->R2 or rerouted R1->R5->R2
  let px = 0;
  let py = 0;
  if (!directBroken) {
    px = nodes[0].x + (nodes[1].x - nodes[0].x) * phase;
    py = nodes[0].y + (nodes[1].y - nodes[0].y) * phase;
  } else if (phase < 0.5) {
    const t = phase * 2;
    px = nodes[0].x + (nodes[4].x - nodes[0].x) * t;
    py = nodes[0].y + (nodes[4].y - nodes[0].y) * t;
  } else {
    const t = (phase - 0.5) * 2;
    px = nodes[4].x + (nodes[1].x - nodes[4].x) * t;
    py = nodes[4].y + (nodes[1].y - nodes[4].y) * t;
  }

  return (
    <svg viewBox="0 0 400 180" className={`w-full ${hClass}`}>
      {edges.map(([a, b], idx) => {
        const isCut = directBroken && a === 0 && b === 1;
        return (
          <line
            key={idx}
            x1={nodes[a].x}
            y1={nodes[a].y}
            x2={nodes[b].x}
            y2={nodes[b].y}
            stroke={isCut ? '#e11d48' : 'currentColor'}
            strokeWidth={isCut ? 2.5 : 1.8}
            strokeDasharray={isCut ? '5 4' : undefined}
            className={isCut ? '' : 'text-slate-300 dark:text-slate-600'}
          />
        );
      })}
      <circle cx={px} cy={py} r={5.5} className="fill-sky-500" />
      {nodes.map((n) => (
        <g key={n.label}>
          <circle
            cx={n.x}
            cy={n.y}
            r={16}
            className="fill-white dark:fill-slate-800 stroke-slate-700 dark:stroke-slate-300"
            strokeWidth={1.8}
          />
          <text
            x={n.x}
            y={n.y + 4}
            textAnchor="middle"
            className="text-[10px] font-mono font-semibold fill-slate-800 dark:fill-slate-200"
          >
            {n.label}
          </text>
        </g>
      ))}
      {directBroken && (
        <text
          x={200}
          y={22}
          textAnchor="middle"
          className="text-[10px] font-sans font-semibold fill-sky-700 dark:fill-sky-400"
        >
          R1–R2 主干断开 → 自动绕行 R5 抵达！
        </text>
      )}
    </svg>
  );
}

export function TopologyLab() {
  const [activeId, setActiveId] = useState<TopologyId>('bus');
  const [showAllGrid, setShowAllGrid] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [phase, setPhase] = useState(0.2);
  const [terminatorOn, setTerminatorOn] = useState(true);
  const [faultOn, setFaultOn] = useState(false);
  const [meshNodes, setMeshNodes] = useState(5);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setPhase((p) => (p + dt * 0.38) % 1);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const cur = TOPOLOGY_LIST.find((t) => t.id === activeId)!;
  const meshLinks = (meshNodes * (meshNodes - 1)) / 2;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      {/* Header Tabs + Compare All button */}
      <div className="px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-4 sm:gap-6">
          {TOPOLOGY_LIST.map((t) => {
            const active = !showAllGrid && activeId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setShowAllGrid(false);
                  setActiveId(t.id);
                  setFaultOn(false);
                }}
                className={`py-4 text-left border-b-2 transition-colors whitespace-nowrap ${
                  active
                    ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <div className="text-sm font-semibold">
                  {t.name}
                  {t.answerHit && (
                    <span className="ml-1.5 font-mono text-[10px] text-emerald-700 dark:text-emerald-400">
                      本题
                    </span>
                  )}
                </div>
                <div className="text-[11px] font-mono text-slate-400 mt-0.5">{t.en}</div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowAllGrid((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap my-2 ${
            showAllGrid
              ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
          }`}
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>{showAllGrid ? '回到单图交互' : '四图同屏对比'}</span>
        </button>
      </div>

      {showAllGrid ? (
        <div className="p-5 sm:p-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {TOPOLOGY_LIST.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveId(t.id);
                setShowAllGrid(false);
                setFaultOn(false);
              }}
              className="text-left p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-slate-400 dark:hover:border-slate-500 transition-colors space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {t.name} <span className="font-mono font-normal text-slate-400">{t.en}</span>
                </span>
                {t.answerHit && (
                  <span className="font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                    答案 A
                  </span>
                )}
              </div>
              <TopologySvg id={t.id} phase={phase} faultOn={false} terminatorOn compact />
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.tagline}
              </p>
            </button>
          ))}
        </div>
      ) : (
        <div className="p-5 sm:p-6 space-y-5">
          {/* Interactive SVG Stage */}
          <div className="bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {cur.name}（{cur.en}）
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {activeId === 'bus' ? (
                  <button
                    type="button"
                    onClick={() => setTerminatorOn((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border font-medium transition-colors ${
                      terminatorOn
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                        : 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {terminatorOn ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                    <span>{terminatorOn ? '终端电阻：已连接（防反射）' : '已拔掉电阻（看反弹干扰！）'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setFaultOn((v) => !v)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border font-medium transition-colors ${
                      faultOn
                        ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300'
                        : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>
                      {faultOn
                        ? '恢复正常连线'
                        : activeId === 'ring'
                          ? '模拟单环断线'
                          : activeId === 'star'
                            ? '模拟 PC2 断线'
                            : '模拟主干断开绕行'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsPlaying((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? '暂停' : '播放'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhase(0);
                    setFaultOn(false);
                    setTerminatorOn(true);
                  }}
                  aria-label="重置拓扑动画"
                  className="p-1.5 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2">
              <TopologySvg
                id={activeId}
                phase={phase}
                faultOn={faultOn}
                terminatorOn={terminatorOn}
              />
            </div>

            {activeId === 'mesh' && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                <div className="flex items-center gap-3">
                  <span className="text-slate-500 dark:text-slate-400">节点数 n：</span>
                  <input
                    type="range"
                    min={3}
                    max={8}
                    value={meshNodes}
                    onChange={(e) => setMeshNodes(Number(e.target.value))}
                    className="w-36 lab-slider"
                  />
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    {meshNodes} 台
                  </span>
                </div>
                <span className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                  全网状需连线：n(n−1)/2 ={' '}
                  <strong className="text-sky-700 dark:text-sky-400">{meshLinks} 条</strong>
                </span>
              </div>
            )}
          </div>

          {/* 3-card knowledge breakdown */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs leading-relaxed">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl space-y-1">
              <p className="font-semibold text-emerald-700 dark:text-emerald-400">优点</p>
              <p className="text-slate-600 dark:text-slate-300">{cur.pros}</p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl space-y-1">
              <p className="font-semibold text-rose-700 dark:text-rose-400">局限</p>
              <p className="text-slate-600 dark:text-slate-300">{cur.cons}</p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl space-y-1">
              <p className="font-semibold text-sky-700 dark:text-sky-400">典型案例</p>
              <p className="text-slate-600 dark:text-slate-300">{cur.example}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
