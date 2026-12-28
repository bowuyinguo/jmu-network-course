import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Play, RotateCcw } from 'lucide-react';

interface StepRecord {
  idx: number; // 0..3
  frame: string;
  src: 'A' | 'B' | 'C' | 'D';
  dst: 'A' | 'B' | 'D';
  b1New: string;
  b1Port: string;
  b1All: { addr: string; port: string }[];
  b2New: string;
  b2Port: string;
  b2All: { addr: string; port: string }[];
  b1Action: string;
  b2Action: string;
  b1Kind: 'flood' | 'forward' | 'drop';
  b2Kind: 'flood' | 'forward' | 'none';
  explain: string;
}

const PROBLEM_STEPS: StepRecord[] = [
  {
    idx: 0,
    frame: 'A → D',
    src: 'A',
    dst: 'D',
    b1New: 'A',
    b1Port: '1',
    b1All: [{ addr: 'A', port: '1' }],
    b2New: 'A',
    b2Port: '1',
    b2All: [{ addr: 'A', port: '1' }],
    b1Action: '登记 A(1)，转发（泛洪到接口 2）',
    b2Action: '登记 A(1)，转发（泛洪到接口 2）',
    b1Kind: 'flood',
    b2Kind: 'flood',
    explain:
      '开始两张表都是空的。A 在 LAN 1 发出 A→D：① 网桥 1 从接口 1 收到，记下 A→1，查不到 D，向接口 2（LAN 2）泛洪；② 网桥 2 从接口 1 收到，记下 A→1，查不到 D，向接口 2（LAN 3）泛洪，最终 D 收到帧。',
  },
  {
    idx: 1,
    frame: 'C → B',
    src: 'C',
    dst: 'B',
    b1New: 'C',
    b1Port: '2',
    b1All: [
      { addr: 'A', port: '1' },
      { addr: 'C', port: '2' },
    ],
    b2New: 'C',
    b2Port: '1',
    b2All: [
      { addr: 'A', port: '1' },
      { addr: 'C', port: '1' },
    ],
    b1Action: '登记 C(2)，转发（泛洪到接口 1）',
    b2Action: '登记 C(1)，转发（泛洪到接口 2）',
    b1Kind: 'flood',
    b2Kind: 'flood',
    explain:
      'C 在 LAN 2 发出 C→B，同一网段的两座网桥都能收到：① 网桥 1 从接口 2 收到，记下 C→2，查不到 B，向接口 1（LAN 1）泛洪，B 收到；② 网桥 2 从接口 1 收到，记下 C→1，查不到 B，依然会向接口 2（LAN 3）泛洪（D、E 收到后丢弃）。',
  },
  {
    idx: 2,
    frame: 'D → A',
    src: 'D',
    dst: 'A',
    b1New: 'D',
    b1Port: '2',
    b1All: [
      { addr: 'A', port: '1' },
      { addr: 'C', port: '2' },
      { addr: 'D', port: '2' },
    ],
    b2New: 'D',
    b2Port: '2',
    b2All: [
      { addr: 'A', port: '1' },
      { addr: 'C', port: '1' },
      { addr: 'D', port: '2' },
    ],
    b1Action: '登记 D(2)，转发（查表从接口 1 转发）',
    b2Action: '登记 D(2)，转发（查表从接口 1 转发）',
    b1Kind: 'forward',
    b2Kind: 'forward',
    explain:
      'D 在 LAN 3 发出 D→A：① 网桥 2 从接口 2 收到，记下 D→2，查表命中 A 在接口 1（异口），精准转发到 LAN 2；② 网桥 1 从接口 2 收到，记下 D→2，查表命中 A 在接口 1（异口），精准转发到 LAN 1，A 收到。',
  },
  {
    idx: 3,
    frame: 'B → A',
    src: 'B',
    dst: 'A',
    b1New: 'B',
    b1Port: '1',
    b1All: [
      { addr: 'A', port: '1' },
      { addr: 'C', port: '2' },
      { addr: 'D', port: '2' },
      { addr: 'B', port: '1' },
    ],
    b2New: '—（未收到）',
    b2Port: '—',
    b2All: [
      { addr: 'A', port: '1' },
      { addr: 'C', port: '1' },
      { addr: 'D', port: '2' },
    ],
    b1Action: '登记 B(1)，丢弃（A 也在接口 1）',
    b2Action: '无（未收到该帧）',
    b1Kind: 'drop',
    b2Kind: 'none',
    explain:
      'B 在 LAN 1 发出 B→A（A 已在 LAN 1 直接收到）：网桥 1 从接口 1 收到，先登记 B→1，再查表发现目的 A 也在接口 1（同口）→ 直接丢弃不转发！因此网桥 2 根本收不到这个帧，转发表不变、无操作。',
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPath(pts: [number, number][], t: number): [number, number] {
  const c = Math.max(0, Math.min(1, t));
  if (pts.length === 1) return pts[0];
  const n = pts.length - 1;
  const s = c * n;
  const i = Math.min(n - 1, Math.floor(s));
  return [lerp(pts[i][0], pts[i + 1][0], s - i), lerp(pts[i][1], pts[i + 1][1], s - i)];
}

// SVG topology coordinates (viewBox 680 x 216)
const TOPO = {
  A: [70, 152] as [number, number],
  B: [152, 152] as [number, number],
  C: [340, 152] as [number, number],
  D: [528, 152] as [number, number],
  E: [610, 152] as [number, number],
  lan1Y: 96,
  lan2Y: 96,
  lan3Y: 96,
  b1Center: [228, 60] as [number, number],
  b2Center: [452, 60] as [number, number],
};

function getAnimatedSegments(stepIdx: number, p: number): {
  label: string;
  x: number;
  y: number;
  colorClass: string;
  opacity?: number;
}[] {
  const items: {
    label: string;
    x: number;
    y: number;
    colorClass: string;
    opacity?: number;
  }[] = [];

  if (stepIdx === 0) {
    // A -> D: A -> LAN1 -> B1(1->2) -> LAN2 -> B2(1->2) -> LAN3 -> D & E
    if (p < 0.36) {
      const pt = lerpPath(
        [
          [70, 152],
          [70, 96],
          [194, 96],
          [194, 60],
        ],
        p / 0.36,
      );
      items.push({ label: 'A→D', x: pt[0], y: pt[1], colorClass: 'fill-sky-600' });
    } else if (p < 0.68) {
      const pt = lerpPath(
        [
          [262, 60],
          [262, 96],
          [418, 96],
          [418, 60],
        ],
        (p - 0.36) / 0.32,
      );
      items.push({ label: '泛洪', x: pt[0], y: pt[1], colorClass: 'fill-amber-500' });
    } else {
      const t = (p - 0.68) / 0.32;
      const dPt = lerpPath(
        [
          [486, 60],
          [486, 96],
          [528, 96],
          [528, 152],
        ],
        t,
      );
      const ePt = lerpPath(
        [
          [486, 60],
          [486, 96],
          [610, 96],
          [610, 152],
        ],
        t,
      );
      items.push({ label: 'D收到', x: dPt[0], y: dPt[1], colorClass: 'fill-emerald-600' });
      items.push({ label: '泛洪', x: ePt[0], y: ePt[1], colorClass: 'fill-amber-500', opacity: 0.78 });
    }
  } else if (stepIdx === 1) {
    // C -> B: C -> LAN2 -> both B1(口2) & B2(口1) -> B1 floods to LAN1(A,B), B2 floods to LAN3(D,E)
    if (p < 0.42) {
      const t = p / 0.42;
      const p1 = lerpPath(
        [
          [340, 152],
          [340, 96],
          [262, 96],
          [262, 60],
        ],
        t,
      );
      const p2 = lerpPath(
        [
          [340, 152],
          [340, 96],
          [418, 96],
          [418, 60],
        ],
        t,
      );
      items.push({ label: 'C→B', x: p1[0], y: p1[1], colorClass: 'fill-sky-600' });
      items.push({ label: 'C→B', x: p2[0], y: p2[1], colorClass: 'fill-sky-600' });
    } else {
      const t = (p - 0.42) / 0.58;
      const bPt = lerpPath(
        [
          [194, 60],
          [194, 96],
          [152, 96],
          [152, 152],
        ],
        t,
      );
      const aPt = lerpPath(
        [
          [194, 60],
          [194, 96],
          [70, 96],
          [70, 152],
        ],
        t,
      );
      const dPt = lerpPath(
        [
          [486, 60],
          [486, 96],
          [528, 96],
          [528, 152],
        ],
        t,
      );
      items.push({ label: 'B收到', x: bPt[0], y: bPt[1], colorClass: 'fill-emerald-600' });
      items.push({ label: '泛洪', x: aPt[0], y: aPt[1], colorClass: 'fill-amber-500', opacity: 0.72 });
      items.push({ label: 'B2也泛洪', x: dPt[0], y: dPt[1], colorClass: 'fill-amber-500' });
    }
  } else if (stepIdx === 2) {
    // D -> A: D -> LAN3 -> B2(口2->口1 查表命中) -> LAN2 -> B1(口2->口1 查表命中) -> LAN1 -> A
    if (p < 0.34) {
      const pt = lerpPath(
        [
          [528, 152],
          [528, 96],
          [486, 96],
          [486, 60],
        ],
        p / 0.34,
      );
      items.push({ label: 'D→A', x: pt[0], y: pt[1], colorClass: 'fill-sky-600' });
    } else if (p < 0.67) {
      const pt = lerpPath(
        [
          [418, 60],
          [418, 96],
          [262, 96],
          [262, 60],
        ],
        (p - 0.34) / 0.33,
      );
      items.push({ label: '命中转发', x: pt[0], y: pt[1], colorClass: 'fill-emerald-600' });
    } else {
      const pt = lerpPath(
        [
          [194, 60],
          [194, 96],
          [70, 96],
          [70, 152],
        ],
        (p - 0.67) / 0.33,
      );
      items.push({ label: '命中送A', x: pt[0], y: pt[1], colorClass: 'fill-emerald-600' });
    }
  } else if (stepIdx === 3) {
    // B -> A: B -> A directly on LAN1 AND B -> B1(口1) -> DROPPED! B2 untouched!
    if (p < 0.5) {
      const t = p / 0.5;
      const directPt = lerpPath(
        [
          [152, 152],
          [152, 96],
          [70, 96],
          [70, 152],
        ],
        t,
      );
      const b1Pt = lerpPath(
        [
          [152, 152],
          [152, 96],
          [194, 96],
          [194, 60],
        ],
        t,
      );
      items.push({ label: '直达A', x: directPt[0], y: directPt[1], colorClass: 'fill-emerald-600' });
      items.push({ label: 'B→A', x: b1Pt[0], y: b1Pt[1], colorClass: 'fill-sky-600' });
    } else {
      const t = (p - 0.5) / 0.5;
      items.push({
        label: '× 同口丢弃',
        x: 194,
        y: 60 - Math.sin(t * Math.PI) * 18,
        colorClass: 'fill-rose-600',
        opacity: Math.max(0.25, 1 - t * 0.7),
      });
    }
  }

  return items;
}

export function DualBridgeProblemLab() {
  // currentStep = -1 means initial empty tables before any frame sent
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [tableView, setTableView] = useState<'cumulative' | 'delta'>('delta');
  const [animP, setAnimP] = useState<number>(1);
  const [isAuto, setIsAuto] = useState<boolean>(false);
  const [showWhyE, setShowWhyE] = useState<boolean>(false);

  const rafRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearAuto = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setIsAuto(false);
  };

  const playStepAnim = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setAnimP(0);
    const start = performance.now();
    const duration = 2100;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setAnimP(p);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const selectStep = (idx: number) => {
    clearAuto();
    setCurrentStep(idx);
    playStepAnim();
  };

  const startAutoPlay = () => {
    clearAuto();
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setIsAuto(true);
    setCurrentStep(-1);

    PROBLEM_STEPS.forEach((_, idx) => {
      const tid = window.setTimeout(() => {
        setCurrentStep(idx);
        playStepAnim();
        if (idx === PROBLEM_STEPS.length - 1) {
          const endId = window.setTimeout(() => setIsAuto(false), 2200);
          timersRef.current.push(endId);
        }
      }, idx * 2500 + 80);
      timersRef.current.push(tid);
    });
  };

  const resetAll = () => {
    clearAuto();
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setCurrentStep(-1);
    setAnimP(1);
  };

  const activeStep = currentStep >= 0 ? PROBLEM_STEPS[currentStep] : null;
  const b1Table = activeStep ? activeStep.b1All : [];
  const b2Table = activeStep ? activeStep.b2All : [];
  const movingPackets = currentStep >= 0 ? getAnimatedSegments(currentStep, animP) : [];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
      {/* Header + Controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-mono text-xs text-sky-700 dark:text-sky-400">
            论述题 1 · 双网桥自学习互动推演（A→D、C→B、D→A、B→A）
          </p>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
            点击步骤或一键连播，边看帧怎么飞边填满原题表格
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={startAutoPlay}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              isAuto
                ? 'bg-sky-600 text-white'
                : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isAuto ? '正在连播 4 步…' : '一键连播全过程'}</span>
          </button>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>重置空表</span>
          </button>
        </div>
      </div>

      {/* Step Selector Pills */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-slate-500 dark:text-slate-400">单步跳转：</span>
        {PROBLEM_STEPS.map((s) => {
          const active = currentStep === s.idx;
          return (
            <button
              key={s.frame}
              type="button"
              onClick={() => selectStep(s.idx)}
              className={`px-3 py-1.5 rounded-lg border font-mono font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
              }`}
            >
              第 {s.idx + 1} 步：{s.frame}
            </button>
          );
        })}
      </div>

      {/* Animated SVG Topology */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 sm:p-4">
        <svg
          viewBox="0 0 680 212"
          className="w-full h-auto block"
          role="img"
          aria-label="原题三局域网双网桥拓扑动画示意图：LAN1 连接 A、B 和网桥 1；LAN2 连接网桥 1、C 和网桥 2；LAN3 连接网桥 2、D 和 E"
        >
          {/* LAN 1, LAN 2, LAN 3 horizontal bus segments */}
          <line x1="36" y1="96" x2="194" y2="96" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="262" y1="96" x2="418" y2="96" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="486" y1="96" x2="644" y2="96" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="3.5" strokeLinecap="round" />

          {/* LAN Labels */}
          <text x="112" y="84" textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono font-semibold">
            LAN 1
          </text>
          <text x="340" y="84" textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono font-semibold">
            LAN 2
          </text>
          <text x="568" y="84" textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-mono font-semibold">
            LAN 3
          </text>

          {/* Vertical drops to bridges */}
          <line x1="194" y1="60" x2="194" y2="96" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="2.5" />
          <line x1="262" y1="60" x2="262" y2="96" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="2.5" />
          <line x1="418" y1="60" x2="418" y2="96" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="2.5" />
          <line x1="486" y1="60" x2="486" y2="96" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="2.5" />

          {/* Bridge 1 Box */}
          <rect
            x="176"
            y="26"
            width="104"
            height="42"
            rx="8"
            className="fill-white dark:fill-slate-900 stroke-slate-800 dark:stroke-slate-200"
            strokeWidth="2"
          />
          <text x="228" y="45" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[11.5px] font-bold">
            网桥 1
          </text>
          <text x="228" y="60" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono">
            表项 {b1Table.length} 条
          </text>
          <text x="174" y="84" textAnchor="end" className="fill-sky-700 dark:fill-sky-400 text-[9.5px] font-mono font-semibold">
            接口1
          </text>
          <text x="282" y="84" textAnchor="start" className="fill-sky-700 dark:fill-sky-400 text-[9.5px] font-mono font-semibold">
            接口2
          </text>

          {/* Bridge 2 Box */}
          <rect
            x="400"
            y="26"
            width="104"
            height="42"
            rx="8"
            className={`fill-white dark:fill-slate-900 ${
              activeStep?.b2Kind === 'none'
                ? 'stroke-slate-300 dark:stroke-slate-700'
                : 'stroke-slate-800 dark:stroke-slate-200'
            }`}
            strokeWidth="2"
          />
          <text x="452" y="45" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[11.5px] font-bold">
            网桥 2
          </text>
          <text x="452" y="60" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono">
            {activeStep?.b2Kind === 'none' ? '未收到该帧' : `表项 ${b2Table.length} 条`}
          </text>
          <text x="398" y="84" textAnchor="end" className="fill-sky-700 dark:fill-sky-400 text-[9.5px] font-mono font-semibold">
            接口1
          </text>
          <text x="506" y="84" textAnchor="start" className="fill-sky-700 dark:fill-sky-400 text-[9.5px] font-mono font-semibold">
            接口2
          </text>

          {/* Vertical drops + Station boxes A, B, C, D, E */}
          {(
            [
              { id: 'A', pt: TOPO.A },
              { id: 'B', pt: TOPO.B },
              { id: 'C', pt: TOPO.C },
              { id: 'D', pt: TOPO.D },
              { id: 'E', pt: TOPO.E },
            ] as const
          ).map(({ id, pt }) => {
            const isSrc = activeStep?.src === id;
            const isDst = activeStep?.dst === id;
            return (
              <g key={id}>
                <line
                  x1={pt[0]}
                  y1="96"
                  x2={pt[0]}
                  y2={pt[1] - 18}
                  className={
                    isSrc
                      ? 'stroke-sky-500'
                      : isDst
                        ? 'stroke-emerald-500'
                        : 'stroke-slate-400 dark:stroke-slate-600'
                  }
                  strokeWidth={isSrc || isDst ? 2.5 : 2}
                />
                <rect
                  x={pt[0] - 24}
                  y={pt[1] - 18}
                  width="48"
                  height="38"
                  rx="8"
                  className={
                    isSrc
                      ? 'fill-sky-50 dark:fill-sky-950/70 stroke-sky-500'
                      : isDst
                        ? 'fill-emerald-50 dark:fill-emerald-950/70 stroke-emerald-500'
                        : 'fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700'
                  }
                  strokeWidth={isSrc || isDst ? 2.2 : 1.5}
                />
                <text
                  x={pt[0]}
                  y={pt[1] + 5}
                  textAnchor="middle"
                  className="fill-slate-900 dark:fill-slate-100 text-[13px] font-mono font-bold"
                >
                  {id}
                </text>
                {id === 'E' && (
                  <text
                    x={pt[0]}
                    y={pt[1] + 35}
                    textAnchor="middle"
                    className="fill-slate-400 text-[9px] font-mono"
                  >
                    未发过帧
                  </text>
                )}
              </g>
            );
          })}

          {/* Moving animated packets */}
          {movingPackets.map((pkt, i) => (
            <g
              key={i}
              transform={`translate(${pkt.x}, ${pkt.y})`}
              opacity={pkt.opacity ?? 1}
            >
              <rect
                x="-32"
                y="-11"
                width="64"
                height="22"
                rx="11"
                className={pkt.colorClass}
              />
              <text
                x="0"
                y="4"
                textAnchor="middle"
                className="fill-white text-[9.5px] font-mono font-bold"
              >
                {pkt.label}
              </text>
            </g>
          ))}
        </svg>

        {/* Live State Summary Banner */}
        <div
          className={`mt-3 p-3.5 rounded-xl border text-xs leading-relaxed ${
            !activeStep
              ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              : activeStep.b1Kind === 'drop'
                ? 'bg-rose-50/70 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                : activeStep.b1Kind === 'forward'
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-amber-50/70 dark:bg-amber-950/35 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
          }`}
        >
          {activeStep ? (
            <>
              <strong className="font-mono">
                第 {activeStep.idx + 1} 步 [{activeStep.frame}]：
              </strong>
              {activeStep.explain}
            </>
          ) : (
            <>
              <strong>初始状态：</strong>网桥 1 和网桥 2 的转发表都是空的。点上方<strong>「一键连播全过程」</strong>或依次点击第 1～4 步，看每一步怎么查表、登记和转发。
            </>
          )}
        </div>
      </div>

      {/* Live Cumulative FDB Tables Side by Side */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-slate-100 flex justify-between">
            <span>网桥 1 实时转发表</span>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {b1Table.length} 条记录
            </span>
          </div>
          {b1Table.length === 0 ? (
            <div className="p-3 text-center text-slate-400">空表</div>
          ) : (
            <div className="p-3 flex flex-wrap gap-2 font-mono tabular-nums">
              {b1Table.map((e) => (
                <span
                  key={e.addr}
                  className={`px-2.5 py-1 rounded-md border ${
                    activeStep?.b1New === e.addr
                      ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-400 text-sky-800 dark:text-sky-300 font-bold'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {e.addr} → 接口 {e.port}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-slate-100 flex justify-between">
            <span>网桥 2 实时转发表</span>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {b2Table.length} 条记录
            </span>
          </div>
          {b2Table.length === 0 ? (
            <div className="p-3 text-center text-slate-400">空表</div>
          ) : (
            <div className="p-3 flex flex-wrap gap-2 font-mono tabular-nums">
              {b2Table.map((e) => (
                <span
                  key={e.addr}
                  className={`px-2.5 py-1 rounded-md border ${
                    activeStep?.b2New === e.addr
                      ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-400 text-sky-800 dark:text-sky-300 font-bold'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {e.addr} → 接口 {e.port}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Original Exam Answer Table */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            原题标准答案填空表（点击任意一行可回看该步动画）
          </span>
          <div className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-[11px]">
            <button
              type="button"
              onClick={() => setTableView('delta')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                tableView === 'delta'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              仅填本步新增
            </button>
            <button
              type="button"
              onClick={() => setTableView('cumulative')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                tableView === 'cumulative'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              显示累计全部表项
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
          <table className="w-full min-w-[700px] text-center border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 dark:border-slate-700">
                  发送的帧
                </th>
                <th colSpan={2} className="py-2 px-3 border-r border-slate-200 dark:border-slate-700">
                  网桥 1 的转发表
                </th>
                <th colSpan={2} className="py-2 px-3 border-r border-slate-200 dark:border-slate-700">
                  网桥 2 的转发表
                </th>
                <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 dark:border-slate-700">
                  网桥 1 的处理
                  <div className="font-normal text-[10px] text-slate-400">（登记、转发、丢弃）</div>
                </th>
                <th rowSpan={2} className="py-2.5 px-3">
                  网桥 2 的处理*
                  <div className="font-normal text-[10px] text-slate-400">（登记、转发、丢弃）</div>
                </th>
              </tr>
              <tr className="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-mono">
                <th className="py-1.5 px-2 border-r border-slate-200 dark:border-slate-700">地址</th>
                <th className="py-1.5 px-2 border-r border-slate-200 dark:border-slate-700">接口</th>
                <th className="py-1.5 px-2 border-r border-slate-200 dark:border-slate-700">地址</th>
                <th className="py-1.5 px-2 border-r border-slate-200 dark:border-slate-700">接口</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono tabular-nums">
              {PROBLEM_STEPS.map((row) => {
                const isActive = currentStep === row.idx;
                return (
                  <tr
                    key={row.frame}
                    onClick={() => selectStep(row.idx)}
                    className={`cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-sky-50/80 dark:bg-sky-950/35'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-slate-100 border-r border-slate-200 dark:border-slate-800">
                      {row.frame}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-200 dark:border-slate-800 text-sky-700 dark:text-sky-400">
                      {tableView === 'delta'
                        ? row.b1New
                        : row.b1All.map((x) => x.addr).join('、')}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-200 dark:border-slate-800 text-sky-700 dark:text-sky-400">
                      {tableView === 'delta'
                        ? row.b1Port
                        : row.b1All.map((x) => x.port).join('、')}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-200 dark:border-slate-800 text-emerald-700 dark:text-emerald-400">
                      {tableView === 'delta'
                        ? row.b2New
                        : row.b2All.map((x) => x.addr).join('、')}
                    </td>
                    <td className="py-2.5 px-2 border-r border-slate-200 dark:border-slate-800 text-emerald-700 dark:text-emerald-400">
                      {tableView === 'delta'
                        ? row.b2Port
                        : row.b2All.map((x) => x.port).join('、')}
                    </td>
                    <td
                      className={`py-2.5 px-3 font-sans border-r border-slate-200 dark:border-slate-800 ${
                        row.b1Kind === 'drop'
                          ? 'text-rose-700 dark:text-rose-400 font-semibold'
                          : row.b1Kind === 'forward'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {row.b1Action}
                    </td>
                    <td
                      className={`py-2.5 px-3 font-sans ${
                        row.b2Kind === 'none'
                          ? 'text-slate-400'
                          : row.b2Kind === 'forward'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {row.b2Action}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          * <strong>原题排版小提醒：</strong>学习通截图里最后一列表头误印成了「网桥 1 的处理」，实际明显是「<strong>网桥 2 的处理</strong>」。另外第 2 步 <span className="font-mono">C→B</span> 时，很多同学会漏掉<strong>网桥 2 也会泛洪转发到 LAN 3</strong>（因为它表里确实没有 B！）；第 4 步 <span className="font-mono">B→A</span> 时网桥 1 丢弃了，网桥 2 <strong>根本收不到</strong>。
        </p>
      </div>

      {/* Collapsible Bonus Q: Why is Station E never learned? */}
      <div>
        <button
          type="button"
          onClick={() => setShowWhyE((v) => !v)}
          aria-expanded={showWhyE}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-slate-400 transition-colors"
        >
          <span>{showWhyE ? '收起' : '点看'}常见追问：为什么全部 4 步结束后，两张表里都没有站 E？</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-200 ${
              showWhyE ? 'rotate-180' : ''
            }`}
          />
        </button>

        <div
          aria-hidden={!showWhyE}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            showWhyE ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="mt-2 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              因为透明网桥遵循<strong>“只按源 MAC 自学习”</strong>原则！整个序列里 <strong>E 从未作为发送方发过任何帧</strong>，所以网桥 1 和网桥 2 永远不可能凭空知道 E 接在哪个接口上。等到下次有人给 E 发帧时，网桥依然只能靠泛洪试探。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
