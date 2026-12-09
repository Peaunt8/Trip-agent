/* Generated from trip.json by build_site.py — do not hand-edit */
window.TRIP_DATA = {
  "meta": {
    "tripId": "changbaishan-2027-v2",
    "edition": "WINTER EDITION · 2027",
    "kicker": "4–6 人小团 · 元旦出走",
    "title": "长白山跨年",
    "sub": "6 天 5 晚 · 长春 → 长白山 → 延吉\n杭州往返 · 冰雪天池 · 雪原温泉 · 延吉逛吃",
    "weatherTag": "零下 22°C · 雪原冬行",
    "weatherGeo": [
      128.055,
      42.005
    ],
    "pills": [
      "一眼天池",
      "雪原温泉",
      "延吉逛吃",
      "半天滑雪"
    ],
    "heroFootLeft": "CHANGBAISHAN · TIANCHI",
    "publicUrl": "https://changbaishan-2027-v2.netlify.app/",
    "theme": "snow",
    "teamSize": 6,
    "budgetTier": "comfort",
    "dates": [
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
      "2027-01-04"
    ],
    "snapshotDate": "2026-12-09"
  },
  "media": {
    "heroImage": "images/hero-tianchi.jpg",
    "heroFocus": "center 38%"
  },
  "defaultVault": [
    {
      "id": "v_demo_1",
      "type": "traffic",
      "title": "去程航班 CZ5350（示例，可删除修改）",
      "detail": "12/30 18:25 杭州萧山 T4 → 21:30 长春龙嘉 T2",
      "phone": ""
    }
  ],
  "cities": [
    {
      "name": "长春",
      "lng": 125.3226,
      "lat": 43.884,
      "note": "D0 落地 · D1 上午 · 返程从龙嘉走",
      "kw": "长春站"
    },
    {
      "name": "二道白河 · 长白山",
      "lng": 128.106,
      "lat": 42.433,
      "down": true,
      "note": "D1 夜 – D3 · 北坡 · 温泉",
      "kw": "二道白河镇"
    },
    {
      "name": "延吉",
      "lng": 129.505,
      "lat": 42.903,
      "note": "D4 – D5 · 冷面 · 早市 · 返程",
      "kw": "延吉西站"
    }
  ],
  "places": [
    {
      "id": "p_hz_air",
      "name": "杭州萧山国际机场",
      "cat": "plane",
      "geoPrecision": "approx",
      "addr": "杭州市萧山区 空港大道 · 杭州萧山国际机场 T4",
      "navKeyword": "杭州萧山国际机场T4航站楼",
      "dur": "直飞长春约 3h05"
    },
    {
      "id": "p_cc_air",
      "name": "长春龙嘉国际机场",
      "cat": "plane",
      "geo": [
        125.6855,
        43.9965
      ],
      "geoPrecision": "approx",
      "zoom": 13,
      "addr": "长春市九台区 龙嘉街道 · 龙嘉国际机场",
      "navKeyword": "长春龙嘉国际机场",
      "dur": "到市区打车 40–50 分钟"
    },
    {
      "id": "p_cc_hotel",
      "name": "长春市区酒店",
      "cat": "stay",
      "geo": [
        125.3226,
        43.883
      ],
      "geoPrecision": "approx",
      "zoom": 13,
      "addr": "长春市朝阳区 人民广场 / 桂林路一带（按订房确认单）",
      "navKeyword": "长春人民广场",
      "book": "4–6 人 2–3 间，12 月上旬锁房；备注晚到店"
    },
    {
      "id": "p_bath",
      "name": "长春洗浴中心（过夜备选）",
      "cat": "fun",
      "geo": [
        125.3205,
        43.8765
      ],
      "geoPrecision": "approx",
      "zoom": 13,
      "addr": "长春市区（银河温泉 / 九州汤悦 / 吉春泉 一类，出发前电话确认）",
      "navKeyword": "长春银河温泉洗浴",
      "book": "必须电话确认：能否过夜、是否加价、行李寄存、女宾区"
    },
    {
      "id": "p_wmg",
      "name": "伪满皇宫博物院",
      "cat": "scenic",
      "geo": [
        125.3529,
        43.9058
      ],
      "geoPrecision": "exact",
      "zoom": 14,
      "addr": "长春市宽城区 光复北路 5 号",
      "navKeyword": "伪满皇宫博物院",
      "book": "周一闭馆；12/31 是周四，正常开放",
      "dur": "参观约 2.5–3h"
    },
    {
      "id": "p_guilin",
      "name": "桂林路 · 午饭",
      "cat": "food",
      "geo": [
        125.3095,
        43.8735
      ],
      "geoPrecision": "approx",
      "zoom": 14,
      "addr": "长春市朝阳区 桂林路商圈",
      "navKeyword": "长春桂林路美食街",
      "tip": "6 人提前订位"
    },
    {
      "id": "p_cc_st",
      "name": "长春站",
      "cat": "train",
      "geo": [
        125.322,
        43.9036
      ],
      "geoPrecision": "exact",
      "zoom": 14,
      "addr": "长春市宽城区 长白路 5 号 · 长春站（D553 非长春西）",
      "navKeyword": "长春站",
      "tip": "6 人尽量同一车厢，提前 40 分钟过安检"
    },
    {
      "id": "p_cbs_st",
      "name": "长白山站",
      "cat": "train",
      "geo": [
        128.062,
        42.415
      ],
      "geoPrecision": "exact",
      "zoom": 13,
      "addr": "延边州安图县 二道白河镇 · 长白山站",
      "navKeyword": "长白山站",
      "dur": "距北景区集散中心约 9km，打车 15 分钟"
    },
    {
      "id": "p_erdao",
      "name": "长白山北坡品质温泉酒店",
      "cat": "stay",
      "geo": [
        128.081,
        42.398
      ],
      "geoPrecision": "approx",
      "zoom": 13,
      "addr": "长白山北坡 / 二道白河（12/31–1/2 实测常规有窗大/双床 ≤ ¥1,500：希尔顿逸林 9.4 分 / 希尔顿惠庭 9.3 分 / 亚朵 9.6 分）",
      "navKeyword": "长白山希尔顿逸林温泉酒店",
      "price": "12/31–1/2 实测常规有窗房 ¥1,019–1,494/晚（详见抢票页实时明细）",
      "book": "12/31–1/2 璞悦已满房、皇冠/蓝景已涨至 ¥2,249–3,031/晚，建议尽早锁房"
    },
    {
      "id": "p_onsen",
      "name": "皇冠假日 · 聚龙温泉",
      "cat": "fun",
      "geo": [
        128.062,
        42.05
      ],
      "geoPrecision": "approx",
      "zoom": 12,
      "addr": "二道白河 · 长白山皇冠假日酒店（聚龙温泉），距北门约 600m",
      "navKeyword": "长白山温泉皇冠假日酒店 聚龙火山温泉",
      "price": "单次约 ¥250–340（酒店当日为准）"
    },
    {
      "id": "p_songpu",
      "name": "松浦铁锅炖",
      "cat": "food",
      "geo": [
        128.1045,
        42.4355
      ],
      "geoPrecision": "approx",
      "zoom": 14,
      "addr": "二道白河镇（帖子提及，导航搜「松浦铁锅炖」）",
      "navKeyword": "二道白河 松浦铁锅炖",
      "cost": "人均 80–120（估算）",
      "tip": "跨年夜人多，提前打电话让炖上"
    },
    {
      "id": "p_tieguo",
      "name": "铁锅炖 / 东北烧烤",
      "cat": "food",
      "geo": [
        128.1075,
        42.4315
      ],
      "geoPrecision": "approx",
      "zoom": 14,
      "addr": "二道白河镇中心就近选择（东北菜量大，6 人点一锅）",
      "navKeyword": "二道白河 铁锅炖",
      "cost": "人均 80–120（估算）"
    },
    {
      "id": "p_jisan",
      "name": "北景区集散中心",
      "cat": "car",
      "geo": [
        128.055,
        42.383
      ],
      "geoPrecision": "exact",
      "zoom": 13,
      "addr": "二道白河 · 长白山北景区换乘中心",
      "navKeyword": "长白山北景区集散中心",
      "dur": "距高铁站约 9km，打车 15–20 分钟",
      "book": "预约入园时段 8:30–14:30"
    },
    {
      "id": "p_tianchi",
      "name": "天池",
      "cat": "scenic",
      "geo": [
        128.055,
        42.005
      ],
      "geoPrecision": "approx",
      "zoom": 11,
      "addr": "长白山北景区主峰天池",
      "navKeyword": "长白山北景区天池",
      "price": "北坡合计约 305 元/人（门票 105 + 区间车）",
      "book": "提前 7 天 18:00 放票，每人限购 1 套",
      "dur": "需换乘倒站车上主峰；停留控在 30 分钟内"
    },
    {
      "id": "p_pubu",
      "name": "长白瀑布 · 绿渊潭",
      "cat": "scenic",
      "geo": [
        128.058,
        42.045
      ],
      "geoPrecision": "approx",
      "zoom": 12,
      "addr": "长白山北景区内 · 长白瀑布与绿渊潭",
      "navKeyword": "长白瀑布",
      "tip": "栈道结冰，高帮防滑鞋必备"
    },
    {
      "id": "p_drift",
      "name": "雾凇漂流",
      "cat": "fun",
      "geo": [
        128.09,
        42.47
      ],
      "geoPrecision": "approx",
      "zoom": 13,
      "addr": "二道白河 · 魔界/碧泉河雾凇漂流一带",
      "navKeyword": "长白山魔界雾凇漂流",
      "price": "78 元（帖子口径）",
      "book": "提前 1 天约，6:30–14:00",
      "dur": "雾凇最好看 7:00–8:30"
    },
    {
      "id": "p_xueling",
      "name": "雪岭",
      "cat": "scenic",
      "geo": [
        128.03,
        42.32
      ],
      "geoPrecision": "approx",
      "zoom": 12,
      "addr": "二道白河附近（导航搜「雪岭景区」）",
      "navKeyword": "仙峰国家森林公园雪岭景区",
      "price": "88 元（帖子口径）",
      "book": "12 月雪地项目常全关，出发前问酒店",
      "dur": "徒步上山约 1–2h"
    },
    {
      "id": "p_deer",
      "name": "雪绒花驯鹿园",
      "cat": "fun",
      "geo": [
        128.112,
        42.442
      ],
      "geoPrecision": "approx",
      "zoom": 13,
      "addr": "二道白河镇 · 长白山雪绒花音乐生活馆驯鹿园",
      "navKeyword": "长白山雪绒花驯鹿园",
      "price": "30 元（当天可买）",
      "dur": "喂鹿合影约 1h"
    },
    {
      "id": "p_ski_hp",
      "name": "长白山和平滑雪场",
      "cat": "fun",
      "geo": [
        128.09,
        42.448
      ],
      "geoPrecision": "exact",
      "zoom": 13,
      "addr": "二道白河镇附近（导航搜「长白山和平滑雪场」）",
      "navKeyword": "长白山和平滑雪场",
      "price": "雪票 ¥138 起（含雪具套餐，OTA 口径）",
      "book": "元旦旺季提前 1–2 天订；雪具升级/教练另计",
      "dur": "距镇上 15–20 分钟，半天刚好"
    },
    {
      "id": "p_yanji_st",
      "name": "延吉西站",
      "cat": "train",
      "geo": [
        129.416,
        42.902
      ],
      "geoPrecision": "exact",
      "zoom": 13,
      "addr": "延吉市 新兴街 · 延吉西站",
      "navKeyword": "延吉西站",
      "dur": "到长白山 1h38 / 到龙嘉 2h21"
    },
    {
      "id": "p_yj_hotel",
      "name": "延吉酒店",
      "cat": "stay",
      "geo": [
        129.508,
        42.903
      ],
      "geoPrecision": "approx",
      "zoom": 14,
      "addr": "延吉市 中心商圈（延大 / 西市场步行可达）",
      "navKeyword": "延吉西市场",
      "book": "元旦前后涨价，12 月上旬订"
    },
    {
      "id": "p_water",
      "name": "水上市场 · 早市",
      "cat": "food",
      "geo": [
        129.499,
        42.906
      ],
      "geoPrecision": "exact",
      "zoom": 14,
      "addr": "延吉市 河南街 · 水上市场",
      "navKeyword": "延吉水上市场",
      "dur": "7:00–9:00 最热闹，9:30 后收摊"
    },
    {
      "id": "p_lengmian",
      "name": "延吉冷面",
      "cat": "food",
      "geo": [
        129.505,
        42.905
      ],
      "geoPrecision": "approx",
      "zoom": 14,
      "addr": "延吉市 中心商圈（服务大楼 / 金达莱一带）",
      "navKeyword": "延吉服务大楼冷面",
      "cost": "人均 30–50（估算）"
    },
    {
      "id": "p_minsu",
      "name": "中国朝鲜族民俗园",
      "cat": "scenic",
      "geo": [
        129.474,
        42.882
      ],
      "geoPrecision": "exact",
      "zoom": 14,
      "addr": "延吉市小营镇 · 中国朝鲜族民俗园",
      "navKeyword": "中国朝鲜族民俗园",
      "book": "冬季开放时间每年不同，出发前查公告",
      "dur": "逛 2h 足够"
    },
    {
      "id": "p_wall",
      "name": "延边大学 · 网红墙",
      "cat": "scenic",
      "geo": [
        129.489,
        42.91
      ],
      "geoPrecision": "exact",
      "zoom": 14,
      "addr": "延吉市 公园路 977 号 · 延大对面大学城",
      "navKeyword": "延边大学网红弹幕墙",
      "dur": "傍晚亮灯后最出片"
    },
    {
      "id": "p_xsc",
      "name": "西市场",
      "cat": "food",
      "geo": [
        129.512,
        42.905
      ],
      "geoPrecision": "exact",
      "zoom": 14,
      "addr": "延吉市 人民路 · 西市场",
      "navKeyword": "延吉西市场",
      "dur": "17:00 前后陆续关门，别拖到最后一天"
    },
    {
      "id": "p_chuan",
      "name": "延吉烤串 · 米酒",
      "cat": "food",
      "geo": [
        129.507,
        42.899
      ],
      "geoPrecision": "approx",
      "zoom": 14,
      "addr": "延吉市 中心商圈（丰茂 / 白玉一类，按排队情况选）",
      "navKeyword": "延吉丰茂烤串",
      "cost": "人均 80–120（估算）"
    }
  ],
  "days": [
    {
      "num": "Day 0",
      "date": "12/30 周三 · 下班后飞长春",
      "items": [
        {
          "time": "16:30",
          "title": "萧山 T4 集合",
          "placeId": "p_hz_air",
          "note": "CZ5350 · 18:25 起飞；提前 2h 到，值机柜台集合，行李前一晚收好"
        },
        {
          "time": "18:25",
          "title": "杭州 → 长春 CZ5350",
          "placeId": "p_hz_air",
          "note": "直飞约 3h05，21:30 落地龙嘉；全团同一班，别分批走",
          "hideAddr": true,
          "hideFacts": true
        },
        {
          "time": "21:30",
          "title": "落地龙嘉 → 市区",
          "placeId": "p_cc_air",
          "note": "这个点城际基本停运，直接打车/网约车，40–50 分钟"
        },
        {
          "time": "22:40",
          "title": "A 方案 · 酒店入住",
          "placeId": "p_cc_hotel",
          "choiceGroup": "d0_stay",
          "choiceLabel": "A · 酒店入住",
          "note": "带团带行李、次日 17:12 的高铁，酒店是稳妥解；订房备注「晚到店，请保留房间」"
        },
        {
          "time": "22:40",
          "title": "B 方案 · 洗浴中心过夜",
          "placeId": "p_bath",
          "choiceGroup": "d0_stay",
          "choiceLabel": "B · 洗浴过夜",
          "note": "真东北玩法：门票约 50–180 元、休息大厅/格子间过夜多要加钱；落地已 21:30，再找店、寄存 4–6 人行李风险高，除非想体验否则不建议"
        }
      ]
    },
    {
      "num": "Day 1",
      "date": "12/31 周四 · 长春半天 + 傍晚进山",
      "items": [
        {
          "time": "08:30",
          "title": "伪满皇宫博物院",
          "placeId": "p_wmg",
          "note": "9:00 开门，2–3h 足够；起不来就砍到 1h，直接去桂林路吃饭"
        },
        {
          "time": "11:30",
          "title": "桂林路午饭",
          "placeId": "p_guilin",
          "note": "6 人提前订位；别拖太久，14:00 前回酒店取行李"
        },
        {
          "time": "14:00",
          "title": "回酒店取行李 / 自由活动",
          "placeId": "p_cc_hotel",
          "hideAddr": true,
          "hideFacts": true,
          "note": "退房时把行李寄存前台，14:00 回去取，正好错开退房高峰"
        },
        {
          "time": "15:40",
          "title": "长春站 · 候车",
          "placeId": "p_cc_st",
          "note": "D553 在长春站（不是长春西）；提前 40 分钟到，6 人过安检慢"
        },
        {
          "time": "17:12",
          "title": "D553 长春 → 长白山站",
          "placeId": "p_cbs_st",
          "note": "2h26，二等座 ¥132，19:38 到；备选 18:37 C1357 / 19:16 C1319（¥117 最便宜）"
        },
        {
          "time": "19:38",
          "title": "到二道白河 · 入住",
          "placeId": "p_erdao",
          "note": "出站打车 15 分钟到镇上；先放行李，再去吃饭"
        },
        {
          "time": "20:20",
          "title": "晚饭：松浦铁锅炖",
          "placeId": "p_songpu",
          "note": "提前打电话让炖上，到了直接吃；跨年夜人多"
        },
        {
          "time": "21:40",
          "title": "酒店温泉 / 休息（可选）",
          "placeId": "p_onsen",
          "note": "到了就泡时间有点赶，累了就明天再泡",
          "hideAddr": true,
          "hideFacts": true
        }
      ]
    },
    {
      "num": "Day 2",
      "date": "1/1 周五 · 北坡全天（第一机会）",
      "mainLabel": "天池开放（主线）",
      "items": [
        {
          "time": "06:50",
          "title": "早餐",
          "placeId": "p_erdao",
          "note": "酒店含早最省事，7:30 必须出发；跨年夜别喝多",
          "hideAddr": true,
          "hideFacts": true
        },
        {
          "time": "07:30",
          "title": "出发集散中心",
          "placeId": "p_jisan"
        },
        {
          "time": "08:30",
          "title": "换乘进山",
          "placeId": "p_jisan",
          "note": "6 人一起进闸，别分车走散",
          "hideAddr": true,
          "hideFacts": true
        },
        {
          "time": "09:00",
          "title": "天池",
          "placeId": "p_tianchi",
          "warn": true,
          "note": "风小云少的时段通常在上午；若当日封山，点上方一键切「封山兜底」"
        },
        {
          "time": "11:00",
          "title": "长白瀑布 · 绿渊潭",
          "placeId": "p_pubu",
          "note": "自带面包/巧克力，山上选择少且贵"
        },
        {
          "time": "12:30",
          "title": "聚龙温泉煮蛋 + 简餐",
          "placeId": "p_onsen",
          "hideAddr": true,
          "hideFacts": true
        },
        {
          "time": "14:30",
          "title": "下山回镇上",
          "placeId": "p_erdao",
          "hideAddr": true,
          "hideFacts": true
        },
        {
          "time": "18:30",
          "title": "晚饭：铁锅炖",
          "placeId": "p_tieguo",
          "hideAddr": true
        },
        {
          "time": "20:00",
          "title": "再泡一次温泉",
          "placeId": "p_onsen",
          "hideAddr": true,
          "hideFacts": true
        }
      ],
      "altPlan": {
        "label": "封山兜底（雪岭+驯鹿园）",
        "focus": "雪岭 + 驯鹿 + 温泉",
        "subtitle": "封山应急模式 · 轻松不赶路",
        "items": [
          {
            "time": "08:30",
            "title": "自然醒 + 酒店早餐",
            "placeId": "p_erdao",
            "note": "天池因大风临时关闭，不急着 6:50 赶早班车，保留体力留给 1/2",
            "hideAddr": true,
            "hideFacts": true
          },
          {
            "time": "09:30",
            "title": "雪岭雾凇徒步",
            "placeId": "p_xueling",
            "warn": true,
            "note": "天池关闭时的第一备选；穿防滑靴自己走上去，约 1–2h，林海雪原很出片"
          },
          {
            "time": "12:30",
            "title": "回镇上午饭",
            "placeId": "p_tieguo",
            "note": "吃顿热乎铁锅炖回血",
            "hideAddr": true
          },
          {
            "time": "14:00",
            "title": "雪绒花驯鹿园",
            "placeId": "p_deer",
            "note": "当天可买票，喂驯鹿拍照约 1h，不赶时间"
          },
          {
            "time": "16:00",
            "title": "聚龙火山温泉",
            "placeId": "p_onsen",
            "note": "提前泡个下午场室外雪地温泉，人比晚上少很多"
          },
          {
            "time": "19:00",
            "title": "松浦铁锅炖 / 烤肉",
            "placeId": "p_songpu",
            "note": "早点睡，次日 1/2 留力气冲第二次天池窗口"
          }
        ]
      }
    },
    {
      "num": "Day 3",
      "date": "1/2 周六 · 天池备用 + 滑雪半天",
      "items": [
        {
          "time": "06:40",
          "title": "雾凇漂流（可选）",
          "placeId": "p_drift",
          "warn": true,
          "note": "起不来就砍；1/1 没上天池的话，今天优先再上一次"
        },
        {
          "time": "09:30",
          "title": "天池 / 雪岭（二选一）",
          "placeId": "p_xueling",
          "note": "天池能上就再上；上不去就走雪岭。12 月雪岭项目常全关，出发前问酒店"
        },
        {
          "time": "12:00",
          "title": "午饭 · 回镇上",
          "placeId": "p_tieguo",
          "hideAddr": true,
          "hideFacts": true
        },
        {
          "time": "13:30",
          "title": "和平滑雪场 · 半天",
          "placeId": "p_ski_hp",
          "note": "镇上 15–20 分钟就到，5 条雪道坡度缓，新手半天够；别为了万达把一整天扔在路上"
        },
        {
          "time": "17:00",
          "title": "回镇上 · 泡温泉",
          "placeId": "p_onsen",
          "note": "滑完雪泡汤最舒服；也可换自然博物馆（40 元）避寒",
          "hideFacts": true
        },
        {
          "time": "19:00",
          "title": "晚饭：松浦铁锅炖",
          "placeId": "p_songpu",
          "hideAddr": true
        },
        {
          "time": "21:00",
          "title": "收拾行李",
          "placeId": "p_erdao",
          "note": "明天去延吉：包车或高铁二选一，今晚定下来",
          "hideAddr": true,
          "hideFacts": true
        }
      ]
    },
    {
      "num": "Day 4",
      "date": "1/3 周日 · 二道白河 → 延吉（下午高铁）",
      "items": [
        {
          "time": "09:30",
          "title": "睡到自然醒 · 早餐 + 温泉收尾",
          "placeId": "p_erdao",
          "note": "搭下午 13:36 高铁不用早起，上午可在酒店慢吃早餐或再泡半小时温泉、收拾退房",
          "hideAddr": true,
          "hideFacts": true
        },
        {
          "time": "12:10",
          "title": "酒店出发 → 长白山站",
          "placeId": "p_cbs_st",
          "note": "退房后打车/酒店接送去长白山站（9km 约 15–20 分钟），6 人行李多留足安检时间；若选包车则直接酒店门口上车"
        },
        {
          "time": "13:36",
          "title": "长白山 → 延吉西（下午高铁 G127 / 包车）",
          "placeId": "p_yanji_st",
          "warn": true,
          "note": "直达有下午班次：13:36 G127（15:16 到，最从容）；另备 11:57 G8139（上午）与 18:44 D8091（傍晚，可在长白山多玩半天）。包车直连约 2.5–3h"
        },
        {
          "time": "15:30",
          "title": "到延吉 · 入住放行李",
          "placeId": "p_yj_hotel",
          "note": "住中心商圈，延大、西市场都步行可达"
        },
        {
          "time": "16:00",
          "title": "西市场 · 伴手礼",
          "placeId": "p_xsc",
          "note": "辣白菜、明太鱼干、打糕；17:00 前后陆续关门，下车直奔别拖"
        },
        {
          "time": "17:00",
          "title": "延大 · 网红墙（亮灯）",
          "placeId": "p_wall",
          "note": "冬季 16:30 后天擦黑正好亮灯，顺路打卡最出片"
        },
        {
          "time": "18:00",
          "title": "晚饭：烤串 + 冷面 + 米酒",
          "placeId": "p_chuan",
          "note": "下午到延吉时间宽裕，烤串配一碗冰碴冷面一次吃全"
        }
      ]
    },
    {
      "num": "Day 5",
      "date": "1/4 周一 · 早市 + 返程",
      "items": [
        {
          "time": "07:30",
          "title": "水上市场 · 早市",
          "placeId": "p_water",
          "warn": true,
          "note": "9:30 后收摊，这天必须早起；米肠、打糕、牛肉汤饭当早饭"
        },
        {
          "time": "09:20",
          "title": "回酒店取行李",
          "placeId": "p_yj_hotel",
          "hideAddr": true,
          "hideFacts": true
        },
        {
          "time": "09:50",
          "title": "打车去延吉西站",
          "placeId": "p_yanji_st",
          "note": "市中心到延吉西站 20–25 分钟，别按 10 分钟算",
          "hideAddr": true,
          "hideFacts": true
        },
        {
          "time": "10:37",
          "title": "C1008 延吉西 → 龙嘉",
          "placeId": "p_yanji_st",
          "note": "2h21，¥107.5，12:58 到；想更宽松可坐 09:20 C1042（11:33 到）",
          "hideAddr": true,
          "hideFacts": true
        },
        {
          "time": "13:10",
          "title": "龙嘉站 → T2 值机",
          "placeId": "p_cc_air",
          "note": "下车走地下通道进 T2 约 10 分钟；CZ6405 16:05 起飞，留足 3 小时"
        },
        {
          "time": "16:05",
          "title": "长春 → 杭州 CZ6405",
          "placeId": "p_hz_air",
          "note": "约 3h10，19:15 落地萧山 T4",
          "hideAddr": true,
          "hideFacts": true
        },
        {
          "time": "19:15",
          "title": "落地萧山 T4",
          "placeId": "p_hz_air",
          "hideAddr": true,
          "hideFacts": true
        }
      ]
    }
  ],
  "compare": {
    "afterDay": 2,
    "title": "滑雪 / 温泉 · 比价",
    "hint": "1/1–1/2",
    "rows": [
      {
        "t": "和平滑雪场",
        "where": "二道白河 · 车程 15–20 分钟",
        "price": "¥138 起",
        "per": "含雪具套餐 / 半天",
        "pick": true,
        "body": "5 条雪道、坡度缓，新手和半天最合适；雪具升级、教练另计。放在 1/2 下午，不用挪窝。"
      },
      {
        "t": "万达长白山国际度假区",
        "where": "松江河 · 单程 1.5–2h",
        "price": "¥290–350",
        "per": "4h 含雪具；全天 ¥450 起",
        "body": "雪道多、配套好，但当天从二道白河往返太赶；真想去就把 1/2 整天让出来。"
      },
      {
        "t": "温泉（聚龙泉 / 蓝景）",
        "where": "皇冠假日一带 · 距北门 600m",
        "price": "¥250–340",
        "per": "单次门票；半日含接送 ¥339",
        "body": "住带温泉的酒店常含不限次，比单买划算；1/1 晚 + 1/2 下午各泡一次就够。"
      }
    ],
    "tip": "价格为 12 月中旬 OTA / 官方页面口径，元旦旺季上浮，以当日购票页为准。"
  },
  "nearbyTitle": "天池上不去？这几个兜底",
  "nearby": [
    {
      "name": "雪岭",
      "price": "88 元",
      "cat": "scenic",
      "note": "天池关闭时的第一备选；12 月项目常全关，要自己走上去"
    },
    {
      "name": "雪绒花驯鹿园",
      "price": "30 元",
      "cat": "fun",
      "note": "当天可买，喂鹿合影，不赶时间可以逛 1h"
    },
    {
      "name": "秋沙鸭公园",
      "price": "免费",
      "cat": "scenic",
      "note": "镇上散步看雪，零成本遛弯，适合等车空档"
    },
    {
      "name": "老里克湖",
      "price": "128 元",
      "cat": "scenic",
      "note": "提前 1 天约，雪原林海，包车去延吉可顺路停"
    },
    {
      "name": "自然博物馆",
      "price": "40 元",
      "cat": "fun",
      "note": "室内避寒备选，冷到受不了就换这里"
    }
  ],
  "routeOverview": {
    "title": "路线总览",
    "summary": "长春进 · 长春出（展开）",
    "svg": "<svg class=\"rmap\" viewBox=\"0 0 360 280\" role=\"img\" aria-label=\"长春、敦化、二道白河、延吉路线示意\"><path class=\"rail\" d=\"M44 56 L224 122\"/><path class=\"rail\" d=\"M224 122 L206 244\"/><path class=\"rail\" d=\"M306 184 L224 122\"/><path class=\"road\" d=\"M206 244 L306 184\"/><circle class=\"badge\" cx=\"134\" cy=\"89\" r=\"7.5\"/><text class=\"bt\" x=\"134\" y=\"92\" text-anchor=\"middle\">1</text><circle class=\"badge alt\" cx=\"256\" cy=\"214\" r=\"7.5\"/><text class=\"bt\" x=\"256\" y=\"217\" text-anchor=\"middle\">2</text><circle class=\"badge\" cx=\"265\" cy=\"153\" r=\"7.5\"/><text class=\"bt\" x=\"265\" y=\"156\" text-anchor=\"middle\">3</text><text class=\"lbl sm\" x=\"134\" y=\"72\" text-anchor=\"middle\">往返 ×2</text><circle class=\"n\" cx=\"44\" cy=\"56\" r=\"5.5\"/><text class=\"lbl\" x=\"44\" y=\"42\" text-anchor=\"middle\">长春</text><circle class=\"n alt\" cx=\"224\" cy=\"122\" r=\"5\"/><text class=\"lbl\" x=\"238\" y=\"126\">敦化</text><circle class=\"n\" cx=\"206\" cy=\"244\" r=\"5.5\"/><text class=\"lbl\" x=\"206\" y=\"264\" text-anchor=\"middle\">二道白河 · 长白山</text><circle class=\"n\" cx=\"306\" cy=\"184\" r=\"5.5\"/><text class=\"lbl\" x=\"306\" y=\"170\" text-anchor=\"middle\">延吉</text></svg>",
    "legs": [
      {
        "route": "长春 → 二道白河",
        "meta": "高铁 · 340km · 2.5h",
        "alt": false
      },
      {
        "route": "二道白河 → 延吉",
        "meta": "下午高铁 G127 / 包车 2.5h",
        "alt": true
      },
      {
        "route": "延吉 → 龙嘉",
        "meta": "高铁 · 350km · 2h21",
        "alt": false
      }
    ],
    "note": "敦化是 Y 形枢纽，长春—敦化走廊必走两遍；② 段可选 13:36 G127 下午高铁或包车直连延吉，大雪以高铁更稳。"
  },
  "tickets": {
    "secs": [
      {
        "h": "关键门票（提前 7 天 18:00 放票）",
        "lead": "点击「+ 日历提醒」生成 .ics 文件一键写入手机日历（含提前 30 分钟与 5 分钟双闹钟）。",
        "rows": [
          {
            "id": "tk_tc_1",
            "deadline": "2026-12-25T18:00:00+08:00",
            "total": 6,
            "t": "12/25 18:00",
            "title": "抢 1/1 北坡天池票（主战场）",
            "icsDesc": "北景区约 305 元/人，每人限购 1 套，6 台手机各买各的",
            "text": "<b>抢 1/1 票，主战场。</b>北景区合计约 305 元/人（门票 105 + 区间车），当日未用 24 点前可免费退。"
          },
          {
            "id": "tk_tc_2",
            "deadline": "2026-12-26T18:00:00+08:00",
            "total": 6,
            "t": "12/26 18:00",
            "title": "抢 1/2 备用天池票",
            "icsDesc": "备用票防 1/1 封山，两个日期都抢到后退掉不用那张",
            "text": "<b>备用 1/2 票。</b>1/1 封山就靠这张；两个日期都抢到，退掉不用的那张。"
          }
        ]
      },
      {
        "h": "高铁三程（12306 提前 15 天开售）",
        "lead": "长白山→延吉西每天仅 3 班最紧俏，务必设日历提醒准点抢。",
        "rows": [
          {
            "id": "tk_rail_1",
            "deadline": "2026-12-17T08:00:00+08:00",
            "total": 6,
            "t": "12/17 开售",
            "title": "D553 长春 → 长白山（12/31 17:12）",
            "icsDesc": "D553 二等座 ¥132，备选 18:37 C1357 / 19:16 C1319",
            "text": "<b>D553 长春 → 长白山。</b>2h26，二等座 ¥132，19:38 到；6 人尽量选同一车厢。"
          },
          {
            "id": "tk_rail_2",
            "deadline": "2026-12-20T08:00:00+08:00",
            "total": 6,
            "t": "12/20 开售",
            "title": "长白山 → 延吉西（1/3 · 含下午直达）",
            "icsDesc": "直达约3班：11:57 G8139 / 13:36 G127(推荐下午) / 18:44 D8091(傍晚)",
            "tags": [
              "下午有票",
              "推荐 13:36 G127",
              "备选 18:44 D8091"
            ],
            "text": "<b>有下午票！</b>日常直达约 3 班：上午 <b>11:57 G8139</b>（13:53 到）、<b>下午 13:36 G127</b>（15:16 到，最推荐，不赶早且下午可逛西市场+网红墙）、<b>傍晚 18:44 D8091</b>（20:27 到，想多玩半天选这班）。历时约 1h40，二等座约 ¥85，具体以 12306 当日运行图为准；抢不到可改包车直连（2.5–3h）。"
          },
          {
            "id": "tk_rail_3",
            "deadline": "2026-12-21T08:00:00+08:00",
            "total": 6,
            "t": "12/21 开售",
            "title": "C1008 延吉西 → 龙嘉（1/4 10:37）",
            "icsDesc": "C1008 ¥107.5，12:58 到龙嘉，16:05 飞杭州余量 3h",
            "text": "<b>C1008 延吉西 → 龙嘉。</b>2h21，¥107.5，12:58 到，地下通道 10 分钟进 T2。"
          }
        ]
      },
      {
        "h": "长白山北坡高分酒店（12/31–1/2 实时常规有窗大/双床）",
        "lead": "2026-12-09 实时核验 Trip.com 12/31 入住–1/2 离店（两晚）常规外窗大/双床房实价（已剔除天窗/走廊窗/无窗特价房）。实时对照：璞悦 1/1 已满房；蓝景双床含税 ¥2,249/晚、皇冠假日双床含税 ¥3,031/晚均超预算。左右滑看图，点「高德看实景」查房态。",
        "rows": [
          {
            "id": "tk_hotel_doubletree",
            "deadline": "2026-12-12T20:00:00+08:00",
            "total": 3,
            "pick": true,
            "t": "9.4/10 · 距北门 2km",
            "title": "长白山希尔顿逸林温泉酒店（DoubleTree 五星）",
            "photos": [
              {
                "src": "images/hotel-doubletree-onsen.jpg",
                "label": "1/2 24h 火山雪林温泉氛围参考 · 左右滑动"
              },
              {
                "src": "images/hotel-doubletree-room.jpg",
                "label": "2/2 36㎡ 有窗松景双床/大床氛围参考"
              }
            ],
            "photoBadge": "评分 9.4 · 12/31-1/2 有房",
            "mapKw": "长白山希尔顿逸林温泉酒店",
            "icsDesc": "希尔顿逸林12/31-1/2实时：大床含早税前¥1,019(含税¥1,188)；高级双床含早+温泉税前¥1,323",
            "tags": [
              "大床含早 含税 ¥1,188/晚",
              "双床含早+温泉 税前 ¥1,323/晚",
              "距北门 2km + 班车接送"
            ],
            "text": "<b>12/31–1/2 实时性价比冠军（希尔顿五星真温泉）。</b>常规有窗大床（27㎡ 含双早）税前 ¥1,019/晚、<b>含税实付 ¥1,188/晚</b>（12/28 前免费退）；高级双床（36㎡ 两张大床，含双早+24h 无限次逸林火山温泉+高铁与北门班车）税前 <b>¥1,323/晚</b>（含税约 ¥1,542/晚，不可退）。"
          },
          {
            "id": "tk_hotel_hilton",
            "deadline": "2026-12-12T20:00:00+08:00",
            "total": 3,
            "pick": true,
            "t": "9.3/10 · 2025 新开业",
            "title": "长白山高铁站温泉希尔顿惠庭酒店（Home2 Suites）",
            "photos": [
              {
                "src": "images/hotel-hilton-pool.jpg",
                "label": "1/2 现代室内外天然温泉池 · 氛围参考"
              },
              {
                "src": "images/hotel-hilton-lobby.jpg",
                "label": "2/2 2025 新开现代雪景大堂绿洲 · 氛围参考"
              }
            ],
            "photoBadge": "评分 9.3 · 12/31-1/2 有房",
            "mapKw": "长白山高铁站温泉希尔顿惠庭酒店",
            "icsDesc": "希尔顿惠庭12/31-1/2实时：灵动大床含早含税¥1,494/晚；灵动双床含早税前¥1,595(含税¥1,691)",
            "tags": [
              "大床含早 含税 ¥1,494/晚",
              "双床含早 税前 ¥1,595/晚",
              "2025 新开 + 温泉/免费接站"
            ],
            "text": "<b>2025 全新硬件 + 自带温泉与接站。</b>灵动大床房（33㎡ 大床+沙发床 有窗含双早）税前 ¥1,409/晚、<b>含税实付 ¥1,494/晚</b>（12/31 18:00 前免费退）；灵动双床房（40–45㎡ 两张大床含双早）税前 ¥1,595/晚（含税 ¥1,691/晚，略超 1.5k，适合大床为主或混搭）。"
          },
          {
            "id": "tk_hotel_atour",
            "deadline": "2026-12-12T20:00:00+08:00",
            "total": 3,
            "t": "9.6/10 · 紧邻集散中心",
            "title": "长白山北坡集散中心 · 二道白河亚朵酒店",
            "photos": [
              {
                "src": "images/hotel-atour.jpg",
                "label": "1/2 40㎡ 有外窗双床/大床氛围参考 · 左右滑动"
              },
              {
                "src": "images/hotel-atour-bath.jpg",
                "label": "2/2 干湿分离高洁净现代卫浴 · 氛围参考"
              }
            ],
            "photoBadge": "评分 9.6 · 12/31-1/2 有房",
            "mapKw": "长白山北坡游客集散中心亚朵酒店",
            "icsDesc": "亚朵12/31-1/2常规外窗房：高级大床含税¥1,233(含早¥1,313)；行政双床税前¥1,217(含早¥1,293)",
            "tags": [
              "大床外窗 含税 ¥1,233–1,313/晚",
              "双床外窗 税前 ¥1,217–1,293/晚",
              "免费接站 · 避开天窗特价房"
            ],
            "text": "<b>已剔除 ¥974 天窗房与 ¥1,121 走廊窗房！</b>常规外窗高级大床（25–33㎡）含税实付 <b>¥1,233/晚</b>（含双早 ¥1,313/晚）；40㎡ 外窗行政双床税前 <b>¥1,217/晚</b>（含双早 ¥1,293/晚，12/31 12:00 前免费退）。另备选：二道白河美居（9.6 分）带阳台双床含双早税前 ¥1,116/晚。"
          }
        ]
      },
      {
        "h": "长春 · 延吉住宿 & 滑雪",
        "rows": [
          {
            "id": "tk_hotel_other",
            "deadline": "2026-12-15T20:00:00+08:00",
            "total": 2,
            "t": "12 月中旬",
            "title": "长春（12/30）+ 延吉（1/3）酒店",
            "icsDesc": "长春1晚备注晚到店；延吉1晚住西市场/延大商圈",
            "text": "<b>按晚段计数（共 2 城）：</b>长春 12/30 落地晚务必备注「晚到店保留房间」；延吉 1/3 住中心商圈，步行去西市场与网红墙。"
          },
          {
            "id": "tk_ski",
            "deadline": "2026-12-31T18:00:00+08:00",
            "total": 6,
            "t": "提前 1–2 天",
            "title": "和平滑雪场 1/2 下午票",
            "icsDesc": "¥138 起含雪具套餐，元旦旺季提前订",
            "text": "<b>和平滑雪场半天。</b>¥138 起含基础雪具，提前 1–2 天锁定。"
          }
        ]
      }
    ],
    "alert": "<b>实时房价快照（2026-12-09 核验 Trip.com 12/31 入住–1/2 离店）：</b>以上全部为常规外窗大床/双床实价（已剔除天窗/走廊窗/无窗特价房）；元旦库存变化极快，下单前请以实时房态页为准。北坡天池票以官方 305 元口径为准。"
  },
  "gear": {
    "presetOwners": [
      "老李",
      "小王",
      "阿杰",
      "小陈"
    ],
    "secs": [
      {
        "h": "上衣：三层穿法（个人必带）",
        "lead": "来源：小红书实测穿搭帖（纯经验无带货）",
        "rows": [
          {
            "id": "g_base",
            "cat": "personal",
            "t": "贴身层：速干保暖内衣",
            "text": "<b>不能纯棉</b>——出汗湿透贴背，冷风一吹直接失温"
          },
          {
            "id": "g_mid",
            "cat": "personal",
            "t": "中间层：抓绒衣 / 薄羽绒马甲",
            "text": "室内暖气足，脱外套单穿刚好"
          },
          {
            "id": "g_coat",
            "cat": "personal",
            "t": "外层：200g 以上长款羽绒服",
            "text": "短款容易灌风，带一件足够"
          }
        ]
      },
      {
        "h": "下装与鞋（个人必带）",
        "rows": [
          {
            "id": "g_pants",
            "cat": "personal",
            "t": "加绒秋裤 + 防水冲锋裤/滑雪裤",
            "text": "<b>别穿牛仔裤</b>，沾雪结冰又硬又冷"
          },
          {
            "id": "g_boots",
            "cat": "personal",
            "t": "高帮防水防滑雪地靴（大半码）",
            "text": "配厚羊毛袜 + 发热鞋垫；别穿 UGG / 平底鞋"
          },
          {
            "id": "g_acc",
            "cat": "personal",
            "t": "帽子 + 护脸 + 防水手套 + 墨镜",
            "text": "雪地反光刺眼，护脸防天池主峰大风"
          }
        ]
      },
      {
        "h": "公用 / 建议携带（点右侧认领人指派）",
        "rows": [
          {
            "id": "g_warm",
            "cat": "shared",
            "t": "暖宝宝（60 片）+ 保温杯 2–3 个",
            "text": "一包分给每个人、上山喝热水刚需"
          },
          {
            "id": "g_power",
            "cat": "shared",
            "t": "大容量充电宝 + 多头快充线",
            "text": "低温掉电极快，务必贴身放内兜保温"
          },
          {
            "id": "g_med",
            "cat": "shared",
            "t": "公用药品包（肠胃/感冒/创可贴）",
            "text": "铁锅炖 + 冷热交替，肠胃药别省"
          },
          {
            "id": "g_id",
            "cat": "personal",
            "t": "身份证原件 + 订单截图",
            "text": "抢票、高铁与景区入园全程实名核验"
          }
        ]
      }
    ],
    "alert": "<b>温度认知：</b>天池主峰零下二三十度 + 大风，停留控制在 30 分钟内拍完即撤。"
  },
  "sourcesLead": "检索「长白山 冬季 攻略」，筛选 20 条笔记、完整阅读 4 篇实测正文并对商业号降权。",
  "sourcesAlert": "<b>未核实项：</b>机票、房价、包车价、高铁票价均为估算；雪岭、云顶天宫等冬季园区营业状态出发前一天再确认。",
  "sources": [
    {
      "title": "长白山会惩罚每一个不提前预约的P人",
      "author": "包心鱼丸",
      "date": "11-22",
      "stat": "2195 赞 / 3099 收藏",
      "level": "hi",
      "levelText": "高",
      "link": "https://www.xiaohongshu.com/explore/6b02f2ee000000002403344d",
      "why": "收藏远高于赞，预约窗口与官方「提前 7 天」互相印证；金额以官方 305 元口径为准。"
    },
    {
      "title": "12月去长白山，穿衣根本不是xhs说的那样",
      "author": "李呀李嘉图",
      "date": "5 天前",
      "stat": "367 赞 / 344 收藏",
      "level": "hi",
      "levelText": "高",
      "link": "https://www.xiaohongshu.com/explore/6b0538460000000018028a0b",
      "why": "最新穿搭实测，赞藏接近 1:1；纯经验无带货，清单穿衣部分全部采用这篇。"
    },
    {
      "title": "长白山三天两夜（温泉＋雪岭版）",
      "author": "Clover",
      "date": "11-19 编辑",
      "stat": "283 赞 / 257 收藏",
      "level": "mid",
      "levelText": "中高",
      "link": "https://www.xiaohongshu.com/explore/6afecdb9000000001803a045",
      "why": "温泉 + 雪岭一手时间线，验证了天池封山备选可行性。"
    },
    {
      "title": "大概不会再去长白山了",
      "author": "三三儿",
      "date": "03-18",
      "stat": "3109 赞 / 1977 收藏",
      "level": "mid",
      "levelText": "中",
      "link": "",
      "why": "走西坡度假路线，仅借用「落地先寄存行李」实操经验。"
    },
    {
      "title": "长白山西坡｜5天4晚滑雪慢游攻略",
      "author": "长白山熹寻旅游管家",
      "date": "11-17",
      "stat": "11 赞",
      "level": "low",
      "levelText": "降权",
      "link": "",
      "why": "商业管家号，赞数极低，未采用。"
    },
    {
      "title": "12-2月长白山旅游穿搭指南（保姆级）",
      "author": "欣曙旅游穿搭",
      "date": "08-07",
      "stat": "136 赞",
      "level": "low",
      "levelText": "降权",
      "link": "",
      "why": "商业穿搭号，时效旧，未采用。"
    }
  ]
};
