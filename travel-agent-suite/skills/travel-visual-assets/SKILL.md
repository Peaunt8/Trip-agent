---
name: travel-visual-assets
description: Produces and optimizes editorial travel photography and media assets — full-bleed destination hero covers, multi-angle differentiated hotel/spot photo sets, PDF photo extraction via text-mapping tables, MD5 deduplication, and mobile compression so offline bundles stay lightweight. Writes trip.json.media and photo entries in places/tickets. Use when generating or optimizing travel visuals.
---

# Travel Visual Assets（视觉美术与媒体管线）

**唯一职责**：产出高质量、无重复撞脸、体积可控的本地图片资产，并更新 `trip.json` 中的 `media` 与 `photos[]` 引用路径。**不负责改写行程文案与前端样式代码。**

## 1. 封面 Hero 构图规范（Editorial Text-Safe）

- 优先 4:3 或 3:2 风景构图，适配手机端 `420px` 沉浸首屏；
- **文字安全区原则**：画面上半部（55%）展示最具代表性的高光地标（如金顶雪峰与蓝冰天池），下半部（45%）自然过渡至深色调阴影/雪雾，确保底部叠加白色衬线大标题时无需粗暴糊黑即可达到 > 12:1 对比度；
- 严禁画面内出现文字、水印、Logo、游客路人。

## 2. 多图轮播「反撞脸」铁律（酒店 / 景点选品图）

当同一板块并列展示多家酒店（如 3 家优选酒店）时，**必须按酒店核心卖点分配差异化视角，严禁 3 家都生成雷同的「暖木双床 + 窗外雪景」导致视觉重复**：

- 示例（3 家北坡酒店差异化矩阵）：
  - **酒店 A（主打欧式温泉）**：`外景木屋+温泉` + `暮色火山石汤池`
  - **酒店 B（主打国际五星）**：`五星雪林建筑外景` + `挑高壁炉雪景大堂酒廊`
  - **酒店 C（主打现代极新客房）**：`现代简约双床雪景房` + `干湿分离高洁净卫浴`
- **诚实标注原则**：AI 生成的氛围参考图必须在 `label` 或角标标明「氛围参考」，并与 `travel-stay-food-curator` 提供的 `mapKw`（「高德看实景」直达）配套使用；若用户提供真实酒店实拍图，优先替换实拍图。

## 3. 生成节流、去重与移动端压缩规范

1. **错峰生成**：单次并行不超过 **2–3 张**，避免触发图像生成接口 503 算力限流；遇 503 不死循环重试，先降级交付已就位的高质图。
2. **本地存储与确定性压缩脚本**：所有图片统一落盘至项目 `images/` 目录，禁止直接外链易 403 失效的第三方 OTA 图床；生图或导图完成后必须运行本 Skill 自带的压缩与去重脚本：
   ```bash
   python scripts/optimize_images.py <PROJECT_DIR>/images --max-width 1200 --quality 84
   ```
   自动将宽度 > 1200px 的大图按高质量双三次缩略并输出 JPEG 84 质量（Windows 下无 Pillow 时自动无缝降级至 `.NET System.Drawing`），同步输出 MD5 去重与前后体积报表，确保卡片图 ≤ 300 KB、整站单文件离线 HTML 压在 **≤ 4–5 MB**（方便微信直传）。
3. **资源洁净**：从 PDF 提取图片必须先建「文字→地点」映射表，严禁按 PDF 页序盲配。
