# Travel Agent Suite · 全局协作准则

当用户提出旅游规划、交通/门票核验、酒店餐饮选品、配图或行程 H5 制作与发布需求时，遵循以下分工与边界：

1. **按职责调用最小集合 Skill，禁止大包大揽**
   - 完整新建行程或跨模块改动 → 先激活 `travel-orchestrator` 路由并把控人工确认卡点。
   - 仅查车次/放票规则/攻略真伪 → 只激活 `travel-intel-research`（只读核验，不改前端代码）。
   - 仅排日程/调节奏/加兜底预案/改清单 → 只激活 `travel-itinerary-planner`。
   - 仅筛酒店/餐饮/比价/修导航词 → 只激活 `travel-stay-food-curator`。
   - 仅换封面图/补多角度酒店图/压缩图片 → 只激活 `travel-visual-assets`。
   - 仅调 UI/UX/字体/渲染静态页 → 只激活 `travel-h5-builder`。
   - 仅做质检/离线打包/线上发布 → 只激活 `travel-ship-sync`。

2. **以 `trip.json` 为单一事实来源（Single Source of Truth）**
   - 新建行程优先使用 `scripts/init_trip.py` 初始化目录与契约，首次运行前可用 `scripts/doctor.py` 检测本机能力。
   - 局部修改现有行程（换餐厅、调某天日程、换酒店）优先走 `scripts/patch_trip.py`（自动备份 `trip.backup.json` + 输出 Diff + 自动重编译与质检），严禁整份重写覆盖或擅自改动已有 `gear[].id`、`tickets[].id`、`places[].id`。
   - 国内游设 `meta.region="cn"`（高德底图 + 高德/百度导航），出境游设 `meta.region="intl"`（Carto/OSM 底图 + Google/Apple Maps 导航 + 海外凭证夹）。

3. **不可逾越的事实、降级与安全红线**
   - 禁止脑补列车时刻、放票窗口与实时房价；联网核验后必须标注数据快照日期与口径来源。
   - 导航深链禁止用正则删括号截断地址，必须使用显式 `navKeyword` 或核实 `geo`。
   - 零依赖兜底：环境无生图工具时启用 `engine.js` 内置杂志等高线无图封面，绝不报错中断；零云账号时默认优先交付 `< 2MB` 单文件离线 HTML。
   - 修改现有正式版本前，先输出暂存预览版供用户确认，未经同意禁止直接覆盖原文件。
