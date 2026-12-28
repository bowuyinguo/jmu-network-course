# jmu-network-course · 计网作业互动笔记合集

按学习通章节目录顺序整理的《计算机网络》作业讲解与交互演示合集。

## 目录结构（按章节/题号归档）

- `src/pages/HubPage.tsx` — 总览目录首页（自动按章、节排序）
- `src/pages/ch02/Sec2_10_CdmaPage.tsx` — **2.10 我的地盘我做主：码分复用技术**（简答 1–2 规范整理 + 单选 3 码片内积逐位验算器 + 手写感笔记）
- `src/pages/ch02/MultiplexingPage.tsx` — **2.11 第三次练兵 · 讨论题**：常见的复用技术之我见（FDM / TDM / WDM / CDM 实时动画）
- `src/pages/ch03/Sec3_3_DataLinkPage.tsx` — **3.3 点对点信道概述 · 简答题 1**：数据链路层要解决的三个基本问题（封装成帧 / 透明传输 / CRC 差错检测 + 手写感笔记）
- `src/pages/ch03/Sec3_6_CrcPage.tsx` — **3.6 差错检测 · 计算题 1**：CRC 模 2 长除法动画与可靠传输辨析
- `src/pages/ch03/Sec3_7_DataLinkDiscussionPage.tsx` — **3.7 第五次练兵 · 讨论题**：数据链路层三大基本问题之我见
- `src/pages/ch03/Sec3_8_TopologyPage.tsx` — **3.8 局域网的数据链路层**：四大拓扑结构图解（独有 2 题 + 重复题跳转 3.10）
- `src/pages/ch03/Sec3_10_CsmaCdPage.tsx` — **3.10 CSMA/CD 协议**：争用机制、2τ 碰撞动画、四种带宽机制与 Payload 剥洋葱
- `src/pages/ch03/Sec3_11_MacFramePage.tsx` — **3.11 以太网的 MAC 帧**：48 位 MAC 地址拆分器与 Ethernet II 64~1518B 帧长填充
- `src/pages/ch03/Sec3_12_BridgePage.tsx` — **3.12 透明网桥**：双网桥 4 步转发表推演动画、简答题精讲、Linux v6.12 内核源码对照与手抄笔记
- `src/pages/ch03/Sec3_15_Ch3SummaryPage.tsx` — **3.15 第六次练兵 · 讨论题**：第三章内容的总结、收获与拓展（透明网桥自学习与 VLAN 802.1Q 交互实验台 + 讨论帖生成器 + 全章手抄笔记）
- `src/data/assignments.ts` — 章节与哈希路由注册表

## GitHub Pages 自动部署

仓库已内置 `.github/workflows/deploy.yml` 且 `vite.config.ts` 已配置 `base: './'`（配合 Hash 路由）。

1. 推送代码到 `main` 分支
2. 在 GitHub 仓库进入 **Settings → Pages → Build and deployment**
3. 将 **Source** 切换为 **GitHub Actions**，等待工作流完成即可访问。
