import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

type RealityTab = 'router' | 'hardware' | 'linux';

const HOME_ROUTER_PARTS = [
  {
    part: 'WAN 口 + 路由转发芯片',
    classic: '路由器（L3）',
    role: '隔离家庭与运营商广播域，做 NAT 地址转换、拨号与防火墙。',
  },
  {
    part: '背面 3~4 个 LAN 网口',
    classic: '硬件透明网桥 / 二层交换机',
    role: '按 MAC 自学习转发，隔离有线口之间的冲突域（多数家用机内置小交换芯片）。',
  },
  {
    part: 'Wi-Fi 无线模块（AP）',
    classic: '无线 ↔ 有线透明网桥',
    role: '把无线电帧桥接到有线局域网，让手机连 Wi-Fi 和插网线处在同一个广播域。',
  },
  {
    part: '访客 Wi-Fi 隔离开关',
    classic: '软件隔离 / 简易 VLAN',
    role: '用固件 ACL 或内部虚拟 VLAN 拦截访客访问内网 NAS、打印机等设备。',
  },
];

const LINUX_VIRTUAL_ITEMS = [
  {
    name: 'Linux Bridge（docker0 / br-* / virbr0）',
    equivalent: '内核软件版「透明网桥」',
    detail:
      'Linux 内核维护一张转发表（FDB），像物理交换机一样按源 MAC 自学习、查目的 MAC 在容器/虚拟机间二层转发。',
  },
  {
    name: 'veth pair（成对虚拟网卡）',
    equivalent: '软件虚拟「网线」',
    detail:
      '一头插进 Docker 容器命名空间，一头插到宿主机 docker0 网桥上；从一头塞进去的帧立刻从另一头冒出来。',
  },
  {
    name: '802.1Q VLAN 子接口（eth0.10）',
    equivalent: '内核软件打标「Trunk 口」',
    detail:
      '无需专用硬件，单张物理网卡就能虚拟出 eth0.10、eth0.20，内核自动收发带 0x8100 标签的 802.1Q 以太网帧。',
  },
  {
    name: 'Open vSwitch（OVS）/ 虚拟机桥接',
    equivalent: '可编程云网虚拟交换机',
    detail:
      'VMware/KVM“桥接模式”以及 OpenStack/K8s 集群常用软件交换机，把透明网桥、VLAN 与 VXLAN 全部交给软件灵活编排。',
  },
];

const HARDWARE_TIMELINE = [
  {
    era: '1980s–90s 独立小铁盒',
    device: '透明网桥（2~4 口）',
    desc: '当年真有单独售卖的“网桥”，靠小 CPU 和软件查 MAC 表，插在两条同轴总线或两个 Hub 之间，专门劈开冲突域。',
  },
  {
    era: '1990s 至今机房主力',
    device: '二层/三层交换机（ASIC）',
    desc: '把透明网桥逻辑刻进专用 ASIC 芯片、扩到 24~48 口并实现全双工线速转发——交换机就是透明网桥的满血进化体。',
  },
  {
    era: '从来没有“纯 VLAN 硬件盒”',
    device: '交换机 / AP 固件功能',
    desc: 'VLAN 自诞生起就是网管型交换机和企业无线 AP 里的软件/芯片功能（靠 802.1Q 标签），不需要单独买一台“VLAN 机”。',
  },
];

export function IndustrialBridgeVlanCard() {
  const [tab, setTab] = useState<RealityTab>('router');
  const [showCli, setShowCli] = useState<boolean>(false);

  return (
    <div
      id="industrial-bridge-vlan"
      className="scroll-mt-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
            现实对照 · 教材里的设备今天去哪了？
          </p>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
            真实工业中的「透明网桥」与「VLAN」：从家用路由器到 Linux 虚拟网桥
          </h3>
        </div>

        <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs self-start lg:self-auto shrink-0">
          {(
            [
              { id: 'router', label: '家用路由器吸收' },
              { id: 'hardware', label: '历史硬件演变' },
              { id: 'linux', label: 'Linux 软件模拟' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap ${
                tab === item.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'router' && (
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            <strong>家用/宿舍场景，你的直觉是对的：</strong>一台百元级无线路由器其实是个“多合一缝合怪”，把路由器、二层交换机（硬件网桥）、无线 AP 和软件隔离全塞进了一个壳子里；但到了<strong>校园、企业与云机房</strong>，路由器口子少且贵，依然必须拆回<strong>专业分工（交换机 + AP + 路由器）</strong>。
          </p>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl px-4">
            <table className="w-full min-w-[560px] text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-3">家用路由器内部模块</th>
                  <th className="py-2.5 px-3">对应的教材经典概念</th>
                  <th className="py-2.5 pl-3">实际干的活</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {HOME_ROUTER_PARTS.map((row) => (
                  <tr key={row.part}>
                    <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.part}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-sky-700 dark:text-sky-400 whitespace-nowrap">
                      {row.classic}
                    </td>
                    <td className="py-2.5 pl-3">{row.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-1">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                家用 / 小工作室：一台全包
              </p>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                设备通常只有几台到几十台，广播量微不足道。直接用一台“无线路由器 + 网线/Wi-Fi + 访客模式软件配置”就完全够用。
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-1">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                校园 / 企业 / 机房：专业分工
              </p>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                成百上千台终端接入必须靠<strong>网管型交换机</strong>扛口数与划分 VLAN（802.1Q），企业 <strong>AP</strong> 按账号/SSID 打不同 VLAN 标签回传，<strong>路由器/三层交换机</strong>守在边界管跨网段与防火墙。
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === 'hardware' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {HARDWARE_TIMELINE.map((item) => (
              <div
                key={item.device}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-1.5"
              >
                <p className="font-mono text-[11px] text-sky-700 dark:text-sky-400">
                  {item.era}
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.device}
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/80 text-xs leading-relaxed text-amber-950 dark:text-amber-200">
            <strong>容易被忽略的“活化石”：</strong>不只是交换机，其实你常见的<strong>无线 AP（接入点）</strong>和<strong>光猫桥接模式（Bridge Mode）</strong>也都在用“网桥”思想——无线 AP 把 Wi-Fi 帧透明桥接到有线口；光猫切桥接模式后不再拨号做路由，只把光纤数据透明交给后面的主路由器处理。
          </div>
        </div>
      )}

      {tab === 'linux' && (
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            在云计算、Docker 与虚拟机普及后，<strong>“透明网桥”和“802.1Q VLAN”非但没过时，反而在 Linux 内核里用纯软件大量复活</strong>——因为一台服务器要让几十上百个容器/虚拟机共享物理网卡并互相隔离。
          </p>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {LINUX_VIRTUAL_ITEMS.map((item) => (
              <div
                key={item.name}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-1.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {item.name}
                  </span>
                  <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                    {item.equivalent}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Collapsible real Linux CLI commands */}
          <div>
            <button
              type="button"
              onClick={() => setShowCli((v) => !v)}
              aria-expanded={showCli}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-slate-400 transition-colors"
            >
              <span>{showCli ? '收起' : '展开'}真实 Linux 实操命令（看内核自学习 MAC 表 & 建 VLAN 子接口）</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  showCli ? 'rotate-180' : ''
                }`}
              />
            </button>

            <div
              aria-hidden={!showCli}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                showCli ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <div className="mt-2.5 p-4 rounded-xl bg-slate-950 text-slate-100 border border-slate-800 space-y-2">
                  <div className="font-mono text-[11px] text-emerald-400 font-semibold">
                    Linux（Debian / Ubuntu）常用软件网桥与 VLAN 命令
                  </div>
                  <pre className="font-mono text-[11px] leading-relaxed text-slate-200 whitespace-pre-wrap overflow-x-auto">{`# 1. 查看内核软件网桥上挂了哪些虚拟网卡（例如 docker0 的 veth）
bridge link show

# 2. 查看透明网桥“自学习”出来的 MAC 转发表（FDB）
bridge fdb show br docker0

# 3. 给物理网卡 eth0 创建一个 IEEE 802.1Q VLAN 10 子接口
sudo ip link add link eth0 name eth0.10 type vlan id 10
sudo ip link set eth0.10 up

# 4. 手动建一个纯软件网桥 br0（相当于造了一台虚拟二层交换机）
sudo ip link add name br0 type bridge
sudo ip link set br0 up`}</pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
