import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Send } from 'lucide-react';
import { ChevronDown } from 'lucide-react';

type LabMode = 'bridge' | 'vlan';
type BridgeScenario = 'textbook' | 'homelab';
type StpMode = 'off' | 'loop_storm' | 'loop_stp';
type VlanScenario = 'openwrt' | 'office';

type HostId = 'A' | 'B' | 'C' | 'D';
type BridgeDst = HostId | 'BROADCAST';

interface HostNode {
  id: HostId;
  mac: string;
  port: 1 | 2 | 3;
  x: number;
  y: number;
}

const BRIDGE_HOST_POS: HostNode[] = [
  { id: 'A', mac: '00:1A:00:00:00:AA', port: 1, x: 92, y: 58 },
  { id: 'B', mac: '00:1A:00:00:00:BB', port: 1, x: 92, y: 186 },
  { id: 'C', mac: '00:1A:00:00:00:CC', port: 2, x: 548, y: 58 },
  { id: 'D', mac: '00:1A:00:00:00:DD', port: 3, x: 548, y: 186 },
];

const BRIDGE_SCENARIO_LABELS: Record<
  BridgeScenario,
  {
    name: string;
    bridgeTitle: string;
    seg1: string;
    portNames: Record<1 | 2 | 3, string>;
    hosts: Record<HostId, { label: string; sub: string }>;
  }
> = {
  homelab: {
    name: 'OpenWrt / Docker 实战',
    bridgeTitle: 'br-lan / docker0',
    seg1: 'wlan0',
    portNames: { 1: 'AP 口', 2: 'lan1', 3: 'veth0' },
    hosts: {
      A: { label: '手机 Wi-Fi', sub: 'wlan0 · ..AA' },
      B: { label: '平板 Wi-Fi', sub: 'wlan0 · ..BB' },
      C: { label: '台式机 PC', sub: 'lan1 · ..CC' },
      D: { label: 'Docker/VM', sub: 'veth0 · ..DD' },
    },
  },
  textbook: {
    name: '教材经典网桥拓扑',
    bridgeTitle: '透明网桥 / 交换机',
    seg1: '网段1',
    portNames: { 1: 'P1', 2: 'P2', 3: 'P3' },
    hosts: {
      A: { label: '主机 A', sub: 'MAC ..:AA' },
      B: { label: '主机 B', sub: 'MAC ..:BB' },
      C: { label: '主机 C', sub: 'MAC ..:CC' },
      D: { label: '主机 D', sub: 'MAC ..:DD' },
    },
  },
};

interface MacTableEntry {
  hostId: HostId;
  mac: string;
  port: 1 | 2 | 3;
  learnedStep: number;
}

interface BridgeSimResult {
  step: number;
  src: HostId;
  dst: BridgeDst;
  srcPort: 1 | 2 | 3;
  action: 'flood' | 'forward' | 'drop';
  outPorts: (1 | 2 | 3)[];
  newlyLearned: boolean;
  summary: string;
}

type VlanId = 10 | 20;

interface VlanHostDef {
  id: 'H1' | 'H2' | 'H3' | 'H4';
  sw: 1 | 2;
  port: string;
  mac: string;
}

const VLAN_HOST_DEFS: VlanHostDef[] = [
  { id: 'H1', sw: 1, port: 'P1', mac: 'AA:10' },
  { id: 'H2', sw: 1, port: 'P2', mac: 'BB:20' },
  { id: 'H3', sw: 2, port: 'P1', mac: 'CC:10' },
  { id: 'H4', sw: 2, port: 'P2', mac: 'DD:20' },
];

const VLAN_SCENARIO_LABELS: Record<
  VlanScenario,
  {
    name: string;
    sw1: string;
    sw2: string;
    trunk: string;
    vlanNames: Record<VlanId, string>;
    hosts: Record<VlanHostDef['id'], string>;
  }
> = {
  openwrt: {
    name: 'OpenWrt 主路由 + 二楼 AP',
    sw1: '主路由（OpenWrt）',
    sw2: '二楼 AP / 副交换机',
    trunk: '网线 Trunk (eth0.10/20)',
    vlanNames: { 10: '主网', 20: '访客/IoT' },
    hosts: {
      H1: '客厅电脑',
      H2: '智能摄像头',
      H3: '卧室手机',
      H4: '客厅访客机',
    },
  },
  office: {
    name: '企业两层楼（财务 / 研发）',
    sw1: '1 楼交换机（SW1）',
    sw2: '2 楼交换机（SW2）',
    trunk: 'Trunk 干线 (802.1Q)',
    vlanNames: { 10: '财务', 20: '研发' },
    hosts: {
      H1: '财务-1',
      H2: '研发-1',
      H3: '财务-2',
      H4: '研发-2',
    },
  },
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPath(points: [number, number][], t: number): [number, number] {
  const clamped = Math.max(0, Math.min(1, t));
  if (points.length === 1) return points[0];
  const segCount = points.length - 1;
  const scaled = clamped * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = scaled - idx;
  return [
    lerp(points[idx][0], points[idx + 1][0], localT),
    lerp(points[idx][1], points[idx + 1][1], localT),
  ];
}

function toBin12(n: number): string {
  return n.toString(2).padStart(12, '0');
}

function toHex4(n: number): string {
  return n.toString(16).toUpperCase().padStart(4, '0');
}

function getInboundPath(host: HostId): [number, number][] {
  if (host === 'A') return [[92, 58], [188, 124], [262, 124]];
  if (host === 'B') return [[92, 186], [188, 124], [262, 124]];
  if (host === 'C') return [[548, 58], [378, 104]];
  return [[548, 186], [378, 144]];
}

function getOutboundPaths(port: 1 | 2 | 3): [number, number][][] {
  if (port === 1) {
    return [
      [[262, 124], [188, 124], [92, 58]],
      [[262, 124], [188, 124], [92, 186]],
    ];
  }
  if (port === 2) {
    return [[[378, 104], [548, 58]]];
  }
  return [[[378, 144], [548, 186]]];
}

export function BridgeVlanLab() {
  const [mode, setMode] = useState<LabMode>('bridge');

  // --- Mode A: Transparent Bridge + Animation + STP ---
  const [bridgeScenario, setBridgeScenario] = useState<BridgeScenario>('homelab');
  const [stpMode, setStpMode] = useState<StpMode>('off');
  const [srcHost, setSrcHost] = useState<HostId>('A');
  const [dstHost, setDstHost] = useState<BridgeDst>('C');
  const [macTable, setMacTable] = useState<MacTableEntry[]>([]);
  const [stepCount, setStepCount] = useState<number>(0);
  const [lastResult, setLastResult] = useState<BridgeSimResult | null>(null);
  const [history, setHistory] = useState<BridgeSimResult[]>([]);
  const [animProgress, setAnimProgress] = useState<number>(1);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const rafRef = useRef<number | null>(null);
  const autoTimersRef = useRef<number[]>([]);

  const clearAutoDemo = () => {
    autoTimersRef.current.forEach((id) => window.clearTimeout(id));
    autoTimersRef.current = [];
    setIsAutoPlaying(false);
  };

  // STP Loop Storm animation clock (runs continuously only when stpMode !== 'off')
  const [stormClock, setStormClock] = useState<number>(0);
  const [stormRounds, setStormRounds] = useState<number>(0);

  useEffect(() => {
    if (mode !== 'bridge' || stpMode === 'off') return;
    if (stpMode === 'loop_stp') {
      setStormRounds(1);
      // One clean pass animation
      let start: number | null = null;
      let id = 0;
      const tick = (now: number) => {
        if (start === null) start = now;
        const p = Math.min(1, (now - start) / 1800);
        setStormClock(p);
        if (p < 1) {
          id = requestAnimationFrame(tick);
        }
      };
      id = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(id);
    }

    // loop_storm: infinite accelerating loop packet
    setStormRounds(1);
    let last = performance.now();
    let acc = 0;
    let total = 0;
    let id = 0;
    const tick = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      acc += dt;
      total += dt;
      const speed = 1350; // ms per loop lap
      if (acc >= speed) {
        acc -= speed;
        setStormRounds(Math.min(999, Math.floor(total / speed) + 1));
      }
      setStormClock(acc / speed);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [mode, stpMode]);

  const triggerBridgeAnim = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setAnimProgress(0);
    setIsAnimating(true);
    const start = performance.now();
    const duration = 1750;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setAnimProgress(p);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setIsAnimating(false);
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      autoTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const bScene = BRIDGE_SCENARIO_LABELS[bridgeScenario];

  const applyBridgeStep = (
    currentTable: MacTableEntry[],
    currentStep: number,
    src: HostId,
    dst: BridgeDst,
  ): { nextTable: MacTableEntry[]; result: BridgeSimResult } => {
    const srcInfo = BRIDGE_HOST_POS.find((h) => h.id === src)!;
    const nextStep = currentStep + 1;

    const existingSrc = currentTable.find((e) => e.hostId === src);
    const newlyLearned = !existingSrc;
    const nextTable: MacTableEntry[] = existingSrc
      ? currentTable.map((e) =>
          e.hostId === src ? { ...e, port: srcInfo.port, learnedStep: nextStep } : e,
        )
      : [
          ...currentTable,
          { hostId: src, mac: srcInfo.mac, port: srcInfo.port, learnedStep: nextStep },
        ];

    const srcName = bScene.hosts[src].label;
    const dstName = dst === 'BROADCAST' ? 'FF:FF 广播' : bScene.hosts[dst].label;
    const srcPortName = bScene.portNames[srcInfo.port];

    let action: 'flood' | 'forward' | 'drop';
    let outPorts: (1 | 2 | 3)[] = [];
    let summary = '';

    if (dst === 'BROADCAST') {
      action = 'flood';
      outPorts = ([1, 2, 3] as (1 | 2 | 3)[]).filter((p) => p !== srcInfo.port);
      summary = `目的 MAC 为广播：网桥先记下「${srcName} → ${srcPortName}」，再向其余端口（${outPorts.map((p) => bScene.portNames[p]).join('、')}）洪泛转发。`;
    } else {
      const dstEntry = nextTable.find((e) => e.hostId === dst);
      if (!dstEntry) {
        action = 'flood';
        outPorts = ([1, 2, 3] as (1 | 2 | 3)[]).filter((p) => p !== srcInfo.port);
        summary = `转发表暂无「${dstName}」记录：先学源地址「${srcName} → ${srcPortName}」，再向除入口外的端口（${outPorts.map((p) => bScene.portNames[p]).join('、')}）洪泛试探。`;
      } else if (dstEntry.port === srcInfo.port) {
        action = 'drop';
        outPorts = [];
        summary = `同端口过滤丢弃：「${dstName}」和源「${srcName}」都在 ${srcPortName} 同一侧，无需跨网桥转发，直接丢弃（这就是隔离冲突域）。`;
      } else {
        action = 'forward';
        outPorts = [dstEntry.port];
        summary = `查表精准单播：命中「${dstName} → ${bScene.portNames[dstEntry.port]}」，帧只从 ${bScene.portNames[dstEntry.port]} 发出一份，其他口完全不被打扰。`;
      }
    }

    return {
      nextTable,
      result: {
        step: nextStep,
        src,
        dst,
        srcPort: srcInfo.port,
        action,
        outPorts,
        newlyLearned,
        summary,
      },
    };
  };

  const runBridgeFrame = (src: HostId, dst: BridgeDst) => {
    if (src === dst) return;
    clearAutoDemo();
    setStpMode('off');
    const { nextTable, result } = applyBridgeStep(macTable, stepCount, src, dst);
    setSrcHost(src);
    setDstHost(dst);
    setMacTable(nextTable);
    setStepCount(result.step);
    setLastResult(result);
    setHistory((prev) => [result, ...prev].slice(0, 5));
    triggerBridgeAnim();
  };

  const startAutoDemo = () => {
    clearAutoDemo();
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setStpMode('off');
    setMacTable([]);
    setStepCount(0);
    setLastResult(null);
    setHistory([]);
    setIsAutoPlaying(true);

    const sequence: { src: HostId; dst: BridgeDst }[] = [
      { src: 'A', dst: 'C' },
      { src: 'C', dst: 'A' },
      { src: 'B', dst: 'A' },
      { src: 'D', dst: 'BROADCAST' },
    ];

    let simTable: MacTableEntry[] = [];
    let simStep = 0;

    sequence.forEach((stepItem, idx) => {
      const timerId = window.setTimeout(() => {
        const { nextTable, result } = applyBridgeStep(
          simTable,
          simStep,
          stepItem.src,
          stepItem.dst,
        );
        simTable = nextTable;
        simStep = result.step;
        setSrcHost(stepItem.src);
        setDstHost(stepItem.dst);
        setMacTable(nextTable);
        setStepCount(result.step);
        setLastResult(result);
        setHistory((prev) => [result, ...prev].slice(0, 5));
        triggerBridgeAnim();

        if (idx === sequence.length - 1) {
          const endTimer = window.setTimeout(() => {
            setIsAutoPlaying(false);
          }, 1850);
          autoTimersRef.current.push(endTimer);
        }
      }, idx * 2400 + 80);
      autoTimersRef.current.push(timerId);
    });
  };

  const resetBridge = () => {
    clearAutoDemo();
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setMacTable([]);
    setStepCount(0);
    setLastResult(null);
    setHistory([]);
    setSrcHost('A');
    setDstHost('C');
    setAnimProgress(1);
    setIsAnimating(false);
    setStpMode('off');
  };

  // --- Mode B: VLAN 802.1Q Animated Broadcast Isolation ---
  const [vlanScenario, setVlanScenario] = useState<VlanScenario>('openwrt');
  const [vlanEnabled, setVlanEnabled] = useState<boolean>(true);
  const [hostVlans, setHostVlans] = useState<Record<VlanHostDef['id'], VlanId>>({
    H1: 10,
    H2: 20,
    H3: 10,
    H4: 20,
  });
  const [broadcastSender, setBroadcastSender] = useState<VlanHostDef['id']>('H1');
  const [vlanAnimP, setVlanAnimP] = useState<number>(1);
  const vlanRafRef = useRef<number | null>(null);
  const [showRawTag, setShowRawTag] = useState<boolean>(false);

  const vScene = VLAN_SCENARIO_LABELS[vlanScenario];
  const senderVlan = hostVlans[broadcastSender];
  const senderHost = VLAN_HOST_DEFS.find((h) => h.id === broadcastSender)!;

  const isHostReceiving = (h: VlanHostDef) => {
    if (h.id === broadcastSender) return false;
    if (!vlanEnabled) return true;
    return hostVlans[h.id] === senderVlan;
  };

  const crossSwitchNeeded = VLAN_HOST_DEFS.some(
    (h) => h.sw !== senderHost.sw && isHostReceiving(h),
  );

  const playVlanAnim = () => {
    if (vlanRafRef.current) cancelAnimationFrame(vlanRafRef.current);
    setVlanAnimP(0);
    const start = performance.now();
    const duration = 2200;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setVlanAnimP(p);
      if (p < 1) {
        vlanRafRef.current = requestAnimationFrame(tick);
      } else {
        vlanRafRef.current = null;
      }
    };
    vlanRafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (vlanRafRef.current) cancelAnimationFrame(vlanRafRef.current);
    };
  }, []);

  const toggleHostVlan = (id: VlanHostDef['id']) => {
    setHostVlans((prev) => ({
      ...prev,
      [id]: prev[id] === 10 ? 20 : 10,
    }));
    playVlanAnim();
  };

  const tciHex = toHex4(senderVlan);
  const vidBin = toBin12(senderVlan);

  // Moving packet coordinates for Bridge mode
  const inboundPos = lastResult ? lerpPath(getInboundPath(lastResult.src), animProgress / 0.45) : null;
  const showInboundDot = Boolean(lastResult && animProgress < 0.46);
  const showLearnFlash = Boolean(lastResult && animProgress >= 0.38 && animProgress <= 0.68);
  const showOutboundDots = Boolean(lastResult && animProgress >= 0.45);
  const outT = (animProgress - 0.45) / 0.55;

  // STP Triangle loop path coordinates (for 2-switch redundant link demo)
  const loopPath: [number, number][] = [
    [220, 74],
    [420, 74],
    [420, 174],
    [220, 174],
    [220, 74],
  ];
  const stormPacketPos = lerpPath(loopPath, stormClock);

  // Moving packet coordinates for VLAN mode (SVG viewBox 640x236)
  const vlanCoords: Record<VlanHostDef['id'], [number, number]> = {
    H1: [94, 62],
    H2: [94, 174],
    H3: [546, 62],
    H4: [546, 174],
  };
  const sw1Center: [number, number] = [212, 118];
  const sw2Center: [number, number] = [428, 118];
  const srcSwCenter = senderHost.sw === 1 ? sw1Center : sw2Center;
  const dstSwCenter = senderHost.sw === 1 ? sw2Center : sw1Center;
  const senderPt = vlanCoords[broadcastSender];

  const vPhase1 = vlanAnimP < 0.3;
  const vPhase2 = vlanAnimP >= 0.3 && vlanAnimP < 0.66;
  const vPhase3 = vlanAnimP >= 0.66;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      {/* Top Mode Switcher */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-slate-400">
            动画实验室 · 结合 OpenWrt / Linux / Docker / 虚拟机直观演示
          </p>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
            {mode === 'bridge'
              ? '透明网桥自学习 + STP 防环路广播风暴动画'
              : '虚拟局域网 VLAN 与 IEEE 802.1Q 打标/拆标动画'}
          </h3>
        </div>

        <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMode('bridge')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap ${
              mode === 'bridge'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            实验 ① 透明网桥 + STP
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('vlan');
              playVlanAnim();
            }}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap ${
              mode === 'vlan'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            实验 ② VLAN 802.1Q 动画
          </button>
        </div>
      </div>

      {/* Mode A: Transparent Bridge Animated Sandbox + STP Loop Demo */}
      {mode === 'bridge' && (
        <div className="p-5 sm:p-6 space-y-5">
          {/* Scenario + STP Mode Controls */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">代入场景：</span>
              {(['homelab', 'textbook'] as BridgeScenario[]).map((sc) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => setBridgeScenario(sc)}
                  className={`px-2.5 py-1.5 rounded-lg border font-medium transition-colors whitespace-nowrap ${
                    bridgeScenario === sc
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                  }`}
                >
                  {BRIDGE_SCENARIO_LABELS[sc].name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-500 dark:text-slate-400">环路演示：</span>
              <div className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg">
                {(
                  [
                    { id: 'off', label: '单桥自学习' },
                    { id: 'loop_storm', label: '双线环路(风暴)' },
                    { id: 'loop_stp', label: '开启 STP 防环' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStpMode(item.id)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                      stpMode === item.id
                        ? item.id === 'loop_storm'
                          ? 'bg-rose-600 text-white shadow-xs'
                          : item.id === 'loop_stp'
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* STP Loop Broadcast Storm View */}
          {stpMode !== 'off' ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4">
                <svg
                  viewBox="0 0 640 242"
                  className="w-full h-auto block"
                  role="img"
                  aria-label="双交换机环路广播风暴与 STP 阻塞冗余链路示意图"
                >
                  {/* Top Link */}
                  <line
                    x1="220"
                    y1="74"
                    x2="420"
                    y2="74"
                    className={
                      stpMode === 'loop_storm'
                        ? 'stroke-rose-500'
                        : 'stroke-emerald-500'
                    }
                    strokeWidth="3"
                  />
                  {/* Bottom Redundant Link */}
                  <line
                    x1="220"
                    y1="174"
                    x2="420"
                    y2="174"
                    className={
                      stpMode === 'loop_storm'
                        ? 'stroke-rose-500'
                        : 'stroke-slate-400 dark:stroke-slate-600'
                    }
                    strokeWidth={stpMode === 'loop_storm' ? 3 : 2}
                    strokeDasharray={stpMode === 'loop_stp' ? '7 5' : undefined}
                  />
                  {/* Internal Bridge 1 / Bridge 2 vertical paths */}
                  <line
                    x1="220"
                    y1="74"
                    x2="220"
                    y2="174"
                    className="stroke-slate-300 dark:stroke-slate-700"
                    strokeWidth="2"
                  />
                  <line
                    x1="420"
                    y1="74"
                    x2="420"
                    y2="174"
                    className="stroke-slate-300 dark:stroke-slate-700"
                    strokeWidth="2"
                  />

                  {/* Sender Host on Left */}
                  <line
                    x1="108"
                    y1="124"
                    x2="172"
                    y2="124"
                    className="stroke-sky-500"
                    strokeWidth="2.5"
                  />
                  <rect
                    x="28"
                    y="98"
                    width="88"
                    height="52"
                    rx="10"
                    className="fill-sky-50 dark:fill-sky-950/60 stroke-sky-500"
                    strokeWidth="1.8"
                  />
                  <text
                    x="72"
                    y="121"
                    textAnchor="middle"
                    className="fill-slate-900 dark:fill-slate-100 text-[11px] font-bold"
                  >
                    电脑发起广播
                  </text>
                  <text
                    x="72"
                    y="138"
                    textAnchor="middle"
                    className="fill-sky-700 dark:fill-sky-400 text-[10px] font-mono"
                  >
                    ARP FF:FF
                  </text>

                  {/* Left Switch / Main Router */}
                  <rect
                    x="172"
                    y="54"
                    width="96"
                    height="140"
                    rx="12"
                    className="fill-white dark:fill-slate-900 stroke-slate-800 dark:stroke-slate-200"
                    strokeWidth="2"
                  />
                  <text
                    x="220"
                    y="118"
                    textAnchor="middle"
                    className="fill-slate-900 dark:fill-slate-100 text-[12px] font-bold"
                  >
                    主路由 / SW1
                  </text>
                  <text
                    x="220"
                    y="137"
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
                  >
                    STP 根桥 (Root)
                  </text>

                  {/* Right Switch / Sub Router */}
                  <rect
                    x="372"
                    y="54"
                    width="96"
                    height="140"
                    rx="12"
                    className="fill-white dark:fill-slate-900 stroke-slate-800 dark:stroke-slate-200"
                    strokeWidth="2"
                  />
                  <text
                    x="420"
                    y="118"
                    textAnchor="middle"
                    className="fill-slate-900 dark:fill-slate-100 text-[12px] font-bold"
                  >
                    副路由 / SW2
                  </text>
                  <text
                    x="420"
                    y="137"
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
                  >
                    {stpMode === 'loop_stp' ? '下口逻辑阻塞' : '两口互相洪泛'}
                  </text>

                  {/* Right Host */}
                  <line
                    x1="468"
                    y1="124"
                    x2="528"
                    y2="124"
                    className="stroke-emerald-500"
                    strokeWidth="2.5"
                  />
                  <rect
                    x="528"
                    y="98"
                    width="88"
                    height="52"
                    rx="10"
                    className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700"
                    strokeWidth="1.5"
                  />
                  <text
                    x="572"
                    y="121"
                    textAnchor="middle"
                    className="fill-slate-900 dark:fill-slate-100 text-[11px] font-bold"
                  >
                    NAS / 电视
                  </text>
                  <text
                    x="572"
                    y="138"
                    textAnchor="middle"
                    className={
                      stpMode === 'loop_storm'
                        ? 'fill-rose-600 dark:fill-rose-400 text-[10px] font-mono font-bold'
                        : 'fill-emerald-700 dark:fill-emerald-400 text-[10px] font-mono'
                    }
                  >
                    {stpMode === 'loop_storm' ? '被风暴淹没!' : '正常收 1 份'}
                  </text>

                  {/* Top Link label */}
                  <text
                    x="320"
                    y="62"
                    textAnchor="middle"
                    className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono"
                  >
                    主网线 A（正常转发 FWD）
                  </text>

                  {/* Bottom Link label */}
                  {stpMode === 'loop_stp' ? (
                    <g>
                      <rect
                        x="266"
                        y="160"
                        width="108"
                        height="26"
                        rx="6"
                        className="fill-amber-100 dark:fill-amber-950 stroke-amber-500"
                        strokeWidth="1.5"
                      />
                      <text
                        x="320"
                        y="177"
                        textAnchor="middle"
                        className="fill-amber-900 dark:fill-amber-200 text-[10px] font-mono font-bold"
                      >
                        × STP 阻塞 (BLK)
                      </text>
                    </g>
                  ) : (
                    <text
                      x="320"
                      y="194"
                      textAnchor="middle"
                      className="fill-rose-600 dark:fill-rose-400 text-[10px] font-mono font-bold"
                    >
                      接错的第二根网线 B（形成死循环！）
                    </text>
                  )}

                  {/* Moving Storm Packet OR Single Clean STP Packet */}
                  {stpMode === 'loop_storm' ? (
                    <g transform={`translate(${stormPacketPos[0]}, ${stormPacketPos[1]})`}>
                      <rect
                        x="-26"
                        y="-11"
                        width="52"
                        height="22"
                        rx="11"
                        className="fill-rose-600"
                      />
                      <text
                        x="0"
                        y="4"
                        textAnchor="middle"
                        className="fill-white text-[10px] font-mono font-bold"
                      >
                        广播×{stormRounds}
                      </text>
                    </g>
                  ) : (
                    <g
                      transform={`translate(${lerp(220, 420, stormClock)}, 74)`}
                      opacity={stormClock < 0.99 ? 1 : 0.45}
                    >
                      <rect
                        x="-24"
                        y="-11"
                        width="48"
                        height="22"
                        rx="11"
                        className="fill-emerald-600"
                      />
                      <text
                        x="0"
                        y="4"
                        textAnchor="middle"
                        className="fill-white text-[10px] font-mono font-bold"
                      >
                        只走 1 次
                      </text>
                    </g>
                  )}
                </svg>
              </div>

              <div
                className={`p-4 rounded-xl border text-xs leading-relaxed ${
                  stpMode === 'loop_storm'
                    ? 'bg-rose-50/70 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                    : 'bg-emerald-50/70 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                }`}
              >
                {stpMode === 'loop_storm' ? (
                  <>
                    <strong>真实生活踩坑：</strong>就像家里不小心把一根网线的两头都插回同一台 OpenWrt 路由器的 LAN 口，或两台交换机插了两根网线形成环路。二层帧不像 IP 有 TTL 计数器，广播帧会一直绕圈无限放大——<strong>这就是「环路引发的广播风暴」</strong>，几秒钟就能把整张网打瘫！
                  </>
                ) : (
                  <>
                    <strong>STP 生成树协议怎么救场：</strong>它把物理环路“剪”成一棵无环的逻辑树，把多余的网线 B 逻辑阻塞成 <strong>BLK（只待命不转发）</strong>。平时广播只走主网线 A 一次；万一主线被猫咬断了，STP 再秒速把备用线 B 切回启用！<em>（避坑：STP 治的是<strong>二层环路风暴</strong>；想缩减大网正常广播范围要靠 <strong>VLAN</strong>。）</em>
                  </>
                )}
              </div>
            </div>
          ) : (
            /* Single Transparent Bridge Self-Learning Animation View */
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">按顺序点看动画：</span>
                  <button
                    type="button"
                    onClick={() => runBridgeFrame('A', 'C')}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:border-sky-500 transition-colors whitespace-nowrap"
                  >
                    ① {bScene.hosts.A.label} → {bScene.hosts.C.label}（首次洪泛）
                  </button>
                  <button
                    type="button"
                    onClick={() => runBridgeFrame('C', 'A')}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors whitespace-nowrap"
                  >
                    ② {bScene.hosts.C.label} → {bScene.hosts.A.label}（命中单播）
                  </button>
                  <button
                    type="button"
                    onClick={() => runBridgeFrame('B', 'A')}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:border-rose-500 transition-colors whitespace-nowrap"
                  >
                    ③ {bScene.hosts.B.label} → {bScene.hosts.A.label}（同口丢弃）
                  </button>
                  <button
                    type="button"
                    onClick={() => runBridgeFrame('D', 'BROADCAST')}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:border-amber-500 transition-colors whitespace-nowrap"
                  >
                    ④ {bScene.hosts.D.label} → 广播
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={startAutoDemo}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      isAutoPlaying
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white'
                    }`}
                  >
                    <Play className="w-3 h-3" />
                    <span>{isAutoPlaying ? '正在连播 4 帧…' : '一键连播自学习全过程'}</span>
                  </button>
                  {lastResult && !isAutoPlaying && (
                    <button
                      type="button"
                      onClick={triggerBridgeAnim}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 rounded-lg hover:bg-sky-100 dark:hover:bg-sky-900/50 transition-colors whitespace-nowrap"
                    >
                      <Play className="w-3 h-3" />
                      <span>重播本帧</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetBridge}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>清空</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
                {/* Left Animated Stage */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 sm:p-4">
                    <svg
                      viewBox="0 0 640 248"
                      className="w-full h-auto block"
                      role="img"
                      aria-label="透明网桥帧流动动画与自学习示意图"
                    >
                      {/* Wires */}
                      <line
                        x1="140"
                        y1="58"
                        x2="188"
                        y2="124"
                        className={
                          lastResult?.src === 'A'
                            ? 'stroke-sky-500'
                            : lastResult?.outPorts.includes(1)
                              ? lastResult.action === 'forward'
                                ? 'stroke-emerald-500'
                                : 'stroke-amber-500'
                              : 'stroke-slate-300 dark:stroke-slate-700'
                        }
                        strokeWidth={lastResult?.src === 'A' || lastResult?.outPorts.includes(1) ? 3 : 2}
                        strokeDasharray={lastResult?.action === 'flood' && lastResult.outPorts.includes(1) ? '6 4' : undefined}
                      />
                      <line
                        x1="140"
                        y1="186"
                        x2="188"
                        y2="124"
                        className={
                          lastResult?.src === 'B'
                            ? 'stroke-sky-500'
                            : lastResult?.outPorts.includes(1)
                              ? lastResult.action === 'forward'
                                ? 'stroke-emerald-500'
                                : 'stroke-amber-500'
                              : 'stroke-slate-300 dark:stroke-slate-700'
                        }
                        strokeWidth={lastResult?.src === 'B' || lastResult?.outPorts.includes(1) ? 3 : 2}
                        strokeDasharray={lastResult?.action === 'flood' && lastResult.outPorts.includes(1) ? '6 4' : undefined}
                      />
                      <line
                        x1="188"
                        y1="124"
                        x2="262"
                        y2="124"
                        className={
                          lastResult?.srcPort === 1
                            ? 'stroke-sky-500'
                            : lastResult?.outPorts.includes(1)
                              ? lastResult.action === 'forward'
                                ? 'stroke-emerald-500'
                                : 'stroke-amber-500'
                              : 'stroke-slate-300 dark:stroke-slate-700'
                        }
                        strokeWidth={lastResult?.srcPort === 1 || lastResult?.outPorts.includes(1) ? 3.5 : 2.5}
                        strokeDasharray={lastResult?.action === 'flood' && lastResult.outPorts.includes(1) ? '6 4' : undefined}
                      />
                      <line
                        x1="378"
                        y1="104"
                        x2="500"
                        y2="58"
                        className={
                          lastResult?.srcPort === 2
                            ? 'stroke-sky-500'
                            : lastResult?.outPorts.includes(2)
                              ? lastResult.action === 'forward'
                                ? 'stroke-emerald-500'
                                : 'stroke-amber-500'
                              : 'stroke-slate-300 dark:stroke-slate-700'
                        }
                        strokeWidth={lastResult?.srcPort === 2 || lastResult?.outPorts.includes(2) ? 3.5 : 2.5}
                        strokeDasharray={lastResult?.action === 'flood' && lastResult.outPorts.includes(2) ? '6 4' : undefined}
                      />
                      <line
                        x1="378"
                        y1="144"
                        x2="500"
                        y2="186"
                        className={
                          lastResult?.srcPort === 3
                            ? 'stroke-sky-500'
                            : lastResult?.outPorts.includes(3)
                              ? lastResult.action === 'forward'
                                ? 'stroke-emerald-500'
                                : 'stroke-amber-500'
                              : 'stroke-slate-300 dark:stroke-slate-700'
                        }
                        strokeWidth={lastResult?.srcPort === 3 || lastResult?.outPorts.includes(3) ? 3.5 : 2.5}
                        strokeDasharray={lastResult?.action === 'flood' && lastResult.outPorts.includes(3) ? '6 4' : undefined}
                      />

                      {/* Shared Port 1 Hub/AP Circle */}
                      <circle
                        cx="188"
                        cy="124"
                        r="14"
                        className="fill-white dark:fill-slate-900 stroke-slate-400 dark:stroke-slate-600"
                        strokeWidth="1.5"
                      />
                      <text
                        x="188"
                        y="128"
                        textAnchor="middle"
                        className="fill-slate-600 dark:fill-slate-300 text-[8.5px] font-mono font-semibold"
                      >
                        {bScene.seg1}
                      </text>

                      {/* Center Bridge Box */}
                      <rect
                        x="262"
                        y="78"
                        width="116"
                        height="92"
                        rx="12"
                        className={`fill-white dark:fill-slate-900 transition-colors ${
                          showLearnFlash
                            ? 'stroke-sky-500'
                            : 'stroke-slate-800 dark:stroke-slate-200'
                        }`}
                        strokeWidth={showLearnFlash ? 2.8 : 2}
                      />
                      <text
                        x="320"
                        y="108"
                        textAnchor="middle"
                        className="fill-slate-900 dark:fill-slate-100 text-[12px] font-bold"
                      >
                        {bScene.bridgeTitle}
                      </text>
                      <text
                        x="320"
                        y="126"
                        textAnchor="middle"
                        className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
                      >
                        已学 {macTable.length} / 4 条 MAC
                      </text>
                      <text
                        x="320"
                        y="148"
                        textAnchor="middle"
                        className={`text-[10px] font-mono font-semibold ${
                          !lastResult
                            ? 'fill-slate-400'
                            : lastResult.action === 'forward'
                              ? 'fill-emerald-600 dark:fill-emerald-400'
                              : lastResult.action === 'drop'
                                ? 'fill-rose-600 dark:fill-rose-400'
                                : 'fill-amber-600 dark:fill-amber-400'
                        }`}
                      >
                        {!lastResult
                          ? '即插即用 · 待发帧'
                          : lastResult.action === 'forward'
                            ? '命中：单播转发'
                            : lastResult.action === 'drop'
                              ? '同口：过滤丢弃'
                              : '未知/广播：洪泛'}
                      </text>

                      {/* Port Labels */}
                      <text x="242" y="114" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono">
                        {bScene.portNames[1]}
                      </text>
                      <text x="400" y="90" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono">
                        {bScene.portNames[2]}
                      </text>
                      <text x="400" y="164" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono">
                        {bScene.portNames[3]}
                      </text>

                      {/* Host Nodes */}
                      {BRIDGE_HOST_POS.map((host) => {
                        const meta = bScene.hosts[host.id];
                        const isSrc = lastResult?.src === host.id;
                        const isExactDst = lastResult?.dst === host.id;
                        const receives =
                          lastResult &&
                          !isSrc &&
                          lastResult.outPorts.includes(host.port) &&
                          animProgress >= 0.85;

                        return (
                          <g key={host.id}>
                            <rect
                              x={host.x - 50}
                              y={host.y - 26}
                              width="100"
                              height="52"
                              rx="10"
                              className={
                                isSrc
                                  ? 'fill-sky-50 dark:fill-sky-950/70 stroke-sky-500'
                                  : isExactDst && receives
                                    ? 'fill-emerald-50 dark:fill-emerald-950/70 stroke-emerald-500'
                                    : receives
                                      ? 'fill-amber-50 dark:fill-amber-950/60 stroke-amber-400'
                                      : 'fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700'
                              }
                              strokeWidth={isSrc || receives ? 2 : 1.5}
                            />
                            <text
                              x={host.x}
                              y={host.y - 4}
                              textAnchor="middle"
                              className="fill-slate-900 dark:fill-slate-100 text-[11.5px] font-bold"
                            >
                              {meta.label}
                            </text>
                            <text
                              x={host.x}
                              y={host.y + 13}
                              textAnchor="middle"
                              className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono"
                            >
                              {meta.sub}
                            </text>
                          </g>
                        );
                      })}

                      {/* Learn Flash Pill Above Bridge */}
                      {showLearnFlash && lastResult && (
                        <g transform="translate(320, 56)">
                          <rect
                            x="-74"
                            y="-13"
                            width="148"
                            height="24"
                            rx="12"
                            className="fill-sky-600"
                          />
                          <text
                            x="0"
                            y="3"
                            textAnchor="middle"
                            className="fill-white text-[10px] font-mono font-semibold"
                          >
                            ① 学到 {bScene.hosts[lastResult.src].label}→{bScene.portNames[lastResult.srcPort]}
                          </text>
                        </g>
                      )}

                      {/* Moving Inbound Packet */}
                      {showInboundDot && inboundPos && lastResult && (
                        <g transform={`translate(${inboundPos[0]}, ${inboundPos[1]})`}>
                          <rect
                            x="-22"
                            y="-11"
                            width="44"
                            height="22"
                            rx="11"
                            className="fill-sky-600"
                          />
                          <text
                            x="0"
                            y="4"
                            textAnchor="middle"
                            className="fill-white text-[10px] font-mono font-bold"
                          >
                            {lastResult.src}→{lastResult.dst === 'BROADCAST' ? 'FF' : lastResult.dst}
                          </text>
                        </g>
                      )}

                      {/* Moving Outbound Packets OR Drop Indicator */}
                      {showOutboundDots && lastResult && lastResult.action === 'drop' && (
                        <g
                          transform={`translate(254, ${124 - Math.sin(outT * Math.PI) * 18})`}
                          opacity={Math.max(0, 1 - outT * 0.9)}
                        >
                          <rect
                            x="-34"
                            y="-11"
                            width="68"
                            height="22"
                            rx="11"
                            className="fill-rose-600"
                          />
                          <text
                            x="0"
                            y="4"
                            textAnchor="middle"
                            className="fill-white text-[10px] font-mono font-bold"
                          >
                            × 同口丢弃
                          </text>
                        </g>
                      )}

                      {showOutboundDots &&
                        lastResult &&
                        lastResult.outPorts.flatMap((port) =>
                          getOutboundPaths(port).map((path, idx) => {
                            const pos = lerpPath(path, outT);
                            const isUnicast = lastResult.action === 'forward';
                            return (
                              <g
                                key={`${port}-${idx}`}
                                transform={`translate(${pos[0]}, ${pos[1]})`}
                                opacity={isAnimating ? 1 : 0.72}
                              >
                                <rect
                                  x="-22"
                                  y="-11"
                                  width="44"
                                  height="22"
                                  rx="11"
                                  className={isUnicast ? 'fill-emerald-600' : 'fill-amber-500'}
                                />
                                <text
                                  x="0"
                                  y="4"
                                  textAnchor="middle"
                                  className="fill-white text-[10px] font-mono font-bold"
                                >
                                  {isUnicast ? '单播' : '洪泛'}
                                </text>
                              </g>
                            );
                          }),
                        )}
                    </svg>

                    <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>
                        <strong className="text-sky-600 dark:text-sky-400">蓝包</strong>：进桥触发「学源 MAC」
                      </span>
                      <span>
                        <strong className="text-emerald-600 dark:text-emerald-400">绿包</strong>：查表命中精准单播
                      </span>
                      <span>
                        <strong className="text-amber-600 dark:text-amber-400">黄包</strong>：未知目的/广播洪泛
                      </span>
                      <span>
                        <strong className="text-rose-600 dark:text-rose-400">红包</strong>：同口丢弃（隔离冲突域）
                      </span>
                    </div>
                  </div>

                  {/* Step Explanation */}
                  <div
                    className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                      !lastResult
                        ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        : lastResult.action === 'forward'
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                          : lastResult.action === 'drop'
                            ? 'bg-rose-50/70 dark:bg-rose-950/35 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                            : 'bg-amber-50/70 dark:bg-amber-950/35 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                    }`}
                  >
                    {lastResult ? (
                      <>
                        <strong className="font-mono">第 {lastResult.step} 帧：</strong>
                        {lastResult.summary}
                      </>
                    ) : (
                      <>
                        <strong>现实对照：</strong>你在 Linux 跑 <span className="font-mono">bridge fdb show br docker0</span> 看到的转发表，原理就是右边这张表！点上方<strong>「一键连播自学习全过程」</strong>，就能看到表从空表自动填满 4/4。
                      </>
                    )}
                  </div>

                  {/* Why Flood & Why Drop */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                    <div className="p-3 rounded-xl bg-amber-50/60 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/70 space-y-1">
                      <p className="font-semibold text-amber-900 dark:text-amber-300">
                        为什么要设计「泛洪（Flood）」？
                      </p>
                      <p className="text-[11px] leading-relaxed text-amber-950/85 dark:text-amber-200/85">
                        网桥对主机透明（没人手动配静态表），开机时表是空的。找不到目的 MAC 若直接丢，<strong>第一封消息永远寄不出去</strong>！宁可多发几份试探，等对方回信时顺手就把它的端口偷学下来了。
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/25 border border-rose-200/80 dark:border-rose-800/70 space-y-1">
                      <p className="font-semibold text-rose-900 dark:text-rose-300">
                        为什么要设计「同口丢弃（Drop）」？
                      </p>
                      <p className="text-[11px] leading-relaxed text-rose-950/85 dark:text-rose-200/85">
                        源和目的都在同一侧网段，信号本来就直达对面网卡了。如果网桥再原路转回，纯属<strong>制造重复帧、白占带宽</strong>——把流量锁在各自端口侧，正是隔离冲突域的本质。
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Control Deck + Live MAC Table */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <label className="space-y-1">
                        <span className="text-slate-500 dark:text-slate-400 block">源设备（发件）</span>
                        <select
                          value={srcHost}
                          onChange={(e) => {
                            const nextSrc = e.target.value as HostId;
                            setSrcHost(nextSrc);
                            if (dstHost === nextSrc) {
                              setDstHost(nextSrc === 'A' ? 'C' : 'A');
                            }
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                        >
                          {BRIDGE_HOST_POS.map((h) => (
                            <option key={h.id} value={h.id}>
                              {bScene.hosts[h.id].label} ({bScene.portNames[h.port]})
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="space-y-1">
                        <span className="text-slate-500 dark:text-slate-400 block">目的设备（收件）</span>
                        <select
                          value={dstHost}
                          onChange={(e) => setDstHost(e.target.value as BridgeDst)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                        >
                          {BRIDGE_HOST_POS.filter((h) => h.id !== srcHost).map((h) => (
                            <option key={h.id} value={h.id}>
                              {bScene.hosts[h.id].label} ({bScene.portNames[h.port]})
                            </option>
                          ))}
                          <option value="BROADCAST">FF:FF 局域网广播</option>
                        </select>
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={() => runBridgeFrame(srcHost, dstHost)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>发射数据帧并播放自学习动画</span>
                    </button>
                  </div>

                  {/* Live MAC Forwarding Table */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                    <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        MAC 转发表（Linux FDB 同款）
                      </span>
                      <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                        Aging 300s
                      </span>
                    </div>

                    {macTable.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-400">
                        表项为空 — 点击左侧「① → ② → ③」看网桥怎么自己填表
                      </div>
                    ) : (
                      <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                            <th className="py-2 px-3">设备 / MAC</th>
                            <th className="py-2 px-3">入口</th>
                            <th className="py-2 px-3 text-right">帧号</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                          {macTable.map((entry) => (
                            <tr
                              key={entry.hostId}
                              className={
                                lastResult?.src === entry.hostId && lastResult.newlyLearned
                                  ? 'bg-sky-50/70 dark:bg-sky-950/35'
                                  : ''
                              }
                            >
                              <td className="py-2 px-3 font-sans">
                                <span className="font-semibold text-slate-900 dark:text-slate-100">
                                  {bScene.hosts[entry.hostId].label}
                                </span>{' '}
                                <span className="font-mono text-[11px] text-slate-400">
                                  (..{entry.hostId}{entry.hostId})
                                </span>
                              </td>
                              <td className="py-2 px-3 text-sky-700 dark:text-sky-400 font-semibold">
                                {bScene.portNames[entry.port]}
                              </td>
                              <td className="py-2 px-3 text-right text-slate-400">
                                #{entry.learnedStep}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>

                  {history.length > 0 && (
                    <div className="space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {history.slice(0, 3).map((item) => (
                        <div
                          key={item.step}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 font-mono tabular-nums"
                        >
                          <span>
                            #{item.step} {item.src}→{item.dst === 'BROADCAST' ? 'FF' : item.dst}
                          </span>
                          <span
                            className={
                              item.action === 'forward'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : item.action === 'drop'
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-amber-700 dark:text-amber-400'
                            }
                          >
                            {item.action === 'forward'
                              ? `单播 ${bScene.portNames[item.outPorts[0]]}`
                              : item.action === 'drop'
                                ? '同口丢弃'
                                : `洪泛 ${item.outPorts.map((p) => bScene.portNames[p]).join(',')}`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Mode B: VLAN & 802.1Q Animated Broadcast Isolation */}
      {mode === 'vlan' && (
        <div className="p-5 sm:p-6 space-y-5">
          {/* Scenario + Sender + Isolate Toggle */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-500 dark:text-slate-400">代入场景：</span>
                {(['openwrt', 'office'] as VlanScenario[]).map((sc) => (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => {
                      setVlanScenario(sc);
                      playVlanAnim();
                    }}
                    className={`px-2.5 py-1.5 rounded-lg border font-medium transition-colors whitespace-nowrap ${
                      vlanScenario === sc
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {VLAN_SCENARIO_LABELS[sc].name}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={playVlanAnim}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-white transition-colors whitespace-nowrap"
                >
                  <Play className="w-3 h-3" />
                  <span>播放广播动画</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVlanEnabled((v) => !v);
                    playVlanAnim();
                  }}
                  aria-pressed={vlanEnabled}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                    vlanEnabled
                      ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                      : 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700'
                  }`}
                >
                  {vlanEnabled ? 'VLAN 隔离：已开启' : 'VLAN 隔离：已关闭（全网吵）'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">谁喊一嗓子 ARP 广播：</span>
              {VLAN_HOST_DEFS.map((h) => {
                const active = broadcastSender === h.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => {
                      setBroadcastSender(h.id);
                      playVlanAnim();
                    }}
                    className={`px-2.5 py-1 rounded-lg border font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                        : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {vScene.hosts[h.id]} ({vScene.vlanNames[hostVlans[h.id]]})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Animated SVG Two-Switch Trunk Diagram */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 sm:p-4">
            <svg
              viewBox="0 0 640 236"
              className="w-full h-auto block"
              role="img"
              aria-label="VLAN 802.1Q 跨交换机 Trunk 干线打标与拆标动画"
            >
              {/* Access Wires */}
              {VLAN_HOST_DEFS.map((h) => {
                const pt = vlanCoords[h.id];
                const swPt = h.sw === 1 ? sw1Center : sw2Center;
                const isSender = h.id === broadcastSender;
                const recv = isHostReceiving(h);
                return (
                  <line
                    key={h.id}
                    x1={pt[0]}
                    y1={pt[1]}
                    x2={swPt[0]}
                    y2={swPt[1]}
                    className={
                      isSender
                        ? 'stroke-sky-500'
                        : recv
                          ? 'stroke-emerald-500'
                          : 'stroke-slate-300 dark:stroke-slate-700'
                    }
                    strokeWidth={isSender || recv ? 2.5 : 1.5}
                    strokeDasharray={!isSender && !recv ? '4 4' : undefined}
                  />
                );
              })}

              {/* Center Trunk Link */}
              <line
                x1={sw1Center[0] + 46}
                y1={sw1Center[1]}
                x2={sw2Center[0] - 46}
                y2={sw2Center[1]}
                className={
                  crossSwitchNeeded
                    ? 'stroke-amber-500'
                    : 'stroke-slate-300 dark:stroke-slate-700'
                }
                strokeWidth={crossSwitchNeeded ? 4 : 2}
              />
              <text
                x="320"
                y="94"
                textAnchor="middle"
                className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono font-semibold"
              >
                {vScene.trunk}
              </text>
              <text
                x="320"
                y="142"
                textAnchor="middle"
                className="fill-slate-500 dark:fill-slate-400 text-[9.5px] font-mono"
              >
                {vlanEnabled
                  ? crossSwitchNeeded
                    ? `贴 4B 802.1Q Tag (VID=${senderVlan})`
                    : '对端无同 VLAN，静默省流量'
                  : '无标签全网广播'}
              </text>

              {/* Switch 1 Box */}
              <rect
                x={sw1Center[0] - 48}
                y={sw1Center[1] - 40}
                width="96"
                height="80"
                rx="12"
                className="fill-white dark:fill-slate-900 stroke-slate-800 dark:stroke-slate-200"
                strokeWidth="2"
              />
              <text
                x={sw1Center[0]}
                y={sw1Center[1] - 4}
                textAnchor="middle"
                className="fill-slate-900 dark:fill-slate-100 text-[10.5px] font-bold"
              >
                {vScene.sw1}
              </text>
              <text
                x={sw1Center[0]}
                y={sw1Center[1] + 16}
                textAnchor="middle"
                className="fill-slate-400 text-[9px] font-mono"
              >
                Access 打标/拆标
              </text>

              {/* Switch 2 Box */}
              <rect
                x={sw2Center[0] - 48}
                y={sw2Center[1] - 40}
                width="96"
                height="80"
                rx="12"
                className="fill-white dark:fill-slate-900 stroke-slate-800 dark:stroke-slate-200"
                strokeWidth="2"
              />
              <text
                x={sw2Center[0]}
                y={sw2Center[1] - 4}
                textAnchor="middle"
                className="fill-slate-900 dark:fill-slate-100 text-[10.5px] font-bold"
              >
                {vScene.sw2}
              </text>
              <text
                x={sw2Center[0]}
                y={sw2Center[1] + 16}
                textAnchor="middle"
                className="fill-slate-400 text-[9px] font-mono"
              >
                按 VID 投递
              </text>

              {/* Host Nodes (clickable to toggle VLAN!) */}
              {VLAN_HOST_DEFS.map((h) => {
                const pt = vlanCoords[h.id];
                const isSender = h.id === broadcastSender;
                const recv = isHostReceiving(h);
                const vid = hostVlans[h.id];
                return (
                  <g
                    key={h.id}
                    onClick={() => toggleHostVlan(h.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={pt[0] - 58}
                      y={pt[1] - 32}
                      width="116"
                      height="64"
                      rx="10"
                      className={
                        isSender
                          ? 'fill-sky-50 dark:fill-sky-950/70 stroke-sky-500'
                          : recv
                            ? 'fill-emerald-50 dark:fill-emerald-950/70 stroke-emerald-500'
                            : 'fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700'
                      }
                      strokeWidth={isSender || recv ? 2 : 1.5}
                    />
                    <text
                      x={pt[0]}
                      y={pt[1] - 9}
                      textAnchor="middle"
                      className="fill-slate-900 dark:fill-slate-100 text-[11px] font-bold"
                    >
                      {vScene.hosts[h.id]}
                    </text>
                    <text
                      x={pt[0]}
                      y={pt[1] + 8}
                      textAnchor="middle"
                      className={
                        vid === 10
                          ? 'fill-sky-700 dark:fill-sky-400 text-[9.5px] font-mono font-semibold'
                          : 'fill-violet-700 dark:fill-violet-400 text-[9.5px] font-mono font-semibold'
                      }
                    >
                      VLAN {vid} · {vScene.vlanNames[vid]}
                    </text>
                    <text
                      x={pt[0]}
                      y={pt[1] + 23}
                      textAnchor="middle"
                      className={
                        isSender
                          ? 'fill-sky-600 dark:fill-sky-400 text-[9px]'
                          : recv
                            ? 'fill-emerald-700 dark:fill-emerald-400 text-[9px] font-semibold'
                            : 'fill-slate-400 text-[9px]'
                      }
                    >
                      {isSender ? '发起方（点切VLAN）' : recv ? '✓ 收到广播' : '× 已被隔离'}
                    </text>
                  </g>
                );
              })}

              {/* Phase 1: Untagged frame from Sender into local switch */}
              {vPhase1 && (
                <g
                  transform={`translate(${lerp(senderPt[0], srcSwCenter[0], vlanAnimP / 0.3)}, ${lerp(
                    senderPt[1],
                    srcSwCenter[1],
                    vlanAnimP / 0.3,
                  )})`}
                >
                  <rect x="-32" y="-11" width="64" height="22" rx="11" className="fill-sky-600" />
                  <text x="0" y="4" textAnchor="middle" className="fill-white text-[9.5px] font-mono font-bold">
                    无标签帧
                  </text>
                </g>
              )}

              {/* Phase 2: Across Trunk WITH 802.1Q Tag (if enabled and crossSwitchNeeded) */}
              {vPhase2 && crossSwitchNeeded && (
                <g
                  transform={`translate(${lerp(
                    srcSwCenter[0],
                    dstSwCenter[0],
                    (vlanAnimP - 0.3) / 0.36,
                  )}, 118)`}
                >
                  <rect
                    x="-44"
                    y="-12"
                    width="88"
                    height="24"
                    rx="12"
                    className={vlanEnabled ? 'fill-amber-500' : 'fill-rose-500'}
                  />
                  <text x="0" y="4" textAnchor="middle" className="fill-white text-[9.5px] font-mono font-bold">
                    {vlanEnabled ? `Tag VID=${senderVlan}` : '裸奔广播'}
                  </text>
                </g>
              )}

              {/* Phase 3: Strip Tag & fan out to matching VLAN hosts ONLY */}
              {vPhase3 &&
                VLAN_HOST_DEFS.filter((h) => isHostReceiving(h)).map((h) => {
                  const swPt = h.sw === 1 ? sw1Center : sw2Center;
                  const targetPt = vlanCoords[h.id];
                  const t = (vlanAnimP - 0.66) / 0.34;
                  return (
                    <g
                      key={h.id}
                      transform={`translate(${lerp(swPt[0], targetPt[0], t)}, ${lerp(
                        swPt[1],
                        targetPt[1],
                        t,
                      )})`}
                    >
                      <rect x="-28" y="-11" width="56" height="22" rx="11" className="fill-emerald-600" />
                      <text x="0" y="4" textAnchor="middle" className="fill-white text-[9.5px] font-mono font-bold">
                        {vlanEnabled ? '拆标送达' : '被吵到'}
                      </text>
                    </g>
                  );
                })}
            </svg>
          </div>

          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            <strong>小技巧：</strong>直接<strong>点击图上的任意设备卡片</strong>可以随时把它挪到另一个 VLAN（就像你在 OpenWrt 网页里勾选哪个网口进 <span className="font-mono">br-lan</span> 或 <span className="font-mono">br-guest</span>）。可以看到：<strong>终端主机根本不知道什么是 VLAN</strong>（发出来都是无标签帧），打标、过干线和拆标全由交换机/路由器悄悄干完！
          </p>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
            <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-800/70 space-y-1">
              <p className="font-semibold text-emerald-900 dark:text-emerald-300">
                为什么 VLAN 能隔离并提高安全性？
              </p>
              <p className="text-[11px] leading-relaxed text-emerald-950/85 dark:text-emerald-200/85">
                交换机按端口写死允许的 <span className="font-mono">VID</span>。就算访客把电脑 IP 偷改成主网段，只要插在访客口，<strong>交换机硬件直接在二层丢弃跨 VLAN 的帧</strong>，他连主网的 ARP 广播都抓不到；想互通必须经过路由器/防火墙保安（ACL）审核。
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                安全避坑：VLAN 不是绝对“防黑金钟罩”
              </p>
              <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                若管理员偷懒把普通用户口误配成 Trunk 或没改默认 VLAN 1，仍可能遭遇 <strong>VLAN 跳跃攻击</strong>。所以企业网通常还会关掉闲置口、禁用多余 Trunk 并搭配 <span className="font-mono">802.1X</span> 登录认证。
              </p>
            </div>
          </div>

          {/* Collapsible 802.1Q 4-byte Tag HEX/BIN Breakdown */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                IEEE 802.1Q 帧比标准 Ethernet II 多插 4 字节标签（1518B → 1522B）
              </span>
              <button
                type="button"
                onClick={() => setShowRawTag((v) => !v)}
                aria-expanded={showRawTag}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-slate-400 transition-colors"
              >
                <span>{showRawTag ? '收起' : '展开'} 4B 标签原始 HEX / BIN</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    showRawTag ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            <div
              aria-hidden={!showRawTag}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                showRawTag ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <div className="p-4 rounded-xl bg-slate-950 text-slate-100 border border-slate-800 font-mono text-xs space-y-2 overflow-x-auto tabular-nums">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="px-3 py-2 rounded-lg bg-sky-950/60 border border-sky-500/40">
                      <div className="text-[10px] text-slate-400">TPID（前 2 字节固定）</div>
                      <div className="text-sky-300 font-bold">HEX: 81 00</div>
                      <div className="text-[11px] text-slate-300">BIN: 10000001 00000000</div>
                    </div>
                    <div className="px-3 py-2 rounded-lg bg-amber-950/60 border border-amber-500/40">
                      <div className="text-[10px] text-slate-400">
                        TCI（3b 优先级 + 1b DEI + 12b VID）
                      </div>
                      <div className="text-amber-300 font-bold">
                        HEX: {tciHex.slice(0, 2)} {tciHex.slice(2, 4)} (VID={senderVlan})
                      </div>
                      <div className="text-[11px] text-slate-300">
                        BIN: <span className="text-slate-400">000</span>{' '}
                        <span className="text-slate-400">0</span>{' '}
                        <span className="text-emerald-300 font-bold">{vidBin}</span>
                      </div>
                    </div>
                  </div>
                  <p className="font-sans text-[11px] text-slate-400 leading-relaxed">
                    12 位 VID 共 <span className="font-mono">2¹² = 4096</span> 个值，减去保留的 <span className="font-mono">0</span> 和 <span className="font-mono">4095</span>，传统 VLAN 最多支持 <strong className="text-slate-200 font-mono">4094</strong> 个；插入 4B 后必须重算帧尾 FCS。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
