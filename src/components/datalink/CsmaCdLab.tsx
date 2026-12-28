import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Pause, Play, RotateCcw } from 'lucide-react';

const SPEED_OPTIONS = [0.25, 0.5, 1, 2] as const;

export function CsmaCdLab() {
  // Frame transmission time Tf expressed in multiples of one-way propagation delay τ
  const [frameRatio, setFrameRatio] = useState<number>(1.1); // start below 2τ or 2.0τ
  // Timeline t in units of τ (0 .. maxT)
  const maxT = Math.max(3.2, frameRatio + 1.0);
  const [t, setT] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<(typeof SPEED_OPTIONS)[number]>(0.5);
  const [bandwidthMbps, setBandwidthMbps] = useState<10 | 100>(10);

  // Worst-case collision: B starts transmitting at τ - ε (we use 0.96τ)
  const bStartT = 0.96;
  const collisionReturnsA = bStartT * 2; // ≈ 1.92τ ≈ 2τ
  const canDetect = frameRatio >= 2.0;

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((prev) => {
        const next = prev + dt * 0.55 * speed;
        return next > maxT ? 0 : next;
      });
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, maxT, speed]);

  // Cable geometry (SVG 0..640)
  const aX = 60;
  const bX = 580;
  const cableLen = bX - aX;

  // A's signal front (moves right at speed cableLen / 1τ)
  const aFrontX = Math.min(bX, aX + t * cableLen);
  const aTailX = Math.min(bX, aX + Math.max(0, t - frameRatio) * cableLen);
  const aStillSending = t < frameRatio;

  // B's collision wave (starts at bStartT, moves left at same speed)
  const bActive = t >= bStartT;
  const bFrontX = bActive ? Math.max(aX, bX - (t - bStartT) * cableLen) : bX;
  const collisionHappened = bActive && bFrontX <= aFrontX;
  const hitAReturned = t >= collisionReturnsA;

  // Timeline stages for instant visual anchoring
  const stageIndex =
    t < bStartT ? 0 : !hitAReturned ? 1 : 2;
  const stages = [
    {
      time: '0 ~ τ',
      label: 'A 往外发，B 还没听见',
      active: stageIndex === 0,
    },
    {
      time: 't ≈ τ',
      label: 'B 误判空闲抢发 → 撞车',
      active: stageIndex === 1,
    },
    {
      time: 't ≈ 2τ',
      label: hitAReturned
        ? canDetect
          ? '撞声回到 A：仍在发，抓现行!'
          : '撞声回到 A：已发完，漏检!'
        : '撞声沿导线返回 A 途中…',
      active: stageIndex === 2,
    },
  ];

  // Classic Ethernet minimum frame size calc
  const minBits = 512;
  const rttUs = bandwidthMbps === 10 ? '51.2 μs' : '5.12 μs';

  const jumpToTime = (nextT: number) => {
    setT(Math.max(0, Math.min(maxT, nextT)));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
        {/* Controls Header */}
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="space-y-1 max-w-xl">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              最坏情况撞车模拟：拖动「帧传输时延 Tf」验证为什么至少要 2τ
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              假设站 A 与站 B 是总线上相距最远的两台机器（两端装终端电阻防反射，无自回波，单程最大传播时延{' '}
              <strong className="font-mono">τ</strong>）。A 在 <span className="font-mono">t=0</span>{' '}
              开始发，B 赶在信号抵达前一瞬（<span className="font-mono">t≈τ</span>）抢发撞车，异常信号再花{' '}
              <span className="font-mono">τ</span> 传回 A。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Tf slider */}
            <div className="space-y-1 min-w-[180px]">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                <span className="text-slate-500 dark:text-slate-400">帧传输时延 Tf</span>
                <span
                  className={`font-bold ${
                    canDetect
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {frameRatio.toFixed(1)} τ
                </span>
              </div>
              <input
                type="range"
                min={0.6}
                max={3.0}
                step={0.1}
                value={frameRatio}
                onChange={(e) => {
                  setFrameRatio(Number(e.target.value));
                  setT(0);
                }}
                className="w-full lab-slider"
              />
            </div>

            {/* Playback speed presets */}
            <div
              className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-[11px] font-mono"
              aria-label="播放倍速"
            >
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSpeed(opt)}
                  className={`px-2 py-1 rounded-md transition-colors tabular-nums ${
                    speed === opt
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {opt}×
                </button>
              ))}
            </div>

            {/* Play / Pause / Reset */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsPlaying((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg whitespace-nowrap"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? '暂停' : '播放'}</span>
              </button>
              <button
                type="button"
                onClick={() => setT(0)}
                aria-label="重置动画"
                className="p-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-300"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* SVG Cable Collision Animation */}
        <div className="bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700 rounded-xl p-4 space-y-4">
          {/* 3-stage live indicator strip */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
            {stages.map((s, idx) => (
              <button
                key={s.time}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  jumpToTime(idx === 0 ? 0.35 : idx === 1 ? 1.15 : collisionReturnsA + 0.05);
                }}
                className={`text-left px-3 py-2 rounded-lg border transition-colors ${
                  s.active
                    ? idx === 2
                      ? canDetect
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
                        : 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 dark:border-rose-700 text-rose-900 dark:text-rose-200'
                      : 'bg-sky-50 dark:bg-sky-950/50 border-sky-300 dark:border-sky-700 text-sky-900 dark:text-sky-200'
                    : 'bg-white/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700/80 text-slate-500 dark:text-slate-400 hover:border-slate-400'
                }`}
              >
                <span className="font-mono font-semibold mr-1.5">{s.time}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>

          <svg viewBox="0 0 640 165" className="w-full h-44 sm:h-48">
            {/* Baseline cable + end terminators (prevent signal reflection) */}
            <line
              x1={8}
              y1={82}
              x2={632}
              y2={82}
              stroke="currentColor"
              strokeWidth={4}
              className="text-slate-300 dark:text-slate-600"
            />
            <rect
              x={3}
              y={71}
              width={6}
              height={22}
              rx={1.5}
              className="fill-emerald-600 dark:fill-emerald-500"
            />
            <rect
              x={631}
              y={71}
              width={6}
              height={22}
              rx={1.5}
              className="fill-emerald-600 dark:fill-emerald-500"
            />
            <text
              x={3}
              y={114}
              textAnchor="start"
              className="text-[8px] font-sans fill-emerald-700 dark:fill-emerald-400"
            >
              防反射端接器
            </text>
            <text
              x={637}
              y={114}
              textAnchor="end"
              className="text-[8px] font-sans fill-emerald-700 dark:fill-emerald-400"
            >
              防反射端接器
            </text>

            {/* A's frame pulse bar */}
            {t > 0 && (
              <rect
                x={aTailX}
                y={62}
                width={Math.max(4, aFrontX - aTailX)}
                height={18}
                rx={4}
                className="fill-sky-500/85"
              />
            )}
            {t > 0.08 && aFrontX - aTailX > 46 && (
              <text
                x={(aTailX + aFrontX) / 2}
                y={74}
                textAnchor="middle"
                className="text-[9px] font-sans font-semibold fill-white"
              >
                A 的帧信号
              </text>
            )}

            {/* B's collision wave returning left */}
            {bActive && (
              <rect
                x={bFrontX}
                y={84}
                width={Math.max(4, bX - bFrontX)}
                height={18}
                rx={4}
                className="fill-rose-500/85"
              />
            )}
            {bActive && bX - bFrontX > 64 && (
              <text
                x={(bFrontX + bX) / 2}
                y={96}
                textAnchor="middle"
                className="text-[9px] font-sans font-semibold fill-white"
              >
                撞车杂音回传 →
              </text>
            )}

            {/* Collision burst marker */}
            {collisionHappened && (
              <g>
                <circle
                  cx={bX - 18}
                  cy={82}
                  r={14}
                  className="fill-amber-400/35 stroke-amber-500"
                  strokeWidth={2}
                />
                <text
                  x={bX - 18}
                  y={48}
                  textAnchor="middle"
                  className="text-[11px] font-sans font-bold fill-amber-700 dark:fill-amber-400"
                >
                  t≈τ 碰撞!
                </text>
              </g>
            )}

            {/* Station A */}
            <rect
              x={14}
              y={58}
              width={46}
              height={48}
              rx={10}
              className={
                hitAReturned
                  ? canDetect
                    ? 'fill-emerald-600'
                    : 'fill-rose-600'
                  : 'fill-sky-600'
              }
            />
            <text x={37} y={81} textAnchor="middle" className="text-xs font-mono font-bold fill-white">
              站 A
            </text>
            <text x={37} y={96} textAnchor="middle" className="text-[9px] font-sans fill-white/90">
              {aStillSending ? '仍在发送' : '已发完'}
            </text>

            {/* Station B */}
            <rect
              x={580}
              y={58}
              width={46}
              height={48}
              rx={10}
              className="fill-slate-800 dark:fill-slate-200"
            />
            <text
              x={603}
              y={81}
              textAnchor="middle"
              className="text-xs font-mono font-bold fill-white dark:fill-slate-900"
            >
              站 B
            </text>
            <text
              x={603}
              y={96}
              textAnchor="middle"
              className="text-[9px] font-sans fill-white/85 dark:fill-slate-700"
            >
              {bActive ? '抢发撞车' : '误判空闲'}
            </text>

            {/* Distance label */}
            <line
              x1={aX}
              y1={124}
              x2={bX}
              y2={124}
              stroke="currentColor"
              strokeWidth={1.2}
              strokeDasharray="4 4"
              className="text-slate-400"
            />
            <text
              x={320}
              y={142}
              textAnchor="middle"
              className="text-[11px] font-mono fill-slate-500 dark:fill-slate-400"
            >
              最远单程传播时延 = τ（无反射回波） · 往返争用期 = 2τ（当前 t = {t.toFixed(2)} τ · 倍速 {speed}×）
            </text>
          </svg>

          {/* Scrubbable timeline slider with τ / Tf / 2τ markers */}
          <div className="space-y-1.5 px-1">
            <input
              type="range"
              min={0}
              max={maxT}
              step={0.01}
              value={t}
              onChange={(e) => {
                setIsPlaying(false);
                jumpToTime(Number(e.target.value));
              }}
              aria-label="拖动时间进度"
              className="w-full lab-slider"
            />
            <div className="relative h-4 text-[10px] font-mono text-slate-400 tabular-nums select-none">
              <span className="absolute left-0">0</span>
              <span
                className="absolute -translate-x-1/2 text-amber-600 dark:text-amber-400"
                style={{ left: `${(bStartT / maxT) * 100}%` }}
              >
                τ 撞车
              </span>
              <span
                className="absolute -translate-x-1/2 text-sky-600 dark:text-sky-400"
                style={{ left: `${(Math.min(maxT, frameRatio) / maxT) * 100}%` }}
              >
                Tf 发完
              </span>
              <span
                className="absolute -translate-x-1/2 text-emerald-600 dark:text-emerald-400 font-semibold"
                style={{ left: `${(collisionReturnsA / maxT) * 100}%` }}
              >
                2τ 回A
              </span>
            </div>
          </div>

          {/* Status Banner */}
          <div
            className={`p-3.5 rounded-lg border flex items-start gap-2.5 text-xs sm:text-sm ${
              canDetect
                ? 'bg-emerald-50/75 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                : 'bg-rose-50/75 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
            }`}
          >
            {canDetect ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            )}
            <span>
              {canDetect ? (
                <>
                  <strong>能必检冲突（Tf = {frameRatio.toFixed(1)}τ ≥ 2τ）：</strong>
                  {hitAReturned
                    ? '撞车异常信号在 t≈2τ 传回站 A 时，A 还没发完这帧，立刻边发边听抓现行并停发重传！'
                    : 'A 会一直发送到 2τ 之后——先熬过最远端“撞车回声”飞回来的时间，没异常就说明全网都听见并闭嘴了。'}
                </>
              ) : (
                <>
                  <strong>会漏检冲突（Tf = {frameRatio.toFixed(1)}τ &lt; 2τ）：</strong>
                  A 在 <span className="font-mono">{frameRatio.toFixed(1)}τ</span> 就发完松手、以为成功了；但撞车异常信号要到{' '}
                  <span className="font-mono">2.0τ</span> 才回来——白丢一帧还不会重传！
                </>
              )}
            </span>
          </div>
        </div>

        {/* Classic 64B Minimum Frame Size Derivation */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs">
          <div className="space-y-1">
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              高频顺带考点：由 <span className="font-mono">Tf ≥ 2τ</span> 推出的「以太网最小帧长 64 字节」
            </p>
            <p className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
              {bandwidthMbps} Mbps · 争用期 2τ = {rttUs} → 最小帧长 = {rttUs} × {bandwidthMbps} Mbps ={' '}
              <strong className="text-sky-700 dark:text-sky-400">{minBits} bit = 64 字节</strong>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              符号由来：<span className="font-mono font-semibold text-slate-700 dark:text-slate-300">R</span> 来自英文{' '}
              <span className="font-mono">Rate</span>（速率，避开易混的 B=Byte/Bandwidth）；
              <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">τ</span>（读作 tau）是希腊字母中的{' '}
              <span className="font-mono">t</span>（<span className="font-mono">Time</span>），用来区分“固定单程时延 τ”和“动态时刻 t”。
            </p>
          </div>
          <div className="inline-flex p-0.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shrink-0 self-start sm:self-center">
            {([10, 100] as const).map((bw) => (
              <button
                key={bw}
                type="button"
                onClick={() => setBandwidthMbps(bw)}
                className={`px-3 py-1 rounded-md font-mono font-medium transition-colors ${
                  bandwidthMbps === bw
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {bw} Mbps
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
