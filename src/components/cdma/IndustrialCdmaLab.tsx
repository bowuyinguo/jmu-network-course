import { useMemo, useState } from 'react';

type IndustryTab = 'interface' | 'gnss' | 'power';

const SYNC_BITS_EXAMPLE = [
  { label: '同步头', bits: '01', kind: 'hdr', note: '固定 01 表示后面是 64 bit 数据（10 表示控制块）' },
  { label: '载荷示例', bits: '01101001 ··· 11010110', kind: 'body', note: '经扰码后 0/1 分布均匀，接收端不会丢时钟' },
];

// Deterministic pseudo-random noise sequence for repeatable educational visualization
const NOISE_BASE = [
  0.62, -0.45, 0.31, -0.82, 0.24, 0.77, -0.51, 0.18, -0.66, 0.49,
  -0.38, 0.71, -0.22, -0.59, 0.43, 0.12, -0.74, 0.55, -0.29, 0.68,
];

export function IndustrialCdmaLab() {
  const [tab, setTab] = useState<IndustryTab>('gnss');
  const [noiseLevel, setNoiseLevel] = useState<number>(75); // 0..100
  const [nearDist, setNearDist] = useState<number>(20); // 10..90 (close phone %)
  const [powerCtrlOn, setPowerCtrlOn] = useState<boolean>(true);
  const [showControlHdr, setShowControlHdr] = useState<boolean>(false);

  // Correlation peak demo: even when noise rises, matching Gold code lifts sharp peak
  const gnssMetrics = useMemo(() => {
    const snrDb = Math.round(10 - noiseLevel * 0.32); // +10 dB down to -22 dB
    const matchedPeak = Math.max(48, 96 - noiseLevel * 0.26); // stays clearly high thanks to spreading gain
    const wrongPeak = Math.min(28, 6 + noiseLevel * 0.22);
    return { snrDb, matchedPeak, wrongPeak };
  }, [noiseLevel]);

  // Near-far effect simulation
  const powerMetrics = useMemo(() => {
    // Signal strength decays roughly with distance
    const farRaw = 24;
    const nearRaw = Math.round(Math.min(100, 120 - nearDist * 0.92));
    const nearReceived = powerCtrlOn ? 52 : nearRaw;
    const farReceived = powerCtrlOn ? 50 : farRaw;
    const nearTx = powerCtrlOn ? Math.max(15, Math.round(nearDist * 0.85)) : 80;
    const farTx = powerCtrlOn ? 92 : 80;
    const drowned = !powerCtrlOn && nearReceived - farReceived > 35;
    return { nearReceived, farReceived, nearTx, farTx, drowned };
  }, [nearDist, powerCtrlOn]);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-4 sm:gap-7">
        {(
          [
            { id: 'gnss', title: 'GPS / 北斗扩频', sub: '埋在噪声底下也能捞出' },
            { id: 'power', title: '远近效应与功控', sub: '3G 必解难题 → OFDMA' },
            { id: 'interface', title: 'RJ-45 / SFP+ 与 64B/66B', sub: '现实里的物理层编码' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`py-4 text-left border-b-2 transition-colors whitespace-nowrap ${
              tab === item.id
                ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <div className="text-sm font-semibold">{item.title}</div>
            <div className="text-[11px] font-mono text-slate-400 mt-0.5">{item.sub}</div>
          </button>
        ))}
      </div>

      {/* TAB: GNSS Gold Code Noise Floor */}
      {tab === 'gnss' && (
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1 max-w-xl">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                拖动背景噪声强度：看看为什么 GPS/北斗至今离不开 CDMA 扩频
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                两万公里外发来的卫星信号到达地面时已经比热噪声弱得多（负信噪比）。靠 <strong>1023 位 Gold 码</strong>做正交相关累加，能把噪声抵消、把目标卫星“捞”成一根尖峰。
              </p>
            </div>
            <div className="w-full sm:w-56 space-y-1">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                <span>环境噪声</span>
                <span>SNR ≈ {gnssMetrics.snrDb > 0 ? `+${gnssMetrics.snrDb}` : gnssMetrics.snrDb} dB</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={noiseLevel}
                onChange={(e) => setNoiseLevel(Number(e.target.value))}
                className="w-full lab-slider"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Raw received noisy waveform */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  天线直接收到的混合波（肉眼几乎全是杂音）
                </span>
                <span className="font-mono text-slate-400">解扩前</span>
              </div>
              <svg viewBox="0 0 380 96" className="w-full h-24">
                <line
                  x1={0}
                  y1={48}
                  x2={380}
                  y2={48}
                  stroke="currentColor"
                  className="text-slate-300 dark:text-slate-600"
                  strokeDasharray="3 3"
                />
                <path
                  d={NOISE_BASE.map((n, i) => {
                    const x = (i / (NOISE_BASE.length - 1)) * 380;
                    const sig = (i % 4 < 2 ? 1 : -1) * 8;
                    const y = 48 - (sig + n * (noiseLevel * 0.42));
                    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
                  }).join(' ')}
                  fill="none"
                  stroke="#64748b"
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* Despread Correlation Peak */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  用码片做内积相关后（正确卫星 vs 错误码）
                </span>
                <span className="font-mono text-emerald-700 dark:text-emerald-400">解扩后</span>
              </div>

              <div className="space-y-3 pt-1">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-emerald-700 dark:text-emerald-400">
                      匹配卫星码片（北斗/GPS PRN#12）
                    </span>
                    <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {Math.round(gnssMetrics.matchedPeak)}%
                    </span>
                  </div>
                  <div className="h-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                      style={{ width: `${gnssMetrics.matchedPeak}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">
                      其他卫星的码片（正交抵消）
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {Math.round(gnssMetrics.wrongPeak)}%
                    </span>
                  </div>
                  <div className="h-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-slate-400 dark:bg-slate-600 rounded-full transition-all duration-300"
                      style={{ width: `${gnssMetrics.wrongPeak}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Near-Far Effect & Power Control */}
      {tab === 'power' && (
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1 max-w-xl">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                为什么 3G CDMA 必须做每秒上千次的「快速闭环功率控制」？
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                数学上正交完美，但现实里离基站近的手机信号强上百倍，会把远处手机“喊淹”。关掉功控拖动滑块就能立刻感受到工程痛点；这也是后来 4G/5G 主力切到 <strong>OFDMA</strong> 的原因之一。
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPowerCtrlOn((v) => !v)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                powerCtrlOn
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-700'
              }`}
            >
              闭环功率控制：{powerCtrlOn ? '已开启 ✓' : '已关闭（出现远近效应）'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-center bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-5">
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                <span>近端手机离基站距离</span>
                <span>{nearDist} m（远端固定 400 m）</span>
              </div>
              <input
                type="range"
                min={10}
                max={90}
                value={nearDist}
                onChange={(e) => setNearDist(Number(e.target.value))}
                className="w-full lab-slider"
              />
              <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                <div className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg">
                  <div className="text-slate-400">近端发射功率</div>
                  <div className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    {powerMetrics.nearTx}%
                  </div>
                </div>
                <div className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg">
                  <div className="text-slate-400">远端发射功率</div>
                  <div className="font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    {powerMetrics.farTx}%
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center justify-between gap-2">
                <span>基站端实际收到的两路信号强度</span>
                <span
                  className={
                    powerMetrics.drowned
                      ? 'text-rose-600 dark:text-rose-400 font-semibold'
                      : 'text-emerald-700 dark:text-emerald-400 font-semibold'
                  }
                >
                  {powerMetrics.drowned ? '远端信号被淹没，通话断线！' : '两路功率接近，正交分离清晰'}
                </span>
              </div>

              <div className="space-y-2.5">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono tabular-nums">
                    <span className="text-amber-700 dark:text-amber-400 font-semibold">近端手机</span>
                    <span>{powerMetrics.nearReceived}%</span>
                  </div>
                  <div className="h-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full transition-all duration-300"
                      style={{ width: `${powerMetrics.nearReceived}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono tabular-nums">
                    <span className="text-sky-700 dark:text-sky-400 font-semibold">远端手机</span>
                    <span>{powerMetrics.farReceived}%</span>
                  </div>
                  <div className="h-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        powerMetrics.drowned ? 'bg-rose-500' : 'bg-sky-500'
                      }`}
                      style={{ width: `${powerMetrics.farReceived}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Ethernet RJ-45 / SFP+ / 64B/66B */}
      {tab === 'interface' && (
        <div className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2">
              <p className="font-mono text-xs text-sky-700 dark:text-sky-400">机械与电气标准</p>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                千兆 / 万兆以太网怎么落地「四大特性」？
              </h4>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                机房里的 <strong>RJ-45 水晶头</strong>和可插拔 <strong>SFP+ 光模块</strong>就是机械特性；双绞线上的多电平脉冲（<strong>PAM3 / PAM4</strong>）和激光波长就是电气特性；自协商决定 1G/10G 与全双工就是过程特性。
              </p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
                  10GbE 线路编码 · 64B/66B
                </p>
                <button
                  type="button"
                  onClick={() => setShowControlHdr((v) => !v)}
                  className="px-2.5 py-1 text-[11px] font-medium bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-300"
                >
                  切换为{showControlHdr ? '数据块 (01)' : '控制块 (10)'}
                </button>
              </div>
              <div className="flex flex-wrap items-stretch gap-1.5 font-mono text-xs">
                <div className="px-3 py-2.5 rounded-lg bg-emerald-600 text-white font-bold">
                  {showControlHdr ? '10' : '01'}
                  <div className="text-[10px] font-normal opacity-90">2 bit 同步头</div>
                </div>
                <div className="flex-1 px-3 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                  {showControlHdr ? '8 bit 类型字段 + 56 bit 控制信息' : SYNC_BITS_EXAMPLE[1].bits}
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    64 bit 载荷（仅 3.1% 开销，远低于老式 8B/10B 的 25%）
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                2 bit 同步头永远是跳变的 01 或 10，保证接收端即使收到连续 0/1 也不会丢时钟同步。
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
