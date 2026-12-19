# zgame — ZGame 攻略站

**在线访问：<https://zaxuk.github.io/zgame/>**

ZGame 攻略站源码：按游戏分类、支持全文检索的通用游戏攻略站，通过 GitHub Pages 发布。

## 收录内容

- **光明之魂**（GBA）— 汉化版改版说明、全区域地图攻略与宝箱掉落表
- **古剑奇谭**（PC）— 存档收集查看器、地图攻略集与工具书的使用指南

## 下载（GitHub Releases）

| Release | 内容 | 文件 |
|---|---|---|
| [光明之魂改版 v1.0](https://github.com/Zaxuk/zgame/releases/tag/shining-soul-mod-v1.0) | 光明之魂改版 ROM | [shining-soul-mod-v1.0.gba](https://github.com/Zaxuk/zgame/releases/download/shining-soul-mod-v1.0/shining-soul-mod-v1.0.gba)（约 8 MB） |
| [古剑奇谭工具集 v1.0](https://github.com/Zaxuk/zgame/releases/tag/gujian-tools-v1.0) | 古剑存档查看器 | [gujian-save-viewer-v1.0.exe](https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.0/gujian-save-viewer-v1.0.exe)（约 72 MB） |
| | 古剑地图攻略集（程序版） | [gujian-map-guide-v1.0.zip](https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.0/gujian-map-guide-v1.0.zip)（约 135 MB） |
| | 古剑工具书 v4.6（Win11 兼容版） | [gujian-toolbook-v4.6-win11.exe](https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.0/gujian-toolbook-v4.6-win11.exe)（约 53 MB） |

## 目录结构

```
zgame/
├── index.html / game.html / doc.html   # 站点入口：首页 / 游戏页 / 资料页
├── assets/
│   ├── app.js / style.css              # 站点脚本与样式
│   └── img/
│       ├── covers/                     # 封面与文档头图
│       ├── gujian/                     # 古剑奇谭图片素材
│       └── shining-soul/               # 光明之魂图片素材
├── data/
│   ├── site.js                         # 站点配置：游戏列表、更新记录
│   └── <slug>.js                       # 各游戏数据
├── _config.yml                         # GitHub Pages 排除配置
└── AGENTS.md / README.md
```

## 页面与扩展

- 首页展示游戏列表与更新记录；游戏页展示条目说明、资料列表与更新记录；资料页按资料类型渲染结构化攻略，并支持全站检索。
- 页面骨架是通用的，只依赖通用字段，不绑定具体游戏的区域、楼层、宝箱等结构；专属内容只出现在资料数据中。
- 新增游戏：在 `data/site.js` 的 `games` 注册，添加 `data/<slug>.js`，图片素材放到 `assets/img/<slug>/`。
- 新增攻略类型：在 `assets/app.js` 的 `DOC_RENDERERS` 注册渲染器，或在 `WIDGETS` 注册章节组件。

## 本地预览

```powershell
python -m http.server
# 访问 http://127.0.0.1:8000/
```

## 发布

- 站点通过 GitHub Pages 从 `main` 根目录发布，`_config.yml` 排除内部文档。
- 游戏下载通过 GitHub Release 发布，由游戏数据的 `download` 字段指向资产地址；Release 资产名使用 ASCII。

## 规则

站点结构、素材命名与提交前校验规则见 [AGENTS.md](AGENTS.md)。
