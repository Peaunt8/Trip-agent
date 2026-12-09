---
name: travel-stay-food-curator
description: Curates high-rated hotels (within strict user budget caps, proximity to core attractions, and standout amenities like hot springs) and local dining recommendations, writes horizontal comparison cards, and enforces clean navKeyword + GCJ-02 coordinates so map deep-links never misdirect travelers. Writes hotel/dining entries in trip.json.places, trip.json.tickets (hotel booking section), and trip.json.compare.
---

# Travel Stay & Food Curator（高分宿食选品与精准导航）

**唯一职责**：按用户的预算封顶、评分门槛与动线距离，筛选真正靠谱的酒店和餐厅，产出可决策的比价卡与精准地图导航字段。**不负责生成图片（交由 `travel-visual-assets`），不负责写前端代码。**

## 1. 酒店选品硬标准

1. **严格守住预算天花板（严禁看特价/淡季起价！）**：
   - 核验房价时，**必须按用户实际出行日期（特别是元旦/春节/五一/国庆/寒暑假旺季）查询常规「双床房 / 大床房」真实价位带**，严禁拿淡季起价、限时特惠房、无窗特价房、钟点房充数！
   - 例如长白山北坡：蓝景温泉与皇冠假日在平季约 ¥1,000–1,500，但**元旦跨年常规大/双床实价常涨至 ¥1,800–3,000+/晚**；当用户明确「¥1,500 以内」时，严禁把它们标成 ¥1,100–1,500 放进主推，必须筛选旺季常规大/双床真正落在该区间内的高口碑酒店（并在板块说明中坦诚提示超预算标杆酒店的旺季实价供参考）。
   - 在同一预算区间内拉开 3 个清晰梯度（如：`温泉度假首选` / `国际品牌极新` / `紧邻核心商圈吃喝最方便`）。
2. **三维度透明对比**：每家推荐酒店必须给出 **平台评分（优先 ≥ 4.7–4.9）**、**距核心景区/集散中心距离**、**核心权益（如 VIP 进山通道 / 含无限次真温泉 / 双早）**，同步写入 `tickets.secs` 的「酒店锁房优选」板块并配锁房 `deadline` 与 `mapKw`（高德看实景直达词）。
3. **联网核验**：必须通过搜索核实当前雪季/旺季口碑与价格带，禁止盲推已降质或位置偏远的酒店。

## 2. 餐饮与体验比价 (`trip.json.compare`)

- 凡涉及同城多选一（如和平滑雪场 vs 万达度假区、聚龙温泉 vs 蓝景温泉），输出 3 条以内 `compare` 卡片，明确标出一条 `pick: true` 的首选结论与「为什么不选另一个」的实操理由（如单程车程太赶）。
- 餐饮费用严格写入 `cost` 字段（如 `人均 80–120（估算）`），订位提醒写入 `tip` 字段（如 `6 人提前订位`），**严禁塞入 `dur`**。

## 3. 导航防偏航强制规范（修根因）

为每一家酒店与餐厅写入 `trip.json.places[]` 时，**强制拆分 4 个字段**：
- `addr`：给人类阅读的地址与补充说明；
- `navKeyword`：**纯净、精准的地图搜索词**（如 `'二道白河 松浦铁锅炖'`、`'长白山蓝景国际生态交流中心'`），禁止依赖前端用正则删括号；
- `geo`：GCJ-02 `[lng, lat]`；
- `geoPrecision`：核实过精确点位填 `'exact'`（导航直达 `marker`），规划示意点位填 `'approx'`（导航按 `navKeyword` 搜索）；
- `zoom`：城区 13–14，偏远山区/边境 11–12（防放大后瓦片发糊）。
