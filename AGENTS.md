# AGENTS.md — zgame（ZGame 攻略站）

> 本仓库只承载公开攻略站（GitHub Pages）：页面、站点程序、发布数据与素材。
> 游戏工程与工具已迁至 `Project-Z/ztools/games/`（`光明之魂改版`、`古剑奇谭`），不在本仓修改。
> 本文件只写「不照做就会出错」的铁律；站点说明见 `README.md`。

最后核对：2026-12-20

## 0. 仓库里有什么

```
zgame/
├── index.html / game.html / doc.html   # 站点入口
├── assets/                             # app.js / style.css 与 img/ 素材
├── assets/img/<slug>/                  # 按游戏 slug 分目录的游戏图片
├── data/                               # 站点数据（site.js + 各游戏数据）
├── _config.yml                         # GitHub Pages 排除配置
└── AGENTS.md / README.md
```

## 1. 站点铁律

### 1.1 通用骨架

- 站点是**通用攻略站**，不是某款游戏专题站。页面骨架只能依赖通用字段（游戏、资料、类型、更新时间），不得把区域、楼层、宝箱、Boss 等专属结构写进模板。
- 游戏页固定结构：标题与元信息 → 条目说明 → 资料列表（按类型分组）→ 更新记录；资料页固定结构：标题/类型/更新时间 → 摘要 → 目录 → 章节 → 来源/相关。专属内容只出现在资料正文。
- 结构化攻略通过注册表扩展：`assets/app.js` 的 `DOC_RENDERERS`（按 `doc.kind`）与 `WIDGETS`（按 `data-widget`）。新增攻略类型只加渲染器/组件，不改 `renderDocPage` 骨架。
- 新增游戏：在 `data/site.js` 的 `games` 注册，并在 `data/` 添加数据文件；页面不得出现游戏名或专属字段。
- 面向玩家的文案不得出现内部构建号（如 v86）或技术实现说明；对外版本号用 `v1.0`。

### 1.2 素材与命名

- 站点素材按游戏命名空间：游戏图片放 `assets/img/<slug>/`（如 `assets/img/shining-soul/`、`assets/img/gujian/`）。封面与文档头图等共享图放 `assets/img/covers/`。
- slug 与目录名一致、统一小写（`shining-soul`、`golden-sun`、`gujian`）；展示名用官方写法（如 `en: "GuJian"`）。
- 可批量生成的素材前缀写在数据里（如 `mapGuide.mapBase`），不要写死在 `assets/app.js`。
- GitHub Pages 区分大小写，数据中的路径与文件名必须精确一致。

### 1.3 发布

- 站点通过 GitHub Pages 从 `main` 根目录发布；`_config.yml` 排除内部文档（`.trae`、`AGENTS.md`、`README.md` 等）。
- 下载走 GitHub Release：站点只通过游戏数据的 `download` 字段指向 Release 资产，不在页面写死。
- Release 资产名必须用 ASCII；不要在仓库里维护 `downloads/` 副本。
- 游戏工作区内容（ROM、工程、工具源码、本地素材）不得放进本仓库。

### 1.4 校验

- 改完运行 `node --check assets/app.js data/*.js`，再用本地静态服务器（`python -m http.server`）验证页面、移动端宽度与控制台。

## 2. 内容来源

- 游戏资料与工具在 `Project-Z/ztools/games/<游戏>/`；内容单向流入：ztools 产出 → 同步为本站 `data/*.js` 与 `assets/` 素材。
