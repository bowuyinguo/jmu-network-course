export enum MultiplexingId {
  FDM = 'fdm',
  TDM = 'tdm',
  WDM = 'wdm',
  CDM = 'cdm',
}

export interface ChannelMeta {
  id: 'A' | 'B' | 'C' | 'D';
  label: string;
  shortLabel: string;
  color: string;
  softBg: string;
}

export const CHANNELS: ChannelMeta[] = [
  { id: 'A', label: '用户 A', shortLabel: 'A', color: '#0284c7', softBg: '#e0f2fe' },
  { id: 'B', label: '用户 B', shortLabel: 'B', color: '#d97706', softBg: '#fef3c7' },
  { id: 'C', label: '用户 C', shortLabel: 'C', color: '#059669', softBg: '#d1fae5' },
  { id: 'D', label: '用户 D', shortLabel: 'D', color: '#e11d48', softBg: '#ffe4e6' },
];

export interface MultiplexingInfo {
  id: MultiplexingId;
  number: string;
  shortName: string;
  name: string;
  englishName: string;
  dimension: string;
  analogyTitle: string;
  analogyText: string;
  oneLiner: string;
  steps: { title: string; detail: string }[];
  pros: string[];
  cons: string[];
  scenarios: string[];
  medium: string;
  efficiency: string;
  antiInterference: string;
}

export const MULTIPLEXING_LIST: MultiplexingInfo[] = [
  {
    id: MultiplexingId.FDM,
    number: '01',
    shortName: 'FDM 频分',
    name: '频分复用',
    englishName: 'Frequency Division Multiplexing',
    dimension: '频率',
    analogyTitle: '多车道高速公路',
    analogyText:
      '把一条公路纵向划成几条互不交叉的车道，每辆车（用户信号）始终在自己的车道里同时向前开，中间画上隔离带（保护频带）防止擦碰。',
    oneLiner: '按频率划分互不重叠的子信道，所有用户同时占用各自频段持续发送。',
    steps: [
      { title: '载波调制', detail: '用不同频率的载波把各路原始信号搬移到各自独立的频段上。' },
      { title: '叠加与隔离', detail: '在共享信道中同时传输叠加信号，频段之间留出保护频带防止串扰。' },
      { title: '带通滤波分用', detail: '接收端用不同通带的滤波器精准挑出目标频段并解调还原。' },
    ],
    pros: ['所有用户实时并行传输，几乎没有等待时延', '原理直观，模拟通信系统实现成熟'],
    cons: ['保护频带浪费了一部分宝贵频率资源', '信道总带宽固定，用户数增加后单路带宽变窄'],
    scenarios: ['调频/调幅广播电台（FM 88–108 MHz）', '有线电视同轴电缆多频道传输', 'ADSL 宽带与 4G/5G 中的 OFDMA（正交频分）'],
    medium: '无线电波、同轴电缆、双绞线',
    efficiency: '中等（受保护频带损耗）',
    antiInterference: '频带越宽、隔离越大越稳',
  },
  {
    id: MultiplexingId.TDM,
    number: '02',
    shortName: 'TDM 时分',
    name: '时分复用',
    englishName: 'Time Division Multiplexing',
    dimension: '时间',
    analogyTitle: '单窗口轮流叫号',
    analogyText:
      '所有人都共享同一条宽车道，但按时间片轮流发车：同步 TDM 是哪怕没人排到也空着发一趟；统计 TDM 是谁有包裹谁就立刻上车并贴好姓名标签。',
    oneLiner: '把时间切成固定帧与时隙，各用户轮流独占整个信道带宽发送数据。',
    steps: [
      { title: '时间分片', detail: '将信道传输时间划分为等长的 TDM 帧，每帧再分成若干时隙。' },
      { title: '轮询或动态分配', detail: '同步 TDM 固定按顺序填入；统计 TDM 按需动态填满并附带用户标识。' },
      { title: '同步拆帧还原', detail: '接收端依据时钟同步（或读取地址标签）将各时隙数据分发给对应用户。' },
    ],
    pros: ['无需保护频带，数字电路集成度高、抗噪声强', '统计 TDM 可按突发流量动态调度，显著提升利用率'],
    cons: ['同步 TDM 在用户空闲时时隙白白浪费', '收发两端必须保持严格的时间同步'],
    scenarios: ['传统数字电话网（PCM / E1、T1 干线）', 'GSM 2G 蜂窝通信', '现代局域网/路由器队列中的统计复用思想'],
    medium: '数字双绞线、光纤、无线数字信道',
    efficiency: '同步低 / 统计高（动态填充）',
    antiInterference: '强（数字信号易再生）',
  },
  {
    id: MultiplexingId.WDM,
    number: '03',
    shortName: 'WDM 波分',
    name: '波分复用',
    englishName: 'Wavelength Division Multiplexing',
    dimension: '光波长',
    analogyTitle: '三棱镜合光与分光',
    analogyText:
      '不同颜色（波长）的光束射入三棱镜后合为一束白光沿光纤飞奔，在光纤里彼此透明穿过、互不打架；到终点再经过三棱镜拆回各自原本的颜色。',
    oneLiner: '本质是光频段的频分复用，让多束不同波长的激光在同一根光纤内并行传输。',
    steps: [
      { title: '多波长激光发射', detail: '每个通道使用不同中心波长（如 1530 / 1540 / 1550 / 1560 nm）的光发射机。' },
      { title: '光复用器合波', detail: '通过合波器（类似光学棱镜/AWG）把多束光耦合进同一根单模光纤。' },
      { title: '光分用器解波', detail: '接收端利用分波器按波长把复合光重新拆开，送入各自光电探测器。' },
    ],
    pros: ['单根光纤容量成数十甚至上百倍提升，节省铺缆成本', '各光波信道彼此透明，可独立承载不同速率与协议'],
    cons: ['密集波分（DWDM）对激光器波长稳定性和色散补偿要求高', '核心光器件与中继放大器（EDFA）成本较高'],
    scenarios: ['跨洋海底光缆与国家级骨干网', '数据中心互联（DCI）超大容量专线', '运营商 FTTH 光纤入户（上下行双波长）'],
    medium: '单模光纤',
    efficiency: '极高（DWDM 可达百路以上）',
    antiInterference: '极强（光纤天然防电磁干扰）',
  },
  {
    id: MultiplexingId.CDM,
    number: '04',
    shortName: 'CDM 码分',
    name: '码分复用',
    englishName: 'Code Division Multiplexing',
    dimension: '正交码片',
    analogyTitle: '同屋多语同时交谈',
    analogyText:
      '所有人在同一个房间里同时开口（同时间、同频率），但每对同伴都使用完全正交的“暗号语言”；只要用自己的暗号去匹配，别人的声音就会自动抵消成零。',
    oneLiner: '各用户同时占用全部时间与频带，靠彼此正交的唯一码片序列区分与还原信号。',
    steps: [
      { title: '码片扩频编码', detail: '发送 1 时输出本站码片序列，发送 0 时输出反码，静默时输出全 0。' },
      { title: '信道线性叠加', detail: '多个站点在同一时刻、同一频率发送，空气中的信号是各路码片的逐位相加。' },
      { title: '规格化内积解调', detail: '接收端将叠加向量与目标站码片做内积并除以码长：他站正交归零，本站精准恢复。' },
    ],
    pros: ['抗干扰、抗多径衰落与保密能力极强', '无需复杂的频率规划或严格时隙避让，软容量灵活'],
    cons: ['带宽被码片扩展了 m 倍（扩频开销）', '需要精细的功率控制，否则会出现“远近效应”'],
    scenarios: ['3G 移动通信（CDMA2000、WCDMA、TD-SCDMA）', 'GPS / 北斗卫星导航定位信号', '军用抗干扰扩频无线通信'],
    medium: '无线自由空间、卫星信道',
    efficiency: '灵活（软容量，受噪声底限制）',
    antiInterference: '极强（正交扩频抗噪）',
  },
];

export const CDMA_STATIONS: {
  id: 'A' | 'B' | 'C';
  name: string;
  code: readonly [number, number, number, number];
  color: string;
  softBg: string;
}[] = [
  { id: 'A', name: '站 A', code: [1, 1, 1, 1], color: '#0284c7', softBg: '#e0f2fe' },
  { id: 'B', name: '站 B', code: [1, -1, 1, -1], color: '#d97706', softBg: '#fef3c7' },
  { id: 'C', name: '站 C', code: [1, 1, -1, -1], color: '#059669', softBg: '#d1fae5' },
];

export function formatChipVector(vec: readonly number[]): string {
  return `[${vec.map((v) => (v > 0 ? `+${v}` : `${v}`)).join(', ')}]`;
}

export function buildAssignmentDraft(selectedIds: MultiplexingId[]): string {
  const chosen = MULTIPLEXING_LIST.filter((item) => selectedIds.includes(item.id));
  if (chosen.length === 0) {
    return '请先至少勾选一种想要写入发言稿的复用技术。';
  }

  const intro =
    chosen.length === 4
      ? '在计算机网络和通信系统中，信道复用技术的核心目标很直接：让多个用户共享同一条物理信道，在保证信号不互相干扰的前提下提高带宽利用率。结合自己的理解，我从“划分维度—工作原理—典型场景”梳理了四种最常见的复用技术：'
      : `在学习信道复用技术时，我认为核心思路是通过不同维度对共享信道进行正交划分，让多路信号“共行而不相撞”。这里重点谈谈我对${chosen.map((c) => `${c.name}（${c.id.toUpperCase()}）`).join('、')}的理解：`;

  const body = chosen
    .map((item, idx) => {
      return `${idx + 1}. ${item.name}（${item.id.toUpperCase()}，按${item.dimension}划分）\n可以把它类比为“${item.analogyTitle}”。工作原理上，${item.oneLiner}实际使用中，${item.pros[0]}，但也存在${item.cons[0]}的问题。常见应用包括${item.scenarios.slice(0, 2).join('、')}等。`;
    })
    .join('\n\n');

  const outro =
    chosen.length >= 2
      ? '\n\n总的来说，复用技术没有绝对的优劣之分，关键在于“拿什么维度去换隔离和效率”：例如 FDM/WDM 擅长并行持续传输，TDM 适合数字化与突发流量调度，CDM 则在抗干扰和保密场景中优势明显。实际工程里常常还会把它们组合使用（如 4G/5G 同时结合频分与时分），这才是复用技术真正强大的地方。'
      : '\n\n总的来说，这项复用技术很好地体现了通信工程里“空间换时间、资源换可靠”的权衡思路，也是理解现代网络演进的基础。';

  return `${intro}\n\n${body}${outro}`;
}
