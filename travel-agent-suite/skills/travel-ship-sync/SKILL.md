---
name: travel-ship-sync
description: Handles pre-handoff automated QA validation, self-contained single-file offline HTML bundling (inlining Leaflet + base64 images + file:// storage polyfill), clean deploy folder assembly, no-badge static hosting deployment (Cloudflare Pages / EdgeOne Pages / GitHub Pages primary, Netlify Drop fallback), and optional lightweight cloud sync for shared group checklists. Use when validating, packaging, or publishing a built travel H5.
---

# Travel Ship & Sync（自动质检、离线打包与无遮挡发布）

**唯一职责**：把 `travel-h5-builder` 渲染好的 H5 做完自动化质检、三通道打包、无遮挡线上发布，以及按需扩展多人云协同。**不负责修改行程内容或视觉设计。**

## 1. 交付前自动化质检门禁（必跑）

发布或交付前必须运行本 Skill 自带的确定性校验脚本：

```bash
python3 scripts/validate.py <PROJECT_DIR>
```

脚本自动拦截 7 类常见回归（同时兼容 `trip.json + data.js + engine.js` 解耦架构与旧版 `app.js`）：
1. `trip.json` 契约必填字段（`meta.tripId`、`places[].navKeyword`）与 `places/tickets/gear` ID 唯一性；
2. `node --check` 校验 `data.js`、`engine.js`、`sw.js`（或旧版 `app.js`）语法；
3. `index.html` 中出现 `12px / 14px`（含 `.5px`）违规字号或 Google Fonts 阻塞外链；
4. HTML / JS / JSON 源码中混入彩色 Emoji；
5. 模板字符串双转义 `${'${'}` 或脆弱正则 `addr.replace(/（[^）]*）/g, '')`；
6. `places[].dur` 中误塞「人均/订位/车厢」等非时长字段；
7. 引用的本地图片缺失、MD5 字节完全重复，或非封面图超 300 KB 告警。

## 2. 三通道打包与纯净部署目录

1. **纯净公网目录 (`deploy/`)**：仅拷贝 `index.html`、`data.js`、`engine.js`、`manifest.json`、`sw.js`、`vendor/`、`images/`（排除草稿、`trip.json` 源草稿或按需保留、PDF 与离线大包）。
2. **单文件离线 HTML（微信直传 / 进山断网可用）**：
   ```bash
   python scripts/build_offline.py <PROJECT_DIR> <PROJECT_DIR>/<name>-offline.html
   ```
   自动剥离 `file://` 不需要的 `manifest` 标签，按序内联 `vendor/leaflet.css`、`vendor/leaflet.js`、`data.js`、`engine.js`（兼容旧版 `app.js`）、所有引用的本地图片（base64）与 `file://` Web Storage polyfill，并自动转义 `</script>`；若单文件 > 5MB 自动告警提示运行 `optimize_images.py`。
3. **源码 ZIP 移交包**：打包 `trip.json`、`index.html`、`data.js`、`engine.js`、`manifest.json`、`sw.js`、`vendor/`、`images/`。

## 3. 零账号默认交付与公网托管通道策略

| 优先级 | 通道 | 适用场景与防坑注意项 |
|---|---|---|
| **默认零门槛** | **单文件离线 HTML（`< 2MB`）** | **无需任何云账号、无需部署**，直接发微信群双击即开，断网/飞行模式可用；任何用户都能 100% 跑通的保底交付物 |
| **公网主推** | **Cloudflare Pages** / **EdgeOne Pages** / **GitHub Pages** | 国内可达且无免费版角标遮挡；EdgeOne Pages 国内访问延迟最低，GitHub Pages 零成本永久免费 |
| **公网极速** | **Netlify CLI / Netlify Drop** (`https://app.netlify.com/drop`) | 5 秒命令行推送（`npx netlify-cli deploy --prod --dir deploy/`）或拖拽上线。<br>**重要防坑（必查）**：Netlify Credit-based Free 套餐（2026-07-28 后新建团队）默认将新项目设为 **Private（仅限自己登录查看）**！发布后务必做一次未登录 HTTP 200 检测，若出现 `edge-access` 登录跳转，提醒用户在 `https://app.netlify.com/projects/<site>/configuration/general/#project-visibility` 切换为 **Public** |

## 4. 零后端群同步与可选云协同双层存储

- **默认内置零后端同步（#sync= URL 快照）**：`personal` 个人清单与 `vault` 凭证夹严格保留在本机 `localStorage` 不互串；点「生成同步链接发群」仅把 `shared` 公用认领、抢票计数与 Plan A/B 路线选择编码进 URL `#sync=...`，队友打开点确认合并即可同步，零服务器、零账号、永久免费。
- **进阶实时云同步（按需）**：当用户明确需要 6 人免发链接实时同步时，可将 `shared` 认领与 `tickets` 计数对接 Cloudflare Pages Functions + Workers KV（按 `tripId` 读写 JSON）。
