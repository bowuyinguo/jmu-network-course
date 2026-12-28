export enum AppRoute {
  HUB = 'hub',
  CH02_2_10 = 'ch02-2.10',
  CH02_2_11 = 'ch02-2.11',
  CH03_3_3 = 'ch03-3.3',
  CH03_3_6 = 'ch03-3.6',
  CH03_3_7 = 'ch03-3.7',
  CH03_3_8 = 'ch03-3.8',
  CH03_3_10 = 'ch03-3.10',
  CH03_3_11 = 'ch03-3.11',
  CH03_3_12 = 'ch03-3.12',
  CH03_3_15 = 'ch03-3.15',
}

export interface AssignmentMeta {
  id: AppRoute;
  chapterNum: number;
  chapterTitle: string;
  sectionCode: string; // e.g. "2.10", "3.6"
  questionLabel: string; // e.g. "讨论题", "初学乍练 · 计算题 1"
  title: string;
  summary: string;
  highlights: string[];
  hash: string;
}

export const ASSIGNMENTS: AssignmentMeta[] = [
  {
    id: AppRoute.CH02_2_10,
    chapterNum: 2,
    chapterTitle: '第 2 章 · 物理层',
    sectionCode: '2.10',
    questionLabel: '简答题 1–2 · 单选题 3',
    title: '我的地盘我做主：码分复用技术',
    summary:
      '整理物理层四大特性与波形转换、复用口诀“频时波码”规范英文，并提供第 3 题 8 位码片内积动画实验室。',
    highlights: ['四大特性波形演示', '“频时波码”复核', '8 码片内积动画', '正交矩阵验算'],
    hash: '#/ch02/2.10',
  },
  {
    id: AppRoute.CH02_2_11,
    chapterNum: 2,
    chapterTitle: '第 2 章 · 物理层',
    sectionCode: '2.11',
    questionLabel: '第三次练兵 · 讨论题',
    title: '常见的复用技术之我见',
    summary:
      '通过四组实时动画演示频分、时分、波分与码分复用的工作原理、优缺点及典型应用场景。',
    highlights: ['FDM 频谱与串扰', '同步 vs 统计 TDM', 'WDM / DWDM 光纤', 'CDM 正交内积'],
    hash: '#/ch02/2.11',
  },
  {
    id: AppRoute.CH03_3_3,
    chapterNum: 3,
    chapterTitle: '第 3 章 · 数据链路层',
    sectionCode: '3.3',
    questionLabel: '小试牛刀 · 简答题 1',
    title: '数据链路层要解决的三个基本问题是什么？',
    summary:
      '对应 3.3 点对点信道概述：互动演示封装成帧、ESC 字节填充透明传输与 CRC 差错检测，附工业协议与手写笔记。',
    highlights: ['SOH / EOT 帧定界', 'ESC 转义透明传输', 'PPP / HDLC 工业对照', '手写感复习笔记'],
    hash: '#/ch03/3.3',
  },
  {
    id: AppRoute.CH03_3_6,
    chapterNum: 3,
    chapterTitle: '第 3 章 · 数据链路层',
    sectionCode: '3.6',
    questionLabel: '初学乍练 · 计算题 1',
    title: 'CRC 冗余码计算与可靠传输辨析',
    summary:
      '手把手动画演示 11001010 除以 P(x)=x³+x+1 (1011) 的模 2 长除法，算出余数 100 并拆解“无差错接收 ≠ 可靠传输”。',
    highlights: ['多项式补位映射', '对齐网格竖式', '竖式草稿直接抄', '丢包/乱序反例演示'],
    hash: '#/ch03/3.6',
  },
  {
    id: AppRoute.CH03_3_7,
    chapterNum: 3,
    chapterTitle: '第 3 章 · 数据链路层',
    sectionCode: '3.7',
    questionLabel: '第五次练兵 · 讨论题',
    title: '数据链路层三大基本问题之我见',
    summary:
      '围绕封装成帧、透明传输与差错检测串联问题、解法与真实协议案例（PPP/HDLC/以太网/Wi-Fi），内置讨论回帖生成器与手抄笔记。',
    highlights: ['讨论帖一键生成', '三大问题案例卡', '四大协议实战对比', '可打印手抄笔记'],
    hash: '#/ch03/3.7',
  },
  {
    id: AppRoute.CH03_3_8,
    chapterNum: 3,
    chapterTitle: '第 3 章 · 数据链路层',
    sectionCode: '3.8',
    questionLabel: '初出茅庐 · 独有 2 题 + 跳转 3.10',
    title: '局域网的数据链路层（四大拓扑图解）',
    summary:
      '精讲 3.8 独有第 2 题（总线结构）与第 4 题填空（四种拓扑）；与 3.10 重复的第 1、3 题提供速查答案与一键跳转。',
    highlights: ['总线结构防反射', '四种拓扑同屏图解', '重复题直达 3.10', '可打印手抄笔记'],
    hash: '#/ch03/3.8',
  },
  {
    id: AppRoute.CH03_3_10,
    chapterNum: 3,
    chapterTitle: '第 3 章 · 数据链路层',
    sectionCode: '3.10',
    questionLabel: '勤学苦练 · 单选 1–2（含 3.8 重复题）',
    title: 'CSMA/CD 争用机制、2τ 与最小帧长',
    summary:
      '统一收口 3.10 勤学苦练（及重复的 3.8 第 1、3 题），含 2τ 碰撞调速动画、四种带宽机制例子与 Payload 剥洋葱图解。',
    highlights: ['争用带宽 4 类例子', '0.25×~2× 调速撞车动画', '帧与 Payload 剥洋葱', '可打印手抄笔记'],
    hash: '#/ch03/3.10',
  },
  {
    id: AppRoute.CH03_3_11,
    chapterNum: 3,
    chapterTitle: '第 3 章 · 数据链路层',
    sectionCode: '3.11',
    questionLabel: '登堂入室 · 单选题 1',
    title: '以太网 MAC 地址（48 位）与 MAC 帧结构',
    summary:
      '拆解 3.11 登堂入室单选题（A. MAC 地址全球唯一），提供 48 位 OUI / 随机 MAC 解析器与 Ethernet II 64~1518B 帧长填充实验室。',
    highlights: ['48 位 OUI 拆分器', 'U/L 与 I/G 标志位', '64~1518B 帧长与前导码', '可打印手抄笔记'],
    hash: '#/ch03/3.11',
  },
  {
    id: AppRoute.CH03_3_12,
    chapterNum: 3,
    chapterTitle: '第 3 章 · 数据链路层',
    sectionCode: '3.12',
    questionLabel: '论述题 1 · 简答题 2',
    title: '透明网桥：双网桥转发表推演与工作原理',
    summary:
      '完整收录 3.12 两道原题，提供 LAN1–LAN3 双网桥 4 步动画实验室、勘误提示、Linux v6.12 内核源码对照（附 commit 链接）与手抄笔记。',
    highlights: ['双网桥 4 步动画推演', '原题表头勘误提醒', 'Linux v6.12 源码对照', '可打印手抄笔记'],
    hash: '#/ch03/3.12',
  },
  {
    id: AppRoute.CH03_3_15,
    chapterNum: 3,
    chapterTitle: '第 3 章 · 数据链路层',
    sectionCode: '3.15',
    questionLabel: '第六次练兵 · 讨论题',
    title: '第三章内容的总结、收获与拓展',
    summary:
      '收官串联数据链路层功能分类、三大基本问题、CSMA/CD、透明网桥与 VLAN；内置网桥自学习与 802.1Q 交互实验台、讨论帖生成器与全章手抄笔记。',
    highlights: ['透明网桥自学习沙盒', 'VLAN 802.1Q 隔离实验', '第六次练兵回帖生成', '冲突域/广播域总表'],
    hash: '#/ch03/3.15',
  },
];

export const ROUTE_HASH_MAP: Record<AppRoute, string> = {
  [AppRoute.HUB]: '#/',
  [AppRoute.CH02_2_10]: '#/ch02/2.10',
  [AppRoute.CH02_2_11]: '#/ch02/2.11',
  [AppRoute.CH03_3_3]: '#/ch03/3.3',
  [AppRoute.CH03_3_6]: '#/ch03/3.6',
  [AppRoute.CH03_3_7]: '#/ch03/3.7',
  [AppRoute.CH03_3_8]: '#/ch03/3.8',
  [AppRoute.CH03_3_10]: '#/ch03/3.10',
  [AppRoute.CH03_3_11]: '#/ch03/3.11',
  [AppRoute.CH03_3_12]: '#/ch03/3.12',
  [AppRoute.CH03_3_15]: '#/ch03/3.15',
};

export function parseHashRoute(rawHash: string): AppRoute {
  const normalized = rawHash.replace(/^#/, '').toLowerCase();
  if (normalized === '/ch02/2.10' || normalized === '/cdma') {
    return AppRoute.CH02_2_10;
  }
  if (
    normalized === '/ch02/2.11' ||
    normalized === '/ch02/mux' ||
    normalized === '/multiplexing'
  ) {
    return AppRoute.CH02_2_11;
  }
  if (normalized === '/ch03/3.3' || normalized === '/datalink') {
    return AppRoute.CH03_3_3;
  }
  if (normalized === '/ch03/3.6' || normalized === '/crc') {
    return AppRoute.CH03_3_6;
  }
  if (normalized === '/ch03/3.7' || normalized === '/discussion') {
    return AppRoute.CH03_3_7;
  }
  if (normalized === '/ch03/3.8' || normalized === '/topology') {
    return AppRoute.CH03_3_8;
  }
  if (normalized === '/ch03/3.10' || normalized === '/csmacd') {
    return AppRoute.CH03_3_10;
  }
  if (normalized === '/ch03/3.11' || normalized === '/mac' || normalized === '/macframe') {
    return AppRoute.CH03_3_11;
  }
  if (normalized === '/ch03/3.12' || normalized === '/transparent-bridge') {
    return AppRoute.CH03_3_12;
  }
  if (
    normalized === '/ch03/3.15' ||
    normalized === '/ch03/summary' ||
    normalized === '/vlan' ||
    normalized === '/bridge'
  ) {
    return AppRoute.CH03_3_15;
  }
  if (normalized === '/' || normalized === '/hub' || normalized === '') {
    return AppRoute.HUB;
  }
  return AppRoute.HUB;
}

export const CH03_3_3_FULL_ANSWER = `数据链路层要解决的三个基本问题是：封装成帧、透明传输和差错检测。

1. 封装成帧：在一段数据的前后分别添加首部和尾部（如控制字符 SOH 和 EOT），构成一个完整的帧，使接收端能够从物理层传来的比特流中准确识别一帧的开始和结束（即帧定界）。

2. 透明传输：保证无论数据部分出现什么样的比特组合（即使与帧定界符相同），都能被完整、无误地传输到接收端。常用方法是在数据中出现特殊控制字符前插入转义字符 ESC（字节填充），或在面向比特的协议中采用“零比特填充”（逢 5 个连续 1 插入 1 个 0）。

3. 差错检测：在传输过程中，比特可能会因噪声干扰发生 1→0 或 0→1 的翻转（比特差错）。数据链路层通常使用循环冗余检验（CRC）在帧尾添加冗余码 FCS，接收端重新计算余数，若余数为 0 则判定无差错接收，否则直接丢弃该帧（只检错不纠错）。`;

export const CH03_3_3_CONCISE_ANSWER = `数据链路层要解决的三个基本问题是：
（1）封装成帧：在数据前后加上首部和尾部组成帧，用于实现帧定界，让接收端知道一帧从哪里开始、到哪里结束；
（2）透明传输：无论数据中出现何种比特组合（包括与帧定界符相同的字符），都能完整无误地传送，常用字节填充（插入转义字符 ESC）或零比特填充实现；
（3）差错检测：通过循环冗余检验（CRC）在帧尾加上冗余码 FCS，检测传输过程中是否发生比特差错；无差错则接收，有差错则丢弃。`;

export const CH03_3_6_CONCISE_ANSWER = `（1）求应添加的余数：
生成多项式 P(x) = x³ + x + 1 对应的二进制除数为 1011（最高次幂 r = 3）。
在数据 11001010 后补 3 个 0，得到被除数 11001010000。
按模 2 除法（异或运算，同 0 异 1）计算 11001010000 ÷ 1011，得商 11101100，余数 FCS = 100。
因此应添加在数据后面的余数是 100，实际发送的比特序列为 11001010100。

（2）不是可靠传输。
CRC 只能实现“无比特差错接收”（发现差错直接丢弃，不负责纠错），不能解决帧丢失、帧重复、帧失序等问题；可靠传输还需配合确认（ACK）、重传（ARQ）、序号等机制。`;

export const CH03_3_6_FULL_ANSWER = `解：
（1）求 CRC 冗余码（余数）：
① 已知生成多项式 P(x) = x³ + x + 1 = 1·x³ + 0·x² + 1·x¹ + 1·x⁰，最高次幂 r = 3，故对应的二进制除数为 P = 1011（共 r+1 = 4 位）。
② 在待发送数据 M = 11001010 后添加 r = 3 个 0，得到被除数 11001010000。
③ 执行模 2 除法（每位按异或 XOR 计算：相同为 0，不同为 1，不进位不借位）：
   11001010000 ÷ 1011，得到商 Q = 11101100，3 位余数 R = 100。
④ 因此，应添加在数据后面的余数（帧检验序列 FCS）为 100，最终发送帧的数据+校验位为 11001010100。
（验算：接收端计算 11001010100 ÷ 1011，余数为 000，无差错。）

（2）采用了 CRC 校验，数据链路层并没有变成可靠传输。
原因如下：
① CRC 仅能提供“无比特差错接收”——接收端收到有错帧时只负责丢弃，不负责纠错；
② 即使收到的每一帧都无比特差错，仍可能发生帧丢失、帧重复和帧失序（例如错帧被丢弃后链路层不会自动重发）；
③ 可靠传输需要在此基础上增加编号、确认（ACK）、超时重传（ARQ）等机制（通常由上层协议如 TCP 完成）。`;
