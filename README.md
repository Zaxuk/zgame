# zgame — ZGame 攻略站

ZGame 攻略站的公开源码仓库，通过 GitHub Pages 发布。游戏改版工程与本地工具已迁至 `Project-Z/ztools/games/`，本仓库只保留站点页面、站点程序、发布数据与素材。

## 站点结构

```
zgame/
├── index.html / game.html / doc.html   # 站点入口
├── assets/                             # app.js / style.css
│   └── img/{covers,shining-soul,gujian} # 站点图片素材（按游戏 slug 命名空间）
├── data/                               # 站点数据（site.js + 各游戏数据）
├── _config.yml                         # GitHub Pages 排除配置
└── AGENTS.md / README.md
```

- 站点是通用攻略站，页面骨架只依赖通用字段，不绑定具体游戏的区域、楼层、宝箱等结构。
- 结构化攻略通过 `assets/app.js` 的 `DOC_RENDERERS`（按资料类型）与 `WIDGETS`（按章节组件）注册；新增攻略类型不必改页面骨架。
- 新增游戏只需在 `data/site.js` 注册并添加数据文件。

## 本地预览

```powershell
python -m http.server
# 访问 http://127.0.0.1:8000/
```

## 发布

- GitHub Pages 从 `main` 根目录发布，`_config.yml` 排除内部文档。
- 游戏下载通过 GitHub Release 发布，游戏数据的 `download` 字段指向资产地址；Release 资产名用 ASCII。

## 规则

站点结构、发布与校验规则见 [AGENTS.md](AGENTS.md)。

## 相关仓库

游戏工程、攻略资料与工具位于同级的 `Project-Z/ztools/games/`：

- `games/光明之魂改版/` — GBA《光明之魂》改版工程、逆向文档与存档工具
- `games/古剑奇谭/` — 《古剑奇谭》资料与工具（含存档查看器）
