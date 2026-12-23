# 🎄 Cinematic Christmas Tree · 3D WebGL 圣诞树动效合集

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-00c896?style=flat-square&logo=github)](https://altriaqe.github.io/cinematic-christmas-tree/)
[![Release](https://img.shields.io/badge/Release-v1.0.0-f6d37b?style=flat-square&logo=github)](https://github.com/Altriaqe/cinematic-christmas-tree/releases/tag/v1.0.0)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?style=flat-square&logo=three.js)](https://threejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)

一套基于 **Three.js + WebGL + 自定义 GLSL 着色器 + 后期辉光（UnrealBloomPass）** 打造的电影级 3D 圣诞树开源作品集，内置 **3 款完全不同美学风格的交互版本**，支持实时切换主题配色、高定艺术字体、自定义祝福语与落款、Web Audio 八音盒配乐、自由拖拽环绕视角，以及一键录制视频导出。

👉 **在线直接体验（无需安装，打开即看）：**
- **默认主推 · 星河鎏金 9.4 万粒子圣诞树**：https://altriaqe.github.io/cinematic-christmas-tree/
- **🦋 蝴蝶光丝 3D 景深视差圣诞树**：https://altriaqe.github.io/cinematic-christmas-tree/butterfly.html
- **✨ 黑金拍立得互动圣诞树**：https://altriaqe.github.io/cinematic-christmas-tree/polaroid.html

📥 **高清无水印 MP4 视频下载（车机 / 桌面壁纸 / 抖音竖屏）：**
- 前往 [**Releases v1.0.0**](https://github.com/Altriaqe/cinematic-christmas-tree/releases/tag/v1.0.0) 直接下载 `1920×1080` 横屏版与 `720×1280` 竖屏版成片视频及网页离线包。

---

## ✨ 效果预览

### 1. 星河鎏金 · 9.4 万粒子（16:9 横屏 1080P & 9:16 竖屏）
> 纯黑星夜 · 6 臂旋涡星海银河底座 · 3.6 万颗翡翠冷杉微粒 · 1 万颗金色星尘螺旋环带 · 165 枚树枝状立体六角雪花 · 金属香槟金渐变高定艺术字。

| 16:9 横屏（车机 / 桌面大屏同款） | 9:16 竖屏（手机 / 短视频同款） |
| :---: | :---: |
| ![星河鎏金 16:9 预览](docs/previews/galaxy_16x9.png) | ![星河鎏金 9:16 预览](docs/previews/galaxy_9x16.png) |

### 2. 蝴蝶光丝 · 3D 景深视差（含「冰晶六翼立体」双模式）
> 14 层前后 Z 轴错落的半透明极光丝带与垂直垂坠光丝 · 14 只带透明脉络的 3D 振翅水晶蝶 · 远景 `Merry Christmas` + 前景自定义 `To You` 空间视差落款 · 5 段书签式大侧偏穿层运镜。

<p align="center">
  <img src="docs/previews/butterfly_9x16.png" width="420" alt="蝴蝶光丝 3D 景深视差预览" />
</p>

---

## 🎮 三大版本 & 核心特性

| 版本 | 页面 | 核心亮点 |
| --- | --- | --- |
| **🎄 星河鎏金** | `index.html` | 42,000 星海银河 + 36,000 翡翠冷杉 + 10,000 星尘环带 + 1,400 彩灯 + 8 芒星冠 + 165 枚立体六角雪花；**4 套配色**（翡翠鎏金 / 黑金香槟 / 冰蓝星河 / 玫瑰星云）；**3 套高定艺术字体**（法式花体 / 巴洛克体 / 典雅衬线） |
| **🦋 蝴蝶光丝** | `butterfly.html` | 一键切换 **「蝴蝶光丝视差」** / **「冰晶六翼立体」** 双模式；3 套配色（冰蓝梦境 / 粉蓝极光 / 鎏金星夜）；实时修改 `To 落款` |
| **✨ 黑金拍立得** | `polaroid.html` | 6 段电影运镜（星尘唤醒 → 螺旋攀升 → 微距穿行 → 树顶星芒 → 全景定格 → 星海绽放）、自定义上传照片生成 3D 悬浮拍立得、爆炸/聚拢特效、4 套配色 |

通用体验：
- 顶部导航栏一键在 **3 个版本** 之间无缝切换
- `H` 键隐藏/显示 UI，`Space` 播放/暂停，`R` 从头重播
- 纯 **Web Audio API** 合成的立体声八音盒/风铃背景乐（零外部音频依赖）
- 内置 **`canvas.captureStream` 录制 WebM** 功能，可随时导出自定义配色/祝福语视频

---

## 🚀 本地运行与构建

```bash
git clone https://github.com/Altriaqe/cinematic-christmas-tree.git
cd cinematic-christmas-tree
npm install
npm run dev
```

构建生产静态文件（输出至 `dist/`）：

```bash
npm run build
npm run preview
```

---

## 🎬 离线渲染无水印高清 MP4（可选）

项目 `scripts/` 目录下附带基于 **Playwright + FFmpeg** 的逐帧确定性渲染脚本，可将 3D 场景直接合成为带立体声配乐的 `1080p` / `9:16` MP4 视频：

```bash
# 确保本机已安装 Python (playwright, pillow) 与 FFmpeg
npm run build
python -u scripts/render_galaxy_videos.py
python -u scripts/render_butterfly_video.py
```

---

## 📄 开源协议

本项目基于 [MIT License](./LICENSE) 开源，欢迎 Star、Fork、二次创作与分享 🎄✨
