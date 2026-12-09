/* Generated from trip.json by build_site.py — do not hand-edit */
window.TRIP_DATA = {
  "meta": {
    "tripId": "starter-weekend-demo",
    "edition": "TRAVEL AGENT SUITE · STARTER",
    "kicker": "WEEKEND ESCAPE",
    "title": "示例行程 · 2 天轻旅行",
    "sub": "高铁直达 · 轻松不赶路\n修改 trip.json 后运行 build_site.py 即可生成新站点",
    "weatherTag": "晴 · 18°C",
    "weatherGeo": [
      120.1551,
      30.2741
    ],
    "pills": [
      "2 天 1 晚",
      "2–4 人小团",
      "Plan B 兜底"
    ],
    "heroFootLeft": "Travel Agent Suite · 数据驱动模板",
    "theme": "forest",
    "teamSize": 4,
    "budgetTier": "comfort",
    "dates": [
      "2027-04-10",
      "2027-04-11"
    ],
    "snapshotDate": "2026-12-09"
  },
  "media": {
    "heroImage": "",
    "heroFocus": "center 40%"
  },
  "cities": [
    {
      "name": "杭州西湖",
      "lng": 120.1486,
      "lat": 30.242,
      "note": "D0 抵达 · 湖滨慢游",
      "kw": "杭州西湖风景名胜区"
    }
  ],
  "places": [
    {
      "id": "p_station",
      "name": "杭州东站",
      "cat": "train",
      "geo": [
        120.2126,
        30.2908
      ],
      "geoPrecision": "exact",
      "zoom": 14,
      "addr": "杭州市上城区天城路 1 号 · 杭州东站",
      "navKeyword": "杭州东站",
      "dur": "地铁 1 号线约 20 分钟到湖滨"
    },
    {
      "id": "p_hotel",
      "name": "西湖湖滨品质酒店",
      "cat": "stay",
      "geo": [
        120.1632,
        30.256
      ],
      "geoPrecision": "approx",
      "zoom": 14,
      "addr": "杭州市上城区湖滨商圈（步行至西湖约 5 分钟）",
      "navKeyword": "杭州湖滨银泰in77",
      "price": "双床约 ¥600–900",
      "book": "周末建议提前 7 天预订"
    },
    {
      "id": "p_lake",
      "name": "苏堤 · 花港观鱼",
      "cat": "scenic",
      "geo": [
        120.1422,
        30.2315
      ],
      "geoPrecision": "exact",
      "zoom": 14,
      "addr": "杭州市西湖区南山路 5-1 号",
      "navKeyword": "花港观鱼",
      "dur": "步行游览约 2h"
    },
    {
      "id": "p_museum",
      "name": "浙江省博物馆（雨天兜底）",
      "cat": "scenic",
      "geo": [
        120.1456,
        30.2512
      ],
      "geoPrecision": "exact",
      "zoom": 14,
      "addr": "杭州市西湖区孤山路 25 号",
      "navKeyword": "浙江省博物馆孤山馆区",
      "book": "需提前预约，周一闭馆",
      "dur": "参观约 2h"
    }
  ],
  "days": [
    {
      "num": "Day 0",
      "date": "4/10 周六 · 抵达与湖滨漫步",
      "mainLabel": "晴天主线（苏堤）",
      "items": [
        {
          "time": "10:00",
          "title": "抵达杭州东站",
          "placeId": "p_station",
          "note": "地铁直达湖滨，先把行李寄存到酒店前台"
        },
        {
          "time": "11:00",
          "title": "酒店寄存行李 / 入住",
          "placeId": "p_hotel"
        },
        {
          "time": "14:00",
          "title": "苏堤 · 花港观鱼",
          "placeId": "p_lake",
          "note": "下午光线柔和，适合沿湖慢行；若遇大雨可切上方雨天兜底"
        }
      ],
      "altPlan": {
        "label": "雨天兜底（博物馆）",
        "focus": "孤山馆区室内游",
        "subtitle": "雨天应急模式 · 全程室内不湿鞋",
        "items": [
          {
            "time": "10:00",
            "title": "抵达杭州东站",
            "placeId": "p_station",
            "note": "直接打车前往酒店避雨"
          },
          {
            "time": "11:00",
            "title": "酒店办理入住",
            "placeId": "p_hotel"
          },
          {
            "time": "14:00",
            "title": "浙江省博物馆孤山馆区",
            "placeId": "p_museum",
            "warn": true,
            "note": "雨天首选室内展馆，逛完就近喝茶"
          }
        ]
      }
    },
    {
      "num": "Day 1",
      "date": "4/11 周日 · 慢早餐与返程",
      "items": [
        {
          "time": "09:30",
          "title": "酒店自然醒 · 退房",
          "placeId": "p_hotel",
          "hideAddr": true,
          "hideFacts": true
        },
        {
          "time": "14:30",
          "title": "返回杭州东站",
          "placeId": "p_station",
          "note": "提前 40 分钟过安检"
        }
      ]
    }
  ],
  "tickets": {
    "secs": [
      {
        "h": "交通与住宿提醒",
        "lead": "点击「+ 日历提醒」一键写入手机日历。",
        "rows": [
          {
            "id": "tk_demo_rail",
            "deadline": "2027-03-27T08:00:00+08:00",
            "total": 4,
            "t": "提前 15 天",
            "title": "往返高铁票开售",
            "icsDesc": "12306 提前 15 天放票",
            "text": "<b>按出发日倒推 15 天开售。</b>小团尽量同车厢连座。"
          }
        ]
      }
    ],
    "alert": "示例数据仅用于验证模板渲染，实际行程请以 12306 与官方预约页为准。"
  },
  "gear": {
    "presetOwners": [
      "队友A",
      "队友B",
      "队友C",
      "队友D"
    ],
    "secs": [
      {
        "h": "个人必带（仅存本机）",
        "rows": [
          {
            "id": "g_id",
            "cat": "personal",
            "t": "身份证原件",
            "text": "高铁与酒店实名核验"
          }
        ]
      },
      {
        "h": "公用物资（支持同步链接发群）",
        "rows": [
          {
            "id": "g_power",
            "cat": "shared",
            "t": "多口快充头 + 充电宝",
            "text": "房间插座少，共用最省事"
          }
        ]
      }
    ],
    "alert": "个人清单每台手机独立保存；公用物资认领后可点上方按钮生成同步链接发群。"
  },
  "sources": [
    {
      "title": "Starter 示例来源",
      "author": "Travel Agent Suite",
      "date": "2026-12-09",
      "stat": "官方模板",
      "level": "hi",
      "levelText": "高",
      "link": "",
      "why": "演示 trip.json 与 engine.js 完全解耦的数据结构。"
    }
  ]
};
