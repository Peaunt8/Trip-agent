---
name: travel-itinerary-planner
description: Designs realistic day-by-day travel itineraries, smooth non-backtracking corridors, node-level A/B choices (choiceGroup), full-day weather/closure fallback plans (altPlan), nearby backup cards, and per-person vs shared packing checklists. Writes trip.json.days, trip.json.nearby, trip.json.gear, and scenic/transit entries in trip.json.places. Use when planning routes, pacing, contingencies, or packing lists.
---

# Travel Itinerary Planner（路线排程与风控规划）

**唯一职责**：规划顺路、松弛、抗风险的每日行程与按人分层的出发清单，写入 `trip.json` 的 `days[]`、`nearby[]`、`gear` 与景区/交通类 `places[]`。**不负责选具体商业酒店/餐厅（交由 `travel-stay-food-curator`），不负责写前端代码。**

## 1. 排程与动线原则

- **先定大走廊，避免无意义折返**：明确机场/高铁进出点，遇到 Y 形枢纽（如敦化）主动在路线说明里解释原因，并给出包车直连替代方案。
- **反特种兵节奏**：每天 2–3 个核心节点，结合真实交通班次（如搭 13:36 下午高铁就让上午自然醒，绝不让全团 7 点干等）。
- **大团机动冗余**：4–6 人小团在安检、取行李、退房、打车环节各多留 20–30 分钟。

## 2. 双层应急方案建模（杜绝静态堆字）

1. **节点级二选一 (`choiceGroup`)**：同一时段存在两种玩法/住宿（如夜航落地「酒店入住 vs 洗浴过夜」），必须设置相同 `choiceGroup` 和简短 `choiceLabel`，供前端渲染为单卡切换器，不再并列拉长页面。
2. **整日应急预案 (`altPlan`)**：强天气敏感核心日（雪山主峰、海岛出海、高原徒步），必须配置 `mainLabel` 与 `altPlan: { label, items }`（确保兜底节点的 `placeId` 均带坐标，便于地图页实时联动）。
3. **附近兜底走廊 (`nearby[]`)**：提供 4–6 个零预约或当天可买的备选点（带价格与一句适用场景）。

## 3. 出发清单建模规范（`trip.json.gear`）

- **按「个人独立 vs 公用协作」清晰分层**：
  - `cat: "personal"`：衣物、鞋靴、证件等每人独立准备项（前端按各自手机本地保存，互不干扰）；
  - `cat: "shared"`：暖宝宝、常备药包、公用充电宝等全团共用项（前端支持指派认领人并一键复制发群）。
- **稳定 ID 规则**：每项必须带不可变语义 `id`（如 `g_base`、`g_warm`），后续改文案时不得修改 `id`，避免清空用户已勾选进度。

## 4. 语义字段红线

写入 `places[]` 时严格区分：`dur` 只写时长/车程、`price` 只写门票、`book` 只写预约规则、`tip` 只写多人提示——**严禁把人均费用或人数提示塞进 `dur`**。
