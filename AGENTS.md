# AGENTS.md — 计网作业互动笔记合集规范

本仓库（`jmu-network-course`）是按学习通章节目录顺序整理的《计算机网络》互动讲解站点，部署于 GitHub Pages（`vite.config.ts` 使用 `base: './'` + Hash 路由 + `.github/workflows/deploy.yml`）。

## 1. 新增题目统一页面结构（至少三个板块）

以后每新增一节/一道学习通作业页面，默认采用以下 **「顶部轻折叠 + 三大板块」** 结构，并配锚点跳转按钮：

1. **顶部标题区 + 锚点跳转条 + 轻折叠（默认收起）**
   - 返回章节目录按钮 + 章节/题号面包屑（如 `第 3 章 · 数据链路层 · 3.3 点对点信道概述 · 简答题 1`）
   - 3 个锚点跳转按钮：`01 想应试看这里` / `02 想学真实工业看这里` / `03 总结与笔记`
   - 可选：默认收起的「纯小白生活比喻」折叠卡片（使用 CSS `grid-template-rows: 0fr -> 1fr` + `opacity` + 箭头 `rotate-180` 顺滑展开/收起动画）

2. **板块 01 · 想应试看这里**
   - 紧扣主流教材（如谢希仁《计算机网络》）与学习通题目考点
   - 提供可交互演示 / 验算器 / 模拟实验；若涉及字节或编码，增加**默认隐藏、带展开动画**的原始 `HEX / BIN` 查看面板
   - 提供**精简版（手写友好） / 完整版（采分点全）**一键复制参考答案

3. **板块 02 · 想学真实工业看这里**
   - 补充工程中真正落地的协议标准与取舍（如 PPP、HDLC、以太网 802.3、Wi-Fi 802.11、DWDM、4G/5G OFDMA、GPS/北斗、SFP+ 光模块等）
   - 与教材教学示意区分开，避免混淆口径

4. **板块 03 · 总结与笔记**
   - 一张 3–4 列横向对照表：`知识点 / 问题` · `生活比喻` · `应试教材口径` · `真实工业实现`
   - **英文核心术语、缩写与公式字母来源卡片**（复用 `src/components/GlossaryCard.tsx` + 集中维护在 `src/data/glossary.ts`）：列出本节关键缩写的**完整英文单词短语**、逐词拆解、易混避坑提醒（如 `CSMA/CD` = Carrier Sense Multiple Access with Collision Detection、`Propagation Delay` vs `Transmission Delay`、`WDM` = Wavelength），以及涉及公式字母的由来（如 `R` = Rate、`τ` = 希腊字母 tau 对应固定 time、`λ` = lambda 波长、`M/P/r/Q`），统一加 `no-print` 放在对照表与手抄笔记之间
   - `.notebook-paper` 横线纸风格「简洁手写笔记」卡片，支持 `window.print()` 打印 / 另存 PDF（非打印区加 `no-print`）
   - 可顺手注明不同教材的术语差异（如「差错检测」vs「差错控制」）和下一节预告

## 2. 目录与路由约定

- 页面文件按章、节号归档：
  - `src/pages/HubPage.tsx` — VitePress 风格欢迎首页（无侧边栏全宽 Hero + 特性卡 + 按 `chapterNum`、`sectionCode` 排序的章节索引）
  - `src/pages/ch02/Sec2_10_CdmaPage.tsx` → `#/ch02/2.10`
  - `src/pages/ch02/MultiplexingPage.tsx` → `#/ch02/2.11`
  - `src/pages/ch03/Sec3_3_DataLinkPage.tsx` → `#/ch03/3.3`
  - `src/pages/ch03/Sec3_6_CrcPage.tsx` → `#/ch03/3.6`
  - `src/pages/ch03/Sec3_7_DataLinkDiscussionPage.tsx` → `#/ch03/3.7`
  - `src/pages/ch03/Sec3_8_TopologyPage.tsx` → `#/ch03/3.8`
  - `src/pages/ch03/Sec3_10_CsmaCdPage.tsx` → `#/ch03/3.10`
- 章节文档页采用类似学习通的**左侧可伸缩章节目录**（`src/components/SidebarNav.tsx`，桌面端可收起并记住状态、移动端抽屉弹出，支持搜索与按章折叠），自动读取 `src/data/assignments.ts` 排序生成；欢迎首页隐藏侧边栏以保持开阔视野。
- 每次新增题目需同步更新 `src/data/assignments.ts`、`src/App.tsx`（路由渲染）与 `README.md`。

## 3. UI 与技术红线

- **深浅主题**：Tailwind CSS v4 使用 `@custom-variant dark (&:where(.dark, .dark *));`，默认**跟随系统**并放在顶部导航栏右上角切换（`系统 / 白天 / 黑夜`）；所有新增容器、文字、边框必须成对编写 `dark:*` 样式，Canvas 动画需接收 `isDark` 适配双色。
- **折叠与微交互动画**：所有展开/收起面板统一使用平滑 `grid-template-rows` + `opacity` 过渡与图标 `rotate-180`。
- **隐私保护**：公开站点代码中不得嵌入个人学号、班级隐私截图或教师真实姓名。
- **构建校验**：改动完成后运行 `npm run build` 和 `tsc --noEmit` 确保零报错。
