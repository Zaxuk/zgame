# zgame — ZGame 攻略站

**在线访问：<https://zaxuk.github.io/zgame/>**

ZGame 攻略站源码：按游戏分类、支持全文检索的通用游戏攻略站，通过 GitHub Pages 发布。

## 下载（GitHub Releases）

| Release | 内容 | 文件 |
|---|---|---|
| [光明之魂改版 v1.0](https://github.com/Zaxuk/zgame/releases/tag/shining-soul-mod-v1.0) | 光明之魂改版 ROM | [shining-soul-mod-v1.0.gba](https://github.com/Zaxuk/zgame/releases/download/shining-soul-mod-v1.0/shining-soul-mod-v1.0.gba)（约 8 MB） |
| [古剑奇谭 QoL Mod v1.1](https://github.com/Zaxuk/zgame/releases/tag/gujian-qol-mod-v1.1) | 设置面板 / 自动剧情 / 移动速度 / 镜头 / 组合技自动成功 / 兼容修复 | [gujian-qol-mod-v1.1.zip](https://github.com/Zaxuk/zgame/releases/download/gujian-qol-mod-v1.1/gujian-qol-mod-v1.1.zip)（约 121 KB） |
| [古剑奇谭 QoL Mod v1.0](https://github.com/Zaxuk/zgame/releases/tag/gujian-qol-mod-v1.0) | 自动剧情 / 移动加速 / 持有统计 / 兼容修复 | [gujian-qol-mod-v1.0.zip](https://github.com/Zaxuk/zgame/releases/download/gujian-qol-mod-v1.0/gujian-qol-mod-v1.0.zip)（约 86 KB） |
| [古剑奇谭工具集 v1.1](https://github.com/Zaxuk/zgame/releases/tag/gujian-tools-v1.1) | 古剑存档查看器 | [gujian-save-viewer-v1.1.exe](https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.1/gujian-save-viewer-v1.1.exe)（约 94 MB） |
| [古剑奇谭工具集 v1.0](https://github.com/Zaxuk/zgame/releases/tag/gujian-tools-v1.0) | 古剑地图攻略集（程序版） | [gujian-map-guide-v1.0.zip](https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.0/gujian-map-guide-v1.0.zip)（约 135 MB） |
| | 古剑工具书 v4.6（Win11 兼容版） | [gujian-toolbook-v4.6-win11.exe](https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.0/gujian-toolbook-v4.6-win11.exe)（约 53 MB） |

> 免责声明：古剑地图攻略集与工具书来源于网络网友分享，原作者不可考，版权归原作者或其他权利人所有；如权利人认为不宜收录，请联系删除。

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

## 本地预览

```powershell
python -m http.server
# 访问 http://127.0.0.1:8000/
```
