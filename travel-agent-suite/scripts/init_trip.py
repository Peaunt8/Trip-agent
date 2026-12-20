#!/usr/bin/env python3
"""
Travel Agent Suite — 1-Command Trip Project Scaffolder (init_trip.py)

Creates a new travel H5 project directory from the decoupled starter template,
initializes a clean region-aware trip.json (CN or International), and compiles data.js.

Usage:
    python scripts/init_trip.py <TARGET_DIR> --title "京都赏枫 5 日" --theme forest --region intl --team-size 2
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
from datetime import date, timedelta
from pathlib import Path

SUITE_ROOT = Path(__file__).resolve().parent.parent
STARTER_DIR = SUITE_ROOT / "skills" / "travel-h5-builder" / "templates" / "starter"
BUILD_SITE = SUITE_ROOT / "skills" / "travel-h5-builder" / "scripts" / "build_site.py"


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return s or "my-trip"


def make_trip_template(args, trip_id: str) -> dict:
    is_intl = args.region == "intl"
    currency = args.currency or ("JPY" if is_intl else "¥")
    tz = args.timezone or ("Asia/Tokyo" if is_intl else "Asia/Shanghai")
    start_dt = date.today() + timedelta(days=30)
    dates = [(start_dt + timedelta(days=i)).isoformat() for i in range(args.days)]

    if is_intl:
        cities = [{"name": "目的地核心区", "lng": 135.7681, "lat": 35.0116, "note": "D0 抵达 · 城市漫游", "kw": "Kyoto Station"}]
        weather_geo = [135.7681, 35.0116]
        places = [
            {
                "id": "p_hub",
                "name": "抵达交通枢纽（可替换）",
                "cat": "train",
                "geo": [135.7588, 34.9858],
                "geoPrecision": "exact",
                "zoom": 14,
                "addr": "请替换为实际机场 / 车站地址",
                "navKeyword": "Kyoto Station",
                "dur": "市区接驳约 20 分钟",
            },
            {
                "id": "p_hotel",
                "name": "核心区精选酒店（可替换）",
                "cat": "stay",
                "geo": [135.7681, 35.0037],
                "geoPrecision": "approx",
                "zoom": 14,
                "addr": "市中心步行圈（按订房确认单）",
                "navKeyword": "Kawaramachi Kyoto",
                "price": f"双床参考 {currency} 18,000–25,000",
                "book": "旺季建议提前 30 天锁房",
            },
            {
                "id": "p_spot_1",
                "name": "主线必去地标（可替换）",
                "cat": "scenic",
                "geo": [135.7850, 34.9949],
                "geoPrecision": "exact",
                "zoom": 15,
                "addr": "请替换为实际景区地址",
                "navKeyword": "Kiyomizu-dera Kyoto",
                "dur": "游览约 2h",
            },
            {
                "id": "p_indoor_alt",
                "name": "雨天室内备选（可替换）",
                "cat": "scenic",
                "geo": [135.7730, 34.9899],
                "geoPrecision": "exact",
                "zoom": 15,
                "addr": "室内美术馆 / 博物馆 / 商圈",
                "navKeyword": "Kyoto National Museum",
                "dur": "游览约 2h",
            },
        ]
        gear_personal = [
            {"id": "g_passport", "cat": "personal", "t": "护照原件 + 签证 / 入境码截图", "text": "随身携带，免税购物与入住酒店必查"},
            {"id": "g_esim", "cat": "personal", "t": "境外 eSIM / 流量卡 + 转换插头", "text": "落地即联网，避免找不到路线"},
            {"id": "g_card", "cat": "personal", "t": "双币信用卡 + 少量当地现金", "text": "部分老店与交通卡充值只收现金"},
        ]
    else:
        cities = [{"name": "目的地核心区", "lng": 120.1551, "lat": 30.2741, "note": "D0 抵达 · 主线游览", "kw": "杭州东站"}]
        weather_geo = [120.1551, 30.2741]
        places = [
            {
                "id": "p_hub",
                "name": "抵达交通枢纽（可替换）",
                "cat": "train",
                "geo": [120.2126, 30.2908],
                "geoPrecision": "exact",
                "zoom": 14,
                "addr": "请替换为实际高铁站 / 机场地址",
                "navKeyword": "杭州东站",
                "dur": "到市区约 25 分钟",
            },
            {
                "id": "p_hotel",
                "name": "核心区品质酒店（可替换）",
                "cat": "stay",
                "geo": [120.1632, 30.2560],
                "geoPrecision": "approx",
                "zoom": 14,
                "addr": "核心商圈步行圈（按订房确认单）",
                "navKeyword": "杭州湖滨商圈",
                "price": f"双床参考 {currency}600–900",
                "book": "节假日建议提前 14–30 天锁房",
            },
            {
                "id": "p_spot_1",
                "name": "主线核心景点（可替换）",
                "cat": "scenic",
                "geo": [120.1422, 30.2315],
                "geoPrecision": "exact",
                "zoom": 14,
                "addr": "请替换为实际景区地址",
                "navKeyword": "杭州花港观鱼",
                "dur": "游览约 2–3h",
            },
            {
                "id": "p_indoor_alt",
                "name": "雨天/闭园兜底室内点（可替换）",
                "cat": "scenic",
                "geo": [120.1456, 30.2512],
                "geoPrecision": "exact",
                "zoom": 14,
                "addr": "请替换为当地博物馆 / 室内备选",
                "navKeyword": "浙江省博物馆孤山馆区",
                "book": "周一闭馆，提前预约",
                "dur": "游览约 2h",
            },
        ]
        gear_personal = [
            {"id": "g_id", "cat": "personal", "t": "身份证原件 + 订单截图", "text": "高铁、酒店与景区实名核验必带"},
            {"id": "g_clothes", "cat": "personal", "t": "应季衣物 + 舒适防滑鞋", "text": "按实况天气分层穿搭"},
        ]

    days = []
    for i, d_iso in enumerate(dates):
        short_d = d_iso[5:].replace("-", "/")
        if i == 0:
            days.append({
                "num": f"Day {i}",
                "date": f"{short_d} · 抵达与核心打卡",
                "mainLabel": "晴天主线",
                "items": [
                    {"time": "10:00", "title": "抵达交通枢纽", "placeId": "p_hub", "note": "先去酒店寄存行李，轻装出发"},
                    {"time": "11:00", "title": "办理入住 / 寄存行李", "placeId": "p_hotel"},
                    {"time": "14:00", "title": "主线核心景点", "placeId": "p_spot_1", "note": "若遇恶劣天气可点上方一键切室内兜底"},
                ],
                "altPlan": {
                    "label": "恶劣天气兜底（室内）",
                    "focus": "室内场馆轻松游",
                    "subtitle": "应急兜底模式 · 避雨避风不赶路",
                    "items": [
                        {"time": "10:00", "title": "抵达交通枢纽", "placeId": "p_hub"},
                        {"time": "11:00", "title": "酒店办理入住", "placeId": "p_hotel"},
                        {"time": "14:00", "title": "室内兜底场馆", "placeId": "p_indoor_alt", "warn": True, "note": "天气不佳时的稳妥室内替代"},
                    ],
                },
            })
        elif i == len(dates) - 1:
            days.append({
                "num": f"Day {i}",
                "date": f"{short_d} · 慢节奏与返程",
                "items": [
                    {"time": "09:30", "title": "自然醒 · 整理退房", "placeId": "p_hotel", "hideAddr": True, "hideFacts": True},
                    {"time": "14:00", "title": "前往枢纽返程", "placeId": "p_hub", "note": "提前留足值机 / 安检时间"},
                ],
            })
        else:
            days.append({
                "num": f"Day {i}",
                "date": f"{short_d} · 深度探索",
                "items": [
                    {"time": "09:30", "title": "全天主线探索", "placeId": "p_spot_1", "note": "按实际日程通过 patch_trip.py 补充节点"},
                ],
            })

    return {
        "meta": {
            "tripId": trip_id,
            "edition": "TRAVEL AGENT SUITE · EDITION",
            "kicker": f"{args.team_size} 人定制 · {'出境自由行' if is_intl else '轻奢小团'}",
            "title": args.title,
            "sub": f"{args.days} 天 {max(1, args.days - 1)} 晚 · 离线可用 · 精准导航\n支持实时天气预警与 Plan B 一键切换",
            "weatherTag": "实时天气就绪",
            "weatherGeo": weather_geo,
            "pills": [f"{args.days} 天 {max(1, args.days - 1)} 晚", f"{args.team_size} 人同行", "Plan B 兜底"],
            "heroFootLeft": f"{'INTERNATIONAL' if is_intl else 'EDITORIAL'} · {tz}",
            "theme": args.theme,
            "region": args.region,
            "currency": currency,
            "timezone": tz,
            "teamSize": args.team_size,
            "budgetTier": args.budget,
            "dates": dates,
            "snapshotDate": date.today().isoformat(),
        },
        "media": {
            "heroImage": "",
            "heroFocus": "center 40%",
        },
        "cities": cities,
        "places": places,
        "days": days,
        "tickets": {
            "secs": [
                {
                    "h": "关键交通与门票提醒",
                    "lead": "点击「+ 日历提醒」一键导出 .ics 写入手机日历。",
                    "rows": [
                        {
                            "id": "tk_main_1",
                            "deadline": f"{(start_dt - timedelta(days=15)).isoformat()}T08:00:00{'+09:00' if tz == 'Asia/Tokyo' else '+08:00'}",
                            "total": args.team_size,
                            "t": "提前 15 天",
                            "title": "锁定主交通与核心门票",
                            "icsDesc": "提前确认放票窗口与护照/身份证信息",
                            "text": "<b>建议尽早锁票与热门酒店。</b>出票后可用右侧计数器核对全团人数。",
                        }
                    ],
                }
            ],
            "alert": "所有时刻、放票规则与价格请以官方购票页当日为准。",
        },
        "gear": {
            "presetOwners": ["队友A", "队友B", "队友C", "队友D"][: max(2, min(4, args.team_size))],
            "secs": [
                {"h": "个人必带（仅存本机）", "rows": gear_personal},
                {
                    "h": "公用物资（可认领并生成同步链接发群）",
                    "rows": [
                        {"id": "g_power", "cat": "shared", "t": "大容量充电宝 + 多口快充头", "text": "全天外拍导航刚需"},
                        {"id": "g_med", "cat": "shared", "t": "常备药包（肠胃 / 感冒 / 创可贴）", "text": "水土不服应急"},
                    ],
                },
            ],
            "alert": "个人清单每台手机独立保存；公用物资认领后可点上方按钮生成同步链接发群。",
        },
        "sources": [
            {
                "title": "初始行程骨架（待补充实测来源）",
                "author": "Travel Agent Suite",
                "date": date.today().isoformat(),
                "stat": "脚手架初始化",
                "level": "hi",
                "levelText": "模板",
                "link": "",
                "why": "由 init_trip.py 自动生成，后续由 travel-intel-research 补充核验来源。",
            }
        ],
    }


def main():
    ap = argparse.ArgumentParser(description="Initialize a new Travel Agent Suite H5 project.")
    ap.add_argument("target_dir", help="Target directory for the new trip project")
    ap.add_argument("--title", required=True, help="Trip title e.g. '京都赏枫 5 日'")
    ap.add_argument("--trip-id", default="", help="Stable ASCII slug (auto-derived if omitted)")
    ap.add_argument("--theme", choices=["snow", "coast", "forest", "desert", "slate", "glacier"], default="snow")
    ap.add_argument("--region", choices=["cn", "intl"], default="cn")
    ap.add_argument("--days", type=int, default=3, help="Number of trip days (default: 3)")
    ap.add_argument("--team-size", type=int, default=2, help="Traveler count (default: 2)")
    ap.add_argument("--budget", choices=["budget", "comfort", "luxury"], default="comfort")
    ap.add_argument("--currency", default="", help="Currency symbol/code (auto from region if omitted)")
    ap.add_argument("--timezone", default="", help="IANA timezone (auto from region if omitted)")
    ap.add_argument("--force", action="store_true", help="Overwrite existing target directory files")
    args = ap.parse_args()

    target = Path(args.target_dir).resolve()
    if target.exists() and any(target.iterdir()) and not args.force:
        sys.exit(f"[FAIL] Target directory is not empty: {target} (pass --force to overwrite)")

    target.mkdir(parents=True, exist_ok=True)
    (target / "images").mkdir(exist_ok=True)

    # Copy starter assets
    for fname in ("index.html", "engine.js", "manifest.json", "sw.js"):
        shutil.copy2(STARTER_DIR / fname, target / fname)
    vendor_dst = target / "vendor"
    if vendor_dst.exists():
        shutil.rmtree(vendor_dst)
    shutil.copytree(STARTER_DIR / "vendor", vendor_dst)

    trip_id = slugify(args.trip_id or target.name)
    trip_data = make_trip_template(args, trip_id)
    (target / "trip.json").write_text(json.dumps(trip_data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[OK] Initialized project at {target} (tripId={trip_id}, region={args.region}, theme={args.theme})")

    # Compile data.js immediately
    res = subprocess.run([sys.executable, str(BUILD_SITE), str(target)], capture_output=True, text=True)
    if res.stdout:
        print(res.stdout.strip())
    if res.returncode != 0:
        sys.exit(f"[FAIL] build_site.py failed:\n{res.stderr}")


if __name__ == "__main__":
    main()
