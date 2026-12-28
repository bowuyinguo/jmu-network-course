import type { GlossaryTerm } from '../components/GlossaryCard';

export const GLOSSARY_2_10: GlossaryTerm[] = [
  {
    abbr: 'CDM / CDMA',
    full: 'Code Division Multiplexing / Multiple Access',
    zh: '码分复用 / 码分多址',
    parts: [
      { word: 'Code', meaning: '码片序列' },
      { word: 'Division', meaning: '划分' },
      { word: 'Multiple Access', meaning: '多址接入' },
    ],
    tip: 'Multiplexing 偏信道复用；Multiple Access 偏多用户共享接入。',
  },
  {
    abbr: 'FDM',
    full: 'Frequency Division Multiplexing',
    zh: '频分复用',
    parts: [
      { word: 'Frequency', meaning: '频率' },
      { word: 'Division', meaning: '划分' },
      { word: 'Multiplexing', meaning: '复用' },
    ],
  },
  {
    abbr: 'TDM / STDM',
    full: '(Statistical) Time Division Multiplexing',
    zh: '（统计）时分复用',
    parts: [
      { word: 'Statistical', meaning: '统计按需' },
      { word: 'Time', meaning: '时间片' },
      { word: 'Multiplexing', meaning: '复用' },
    ],
    tip: 'STDM 也叫异步时分复用（ATDM），有数据才占时隙。',
  },
  {
    abbr: 'WDM',
    full: 'Wavelength Division Multiplexing',
    zh: '波分复用',
    parts: [
      { word: 'Wavelength', meaning: '波长' },
      { word: 'Division', meaning: '划分' },
      { word: 'Multiplexing', meaning: '复用' },
    ],
    tip: '高频拼写坑：W 是 Wavelength（波长），不是 Wave 或 Width！',
  },
  {
    abbr: 'DSSS',
    full: 'Direct Sequence Spread Spectrum',
    zh: '直接序列扩频',
    parts: [
      { word: 'Direct Sequence', meaning: '直接序列' },
      { word: 'Spread Spectrum', meaning: '扩展频谱' },
    ],
    tip: 'CDMA 底层就是用高速伪随机码片把信号频谱摊宽以抗干扰。',
  },
  {
    abbr: 'GNSS',
    full: 'Global Navigation Satellite System',
    zh: '全球导航卫星系统',
    parts: [
      { word: 'Global', meaning: '全球' },
      { word: 'Navigation', meaning: '导航' },
      { word: 'Satellite', meaning: '卫星' },
    ],
    tip: 'GPS、北斗（BeiDou）、Galileo 都靠扩频码分抗微弱噪声。',
  },
  {
    abbr: 'S · T / m',
    full: 'Normalized Inner Product (Sequence · Target / length m)',
    zh: '规格化内积公式符号由来',
    parts: [
      { word: 'S', meaning: 'Sequence/Sum（叠加序列）' },
      { word: 'T', meaning: 'Target（目标站码片）' },
      { word: 'm', meaning: '码片长度（向量维数）' },
    ],
    tip: '数学上常用 n 表示站点数、紧接的 m 表示每站码片数；内积 ÷ m 刚好抵消正交项并还原 ±1。',
  },
];

export const GLOSSARY_2_11: GlossaryTerm[] = [
  {
    abbr: 'FDM',
    full: 'Frequency Division Multiplexing',
    zh: '频分复用',
    parts: [
      { word: 'Frequency', meaning: '频率' },
      { word: 'Division', meaning: '划分' },
      { word: 'Multiplexing', meaning: '复用' },
    ],
    tip: '各路信号占不同频带同时传，需加保护频带（Guard Band）防串扰。',
  },
  {
    abbr: 'TDM / STDM',
    full: '(Statistical) Time Division Multiplexing',
    zh: '（统计）时分复用',
    parts: [
      { word: 'Time', meaning: '时间片' },
      { word: 'Statistical', meaning: '按需动态统计' },
      { word: 'Multiplexing', meaning: '复用' },
    ],
  },
  {
    abbr: 'WDM / DWDM',
    full: '(Dense) Wavelength Division Multiplexing',
    zh: '（密集）波分复用',
    parts: [
      { word: 'Dense', meaning: '密集' },
      { word: 'Wavelength', meaning: '光波长' },
      { word: 'Multiplexing', meaning: '复用' },
    ],
    tip: '记住：Wavelength 是波长，不是 Waveform！',
  },
  {
    abbr: 'CDM',
    full: 'Code Division Multiplexing',
    zh: '码分复用',
    parts: [
      { word: 'Code', meaning: '正交码' },
      { word: 'Division', meaning: '划分' },
      { word: 'Multiplexing', meaning: '复用' },
    ],
  },
  {
    abbr: 'OFDMA',
    full: 'Orthogonal Frequency Division Multiple Access',
    zh: '正交频分多址',
    parts: [
      { word: 'Orthogonal', meaning: '正交（不串扰）' },
      { word: 'Frequency Division', meaning: '频分' },
      { word: 'Multiple Access', meaning: '多址' },
    ],
    tip: '4G / 5G / Wi-Fi 6 核心技术，让子载波紧密排布且互不干扰。',
  },
  {
    abbr: 'EDFA',
    full: 'Erbium-Doped Fiber Amplifier',
    zh: '掺铒光纤放大器',
    parts: [
      { word: 'Erbium-Doped', meaning: '掺铒' },
      { word: 'Fiber', meaning: '光纤' },
      { word: 'Amplifier', meaning: '放大器' },
    ],
    tip: '海底光缆骨干网里不用转成电信号，直接在光域放大。',
  },
  {
    abbr: 'f / B / λ',
    full: 'Frequency / Bandwidth / Wavelength (c = λ · f)',
    zh: '复用公式字母由来（λ 读作 lambda）',
    parts: [
      { word: 'f', meaning: 'Frequency（频率）' },
      { word: 'B', meaning: 'Bandwidth（带宽）' },
      { word: 'λ (lambda)', meaning: '希腊字母 l = Length（波长）' },
    ],
    tip: 'c 是光速（Latin celeritas，速度），波长 λ 越短、频率 f 越高；光通信常用 1310 / 1550 nm。',
  },
];

export const GLOSSARY_3_3: GlossaryTerm[] = [
  {
    abbr: 'SOH / EOT',
    full: 'Start of Header / End of Transmission',
    zh: '首部开始 / 传输结束控制符',
    parts: [
      { word: 'Start of Header', meaning: '首部开始 (0x01)' },
      { word: 'End of Transmission', meaning: '传输结束 (0x04)' },
    ],
    tip: '源自 ASCII 控制字符，教材常拿来示意封装成帧的起止定界。',
  },
  {
    abbr: 'ESC',
    full: 'Escape Character',
    zh: '转义字符',
    parts: [{ word: 'Escape', meaning: '跳脱/转义 (0x1B)' }],
    tip: '告诉接收端：“紧跟在我后面的那个字节是普通数据，别当成定界符！”',
  },
  {
    abbr: 'MTU',
    full: 'Maximum Transmission Unit',
    zh: '最大传输单元',
    parts: [
      { word: 'Maximum', meaning: '最大' },
      { word: 'Transmission', meaning: '传输' },
      { word: 'Unit', meaning: '单元' },
    ],
    tip: '指帧的数据载荷上限（以太网默认 1500 字节），不含首部尾部。',
  },
  {
    abbr: 'CRC / FCS',
    full: 'Cyclic Redundancy Check / Frame Check Sequence',
    zh: '循环冗余检验 / 帧检验序列',
    parts: [
      { word: 'Cyclic', meaning: '循环' },
      { word: 'Redundancy', meaning: '冗余' },
      { word: 'Check', meaning: '校验' },
      { word: 'Sequence', meaning: '序列' },
    ],
    tip: 'CRC 是“算法名”，算出来贴在帧尾的那串校验比特叫 FCS。',
  },
  {
    abbr: 'PPP',
    full: 'Point-to-Point Protocol',
    zh: '点对点协议',
    parts: [
      { word: 'Point-to-Point', meaning: '点对点' },
      { word: 'Protocol', meaning: '协议' },
    ],
    tip: '宽带 PPPoE 拨号就是跑在它上面，帧标志字节是 0x7E。',
  },
  {
    abbr: 'HDLC',
    full: 'High-Level Data Link Control',
    zh: '高级数据链路控制',
    parts: [
      { word: 'High-Level', meaning: '高级' },
      { word: 'Data Link', meaning: '数据链路' },
      { word: 'Control', meaning: '控制' },
    ],
    tip: '面向比特流，采用零比特填充（逢 5 个连续 1 插 1 个 0）。',
  },
];

export const GLOSSARY_3_6: GlossaryTerm[] = [
  {
    abbr: 'CRC',
    full: 'Cyclic Redundancy Check',
    zh: '循环冗余检验',
    parts: [
      { word: 'Cyclic', meaning: '循环' },
      { word: 'Redundancy', meaning: '冗余' },
      { word: 'Check', meaning: '检查/校验' },
    ],
    tip: '只检错不纠错，有错直接丢弃。',
  },
  {
    abbr: 'FCS',
    full: 'Frame Check Sequence',
    zh: '帧检验序列',
    parts: [
      { word: 'Frame', meaning: '帧' },
      { word: 'Check', meaning: '检验' },
      { word: 'Sequence', meaning: '比特序列' },
    ],
    tip: '就是模 2 除法算出的 r 位余数（本题 FCS = 100）。',
  },
  {
    abbr: 'XOR',
    full: 'Exclusive OR',
    zh: '异或运算',
    parts: [
      { word: 'Exclusive', meaning: '排他/互斥' },
      { word: 'OR', meaning: '或' },
    ],
    tip: '模 2 加减法的本质：相同为 0，不同为 1，无进位无借位。',
  },
  {
    abbr: 'LFSR',
    full: 'Linear Feedback Shift Register',
    zh: '线性反馈移位寄存器',
    parts: [
      { word: 'Linear Feedback', meaning: '线性反馈' },
      { word: 'Shift Register', meaning: '移位寄存器' },
    ],
    tip: '网卡芯片算 CRC-32 就是靠这种硬件电路一拍拍异或出来的。',
  },
  {
    abbr: 'ACK / ARQ',
    full: 'Acknowledgement / Automatic Repeat reQuest',
    zh: '确认 / 自动重传请求',
    parts: [
      { word: 'Acknowledgement', meaning: '签收确认' },
      { word: 'Automatic', meaning: '自动' },
      { word: 'Repeat reQuest', meaning: '请求重发' },
    ],
    tip: '真正做到“可靠传输”离不开序号 + ACK + 超时重传（ARQ）。',
  },
  {
    abbr: 'FEC / HARQ',
    full: '(Hybrid) Forward Error Correction / Auto Repeat reQuest',
    zh: '（混合）前向纠错 / 重传',
    parts: [
      { word: 'Forward', meaning: '前向' },
      { word: 'Error Correction', meaning: '纠错' },
      { word: 'Hybrid', meaning: '混合' },
    ],
    tip: '5G / Wi-Fi 误码高，链路层会同时用纠错码和 ACK 重传。',
  },
  {
    abbr: 'M / P(x) / r / Q',
    full: 'Message / Polynomial / Redundancy / Quotient / Remainder',
    zh: 'CRC 多项式与竖式字母由来',
    parts: [
      { word: 'M', meaning: 'Message（原始数据）' },
      { word: 'P(x)', meaning: 'Polynomial（生成多项式）' },
      { word: 'r', meaning: 'Redundancy（补 0 位数/阶数）' },
      { word: 'Q', meaning: 'Quotient（商）' },
    ],
    tip: '算出来的余数（Remainder）就是贴在数据后面的 FCS 校验位；补 r 个 0 刚好留出 r 位空位。',
  },
];

export const GLOSSARY_3_7: GlossaryTerm[] = [
  {
    abbr: 'MTU',
    full: 'Maximum Transmission Unit',
    zh: '最大传输单元',
    parts: [
      { word: 'Maximum', meaning: '最大' },
      { word: 'Transmission', meaning: '传输' },
      { word: 'Unit', meaning: '单元' },
    ],
    tip: '以太网标准载荷上限 1500 字节。',
  },
  {
    abbr: 'SFD / IFG',
    full: 'Start Frame Delimiter / Interframe Gap',
    zh: '帧开始定界符 / 帧间间隔',
    parts: [
      { word: 'Delimiter', meaning: '定界符' },
      { word: 'Interframe', meaning: '帧之间' },
      { word: 'Gap', meaning: '间隔' },
    ],
    tip: '以太网靠前导码 + SFD (0xD5) + 最小帧间间隔来切分每一帧。',
  },
  {
    abbr: 'PPP / HDLC',
    full: 'Point-to-Point Protocol / High-Level Data Link Control',
    zh: '点对点协议 / 高级数据链路控制',
    parts: [
      { word: 'Point-to-Point', meaning: '字节填充 7D 5E' },
      { word: 'High-Level DLC', meaning: '零比特填充' },
    ],
  },
  {
    abbr: 'CRC / FCS',
    full: 'Cyclic Redundancy Check / Frame Check Sequence',
    zh: '循环冗余检验 / 帧检验序列',
    parts: [
      { word: 'Redundancy', meaning: '冗余' },
      { word: 'Sequence', meaning: '校验序列' },
    ],
  },
  {
    abbr: 'MAC / LLC',
    full: 'Media Access Control / Logical Link Control',
    zh: '媒体接入控制 / 逻辑链路控制',
    parts: [
      { word: 'Media Access', meaning: '介质/媒体接入' },
      { word: 'Logical Link', meaning: '逻辑链路' },
    ],
    tip: '3.8 开始局域网把数据链路层拆成 LLC 上层和 MAC 下层。',
  },
  {
    abbr: 'ACK / ARQ',
    full: 'Acknowledgement / Automatic Repeat reQuest',
    zh: '确认应答 / 自动重传请求',
    parts: [
      { word: 'Acknowledgement', meaning: '确认' },
      { word: 'Repeat reQuest', meaning: '重传请求' },
    ],
  },
];

export const GLOSSARY_3_8: GlossaryTerm[] = [
  {
    abbr: 'LAN / MAN / WAN',
    full: 'Local / Metropolitan / Wide Area Network',
    zh: '局域网 / 城域网 / 广域网',
    parts: [
      { word: 'Local', meaning: '本地（校园/机房）' },
      { word: 'Metropolitan', meaning: '城域（整座城）' },
      { word: 'Wide', meaning: '广域（跨省跨国）' },
    ],
  },
  {
    abbr: 'Topology',
    full: 'Network Topology (Bus / Ring / Star / Mesh)',
    zh: '网络拓扑结构',
    parts: [
      { word: 'Bus', meaning: '总线' },
      { word: 'Ring', meaning: '环型' },
      { word: 'Star', meaning: '星型' },
      { word: 'Mesh', meaning: '网状' },
    ],
    tip: 'Topology 原意是几何里的“连接形状”，不关心导线弯了几个弯。',
  },
  {
    abbr: 'Terminator',
    full: 'End Terminator / Terminating Resistor',
    zh: '端接器 / 终端电阻',
    parts: [
      { word: 'Terminate', meaning: '终止/吸收' },
      { word: 'Resistor', meaning: '电阻' },
    ],
    tip: '本题关键：总线两端接终端电阻，吸收到头信号防止反射干扰！',
  },
  {
    abbr: 'CAN',
    full: 'Controller Area Network',
    zh: '控制器局域网总线',
    parts: [
      { word: 'Controller', meaning: '控制器' },
      { word: 'Area Network', meaning: '局域网' },
    ],
    tip: '汽车里的总线“活化石”，两端必须焊 120 Ω 终端电阻。',
  },
  {
    abbr: 'FDDI',
    full: 'Fiber Distributed Data Interface',
    zh: '光纤分布式数据接口',
    parts: [
      { word: 'Fiber', meaning: '光纤' },
      { word: 'Distributed', meaning: '分布式' },
      { word: 'Interface', meaning: '接口' },
    ],
    tip: '经典的双环令牌光纤网，断一根光纤可自动反绕自愈。',
  },
  {
    abbr: 'Switch / Hub',
    full: 'Network Switch / Repeater Hub',
    zh: '交换机 / 集线器',
    parts: [
      { word: 'Switch', meaning: '按 MAC 精准转发' },
      { word: 'Hub', meaning: '傻瓜广播（共享冲突域）' },
    ],
    tip: 'Hub 组网是“物理星型、逻辑总线”；Switch 才能隔离冲突域。',
  },
  {
    abbr: 'n(n−1) / 2',
    full: 'Number of Links in Full Mesh (Combination C(n, 2))',
    zh: '全网状连线数公式符号由来',
    parts: [
      { word: 'n', meaning: 'Number（节点总数）' },
      { word: 'n−1', meaning: '每台连其余所有台' },
      { word: '÷ 2', meaning: '无向链路去重' },
    ],
    tip: '源于组合数 C(n, 2)：每两台之间拉 1 条线，比如 5 台节点就要 5×4÷2 = 10 条线。',
  },
];

export const GLOSSARY_3_10: GlossaryTerm[] = [
  {
    abbr: 'CSMA/CD',
    full: 'Carrier Sense Multiple Access with Collision Detection',
    zh: '载波监听多点接入 / 碰撞检测',
    parts: [
      { word: 'Carrier', meaning: '载波（信号）' },
      { word: 'Sense', meaning: '监听（先听后发）' },
      { word: 'Multiple Access', meaning: '多点接入（共用线）' },
      { word: 'Collision', meaning: '碰撞/冲突' },
      { word: 'Detection', meaning: '检测（边发边听）' },
    ],
    tip: '半双工有线以太网经典协议：发完一帧前必须熬过 2τ。',
  },
  {
    abbr: 'CSMA/CA',
    full: 'Carrier Sense Multiple Access with Collision Avoidance',
    zh: '载波监听多点接入 / 碰撞避免',
    parts: [
      { word: 'Carrier Sense', meaning: '载波监听' },
      { word: 'Multiple Access', meaning: '多点接入' },
      { word: 'Avoidance', meaning: '避免（提前躲）' },
    ],
    tip: 'Wi-Fi 用的是 CA 不是 CD：最后一个字母是 Avoidance（避免），因为无线做不到边发边听！',
  },
  {
    abbr: 'Contention',
    full: 'Contention-Based / Random Access',
    zh: '争用带宽 / 随机接入（勤学苦练第 1 题）',
    parts: [
      { word: 'Contention', meaning: '争用/抢占（A 项）' },
      { word: 'Reservation', meaning: '预约带宽（B 项）' },
      { word: 'Round-Robin', meaning: '循环使用/令牌（C 项）' },
      { word: 'Priority', meaning: '优先级仲裁/QoS（D 项）' },
    ],
    tip: 'CSMA/CD 没有中心调度员，谁监听空闲谁就抢线发，机制就是“争用带宽”。',
  },
  {
    abbr: 'RTT',
    full: 'Round-Trip Time / Contention Period',
    zh: '往返时延 / 争用期（2τ）',
    parts: [
      { word: 'Round-Trip', meaning: '往返一圈' },
      { word: 'Contention', meaning: '争用/抢线' },
      { word: 'Period', meaning: '窗口期' },
    ],
    tip: '单程 τ，往返 RTT = 2τ，也叫 Contention Window（碰撞窗口）。',
  },
  {
    abbr: 'Propagation Delay (τ)',
    full: 'Signal Propagation Delay',
    zh: '传播时延（信号在路上跑的时间）',
    parts: [
      { word: 'Signal', meaning: '信号' },
      { word: 'Propagation', meaning: '传播/蔓延' },
      { word: 'Delay', meaning: '时延' },
    ],
    tip: '公式：信道长度 d ÷ 电磁波传播速率 v（取决于线有多长）。',
  },
  {
    abbr: 'Transmission Delay (Tf)',
    full: 'Frame Transmission Delay (Sending Delay)',
    zh: '传输时延 / 发送时延（整帧塞进网线）',
    parts: [
      { word: 'Frame', meaning: '数据帧' },
      { word: 'Transmission', meaning: '传输/发送' },
      { word: 'Delay', meaning: '时延' },
    ],
    tip: '公式：帧长 L ÷ 链路带宽 R（区分：Transmit 是“往外吐”，Propagate 是“在路上飞”）。',
  },
  {
    abbr: 'R（速率符号）',
    full: 'Bit Rate / Data Rate',
    zh: '传输速率（首字母 R）',
    parts: [
      { word: 'R', meaning: 'Rate（速率）' },
      { word: 'Bit Rate', meaning: '比特率 (bps)' },
    ],
    tip: '为什么用 R？因为英文 Rate（速率）首字母就是 R，也能避开易混的 B（Bytes 字节 / Bandwidth 带宽）。',
  },
  {
    abbr: 'τ（读作 tau / 套）',
    full: 'Greek letter τ (counterpart of Latin "t" for Time)',
    zh: '单程传播时延（固定特征时间）',
    parts: [
      { word: 't', meaning: 'time（变化时刻变量）' },
      { word: 'τ (tau)', meaning: '希腊字母 t（固定时长）' },
    ],
    tip: '因为公式里已经用普通 t 表示“当前第几秒”（如 t=0），为避免撞车，物理/通信里惯用对应的希腊字母 τ 表示固定不变的单程时延。',
  },
  {
    abbr: 'Frame',
    full: 'Data Link Layer Frame',
    zh: '数据帧',
    parts: [
      { word: 'Header', meaning: '首部 (14B)' },
      { word: 'Payload', meaning: '载荷 (46~1500B)' },
      { word: 'FCS', meaning: '尾部校验 (4B)' },
    ],
    tip: '有明确起止边界的比特流；14 + 46 + 4 = 64B 刚好是最小帧长。',
  },
  {
    abbr: 'Payload',
    full: 'Effective Payload (Encapsulation / Decapsulation)',
    zh: '载荷 / 有效载荷',
    parts: [
      { word: 'Payload', meaning: '剥掉外层头尾后的干货' },
      { word: 'Encapsulation', meaning: '发时逐层包洋葱' },
      { word: 'Decapsulation', meaning: '收时逐层剥洋葱' },
    ],
    tip: '不限于 JSON：C 结构体、IP 包、TCP 段在其下层眼里都是 Payload。',
  },
  {
    abbr: 'MAC',
    full: 'Media Access Control',
    zh: '媒体接入控制 / 物理地址',
    parts: [
      { word: 'Media', meaning: '传输介质/媒体' },
      { word: 'Access', meaning: '接入抢线权' },
      { word: 'Control', meaning: '控制' },
    ],
    tip: '既指“谁先发数据”的控制规则（如 CSMA/CD），也指网卡 48 位硬件地址。',
  },
  {
    abbr: 'BEB / JAM',
    full: 'Binary Exponential Backoff / Jamming Signal',
    zh: '二进制指数退避 / 人为干扰信号',
    parts: [
      { word: 'Exponential', meaning: '指数级扩大范围' },
      { word: 'Backoff', meaning: '退避等待' },
      { word: 'Jamming', meaning: '阻塞/拥塞告警' },
    ],
    tip: '检测到冲突后先发 32/48 bit 干扰信号通知大家，再按 2ᵏ 范围随机退避重传。',
  },
];

export const GLOSSARY_3_11: GlossaryTerm[] = [
  {
    abbr: 'MAC',
    full: 'Media Access Control Address',
    zh: '媒体接入控制地址（物理/硬件地址）',
    parts: [
      { word: 'Media', meaning: '介质/传输媒体' },
      { word: 'Access', meaning: '接入' },
      { word: 'Control', meaning: '控制' },
    ],
    tip: '以太网里是 48 bit = 6 字节 = 12 个十六进制数（不要记成 56 位！）。',
  },
  {
    abbr: 'OUI',
    full: 'Organizationally Unique Identifier',
    zh: '组织唯一标识符（前 24 bit / 前 6 位 Hex）',
    parts: [
      { word: 'Organizationally', meaning: '机构/厂商维度' },
      { word: 'Unique', meaning: '唯一' },
      { word: 'Identifier', meaning: '标识符' },
    ],
    tip: 'IEEE 统一分配给网卡厂商；后 6 位 Hex 由厂商自己编号（本题 C 项错在“前 8 后 8”）。',
  },
  {
    abbr: 'EUI-48',
    full: 'Extended Unique Identifier (48-bit)',
    zh: '48 位扩展唯一标识符',
    parts: [
      { word: 'Extended', meaning: '扩展' },
      { word: 'Unique', meaning: '全球唯一' },
      { word: '48', meaning: '48 位（24 + 24）' },
    ],
    tip: 'IEEE 对标准以太网 MAC 地址的正式名称；物联网里另有 64 位的 EUI-64。',
  },
  {
    abbr: 'Ethernet II / DIX',
    full: 'DEC–Intel–Xerox Ethernet Frame (Type field)',
    zh: '以太网 II 型帧（现代网卡主流）',
    parts: [
      { word: 'DIX', meaning: 'DEC / Intel / Xerox 三家联合制定' },
      { word: 'Type', meaning: '2B 上层协议类型（≥0x0600）' },
    ],
    tip: '总长 64~1518B（6+6+2+46~1500+4），不含物理层 8B 前导码。',
  },
  {
    abbr: 'EtherType',
    full: 'Ethernet Type Field (2 Bytes)',
    zh: '以太网类型字段',
    parts: [
      { word: '0x0800', meaning: 'IPv4' },
      { word: '0x0806', meaning: 'ARP' },
      { word: '0x86DD', meaning: 'IPv6' },
      { word: '0x8100', meaning: 'VLAN 802.1Q' },
    ],
    tip: '告诉接收端剥掉 MAC 外壳后，里面的 Payload 该交给哪一个上层协议处理。',
  },
  {
    abbr: 'ARP',
    full: 'Address Resolution Protocol',
    zh: '地址解析协议',
    parts: [
      { word: 'Address', meaning: 'IP / MAC 地址' },
      { word: 'Resolution', meaning: '解析/翻译' },
      { word: 'Protocol', meaning: '协议' },
    ],
    tip: '在局域网内用广播 MAC（FF:FF:FF:FF:FF:FF）询问“谁的 IP 是 xxx，报一下你的 MAC”。',
  },
  {
    abbr: 'Preamble / SFD',
    full: 'Preamble (7B) / Start Frame Delimiter (1B)',
    zh: '前导码与帧开始定界符',
    parts: [
      { word: 'Preamble', meaning: '7B 交替 1010… 对齐时钟' },
      { word: 'SFD', meaning: '1B (0xD5) 宣告下一位就是目的 MAC' },
    ],
    tip: '属于物理层插入的“开场鼓点”，计算 MAC 帧长度（64~1518B）时不算这 8 字节！',
  },
  {
    abbr: 'I/G & U/L',
    full: 'Individual/Group & Universal/Local Bits',
    zh: 'Byte 0 末尾两个标志位',
    parts: [
      { word: 'I/G (bit 0)', meaning: '0 单播 / 1 组播' },
      { word: 'U/L (bit 1)', meaning: '0 全球唯一 / 1 本地管理' },
    ],
    tip: '手机连公共 Wi-Fi 开“私有/随机地址”时，会自动把 U/L 置 1（如 02: / 06: / 0A: / 0E: 开头）。',
  },
  {
    abbr: 'UAA / LAA',
    full: 'Universally / Locally Administered Address',
    zh: '全球管理地址 / 本地管理地址',
    parts: [
      { word: 'Universally', meaning: 'IEEE 统一分配（U/L=0）' },
      { word: 'Locally', meaning: '软件/本地随机生成（U/L=1）' },
    ],
    tip: '物理网卡出厂烧录是 UAA；Docker 网桥、veth、手机随机 MAC 属于 LAA，不查厂商 OUI 表。',
  },
  {
    abbr: 'veth / Bridge',
    full: 'Virtual Ethernet Pair / Linux Software Bridge',
    zh: '成对虚拟网卡 / 软件二层网桥',
    parts: [
      { word: 'veth', meaning: '连进容器与网桥的虚拟网线' },
      { word: 'Bridge', meaning: 'docker0 / br-* 虚拟交换机' },
    ],
    tip: '路由器做 DHCP 静态绑定或 WOL 唤醒时，别误绑成 docker0 / veth*，只认物理口 enp* / Ethernet。',
  },
];

export const GLOSSARY_3_15: GlossaryTerm[] = [
  {
    abbr: 'Bridge / Switch',
    full: 'Transparent Bridge / Layer-2 Ethernet Switch',
    zh: '透明网桥 / 二层以太网交换机',
    parts: [
      { word: 'Transparent', meaning: '对主机透明（即插即用）' },
      { word: 'Self-Learning', meaning: '按源 MAC 自学习转发表' },
    ],
    tip: '现代以太网交换机本质就是“多端口硬件加速版透明网桥”，每个端口隔离一个独立冲突域。',
  },
  {
    abbr: 'STP',
    full: 'Spanning Tree Protocol (IEEE 802.1D)',
    zh: '生成树协议',
    parts: [
      { word: 'Spanning Tree', meaning: '无环逻辑树' },
      { word: 'Protocol', meaning: '防环路协议' },
    ],
    tip: '透明网桥遇到物理环路会引发无限广播风暴，STP 通过逻辑阻塞冗余链路消除二层环路。',
  },
  {
    abbr: 'VLAN',
    full: 'Virtual Local Area Network',
    zh: '虚拟局域网',
    parts: [
      { word: 'Virtual', meaning: '逻辑虚拟（不受物理位置限制）' },
      { word: 'LAN', meaning: '局域网（广播域）' },
    ],
    tip: 'VLAN 是“提供给用户的一种服务”，不是新型物理网络；核心价值是在同一套交换机上隔离广播域。',
  },
  {
    abbr: 'IEEE 802.1Q',
    full: 'VLAN Tagging Standard (4-Byte Tag)',
    zh: '虚拟局域网帧标签标准',
    parts: [
      { word: 'TPID (2B)', meaning: '固定 0x8100 标识标签帧' },
      { word: 'VID (12b)', meaning: 'VLAN 编号（可用 1~4094）' },
    ],
    tip: '插在源 MAC 与类型字段之间，使以太网最大帧长由 1518B 增至 1522B，且需重算 FCS。',
  },
  {
    abbr: 'Access / Trunk',
    full: 'Access Port / Trunk Link',
    zh: '接入端口 / 干线链路',
    parts: [
      { word: 'Access', meaning: '接终端主机（收发无标签帧）' },
      { word: 'Trunk', meaning: '连交换机之间（带 802.1Q Tag 复用）' },
    ],
    tip: '主机网卡通常不知道自己身处哪个 VLAN，打标和拆标全部由交换机完成。',
  },
  {
    abbr: 'Collision vs Broadcast Domain',
    full: 'Collision Domain vs Broadcast Domain',
    zh: '冲突域 vs 广播域',
    parts: [
      { word: 'Collision', meaning: '信号碰撞范围（交换机隔离）' },
      { word: 'Broadcast', meaning: '广播帧波及范围（VLAN / 路由器隔离）' },
    ],
    tip: '超高频考点：Hub 都不隔离；交换机隔离冲突域不隔离广播域；VLAN 和路由器两者都隔离！',
  },
  {
    abbr: 'VXLAN',
    full: 'Virtual Extensible LAN',
    zh: '虚拟可扩展局域网',
    parts: [
      { word: 'Virtual Extensible', meaning: '虚拟可扩展（24 位 VNI）' },
      { word: 'LAN', meaning: '大二层叠加网络' },
    ],
    tip: '工业界云数据中心方案：把二层帧封装进 UDP 分组，突破传统 4094 个 VLAN 上限，支持约 1600 万个逻辑网段。',
  },
  {
    abbr: 'SDN',
    full: 'Software-Defined Networking',
    zh: '软件定义网络',
    parts: [
      { word: 'Software-Defined', meaning: '控制面与转发面解耦' },
      { word: 'Networking', meaning: '集中编程调度网络' },
    ],
    tip: '第 3 章拓展好素材：传统交换机各自查表算树，SDN 通过集中控制器全局编排流表与弹性扩容。',
  },
  {
    abbr: 'MTU / MSS',
    full: 'Maximum Transmission Unit / Maximum Segment Size',
    zh: '最大传输单元（1500B）/ 最大报文段长度（1460B）',
    parts: [
      { word: 'MTU (1500B)', meaning: '链路层留给 IP 包的载荷上限' },
      { word: 'MSS (1460B)', meaning: '扣掉 20B IP + 20B TCP 后的净数据' },
    ],
    tip: '1500B 源自 1980 年 DIX 以太网对 2KB 缓存、10M 霸线时延与封装效率的折中；家用 PPPoE 需再减 8B 变成 1492B。',
  },
  {
    abbr: 'Broadcast Storm',
    full: 'Layer-2 Broadcast Storm (No TTL in Ethernet)',
    zh: '广播风暴',
    parts: [
      { word: 'Broadcast', meaning: '广播帧 FF:FF:FF:FF:FF:FF' },
      { word: 'Storm', meaning: '失控复制/兜圈吃满带宽' },
    ],
    tip: '以太网二层帧没有 IP 的 TTL 字段，遇到物理环路会无限绕圈放大；用 STP 防环、用 VLAN 缩小广播域。',
  },
];

export const GLOSSARY_3_12: GlossaryTerm[] = [
  {
    abbr: 'Transparent Bridge',
    full: 'Transparent Bridge (IEEE 802.1D)',
    zh: '透明网桥',
    parts: [
      { word: 'Transparent', meaning: '对终端主机透明（无需配置、即插即用）' },
      { word: 'Bridge', meaning: '工作在数据链路层的存储转发设备' },
    ],
    tip: '“透明”不是物理隐形，而是局域网里的主机根本察觉不到它在转发，不用手动填路由表或改 IP。',
  },
  {
    abbr: 'FDB',
    full: 'Forwarding Database (MAC Address Table)',
    zh: '转发表 / MAC 地址表',
    parts: [
      { word: 'Forwarding', meaning: '转发（决定从哪个接口送出）' },
      { word: 'Database', meaning: '数据库（映射 MAC 地址 → 接口 + 老化时间）' },
    ],
    tip: '教材叫“转发表/地址表”，Linux 终端命令 bridge fdb show 里的 FDB 就是它。',
  },
  {
    abbr: 'Flooding',
    full: 'Unknown Unicast / Broadcast Flooding',
    zh: '泛洪（洪泛转发）',
    parts: [
      { word: 'Flood', meaning: '像水满溢出一样向除入口外的所有端口复制转发' },
    ],
    tip: '只有两种情况会泛洪：① 广播/组播帧；② 目的 MAC 在转发表里查不到（未知单播）。千万别忘了“不包含入口端口”！',
  },
  {
    abbr: 'Filtering / Dropping',
    full: 'Frame Filtering / Dropping',
    zh: '过滤 / 丢弃（同口拦截）',
    parts: [
      { word: 'Filter / Drop', meaning: '查到目的 MAC 就在入口同一接口时直接丢弃' },
    ],
    tip: '源和目的在同一网段，目标主机已经能直接收到帧，网桥不再多余转发到其他网段（对应 3.12 题第 4 步 B→A）。',
  },
  {
    abbr: 'Aging Time',
    full: 'MAC / FDB Aging Time (Default 300s)',
    zh: '老化时间（有效时间）',
    parts: [
      { word: 'Aging', meaning: '超时自动清理未再出现的表项' },
      { word: 'Time', meaning: 'Linux 与常见交换机默认 300 秒' },
    ],
    tip: '防止设备拔线或换口后转发表永远指着旧端口，也能避免内存被历史旧地址塞满。',
  },
  {
    abbr: 'STP / RSTP',
    full: 'Spanning Tree Protocol (802.1D) / Rapid STP (802.1w)',
    zh: '生成树协议 / 快速生成树协议',
    parts: [
      { word: 'Spanning Tree', meaning: '把带环拓扑裁剪成无环生成树' },
      { word: 'Rapid', meaning: '把断线收敛时间从 30~50s 缩短至秒级' },
    ],
    tip: '多网桥或交换机接成物理环路时，STP 通过逻辑阻塞冗余端口防止广播风暴，断线时再自动解锁备用线。',
  },
  {
    abbr: 'DSA / switchdev',
    full: 'Distributed Switch Architecture / Switch Device Model',
    zh: 'Linux 交换芯片硬件卸载框架',
    parts: [
      { word: 'DSA', meaning: '管理多口交换芯片（如家用硬路由）' },
      { word: 'switchdev', meaning: '把 Linux 内核 FDB/VLAN 下发给硬件 ASIC' },
    ],
    tip: '让 OpenWrt / Linux 既保持统一软件接口，又能在千兆/万兆跑满时由交换芯片硬件零 CPU 线速转发。',
  },
];
