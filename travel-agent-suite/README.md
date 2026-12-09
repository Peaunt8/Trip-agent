# Travel Agent Suite · 多 Skill 旅游 Agent 插件套件

一套遵循 **「1 个总控路由 + 1 份公共数据契约（`trip.json`）+ 6 个单一职责子 Skill」** 架构的模块化旅游 Agent 插件包，将情报核验、行程排程、高分宿食选品、视觉配图、杂志级 H5 渲染与自动化质检交付彻底解耦。

## 为什么采用多 Skill 架构？

- **渐进式披露（Context Economy）**：每个 Skill 控制在 80–120 行，只在命中任务时加载，避免 500+ 行单文档引发的指令漂移。
- **变更轴隔离**：改车次/攻略规则不动 CSS，换酒店预算不动时间轴，升级 UI 字体不动业务数据。
- **单一事实来源（`schemas/trip.schema.json`）**：上游只写各自负责的结构化字段，下游 `travel-h5-builder` 只读渲染，支持全链路生成也支持单点热更新。
- **确定性任务脚本化**：字号红线校验、0 Emoji 扫描、MD5 去重与离线内联打包交由 `validate.py` / `build_offline.py` 确定性执行。

## 目录与 Skill 分工

```text
travel-agent-suite/
├── plugin.json                              # Antigravity 标准插件清单
├── assets/logo.svg                          # 插件图标
├── rules/AGENTS.md                          # 全局路由、增量 patch 与反幻觉红线
├── schemas/trip.schema.json                 # 公共行程数据契约（支持国内 cn + 出境 intl 双模式）
├── scripts/
│   ├── doctor.py                            # 一键环境体检（缺依赖自动给出降级路径）
│   ├── init_trip.py                         # 一条命令初始化新行程项目骨架
│   └── patch_trip.py                        # 安全增量修改（自动备份 + ID 保护 + Diff + 自动编译质检）
└── skills/
    ├── travel-orchestrator/SKILL.md         # 0. 总控路由 + 问卷 + 人工确认卡点
    ├── travel-intel-research/SKILL.md       # 1. 12306 车次/放票窗口/小红书去水核验
    ├── travel-itinerary-planner/SKILL.md    # 2. 路线排程 + Plan A/B 兜底 + 按人/公用清单
    ├── travel-stay-food-curator/SKILL.md    # 3. 预算封顶高分酒店/餐饮比价 + 精准 navKeyword
    ├── travel-visual-assets/                # 4. 杂志级封面 + 酒店多图反撞脸 + 压缩管线
    │   ├── SKILL.md
    │   └── scripts/optimize_images.py       # 自动缩放 <=1200px + JPEG 84 + MD5 去重
    ├── travel-h5-builder/                   # 5. 纯粹的杂志级 H5/PWA 渲染引擎
    │   ├── SKILL.md
    │   ├── scripts/build_site.py            # trip.json -> data.js + 同步 title/manifest
    │   ├── reference/design-system.md
    │   ├── reference/patterns.md
    │   └── templates/starter/               # 解耦模板：index.html + engine.js + trip.json + sw.js + manifest.json + vendor/
    └── travel-ship-sync/                    # 6. 自动质检 + 单文件离线打包 + 无遮挡发布
        ├── SKILL.md
        └── scripts/
            ├── validate.py
            └── build_offline.py
```

## 30 秒快速上手（Quickstart）

1. **安装到你的 Agent 工具**：
   - **Antigravity（全局）**：将整个 `travel-agent-suite/` 复制到 `~/.gemini/config/plugins/travel-agent-suite/`
   - **项目级通用（Antigravity / Cursor / Claude Code 等）**：复制到项目根目录 `.agents/plugins/travel-agent-suite/`
2. **一键环境体检（可选）**：
   ```bash
   python travel-agent-suite/scripts/doctor.py
   ```
   > 零门槛保障：**即使没有生图工具、没有 Node.js、没有海外云账号**，也能完整生成带杂志等高线封面的 `< 2MB` 微信直传离线单文件 H5。
3. **6 句复制即用的万能触发词**：
   - **新建国内游**：「帮我规划一个 5 天 4 晚冬季雪山 6 人小团行程，做成手机可交互 H5 并打包离线版」
   - **新建出境游**：「规划一个 5 天日本京都赏枫 2 人自由行（出境 Google Maps 导航），生成手机 H5」
   - **单点查情报**：「查一下长白山到延吉有哪些下午高铁，放票时间是什么时候？」
   - **局部安全改行程**：「只把 Day 2 晚饭换成一家当地高分餐厅，别动其他天和已勾选清单」
   - **换高分酒店**：「在长白山北坡重新筛 3 家 1500 以内高分温泉酒店，配多角度图片放进抢票页」
   - **质检并发布**：「跑一下质检脚本，打包单文件离线版，顺便帮我准备线上部署目录」
