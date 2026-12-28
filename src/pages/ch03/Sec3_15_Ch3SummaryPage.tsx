import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Printer,
} from 'lucide-react';
import { AppRoute } from '../../data/assignments';
import { BridgeVlanLab } from '../../components/datalink/BridgeVlanLab';
import { MtuOriginCard } from '../../components/datalink/MtuOriginCard';
import { IndustrialBridgeVlanCard } from '../../components/datalink/IndustrialBridgeVlanCard';
import { GlossaryCard } from '../../components/GlossaryCard';
import { GLOSSARY_3_15 } from '../../data/glossary';
import { smoothScrollToElement } from '../../utils/smoothScroll';

type ModuleKey =
  | 'overview'
  | 'p2p'
  | 'csmacd'
  | 'bridge'
  | 'vlan'
  | 'reflection';

type DraftStyle = 'concise' | 'full' | 'engineering';

interface ChapterModule {
  id: Exclude<ModuleKey, 'reflection'>;
  index: string;
  name: string;
  en: string;
  coreIdea: string;
  examPoints: string;
  pitfall: string;
  jumpRoute?: AppRoute;
  jumpLabel?: string;
}

const CHAPTER_MODULES: ChapterModule[] = [
  {
    id: 'overview',
    index: '01',
    name: '功能与两大信道分类',
    en: 'Functions & Channel Types',
    coreIdea:
      '负责把物理层的 0/1 比特流组织成“帧”，实现相邻节点之间的无差错帧传递，并向上层网络层隐藏不同传输介质的差异。',
    examPoints:
      '按信道类型分为两类：① 点对点信道（一对一，如广域网 PPP）；② 广播信道（一对多共享介质，如局域网以太网，逻辑上进一步细分为 LLC 逻辑链路控制子层与 MAC 媒体接入控制子层）。',
    pitfall:
      '数据链路层只负责“相邻两跳（同一链路/局域网内）”的帧交付，跨网段寻路交给第 4 章网络层。',
    jumpRoute: AppRoute.CH03_3_8,
    jumpLabel: '回顾 3.8 局域网拓扑',
  },
  {
    id: 'p2p',
    index: '02',
    name: '点对点三大基本问题及解决',
    en: 'Framing · Transparency · CRC',
    coreIdea:
      '要让相邻节点准确收发每一帧，必须依次解决“划边界（封装成帧）→ 防转义误判（透明传输）→ 查误码（差错检测）”。',
    examPoints:
      '① 封装成帧：加首尾定界符（如 SOH/EOT、PPP 的 0x7E），受 MTU（以太网 1500B）约束；② 透明传输：字节填充（ESC / PPP 7D 5E）或零比特填充（HDLC 逢 5 个 1 插 0）；③ 差错检测：CRC 模 2 除法算 FCS 余数，余数为 0 收、非 0 丢。',
    pitfall:
      'CRC 只保证“无比特差错接收”，不等于可靠传输！帧丢失、重复、失序需配合序号、ACK 与重传（ARQ）。',
    jumpRoute: AppRoute.CH03_3_6,
    jumpLabel: '回顾 3.3 & 3.6 实验',
  },
  {
    id: 'csmacd',
    index: '03',
    name: 'CSMA/CD 协议与 MAC 帧',
    en: 'Contention · 2τ · Ethernet II',
    coreIdea:
      '在早期半双工共享总线以太网中，没有中心调度员，节点采用随机争用带宽策略：“先听后发、边发边听、冲突停发、随机重发”。',
    examPoints:
      '最坏发现碰撞时间为争用期 2τ（10Mbps 以太网为 51.2 μs）；由此推导出最小帧长 Lmin = 2τ × R = 64 字节（512 bit）；Ethernet II 帧总长 64~1518B（6B 目的 MAC + 6B 源 MAC + 2B 类型 + 46~1500B 数据 + 4B FCS），不含 8B 前导码。',
    pitfall:
      'MAC 地址是 48 位（前 6 位 Hex 为 OUI + 后 6 位厂商编号）；Wi-Fi 无线不能边发边听，用的是 CSMA/CA（碰撞避免）而非 CD。',
    jumpRoute: AppRoute.CH03_3_10,
    jumpLabel: '回顾 3.10 & 3.11 动画',
  },
  {
    id: 'bridge',
    index: '04',
    name: '透明网桥与二层交换机',
    en: 'Self-Learning Bridge & STP',
    coreIdea:
      '网桥工作在数据链路层，“透明”指局域网主机完全感觉不到它的存在，即插即用、无需人工配表，靠帧中的源 MAC 自学习建立转发表。',
    examPoints:
      '收到一帧做两步：① 登记「源 MAC → 入口端口」并刷新老化时间；② 查「目的 MAC」：查不到或广播则向其余端口洪泛，查到不同口则精准单播转发，查到同一入口则直接过滤丢弃。遇到物理环路时启用生成树协议 STP 逻辑阻塞冗余口防广播风暴。',
    pitfall:
      '透明网桥/交换机隔离冲突域，但默认不隔离广播域！同时注意区分：STP 防的是“物理环路引发的广播风暴”，VLAN 切的是“正常的广播域规模”。',
  },
  {
    id: 'vlan',
    index: '05',
    name: '虚拟局域网 VLAN 与 802.1Q',
    en: 'Broadcast Isolation & Tagging',
    coreIdea:
      'VLAN 不是一种新型物理网络，而是交换机提供的一种逻辑分组服务：把不同楼层、不同物理端口的主机按部门/功能划进各自独立的广播域。',
    examPoints:
      '优点：抑制广播风暴、提升部门安全隔离、人员工位调动只需改端口配置免重拉网线。跨交换机走 Trunk 干线时，按 IEEE 802.1Q 在源 MAC 后插入 4 字节标签（2B TPID 0x8100 + 2B TCI 含 12 位 VID，可用 1~4094），最大帧长变为 1522B 并重算 FCS。',
    pitfall:
      '不同 VLAN 之间在二层完全不通，哪怕插在同一台交换机上，跨 VLAN 通信也必须经过路由器或三层交换机转发！',
  },
];

const DRAFT_TOPICS: { id: ModuleKey; label: string }[] = [
  { id: 'overview', label: '功能与分类' },
  { id: 'p2p', label: '三大基本问题' },
  { id: 'csmacd', label: 'CSMA/CD 与 MAC' },
  { id: 'bridge', label: '透明网桥' },
  { id: 'vlan', label: '虚拟局域网 VLAN' },
  { id: 'reflection', label: '个人收获与前沿拓展' },
];

const DRAFT_PARAGRAPHS: Record<ModuleKey, Record<DraftStyle, string>> = {
  overview: {
    concise:
      '【功能与分类】数据链路层负责在相邻节点间把比特流组装成帧并可靠/无差错交付；按信道分为点对点信道（如 PPP）和广播信道（如局域网以太网，拆分为 LLC 与 MAC 子层）。',
    full:
      '一、数据链路层的功能与分类\n数据链路层承上启下，核心功能是将物理层传来的原始 0/1 比特流封装为有结构的“帧”，屏蔽底层介质差异，实现相邻节点之间的帧传输与链路管理。按传输信道特征可分为两类：一对一的点对点信道（常见于广域网专线与宽带拨号 PPP）以及一对多的广播信道（常见于局域网，为解决多机共享介质问题，数据链路层进一步划分为逻辑链路控制子层 LLC 与媒体接入控制子层 MAC）。',
    engineering:
      '一、从比特流到帧：链路层的功能边界与分类\n学习第三章后我深刻理解了分层设计的价值：物理层只管电平与光脉冲，而数据链路层负责把“散装比特”整理成“帧”，完成同一链路内的点到点交付。按介质形态分为点对点信道（PPP/HDLC）和广播信道（以太网/Wi-Fi，引入 MAC 子层解决共享接入），清晰划定了局域网内部的职责边界。',
  },
  p2p: {
    concise:
      '【点对点三大基本问题及解决】① 封装成帧（加首尾定界符如 SOH/EOT、PPP 0x7E，受 MTU 约束）；② 透明传输（字节填充 ESC/7D 5E 或零比特填充逢五插零）；③ 差错检测（CRC 模 2 除法生成 FCS，只检错丢弃，不等于可靠传输）。',
    full:
      '二、点对点信道的三大基本问题及解决方法\n1. 封装成帧：在网络层分组前后添加首部和尾部（定界符，如 ASCII 示意的 SOH/EOT 或 PPP 的 0x7E），明确帧的起止边界并遵循 MTU（如以太网 1500B）限制。\n2. 透明传输：为防止载荷数据里恰好出现与定界符相同的比特组合导致误截断，面向字节采用字节填充（如 PPP 将 0x7E 转为 7D 5E），面向比特采用零比特填充（如 HDLC 逢 5 个连续 1 插 1 个 0）。\n3. 差错检测：通过循环冗余检验（CRC）在帧尾附带余数 FCS，接收端重算余数为 0 则无比特差错接收，否则直接丢弃；需要明确区分“无比特差错接收”并不等于包含不丢包、不重复、不乱序的“可靠传输”。',
    engineering:
      '二、点对点三大基本问题的工程权衡\n封装成帧（0x7E / 前导码+SFD）、透明传输（字节填充 / 零比特填充 / 物理层线路编码）与差错检测（CRC-32）构成了链路层的三道防线。在真实工业协议中，这三项并非一成不变：有线以太网误码极低，只靠 CRC-32 丢弃错帧，将可靠重传交给上层 TCP 以换取极致转发速度；而干扰复杂的 Wi-Fi/5G 则在链路层叠加了 ACK 重传与前向纠错（FEC）。',
  },
  csmacd: {
    concise:
      '【CSMA/CD 与以太网】半双工共享总线采用随机争用机制（先听后发、边发边听、冲突停发、二进制指数退避）；争用期 2τ 决定 10M 以太网最小帧长 64B；48 位 MAC 地址全球唯一（前 6 位 OUI + 后 6 位厂商编号）。',
    full:
      '三、CSMA/CD 协议与以太网 MAC 帧\n在早期共享总线型以太网中，各站通过 CSMA/CD（载波监听多点接入/碰撞检测）争用信道：先听后发、边发边听、一旦检测到冲突立即发送人为干扰信号并按二进制指数退避算法等待重发。由于最坏情况下需经过一个往返传播时延（争用期 2τ）才能确认是否冲突，10Mbps 以太网由此规定了 64 字节（512 bit）的最小帧长。配合 48 位全球唯一 MAC 地址（24 位 OUI + 24 位厂商编号）和 64~1518B 的 Ethernet II 帧结构，奠定了经典局域网的通信基石。',
    engineering:
      '三、CSMA/CD 的历史智慧与全双工演进\nCSMA/CD 用极简的分布式“先听后发 + 2τ 最小帧长 64B + 指数退避”解决了早期同轴总线和 Hub 时代的并发冲突问题。虽然如今高速以太网（1G/10G/100G/400G）早已进入全双工点对点交换时代、有线侧不再发生碰撞，但 64~1518B 的 Ethernet II 帧格式和 48 位 MAC 寻址依然被完整保留，体现了网络协议强大的向后兼容性。',
  },
  bridge: {
    concise:
      '【透明网桥】二层即插即用设备，依据源 MAC 自学习转发表，查目的 MAC 执行“未知/广播洪泛、已知异口转发、同口丢弃”，隔离冲突域并借 STP 生成树防止环路广播风暴。',
    full:
      '四、透明网桥（及二层交换机）\n透明网桥工作在数据链路层，对主机完全透明（即插即用）。其核心机制是“逆向自学习 + 查表转发”：每收到一帧，先登记「源 MAC → 入口端口」并更新老化时间；再查目的 MAC，若命中不同端口则精准单播转发，若与入口同端口则过滤丢弃，若表项未知或为广播帧则向其余端口洪泛。网桥与现代多端口交换机有效隔离了冲突域、显著提升总带宽；同时借助生成树协议（STP）逻辑阻塞物理环路，避免帧无限兜圈引发网络瘫痪。',
    engineering:
      '四、透明网桥到现代高速交换机\n透明网桥“按源 MAC 自学习、按目的 MAC 硬件查表”的思想，直接演化为今天机房无处不在的多端口二层交换机——把共享冲突域切分到每个端口独享带宽。同时 STP 生成树教会我们“冗余高可用”与“二层防环”之间的博弈，这也是后续理解数据中心 Leaf-Spine 架构与 EVPN 多活转发的重要起点。',
  },
  vlan: {
    concise:
      '【虚拟局域网 VLAN】在物理交换机上按逻辑划分广播域（抑制广播风暴、安全隔离、灵活运维）；跨交换机走 Trunk 干线时插入 4 字节 IEEE 802.1Q 标签（TPID 0x8100 + 12 位 VID，最大支持 4094 个）。',
    full:
      '五、虚拟局域网（VLAN）\n虽然交换机隔离了冲突域，但默认所有端口仍处在同一广播域，主机一多极易产生 ARP 广播风暴与安全越权。VLAN 打破物理位置束缚，按部门或业务在逻辑上隔离广播域。跨交换机互通时通过 Trunk 干线遵循 IEEE 802.1Q 标准，在标准以太网帧的源 MAC 与类型字段之间插入 4 字节标签（含固定 TPID 0x8100 与 12 位 VID，最多支持 4094 个 VLAN），使最大帧长增至 1522B 并重算 FCS；不同 VLAN 之间必须经三层路由设备才能通信。',
    engineering:
      '五、虚拟局域网 VLAN 与“逻辑解耦物理”的思想\nVLAN 让我第一次直观感受到“软件逻辑定义网络边界”的威力：同一台交换机上的财务部与研发部互不可见，跨楼层同部门却能靠 Trunk 干线上的 4 字节 802.1Q 标签无缝同域，既堵住了广播风暴，又极大降低了运维改线成本。',
  },
  reflection: {
    concise:
      '【个人收获与展望】本章最核心的收获是看懂了“冲突域（交换机隔离）vs 广播域（VLAN/路由器隔离）”以及协议演进中的取舍逻辑。展望未来：云数据中心已从传统 4094 个 VLAN 演进至 VXLAN（1600 万逻辑网段）与 SDN 集中编排，同时期待第 4 章网络层揭示跨局域网的 IP 路由奥秘。',
    full:
      '六、个人收获、观点与展望拓展\n1. 个人收获与核心观点：学完第三章，我不再把协议当成孤立名词去死记硬背，而是理清了一条清晰的工程演进主线——“先让一条线传对帧（成帧/透明/CRC）→ 再让多台机共享线不打架（CSMA/CD）→ 再用网桥切碎冲突域（自学习+STP）→ 最后用 VLAN 切碎广播域（802.1Q）”。每项新技术的出现，本质都是在解决上一代架构的瓶颈。\n2. 适当展望与拓展：面向云计算、AI 算力集群与万物互联时代，传统二层技术仍在持续进化：例如 400G/800G 高速以太网支撑大模型训练互联；VXLAN 通过二层帧封装进 UDP 突破了 4094 个 VLAN 的租户上限；SDN 将控制面与转发面解耦实现自动化运维；无线侧 Wi-Fi 7 则引入多链路聚合（MLO）提升抗干扰能力。下一章进入网络层后，我将把局域网内的 MAC 寻址与跨网段的 IP 路由、ARP 协议衔接起来，建立完整的网络通信全局观。',
    engineering:
      '六、个人观点与前沿技术展望\n1. 我的核心体会：第三章其实是一部微缩的“网络去中心化与规模化演进史”——物理层的比特被链路层赋予了边界、纠错、寻址与隔离能力，而“Hub 不隔离 → 交换机隔冲突域 → VLAN 隔广播域”则清晰揭示了局部扩展的极限。\n2. 前沿拓展方向：\n  • 超高速以太网与 RDMA（RoCEv2）：AI 集群需要 400G/800G 低时延无损以太网，推动 PFC 优先级流控与 ECN 拥塞控制落地；\n  • 云原生大二层（VXLAN + EVPN）：单数据中心动辄数万租户，传统 12 位 VID（4094 上限）早已捉襟见肘，工业界通过 24 位 VNI 的 VXLAN 叠加网络实现约 1600 万级隔离，并借 Leaf-Spine 多路径取代 STP 浪费带宽的阻塞模式；\n  • 零信任园区与 Wi-Fi 7：结合 802.1X 准入认证动态下发 VLAN，防止私接网线越权。接下来学习第 4 章网络层时，正好顺着“为什么二层不能把全世界连成一张大网”的问题，深入理解 IP 分层寻址与路由转发。',
  },
};

const DOMAIN_MATRIX = [
  {
    device: '中继器 / 集线器（Hub）',
    layer: 'L1 物理层',
    collision: '不隔离（所有口共用 1 个冲突域）',
    broadcast: '不隔离（1 个广播域）',
    note: '纯电信号放大广播，现代机房已淘汰',
  },
  {
    device: '透明网桥 / 普通二层交换机',
    layer: 'L2 数据链路层',
    collision: '隔离（每个端口是独立冲突域）',
    broadcast: '不隔离（默认仍属 1 个广播域）',
    note: '按 MAC 自学习转发，全双工彻底告别碰撞',
  },
  {
    device: '划分 VLAN 的交换机（802.1Q）',
    layer: 'L2 数据链路层',
    collision: '隔离（每端口独立）',
    broadcast: '隔离（每个 VLAN 独立广播域）',
    note: '抑制广播风暴，不同 VLAN 互通需找三层',
  },
  {
    device: '路由器 / 三层交换机',
    layer: 'L3 网络层（第 4 章）',
    collision: '隔离',
    broadcast: '隔离（每个接口独立广播域）',
    note: '默认不转发二层广播，按 IP 路由表跨网段转发',
  },
];

interface Sec3_15_Ch3SummaryPageProps {
  onBackToHub: () => void;
  onNavigate?: (route: AppRoute) => void;
}

export function Sec3_15_Ch3SummaryPage({
  onBackToHub,
  onNavigate,
}: Sec3_15_Ch3SummaryPageProps) {
  const [showAnalogy, setShowAnalogy] = useState(false);
  const [activeModule, setActiveModule] = useState<Exclude<ModuleKey, 'reflection'>>('overview');
  const [selectedDraftTopics, setSelectedDraftTopics] = useState<ModuleKey[]>([
    'overview',
    'p2p',
    'csmacd',
    'bridge',
    'vlan',
    'reflection',
  ]);
  const [draftStyle, setDraftStyle] = useState<DraftStyle>('full');
  const [copied, setCopied] = useState(false);

  const curModule = CHAPTER_MODULES.find((m) => m.id === activeModule)!;

  const toggleDraftTopic = (id: ModuleKey) => {
    setSelectedDraftTopics((prev) => {
      if (prev.includes(id)) {
        return prev.length === 1 ? prev : prev.filter((item) => item !== id);
      }
      return [...prev, id];
    });
  };

  const generatedDraft = useMemo(() => {
    const ordered = DRAFT_TOPICS.filter((t) => selectedDraftTopics.includes(t.id));
    const header =
      draftStyle === 'concise'
        ? '【第三章数据链路层 · 总结、收获与拓展（精简版）】'
        : draftStyle === 'full'
          ? '【第三章数据链路层内容总结、个人收获与拓展】'
          : '【从教材原理到现代云网：第三章数据链路层总结与思考】';

    const body = ordered.map((t) => DRAFT_PARAGRAPHS[t.id][draftStyle]).join('\n\n');
    return `${header}\n\n${body}`;
  }, [selectedDraftTopics, draftStyle]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedDraft);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = generatedDraft;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) smoothScrollToElement(el, 84);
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
          <span className="font-mono text-slate-700 dark:text-slate-300">3.15 第六次练兵</span>
          <span aria-hidden="true">·</span>
          <span>讨论题：第三章内容的总结、收获与拓展</span>
        </div>

        <h1
          className="text-3xl sm:text-[2.1rem] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight"
          style={{ textWrap: 'balance' }}
        >
          第三章数据链路层：总结、收获与拓展
        </h1>

        <p className="max-w-3xl text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
          作为第 3 章收官大讨论，这一节把整章串联成一条演进主线：
          <strong>功能分类 → 三大基本问题 → CSMA/CD 与 MAC 帧 → 透明网桥自学习 → 虚拟局域网 VLAN</strong>。
          页面补齐了<strong>透明网桥</strong>与 <strong>VLAN（802.1Q）</strong>交互实验台，并提供可自由定制字数与视角的第六次练兵高分回帖生成器。
        </p>

        {/* Prompt Reference Box */}
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          <span className="font-mono font-semibold text-sky-700 dark:text-sky-400 mr-2">
            讨论题要求
          </span>
          基于第三章数据链路层的基础知识，对于<strong>链路层的功能、分类</strong>、
          <strong>点对点信道的三大基本问题及解决</strong>、<strong>CSMA/CD 协议</strong>、
          <strong>虚拟局域网</strong>、<strong>透明网桥</strong>等内容进行总结，并阐述
          <strong>个人收获与观点</strong>，对内容进行适当<strong>展望与拓展</strong>。
        </div>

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
            <span>纯小白用「园区快递分拣站」20 秒串通整个第 3 章</span>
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
                <p className="font-mono text-xs text-sky-700 dark:text-sky-400">
                  ① 点对点三大问题 ≈ 封箱寄件
                </p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  装盒 + 防假标签 + 防伪码
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  先把散货装箱定边界（封装成帧），箱里碰巧有标签图案就贴转义符（透明传输），最后贴 CRC 防伪码查破损（差错检测）。
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
                  ② CSMA/CD & 网桥 ≈ 扩建分拣站
                </p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  从抢话筒到按门牌直投
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  早年全楼共用一个大喇叭（总线 CSMA/CD），谁抢到谁说；后来装了智能分拣台（透明网桥/交换机），偷偷记下每个人坐哪扇门，以后私聊直投不吵别人！
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-mono text-xs text-amber-700 dark:text-amber-400">
                  ③ VLAN ≈ 部门专属工作群
                </p>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  跨楼层同群，同屋也能隔离
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  虽然私聊不吵了，但一发“@所有人”广播全楼还会炸锅。建个财务群（VLAN 10）和研发群（VLAN 20），跨楼层传件贴 4B 群标签（802.1Q），互不打扰！
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Block 01: Full-Chapter Map + Bridge/VLAN Lab + Discussion Draft Builder */}
      <section id="exam" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">
              01 · 全章五大核心模块 + 网桥/VLAN 实验 + 高分回帖生成
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想应试看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            先点通五大考点，再玩透网桥与 VLAN 实验，最后一键生成讨论帖
          </p>
        </div>

        {/* Interactive 5-Module Knowledge Map */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-3 sm:gap-6">
            {CHAPTER_MODULES.map((m) => {
              const active = m.id === activeModule;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveModule(m.id)}
                  className={`py-3.5 text-left border-b-2 transition-colors whitespace-nowrap ${
                    active
                      ? 'border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <div className="text-xs sm:text-sm font-semibold">
                    {m.index} {m.name}
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 mt-0.5">{m.en}</div>
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-sm">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl space-y-1.5">
                <p className="font-mono text-xs text-sky-700 dark:text-sky-400">① 核心定位</p>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {curModule.coreIdea}
                </p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl space-y-1.5">
                <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
                  ② 应试必背采分点
                </p>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {curModule.examPoints}
                </p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl space-y-1.5">
                <p className="font-mono text-xs text-rose-600 dark:text-rose-400">③ 易错避坑提醒</p>
                <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {curModule.pitfall}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-4">
              {curModule.id === 'p2p' && (
                <button
                  type="button"
                  onClick={() => scrollTo('mtu-origin')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-300"
                >
                  <span>好奇 MTU 1500B 怎么来的？点此看工程拆解</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              {(curModule.id === 'bridge' || curModule.id === 'vlan') && (
                <button
                  type="button"
                  onClick={() => scrollTo('industrial-bridge-vlan')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-300"
                >
                  <span>看现实里的路由器 / 交换机 / Linux 怎么实现</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
              {onNavigate && curModule.jumpRoute && curModule.jumpLabel && (
                <button
                  type="button"
                  onClick={() => onNavigate(curModule.jumpRoute!)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 dark:text-sky-400 hover:text-sky-900 dark:hover:text-sky-300"
                >
                  <span>{curModule.jumpLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Interactive Lab: Transparent Bridge & VLAN 802.1Q */}
        <BridgeVlanLab />

        {/* Discussion Post Draft Generator */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-xs text-slate-400">第六次练兵 · 讨论回帖生成器</p>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                自由勾选模块并切换风格，一键复制完整高分回帖
              </h3>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-white transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? '已复制回帖' : '一键复制回帖草稿'}</span>
            </button>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">包含板块：</span>
              {DRAFT_TOPICS.map((t) => {
                const checked = selectedDraftTopics.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleDraftTopic(t.id)}
                    aria-pressed={checked}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      checked
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {checked ? '✓ ' : ''}
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex p-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs self-start lg:self-auto shrink-0">
              {(
                [
                  { id: 'concise', label: '精简提纲版' },
                  { id: 'full', label: '完整高分版' },
                  { id: 'engineering', label: '工程拓展版' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setDraftStyle(s.id)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                    draftStyle === s.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line max-h-[420px] overflow-y-auto">
            {generatedDraft}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 font-mono tabular-nums">
            <span>已选 {selectedDraftTopics.length} / 6 个题目要求板块</span>
            <span>约 {generatedDraft.replace(/\s+/g, '').length} 字 · 建议微调成个人口吻后提交</span>
          </div>
        </div>
      </section>

      {/* Block 02: Real Industrial Evolution & Domain Isolation Reference */}
      <section id="industry" className="scroll-mt-24 space-y-6 no-print">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div>
            <p className="font-mono text-xs text-slate-400">
              02 · 从 3.14 高速以太网到现代云数据中心二层架构
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              想学真实工业看这里
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            把“展望与拓展”写到点子上，区分教材经典模型与现代数据中心落地
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-sky-700 dark:text-sky-400">
              3.14 高速以太网演进
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              400G / 800G 全双工：告别 CSMA/CD
            </p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              从 10M 半双工同轴缆演进到 1G/10G/100G/400G/800G 光纤全双工交换，有线链路收发走独立通道、彻底不再碰撞，<strong>CSMA/CD 退出历史舞台</strong>，但依然向下兼容 Ethernet II 帧格式与 48 位 MAC 地址。AI 算力集群则叠加 PFC / ECN 构建无损以太网跑 RDMA（RoCEv2）。
            </p>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
              突破 4094 个 VLAN 上限
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              VXLAN + Leaf-Spine 取代传统 STP
            </p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              大型公有云动辄数万租户，传统 12 位 VID（4094 上限）不够分，而且 STP 为防环会把一半冗余带宽白白阻塞。现代机房普遍采用 <strong>VXLAN</strong>（24 位 VNI 支持约 <strong>1600 万</strong>个虚拟网段，把二层帧封装进 UDP）+ <strong>叶脊架构（Leaf-Spine）</strong>+ <strong>EVPN</strong>，让所有冗余链路同时跑满流量。
            </p>
          </div>

          <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <p className="font-mono text-xs text-amber-700 dark:text-amber-400">
              校园/企业网与无线演进
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              802.1X 动态 VLAN 与 Wi-Fi 7
            </p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              真实校园/企业网不再只是把某个网口写死成固定 VLAN，而是配合 <strong>IEEE 802.1X</strong> 认证：教职工账号一登录自动分配到教工 VLAN，访客自动丢进访客隔离区。无线侧 <strong>Wi-Fi 6/7（802.11ax/be）</strong>则在 CSMA/CA 基础上引入 OFDMA 与多链路聚合（MLO），显著降低高密度场景时延。
            </p>
          </div>
        </div>

        {/* Interactive MTU 1500B Historical Origin & Efficiency Card */}
        <MtuOriginCard />

        {/* Real-World Transparent Bridge & VLAN (Home Router, Switch/AP, Linux Virtual Networking) */}
        <IndustrialBridgeVlanCard />

        {/* Dedicated Concept Explainer: Broadcast Storm */}
        <div
          id="broadcast-storm"
          className="scroll-mt-24 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="font-mono text-xs text-rose-600 dark:text-rose-400">
                高频名词排雷 · 别和普通 ARP 广播搞混
              </p>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                广播风暴（Broadcast Storm）到底是什么？
              </h3>
            </div>
            <button
              type="button"
              onClick={() => scrollTo('exam')}
              className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
            >
              回到上方实验①「双线环路(风暴)」看动画 →
            </button>
          </div>

          <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            <strong>一句话定义：</strong>广播帧（如 <span className="font-mono">FF:FF:FF:FF:FF:FF</span> 的 ARP 请求）或未知单播帧在网络里<strong>失控地无限复制、反复兜圈</strong>，瞬间吃满所有带宽和交换机/路由器 CPU，导致正常网页完全打不开、设备集体断网。
          </p>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                ① 最凶猛元凶：二层物理环路
              </p>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                比如两台交换机插了两根网线，或把一根网线两头插回同一台 OpenWrt 的 LAN 口。<strong>以太网帧没有 IP 层的 TTL（生存时间）字段</strong>，广播帧永远不会自动过期，几毫秒就能把千兆网跑爆！
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                ② 常见慢性病：广播域太大 / 故障设备
              </p>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                就算没接错环路，几千台电脑全塞在一个大局域网里，光 ARP 和设备发现广播就会占满带宽；或者某张坏掉的网卡、中毒主机、异常 Docker 容器每秒疯狂发广播包。
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                ③ 怎么治？（考试常考区分！）
              </p>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                • <strong>STP 生成树协议</strong>：治<strong>二层环路</strong>（逻辑断开冗余网线）；<br />
                • <strong>VLAN / 路由器</strong>：缩小<strong>广播域范围</strong>（把大群拆小群）；<br />
                • <strong>交换机风暴抑制</strong>：按比例直接限速丢弃过量广播。
              </p>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            <strong>生活症状对照：</strong>如果你哪天在宿舍/公司插了根网线，突然发现<strong>所有交换机指示灯疯狂齐闪、Ping 网关丢包 90%、路由器管理页面卡死，一拔掉刚插的那根线立刻恢复</strong>——恭喜，你亲眼撞见二层环路引发的广播风暴了。
          </p>
        </div>

        {/* High-Frequency Exam & Engineering Matrix: Collision vs Broadcast Domains */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                全章最高频对比：各层网络设备到底隔离什么域？
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                期末选择/判断必考，也是把第 2 章（物理层）、第 3 章（链路层）与第 4 章（网络层）串起来的关键桥梁。
              </p>
            </div>
            <span className="font-mono text-[11px] text-slate-400">Collision vs Broadcast Domain</span>
          </div>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl px-4">
            <table className="w-full min-w-[640px] text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-3">网络设备</th>
                  <th className="py-2.5 px-3">工作层次</th>
                  <th className="py-2.5 px-3">冲突域</th>
                  <th className="py-2.5 px-3">广播域</th>
                  <th className="py-2.5 pl-3">一句话定位</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {DOMAIN_MATRIX.map((row) => (
                  <tr key={row.device}>
                    <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.device}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-sky-700 dark:text-sky-400 whitespace-nowrap">
                      {row.layer}
                    </td>
                    <td className="py-2.5 px-3">{row.collision}</td>
                    <td className="py-2.5 px-3">{row.broadcast}</td>
                    <td className="py-2.5 pl-3 text-slate-500 dark:text-slate-400">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Block 03: Summary Matrix + Glossary + Printable Handwritten Copy Note */}
      <section id="notes" className="scroll-mt-24 space-y-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 flex items-end justify-between gap-4 no-print">
          <div>
            <p className="font-mono text-xs text-slate-400">03 · 全章横向对照表与期末手抄稿</p>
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
          <table className="w-full min-w-[700px] text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3.5 pr-4">第 3 章核心模块</th>
                <th className="py-3.5 px-4">生活比喻</th>
                <th className="py-3.5 px-4">应试教材口径</th>
                <th className="py-3.5 pl-4">真实工业实现</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  点对点三大问题
                </td>
                <td className="py-3.5 px-4">装箱定界 + 转义 + 防伪码</td>
                <td className="py-3.5 px-4">封装成帧、透明传输、CRC 差错检测</td>
                <td className="py-3.5 pl-4">PPP (0x7E / 7D 5E)、HDLC 零比特填充、Wi-Fi 叠加 ARQ</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  CSMA/CD 与 MAC 帧
                </td>
                <td className="py-3.5 px-4">抢话筒先听后说 + 身份证面单</td>
                <td className="py-3.5 px-4 font-mono text-xs">2τ 争用期、64~1518B、48 位 MAC</td>
                <td className="py-3.5 pl-4">全双工高速光纤放弃 CSMA/CD，保留 Ethernet II 帧</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  透明网桥 / 交换机
                </td>
                <td className="py-3.5 px-4">自动记门牌的智能分拣台</td>
                <td className="py-3.5 px-4">源 MAC 自学习、查表转发/洪泛/丢弃、STP</td>
                <td className="py-3.5 pl-4">ASIC 线速转发芯片；数据中心用 Leaf-Spine + EVPN</td>
              </tr>
              <tr>
                <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  虚拟局域网 VLAN
                </td>
                <td className="py-3.5 px-4">跨楼层的部门专属工作群</td>
                <td className="py-3.5 px-4 font-mono text-xs">隔离广播域、802.1Q 4B Tag (≤4094)</td>
                <td className="py-3.5 pl-4">园区 802.1X 动态下发；云机房 VXLAN 支持 1600 万网段</td>
              </tr>
            </tbody>
          </table>
        </div>

        <GlossaryCard terms={GLOSSARY_3_15} />

        {/* Printable Handwritten-style Copy Note */}
        <article className="notebook-paper border border-slate-300/90 dark:border-slate-700 rounded-xl px-6 sm:px-8 py-7 text-slate-800 dark:text-slate-200 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-300/80 dark:border-slate-700 pb-2">
            <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              第 3 章 · 数据链路层全章速览手抄笔记（3.15）
            </h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              主线：成帧检错 → 争用抢线 → 网桥切冲突 → VLAN 切广播
            </span>
          </div>

          <div className="space-y-3 text-[15px] leading-[32px]">
            <p>
              <strong>① 功能与分类：</strong>把物理层 0/1 比特流组织成<strong>帧</strong>，实现相邻节点交付。分两类：<strong>点对点信道</strong>（PPP）与<strong>广播信道</strong>（局域网，拆成 LLC + MAC 子层）。
            </p>
            <p>
              <strong>② 三大基本问题及解决：</strong>
              <strong>封装成帧</strong>（定界符 + MTU 1500B，源自 1980 年 2KB 缓存/公平性/效率权衡）→ <strong>透明传输</strong>（字节填充 ESC / 零比特填充逢 5 插 0）→ <strong>差错检测</strong>（CRC 模 2 除算 FCS；<strong>只保无比特差错，不保可靠传输</strong>）。
            </p>
            <p>
              <strong>③ CSMA/CD 与 MAC 帧：</strong>先听后发、边发边听、冲突停发、二进制指数退避。争用期 <span className="font-mono font-semibold">2τ</span> 决定最小帧长 <span className="font-mono font-semibold">64B</span>；Ethernet II 帧 <span className="font-mono">64~1518B</span>（不含 8B 前导码）；MAC 地址 <span className="font-mono font-semibold">48 bit</span>（前 6 Hex OUI + 后 6 Hex 厂商编号）。
            </p>
            <p>
              <strong>④ 透明网桥 / 交换机：</strong>即插即用（透明），收帧必做两步：按<strong>源 MAC</strong> 自学习端口 + 按<strong>目的 MAC</strong> 查表（未知/广播→洪泛，异口→单播转发，同口→过滤丢弃）；用 <strong>STP 生成树</strong>防物理环路。
            </p>
            <p>
              <strong>⑤ 虚拟局域网 VLAN：</strong>按逻辑隔离<strong>广播域</strong>（不是新型物理网）。跨交换机 Trunk 干线按 <strong>IEEE 802.1Q</strong> 插入 <strong>4B 标签</strong>（<span className="font-mono">0x8100</span> + 12 位 VID，最多 <strong>4094</strong> 个，最大帧长增至 <span className="font-mono">1522B</span>）。
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 pt-1">
              终极口诀：<strong>Hub 两不隔，交换隔冲突，VLAN/路由全隔离</strong>。拓展延伸：400G/800G 全双工以太网、VXLAN（1600 万网段）与 SDN。下一章 <strong>第 4 章 · 网络层</strong>：从局域网 MAC 迈向跨网段 IP 寻址与路由！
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
              <span>回到上一节：3.11 以太网的 MAC 帧</span>
            </button>
            <button
              type="button"
              onClick={onBackToHub}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-white transition-colors"
            >
              <span>返回总目录查看全部章节</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
