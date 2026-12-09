# Travel Agent Suite · 多 Skill 旅游 Agent 与长白山旗舰参考项目

本仓库用于 **Windows ↔ Mac 双机协同开发**，完整包含：

1. **`travel-agent-suite/`** — 多 Skill 旅游规划与杂志级 H5 渲染插件源码（1 个总控路由 + `trip.json` 单一数据契约 + 6 个单一职责子 Skill + `doctor.py` / `init_trip.py` / `patch_trip.py` / `build_site.py` / `optimize_images.py` / `validate.py` / `build_offline.py`）
2. **`v2-preview/changbaishan-v2/`** — 长白山跨年 2027 旗舰参考项目源文件（`trip.json` + `data.js` + `engine.js` + `index.html` + `sw.js` + `manifest.json` + `vendor/` + `images/`）
3. **`skill-upgrade-plan.md` & `skill-upgrade-video-demo.html`** — 产品升级规划文档与演示稿

> 已自动忽略 `.netlify/`、`travel-agent-suite.zip`、`*-offline.html`、`changbaishan-v2-deploy/` 等构建产物与大视频文件，保持仓库轻量整洁。

---

## Mac 端 1 分钟快速拉取与协同开发

```bash
# 1. 拉取仓库
git clone <你的仓库地址>
cd <仓库目录>

# 2. 环境自检（自动识别 macOS Python / Node / Pillow / 降级能力）
python3 travel-agent-suite/scripts/doctor.py

# 3. 安装插件到 Mac 全局 Antigravity 目录（修改 Skill 后随时重跑同步）
mkdir -p ~/.gemini/config/plugins
rsync -a --delete travel-agent-suite/ ~/.gemini/config/plugins/travel-agent-suite/
```

---

## 日常双机协同工作流

```bash
# 开始改动前先拉最新代码
git pull --rebase

# 修改长白山 trip.json 后：编译 -> 质检 -> 打包单文件离线版
python3 travel-agent-suite/skills/travel-h5-builder/scripts/build_site.py v2-preview/changbaishan-v2
python3 travel-agent-suite/skills/travel-ship-sync/scripts/validate.py v2-preview/changbaishan-v2
python3 travel-agent-suite/skills/travel-ship-sync/scripts/build_offline.py v2-preview/changbaishan-v2

# 改完提交并推送到远程，另一台电脑 git pull 即同步
git add .
git commit -m "feat: update travel skill or trip data"
git push
```
