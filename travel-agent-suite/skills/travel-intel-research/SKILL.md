---
name: travel-intel-research
description: Verifies real-world travel facts — 12306 train schedules (morning/afternoon/evening options), official attraction ticket release windows, seasonal closures, and multi-source social post (e.g., Xiaohongshu) credibility auditing with commercial-ad downgrading. Writes trip.json.sources and trip.json.tickets (transit/attraction rows). Use whenever real schedules, booking windows, or guide reliability need verification.
---

# Travel Intel Research（情报核验与去水）

**唯一职责**：把「网上真假难辨的攻略」洗成 **可信、带时间戳的事实数据**，写入 `trip.json` 的 `sources[]`、`tickets.secs[]`（交通/门票类）与 `meta.snapshotDate`。**不负责写前端代码，不负责排视觉样式。**

## 1. 铁律：严禁脑补动态信息

以下 4 类信息必须联网核验，禁止靠记忆编造：
1. **铁路 / 航班班次与时段**：务必核清「上午 / 下午 / 傍晚」全部可用直达班次（例如长白山→延吉西既有上午也有 13:36 下午班与 18:44 傍晚班），严禁误写成「仅有上午班次」。
2. **官方放票与退改窗口**：区分「提前 7 天 18:00 放票」等官方口径与博主旧帖误差；冲突时**以官方口径为准**，并写入 `tickets.alert`。
3. **季节性闭馆 / 封山 / 营业风险**：明确标注周一闭馆、冬季大风封山、早市收摊时间（如 9:30）。
4. **数据快照日期**：必须更新 `meta.snapshotDate`（`YYYY-MM-DD`），并注明「具体车次与金额以购票当日 12306 / 官方购票页为准」。

## 2. 多源攻略采信与商业号降权标准

检索小红书或公开游记时，对每篇参考源输出结构化审计记录写入 `trip.json.sources[]`：

| `level` | `levelText` | 判定条件 | 采信策略 |
|---|---|---|---|
| `hi` | `高` | 近期实测、收藏接近或高于点赞、无带货/管家导流、与官方规则互证 | 核心采用（穿衣、动线、实操坑） |
| `mid` | `中高` / `中` | 有真实一手时间线，但路线不完全匹配或含轻度套餐推荐 | 局部借鉴，显式说明适用范围 |
| `low` | `降权` | 商业管家号、低赞广告帖、超过 6 个月过时穿搭/旧价 | 保留记录说明降权原因，不采信其报价 |

## 3. 抢票行动台字段规范（写 `trip.json.tickets`）

每条需要提前抢的门票/高铁必须输出：
- 稳定 `id`（如 `tk_tc_1`、`tk_rail_2`，后续迭代禁止随意改名）
- ISO 8601 `deadline`（如 `2026-12-25T18:00:00+08:00`，用于倒计时与 `.ics` 日历导出）
- `total`（默认为 `meta.teamSize`，用于多人出票计数）
- `tags[]`（最多 3 个短标签，如 `["下午有票","推荐 13:36 G127","备选 18:44 D8091"]`）
- `icsDesc`（写入系统日历的简明提醒说明）
