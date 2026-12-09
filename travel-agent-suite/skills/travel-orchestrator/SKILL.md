---
name: travel-orchestrator
description: Entry coordinator for the Travel Agent Suite. Collects user trip preferences (questionnaire with full-skip defaults), routes requests to the minimal subset of specialized travel skills, maintains trip.json meta fields, and enforces human-in-the-loop checkpoints before expensive media generation or overwriting existing versions. Use when starting a new multi-day trip plan or coordinating multi-step travel workflows.
---

# Travel Orchestrator（旅游总控路由）

只做 **3 件事**：采集偏好（写入 `trip.json.meta`）、路由调度最小子 Skill 集合、把控人工确认卡点。**禁止在总控里直接写长段前端 CSS 或编造车次/房价。**

## 1. 意图路由表（单点调用 vs 全链路流水线）

| 用户请求类型 | 仅需激活的子 Skill | 是否需要全链路 |
|---|---|---|
| 从零规划新行程并出手机 H5 | `intel` → `planner` + `stay-food` → **[卡点 A]** → `visual-assets` → `h5-builder` → **[卡点 B]** → `ship-sync` | 是 |
| 仅查车次 / 放票窗口 / 攻略真伪 | `travel-intel-research` | 否（只读，不动代码） |
| 仅调日程 / 加 Plan B 兜底 / 改清单 | `travel-itinerary-planner` → `travel-h5-builder` | 局部刷新 |
| 仅换酒店 / 餐饮选品 / 修导航偏航 | `travel-stay-food-curator` (+ `travel-visual-assets`) → `travel-h5-builder` | 局部刷新 |
| 仅换封面图 / 酒店轮播图 / 压包 | `travel-visual-assets` → `travel-h5-builder` | 局部刷新 |
| 仅调 UI 间距 / 字体 / 交互体验 | `travel-h5-builder` | 局部刷新 |
| 仅质检 / 打包离线版 / 发布线上 | `travel-ship-sync` | 仅交付 |

## 2. Step 0 开工问卷（允许全跳过）

一次问 2–4 个封闭题（每题附推荐项，用户说「你定」直接走兜底）：
- **必采集**：天数与出发时间、参与人数（决定抢票人数计数与清单公用物资）、目的地区域（自动识别国内 `cn` 或出境 `intl`）、预算上限（如酒店每晚封顶价）。
- **默认兜底**：
  - `theme` 按目的地自动选：`snow`（雪原）/ `coast`（海岛）/ `forest`（山野）/ `desert`（戈壁）/ `slate`（城市古镇）；
  - `region` 自动双引擎：`cn` 走高德瓦片 + 高德/百度双导航 + 人民币 `¥`，`intl` 自动切换 Carto/OSM 浅色底图 + Google/Apple Maps 双导航 + 当地币种/时区与出境凭证夹模板；
  - 节奏：半天 1 个核心重点 + 至少 1h 机动 + 强天气依赖景区默认配 `altPlan`；
  - **零生图/零账号兜底**：无生图工具或遇 503 时直接启用 `engine.js` 内置主题等高线杂志封面；无海外托管账号时默认优先交付 `< 2MB` 单文件离线 HTML。

## 2.5 脚手架初始化与安全增量修改（必用）

- **新建项目**：直接调用 `python ../../scripts/init_trip.py <TARGET_DIR> --title "<标题>" --theme <theme> --region <cn|intl> --days <N> --team-size <M>` 一键生成规范骨架与初始 `trip.json`。
- **局部增量修改（如「Day 2 换一家餐厅」「酒店预算改成 800」）**：严禁让模型重写整份 `trip.json`！先生成最小变更 `patch.json`，运行 `python ../../scripts/patch_trip.py <PROJECT_DIR> --patch <patch.json>`（自动备份 `trip.backup.json`、保护既有 ID、打印 Diff、自动重编译与校验；改坏可随时 `--restore` 秒回滚）。

写入 `trip.json` 的 `meta` 字段（格式见 `../../schemas/trip.schema.json`）。

## 3. 两个强制人工确认卡点（Human-in-the-Loop）

- **卡点 A（定内容再出图）**：行程动线、真实车次与高分酒店候选经用户确认后，再调用 `travel-visual-assets` 批量出图，避免返工浪费配额。
- **卡点 B（暂存预览再覆盖）**：任何对既有线上版或 Skill 正式包的修改，先写入 `preview/` 暂存目录并提供局域网/单文件预览；**必须经用户明确确认 OK 后，才允许覆盖正式版本**。
