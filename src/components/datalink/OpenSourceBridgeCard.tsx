import { useState } from 'react';
import { ExternalLink, GitCommitHorizontal, ChevronDown } from 'lucide-react';

const LINUX_COMMIT = 'adc218676eef25575469234709c2d87185ca223a';
const LINUX_COMMIT_SHORT = 'adc21867';
const LINUX_BASE = `https://github.com/torvalds/linux/blob/${LINUX_COMMIT}`;
const ELIXIR_IDENT = 'https://elixir.bootlin.com/linux/v6.12/C/ident';

type TabId = 'learn' | 'forward' | 'aging' | 'ecosystem';

interface SourceLink {
  label: string;
  repoPath: string;
  githubUrl: string;
  symbolUrl?: string;
  note: string;
}

const TABS: Array<{ id: TabId; num: string; title: string; subtitle: string }> = [
  { id: 'learn', num: '01', title: '收帧与自学习', subtitle: 'RCU 无锁快路径' },
  { id: 'forward', num: '02', title: '同口过滤与泛洪', subtitle: 'Hairpin & 零拷贝克隆' },
  { id: 'aging', num: '03', title: '老化与 STP 防环', subtitle: 'hold_time & BPDU Guard' },
  { id: 'ecosystem', num: '04', title: '周边开源仓库', subtitle: 'OpenWrt / iproute2 / OVS' },
];

const SOURCE_LINKS: Record<Exclude<TabId, 'ecosystem'>, SourceLink[]> = {
  learn: [
    {
      label: 'br_handle_frame_finish()',
      repoPath: 'net/bridge/br_input.c',
      githubUrl: `${LINUX_BASE}/net/bridge/br_input.c`,
      symbolUrl: `${ELIXIR_IDENT}/br_handle_frame_finish`,
      note: '收帧核心总控：学源 MAC → 查目的 MAC → 决定单播/泛洪/本地上送',
    },
    {
      label: 'br_fdb_update()',
      repoPath: 'net/bridge/br_fdb.c',
      githubUrl: `${LINUX_BASE}/net/bridge/br_fdb.c`,
      symbolUrl: `${ELIXIR_IDENT}/br_fdb_update`,
      note: '更新或新建 FDB 表项，处理主机插拔换口（MAC 迁移）与时间戳刷新',
    },
    {
      label: 'fdb_find_rcu()',
      repoPath: 'net/bridge/br_fdb.c',
      githubUrl: `${LINUX_BASE}/net/bridge/br_fdb.c`,
      symbolUrl: `${ELIXIR_IDENT}/fdb_find_rcu`,
      note: '基于 rhashtable + RCU 读锁查表，读多写少场景不阻塞其它 CPU 核心',
    },
  ],
  forward: [
    {
      label: 'should_deliver() · #L29',
      repoPath: 'net/bridge/br_forward.c#L29',
      githubUrl: `${LINUX_BASE}/net/bridge/br_forward.c#L29`,
      symbolUrl: `${ELIXIR_IDENT}/should_deliver`,
      note: '精准定位同口拦截逻辑：skb->dev != p->dev（除非开启 hairpin 模式）',
    },
    {
      label: 'br_flood()',
      repoPath: 'net/bridge/br_forward.c',
      githubUrl: `${LINUX_BASE}/net/bridge/br_forward.c`,
      symbolUrl: `${ELIXIR_IDENT}/br_flood`,
      note: '遍历 br->port_list，对符合端口状态和标志的接口克隆 skb 泛洪转发',
    },
  ],
  aging: [
    {
      label: 'hold_time() & ageing_time',
      repoPath: 'net/bridge/br_fdb.c',
      githubUrl: `${LINUX_BASE}/net/bridge/br_fdb.c`,
      symbolUrl: `${ELIXIR_IDENT}/hold_time`,
      note: '平时老化 300s；一旦 STP 检测到拓扑变更，自动缩短为 forward_delay',
    },
    {
      label: 'br_stp_rcv()',
      repoPath: 'net/bridge/br_stp_bpdu.c',
      githubUrl: `${LINUX_BASE}/net/bridge/br_stp_bpdu.c`,
      symbolUrl: `${ELIXIR_IDENT}/br_stp_rcv`,
      note: '解析 STP BPDU 配置帧；支持 BR_BPDU_GUARD 检测到非法交换机直接关口',
    },
    {
      label: 'BR_HOLD_TIME & net_bridge',
      repoPath: 'net/bridge/br_private.h',
      githubUrl: `${LINUX_BASE}/net/bridge/br_private.h`,
      symbolUrl: `${ELIXIR_IDENT}/BR_HOLD_TIME`,
      note: '定义网桥内部结构体、默认老化时间（300 * HZ）与 STP 定时器常量',
    },
  ],
};

const ECOSYSTEM_REPOS = [
  {
    name: 'OpenWrt · netifd',
    path: 'openwrt/netifd · bridge.c',
    url: 'https://github.com/openwrt/netifd/blob/master/bridge.c',
    role: '家用软硬路由配置管家',
    idea: '把 LuCI 页面里勾选的“br-lan 绑定 LAN1~LAN4、启用 STP、老化时间、VLAN filtering”翻译成 Netlink 调用下发给内核。',
  },
  {
    name: 'iproute2 · bridge 工具',
    path: 'iproute2/iproute2 · bridge/fdb.c',
    url: 'https://github.com/iproute2/iproute2/blob/main/bridge/fdb.c',
    role: 'Linux 查转发表命令源码',
    idea: '终端里敲的 bridge fdb show / add / del 就来自这里——通过 AF_BRIDGE 协议族的 RTM_GETNEIGH 消息向内核读取 FDB 哈希表。',
  },
  {
    name: 'Open vSwitch (OVS)',
    path: 'openvswitch/ovs · lib/mac-learning.c',
    url: 'https://github.com/openvswitch/ovs/blob/main/lib/mac-learning.c',
    role: '云主机/K8s/PVE 可编程虚拟交换机',
    idea: '传统 Linux 网桥只做经典二层学习；OVS 把 mac-learning（含容量上限与 LRU 淘汰）做成可插拔模块，并结合 OpenFlow 流表实现 SDN。',
  },
  {
    name: 'Open vSwitch · NORMAL 转发',
    path: 'openvswitch/ovs · ofproto/ofproto-dpif-xlate.c',
    url: 'https://github.com/openvswitch/ovs/blob/main/ofproto/ofproto-dpif-xlate.c',
    role: '把“透明网桥”兼容进 SDN 流表',
    idea: '函数 xlate_normal() 实现了 OpenFlow 的 NORMAL 动作：既支持老式 MAC 自学习+泛洪，又能和自定义防火墙/隧道规则无缝混排。',
  },
];

export function OpenSourceBridgeCard() {
  const [activeTab, setActiveTab] = useState<TabId>('learn');
  const [showSnippet, setShowSnippet] = useState(true);

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
      {/* Title + Pinned Commit Meta */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
            <span>真实开源源码对照</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
              <GitCommitHorizontal className="w-3.5 h-3.5" />
              <span>torvalds/linux v6.12 ({LINUX_COMMIT_SHORT})</span>
            </span>
          </div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            点开就能看的工业级源码与设计理念
          </h3>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            下面所有 Linux 链接均锁定到真实发布标签 <code className="font-mono text-[11px] bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">v6.12</code> 的完整 commit hash（<code className="font-mono text-[11px]">{LINUX_COMMIT_SHORT}</code>）；已核验行号的条目带 <code className="font-mono text-[11px]">#L</code> 锚点，其余同时附带 <strong>Elixir 符号直达链接</strong>，避免版本号漂移点错行。
          </p>
        </div>

        <a
          href={`https://github.com/torvalds/linux/tree/${LINUX_COMMIT}/net/bridge`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-slate-400 dark:hover:border-slate-500 transition-colors whitespace-nowrap shrink-0 self-start"
        >
          <span>浏览 net/bridge 目录</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Underline Tab Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        <div className="flex gap-6 min-w-max">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 text-left transition-colors border-b-2 -mb-px ${
                  isActive
                    ? 'border-slate-900 dark:border-sky-400 text-slate-900 dark:text-slate-100'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <div className="text-xs font-semibold whitespace-nowrap">
                  <span className="font-mono mr-1.5">{tab.num}</span>
                  {tab.title}
                </div>
                <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500 mt-0.5 whitespace-nowrap">
                  {tab.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Panel Content */}
      {activeTab === 'learn' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
              <p className="font-mono text-sky-700 dark:text-sky-400">设计理念 1 · 读多写少</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100">RCU 无锁查表</p>
              <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                网卡每秒收发几十万帧，若每次查转发表都加互斥锁，多核 CPU 会瞬间堵死。Linux 采用 <strong>RCU（读-复制-更新）</strong>，查表几乎零开销。
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
              <p className="font-mono text-emerald-700 dark:text-emerald-400">设计理念 2 · O(1) 匹配</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100">可扩展哈希表 rhashtable</p>
              <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                教材画的是几行的顺序小表；工业界用 <strong>(MAC, VID)</strong> 做键塞进弹性哈希表，接几千台容器也能常数时间命中。
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
              <p className="font-mono text-amber-700 dark:text-amber-400">设计理念 3 · 防伪与迁移</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100">动态更新 + 状态门禁</p>
              <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                只有端口处于 <code className="font-mono text-[11px]">LEARNING / FORWARDING</code> 才会学源 MAC；网线插到新口时直接改写归属端口，不用等重启。
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSnippet((v) => !v)}
            aria-expanded={showSnippet}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          >
            <span>{showSnippet ? '收起' : '展开'}内核核心流程节选（精简教学伪代码）</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                showSnippet ? 'rotate-180' : ''
              }`}
            />
          </button>

          <div
            aria-hidden={!showSnippet}
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              showSnippet ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
              <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-[12px] leading-relaxed font-mono overflow-x-auto border border-slate-800">
{`/* 对应 net/bridge/br_input.c -> br_handle_frame_finish() 主干逻辑 */
// 1. 逆向自学习：记录「源 MAC + VID -> 入口端口 p」
br_fdb_update(br, p, eth_hdr(skb)->h_source, vid, flags);

// 2. 查「目的 MAC」决定去向
if (is_multicast_ether_addr(dest)) {
    br_flood(br, vlan, skb, pkt_type, local_rcv, false);  // 广播/组播 -> 泛洪
} else if ((dst = br_fdb_find_rcu(br, dest, vid))) {
    br_forward(dst->dst, skb, local_rcv, false);          // 命中 -> 交给 should_deliver() 把关
} else {
    br_flood(br, vlan, skb, pkt_type, local_rcv, false);  // 未知单播 -> 泛洪
}`}
              </pre>
            </div>
          </div>

          <SourceLinkList items={SOURCE_LINKS.learn} />
        </div>
      )}

      {activeTab === 'forward' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
              <p className="font-mono text-rose-600 dark:text-rose-400">同口丢弃（含例外！）</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                为什么还有个 Hairpin（发卡）模式？
              </p>
              <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                正常情况下 <code className="font-mono text-[11px]">skb-&gt;dev != p-&gt;dev</code> 直接拦下（本题第 4 步 B→A）。但 Wi-Fi AP 或虚拟机直通里，有时需要把包原路“发卡式”弹回同一接口，才特设了 <code className="font-mono text-[11px]">BR_HAIRPIN_MODE_BIT</code> 例外开关。
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
              <p className="font-mono text-sky-700 dark:text-sky-400">泛洪不卡顿的秘密</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                skb_clone() 零拷贝共享载荷
              </p>
              <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                遇到广播或未知目的地址往 47 个端口泛洪时，内核不会把 1500B 数据复制 47 份，而是只克隆轻量的包头描述结构（<code className="font-mono text-[11px]">skb_clone</code>），共用同一块只读内存。
              </p>
            </div>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-[12px] leading-relaxed font-mono overflow-x-auto border border-slate-800">
{`/* 真实源码摘录：net/bridge/br_forward.c #L29 (Linux v6.12) */
static __always_inline bool should_deliver(const struct br_fwd_dst *fwd,
                                           const struct sk_buff *skb)
{
    const struct net_bridge_port *p = fwd->port;

    return (test_bit(BR_HAIRPIN_MODE_BIT, &p->flags) || skb->dev != p->dev) &&
           (br_mst_is_enabled(p) || p->state == BR_STATE_FORWARDING) &&
           should_deliver_vlan(fwd, skb) &&
           nbp_switchdev_allowed_egress(p, skb) &&
           !br_skb_isolated(p, skb);
}`}
          </pre>

          <SourceLinkList items={SOURCE_LINKS.forward} />
        </div>
      )}

      {activeTab === 'aging' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
              <p className="font-mono text-amber-700 dark:text-amber-400">自适应老化时间</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                为什么平时 300 秒，断线时却要变短？
              </p>
              <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                平时电脑很少搬家，FDB 保留 <strong>300s（5 分钟）</strong>减少无谓泛洪；一旦 STP 收到拓扑变更通知（<code className="font-mono text-[11px]">br-&gt;topology_change</code>），<code className="font-mono text-[11px]">hold_time()</code> 会立刻切到较短的 <code className="font-mono text-[11px]">forward_delay</code>（默认 15s），加快清理旧路径！
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
              <p className="font-mono text-rose-600 dark:text-rose-400">BPDU Guard 主动防御</p>
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                宿舍网口瞎插路由器会怎样？
              </p>
              <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                企业/校园网接入端口常开 <strong>BPDU Guard</strong>（<code className="font-mono text-[11px]">BR_BPDU_GUARD</code>）：只要收到本该由交换机发出的 STP 控制帧，立刻调用 <code className="font-mono text-[11px]">br_stp_disable_port(p)</code> 自动关掉该口，防止全网根桥被抢走。
              </p>
            </div>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 text-[12px] leading-relaxed font-mono overflow-x-auto border border-slate-800">
{`/* 对应 net/bridge/br_fdb.c -> hold_time() */
static inline unsigned long hold_time(const struct net_bridge *br)
{
    return br->topology_change ? br->forward_delay : br->ageing_time;
}`}
          </pre>

          <SourceLinkList items={SOURCE_LINKS.aging} />
        </div>
      )}

      {activeTab === 'ecosystem' && (
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            真实工业采用经典的<strong>「控制面 / 转发面分离」</strong>：用户在 OpenWrt 网页或终端改配置 → 控制面进程（<code className="font-mono text-[11px]">netifd / iproute2</code>）通过 <strong>Netlink (AF_BRIDGE)</strong> 通知内核 → 内核 <code className="font-mono text-[11px]">net/bridge/</code> 跑逻辑 → 若有硬件交换芯片，再经 <strong>DSA / switchdev</strong> 卸载到 ASIC 线速转发。
          </p>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
            {ECOSYSTEM_REPOS.map((repo) => (
              <div
                key={repo.name}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-1">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {repo.name}
                    </span>
                    <span className="font-mono text-[11px] text-sky-700 dark:text-sky-400">
                      {repo.role}
                    </span>
                  </div>
                  <p className="leading-relaxed text-slate-600 dark:text-slate-400">
                    {repo.idea}
                  </p>
                </div>

                <a
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-700 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 transition-colors w-fit"
                >
                  <span>{repo.path}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SourceLinkList({ items }: { items: SourceLink[] }) {
  return (
    <div className="space-y-2 pt-1">
      <p className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
        跳转阅读真实源码（新标签页打开）
      </p>
      <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl px-4">
        {items.map((item) => (
          <div
            key={item.label}
            className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
          >
            <div className="space-y-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <code className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {item.label}
                </code>
                <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                  {item.repoPath}
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.note}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={item.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md hover:border-slate-400 dark:hover:border-slate-500 transition-colors whitespace-nowrap"
              >
                <span>GitHub ({LINUX_COMMIT_SHORT})</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              {item.symbolUrl && (
                <a
                  href={item.symbolUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 rounded-md hover:bg-sky-100 dark:hover:bg-sky-900/40 transition-colors whitespace-nowrap"
                >
                  <span>定位函数行</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
