---
name: travel-h5-builder
description: Pure magazine-grade mobile H5 rendering engine. Reads a structured trip.json contract and renders a responsive 5-tab travel web app (Aman Resorts quiet-luxury typography with async Noto Serif SC, Airbnb 2026 floating glass pill TabBar, multi-photo swipeable carousels + Lightbox, Plan A/B switcher synced with keyless Leaflet map + anti-overlap/zoom guardrails, per-person local Checklist, Ticket countdown + .ics export, and local-only Document Vault). Use when building or refining travel H5 UI/UX without touching upstream research logic.
---

# Travel H5 Builder（纯粹的杂志级 H5 渲染引擎）

**唯一职责**：只读 `trip.json` 数据契约，运行 `scripts/build_site.py` 编译生成 `data.js`，配合零硬编码通用渲染引擎 `engine.js`、`index.html`、`manifest.json`、`sw.js` 与 `vendor/leaflet.*` 渲染为可直接手机交互的杂志级 PWA/H5。**不再负责联网查车次、编攻略或筛酒店**（这些已剥离至上游 Skill）。

完整设计基线见 `reference/design-system.md`，代码范式见 `reference/patterns.md`，开箱即用旗舰模板见 `templates/starter/`，编译脚本见 `scripts/build_site.py`：
```bash
python scripts/build_site.py <PROJECT_DIR>
```

## 1. 顶级杂志感视觉与字体体系（Aman + Airbnb 2026）

- **宋黑混血零阻塞字体**：
  - 标题用 `500` 克制字重 + 宽字距（`letter-spacing: 0.05–0.12em`）衬线栈，正文用系统无衬线体（行高 `1.75`），所有时刻/票价/倒计时启用 `font-variant-numeric: tabular-nums`；
  - 首屏 **0 外链阻塞**，页面 `window.load` 后异步注入中文网字计划按需分包 CSS（`Noto Serif SC`，带 `font-display: swap`，离线/断网无缝回退系统宋体绝不白屏）。
- **严格 6 档字号与间距红线**：仅用 `11 / 13 / 15 / 17 / 22 / 30`（+ Day 标题 `28`、Hero `34`）与 `4 / 8 / 12 / 16 / 24 / 32`，**零 `12px / 14px` 违规**；首日 `.day:first-child .day-head` 顶部收紧为 `12px`，避免吸顶栏下方留白过开。
- **悬浮毛玻璃胶囊底栏**：Airbnb / iOS 26 风格（左右留白 `14px`、底部抬起 `max(12px, env(safe-area-inset-bottom))`、`border-radius: 999px`、`backdrop-filter: saturate(190%) blur(20px)`），物理避开底部手势条与第三方角标干扰。
- **禁用 Emoji**：全部图标走 Lucide 单色线性 SVG `icon()` 辅助函数。

## 2. 5 Tab 核心交互架构（必含能力）

1. **行程 (`page-trip`)**：沉浸式 Hero（全出血实景图 + 电影暗角 + 顶部 **Open-Meteo 免 Key 实时天气胶囊** + 轻视差；遇大风 ≥ 35 km/h 或强雪自动展示天气折叠条并支持一键切换 `altPlan` 兜底）→ 吸顶 Day 索引 → 章节式 Day 头 → **整日 `altPlan` 分段开关 & 节点级 `choiceGroup` 单卡二选一** → 时间轴卡（右上角「地图直达」按钮 + 严格语义 `时长/门票/人均/预约/提示/地址` 左基线对齐 + 复制地址）→ 比价卡（`flex-wrap: wrap` 防窄屏裁切）→ 兜底横滑走廊 → 折叠路线图。
2. **地图 (`page-map`)**：Keyless Leaflet + 高德栅格瓦片（**必设 `maxNativeZoom: 14`** + 点位 `zoom` 上限防山区发糊），同日 `< 0.008°` 近距离点位自动放射状微偏移防重叠；读取当前激活 Plan A/B 实时同步；联网浏览过的瓦片由 `sw.js` 自动做弱网缓存。
3. **抢票 (`page-ticket`)**：支持 **多图左右滑动轮播（`scroll-snap-type: x mandatory` + `1/N` 计数 + 圆点）与多图 Lightbox（左右切换/Esc 关闭）**、实时倒计时、纯前端 RFC 5545 **`.ics` 系统日历导出**（提前 30m/5m 双闹钟）、高德看实景链接、多人出票 `- X/N +` 计数器、一键生成 `#sync=` 同步链接发群。
4. **清单 (`page-gear`)**：显式说明 **按个人手机 `localStorage` 独立保存不互串**；顶部进度条（100% 切换翡翠绿完成态）+ `全部/未备/公用` 筛选 + 公用物资内联认领器 + **零后端 URL `#sync=` 同步链接**（仅编码 `shared` 公用认领、抢票计数与 Plan A/B 选择，队友点开确认合并时**绝不覆盖其个人清单与本机凭证夹**）+ 一键复制未完成清单文字发群。
5. **工具 (`page-tools`)**：分段切换 **本地私密出行凭证夹**（航班/酒店确认号/司机 `tel:` 一键拨号/团员购票快查表，绝不写入同步链接或上传云端）与 **采信来源审计页**。
6. **PWA 弱网离线缓存 (`manifest.json` + `sw.js`)**：在 `https://` 与 `localhost` 下自动注册 Service Worker，预缓存核心骨架并对高德瓦片启用 Stale-While-Revalidate，`file://` 离线单文件模式下静默跳过。
7. **底部详情 Sheet**：跟手下拉手势关闭 + 遮罩关闭 + `Esc` 关闭；**最高频主按钮「高德导航」居左**，配合 `buildNavUrl()` 严格使用 `navKeyword` 或核实坐标，杜绝正则截断地址。
