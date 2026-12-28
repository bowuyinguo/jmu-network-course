import { CheckCircle2 } from 'lucide-react';

interface BandwidthMechanism {
  optionKey: 'A' | 'B' | 'C' | 'D';
  name: string;
  en: string;
  badge: string;
  analogy: string;
  examples: { title: string; detail: string }[];
  tradeoff: string;
  isCorrect?: boolean;
  tone: {
    card: string;
    keyBg: string;
    label: string;
  };
}

const MECHANISMS: BandwidthMechanism[] = [
  {
    optionKey: 'A',
    name: '争用带宽',
    en: 'Contention / Random Access',
    badge: '本题答案',
    analogy: '微信群自由抢麦：谁听见没人说话就抢着发，撞话就各自停一下、随机等一会儿再说。',
    examples: [
      {
        title: '经典有线以太网 CSMA/CD',
        detail: '早期同轴电缆 / 集线器（Hub）半双工共享总线，边发边听、冲突停发。',
      },
      {
        title: 'Wi-Fi 无线局域网 CSMA/CA',
        detail: '无法边发边听，先退避监听 + 等 ACK 确认（大包可叠加 RTS/CTS）。',
      },
      {
        title: 'ALOHA / 时隙 ALOHA',
        detail: '早期夏威夷群岛无线数据网，争用型随机接入协议的鼻祖。',
      },
    ],
    tradeoff: '无中心调度、人少时延迟极低；节点一多撞车频繁，有效带宽骤降。',
    isCorrect: true,
    tone: {
      card: 'border-emerald-400/80 dark:border-emerald-700/80 bg-emerald-50/45 dark:bg-emerald-950/25',
      keyBg: 'bg-emerald-600 text-white',
      label: 'text-emerald-700 dark:text-emerald-400',
    },
  },
  {
    optionKey: 'B',
    name: '预约带宽',
    en: 'Reservation / Scheduled',
    badge: '提前排班',
    analogy: '提前在会议室日程表占好「10:00–10:15」，到点直接开讲，别人不会跟你抢。',
    examples: [
      {
        title: '卫星通信 DAMA / 预约 ALOHA',
        detail: '传播延迟很大，撞一次太亏——先发短请求包把未来时隙订下来再传数据。',
      },
      {
        title: '2G GSM / 传统电路交换电话',
        detail: '通话建立时就独占一条固定时隙或频率通道（TDMA / FDMA 预留）。',
      },
      {
        title: '5G 基站上行调度 · 工业 TSN',
        detail: '基站或控制器提前下发排班表（UL Grant），保证机械臂/车控低抖动。',
      },
    ],
    tradeoff: '一旦排好几乎不撞车、时延可预期；但多出预约信令开销，发小短包不划算。',
    tone: {
      card: 'border-slate-200 dark:border-slate-700/90 bg-slate-50/70 dark:bg-slate-800/40',
      keyBg: 'bg-sky-600 text-white',
      label: 'text-sky-700 dark:text-sky-400',
    },
  },
  {
    optionKey: 'C',
    name: '循环使用带宽',
    en: 'Round-Robin / Token / Polling',
    badge: '轮流拿麦',
    analogy: '围成一圈击鼓传花：拿到唯一话筒的人才能开口，说完必须顺手传给下一位。',
    examples: [
      {
        title: '令牌环 Token Ring（802.5）与 FDDI',
        detail: '环上循环传递一个“令牌帧”，只有握住令牌的机器才能发数据。',
      },
      {
        title: '令牌总线 Token Bus（802.4）',
        detail: '物理上是总线，但按逻辑序号依次把令牌接力传下去，避免冲突。',
      },
      {
        title: '蓝牙主从轮询 · 工业 Modbus',
        detail: '主站像班主任点名一样按 1→2→3→1 逐个问“有没有数据要发？”。',
      },
    ],
    tradeoff: '绝对公平、重载也不撞车；但网络很闲时也要干等令牌/点名转一圈。',
    tone: {
      card: 'border-slate-200 dark:border-slate-700/90 bg-slate-50/70 dark:bg-slate-800/40',
      keyBg: 'bg-amber-600 text-white',
      label: 'text-amber-700 dark:text-amber-400',
    },
  },
  {
    optionKey: 'D',
    name: '按优先级分配带宽',
    en: 'Priority Arbitration / QoS',
    badge: '急事优先',
    analogy: '路口遇到救护车先放行，私家车和外卖车靠边让道——谁事更急谁先用路。',
    examples: [
      {
        title: '汽车 CAN 总线非破坏性仲裁',
        detail: '报文 ID 越小优先级越高；刹车与座椅加热同发时，后者自动让线、刹车零损毁发完。',
      },
      {
        title: 'Wi-Fi WMM（802.11e）与路由器 QoS',
        detail: '语音通话、联机游戏数据包排在网盘下载和系统更新前面优先发出。',
      },
      {
        title: '交换机 802.1p / IP DSCP 区分服务',
        detail: '企业网为视频会议、金融交易打高优先级标签，保障关键业务不卡顿。',
      },
    ],
    tradeoff: '能牢牢保住关键/实时业务；但若高优先级源源不断，低优先级可能“饿死”。',
    tone: {
      card: 'border-slate-200 dark:border-slate-700/90 bg-slate-50/70 dark:bg-slate-800/40',
      keyBg: 'bg-indigo-600 text-white',
      label: 'text-indigo-700 dark:text-indigo-400',
    },
  },
];

interface BandwidthMechanismsCardProps {
  embedded?: boolean;
}

export function BandwidthMechanismsCard({ embedded = false }: BandwidthMechanismsCardProps) {
  const inner = (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
        <div className="space-y-0.5">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            四种带宽使用机制 · 真实协议与生活例子对照
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            对应单选题 4 个选项：遇到“同一条线大家都想发”时，工程界一共发展出这 4 套抢麦规则
          </p>
        </div>
        <span className="text-[11px] font-mono text-slate-400 whitespace-nowrap">
          无中心抢 → 提前订 → 轮流来 → 看急缓
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {MECHANISMS.map((m) => (
          <div
            key={m.optionKey}
            className={`p-4 rounded-xl border space-y-3 text-xs ${m.tone.card}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-6 h-6 rounded-full font-mono text-xs font-bold flex items-center justify-center shrink-0 ${m.tone.keyBg}`}
                >
                  {m.optionKey}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {m.name}
                    </span>
                    {m.isCorrect && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    )}
                  </div>
                  <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {m.en}
                  </div>
                </div>
              </div>
              <span className={`font-mono text-[11px] font-semibold whitespace-nowrap ${m.tone.label}`}>
                {m.badge}
              </span>
            </div>

            <p className="leading-relaxed text-slate-700 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-slate-100">生活类比：</strong>
              {m.analogy}
            </p>

            <ul className="space-y-1.5 border-t border-slate-200/80 dark:border-slate-700/70 pt-2.5">
              {m.examples.map((ex) => (
                <li key={ex.title} className="leading-relaxed text-slate-600 dark:text-slate-300">
                  <span className={`font-semibold ${m.tone.label}`}>{ex.title}</span>
                  <span className="text-slate-400 dark:text-slate-500"> · </span>
                  <span>{ex.detail}</span>
                </li>
              ))}
            </ul>

            <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 border-t border-dashed border-slate-200 dark:border-slate-700/70 pt-2">
              <strong>利弊：</strong>
              {m.tradeoff}
            </p>
          </div>
        ))}
      </div>

      <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/45 border border-slate-200 dark:border-slate-700/80 rounded-lg px-3.5 py-2.5">
        <strong>补充边界：</strong>真实系统常常混用——例如 <strong>Wi-Fi</strong> 主体是争用（A），但大帧前可发{' '}
        <span className="font-mono">RTS/CTS</span> 短暂“局部预约”（B），同时还带{' '}
        <span className="font-mono">WMM</span> 语音高优先级队列（D）；<strong>汽车 CAN 总线</strong>则是把“总线防反射终端电阻”和“按优先级仲裁（D）”结合在一起的经典工程设计。
      </p>
    </div>
  );

  if (embedded) return inner;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
      {inner}
    </div>
  );
}
