/*
 * 站点级配置 —— 站名只在这里改。
 * 新增游戏：往 games 里加一条，并在 files 中列出该游戏的数据文件（data/xxx.js）。
 * 渲染逻辑不需要改动；游戏页 / 文档页 / 全站检索会自动读取。
 */
window.SITE = {
  name: "ZGame攻略站",
  nameEn: "ZGAME ARCHIVE",
  tagline: "游戏攻略与改版资料",
  description:
    "收录游戏攻略、改版说明与资料，按游戏分类，支持全文检索。",
  footerNote: "游戏素材版权归原权利人所有",
  games: [
    {
      slug: "shining-soul",
      title: "光明之魂",
      en: "Shining Soul",
      platform: "GBA",
      year: "2002",
      status: "v1.0",
      accent: "mint",
      cover: "assets/img/covers/cover-shining-soul.jpg",
      summary:
        "GBA《Shining Soul》汉化版改版：城镇铁匠提供装备强化、词条重洗与武器元素重洗，并包含经验值修正、自动蓄力与道具店属性道具；附全区域地图与宝箱掉落。",
      tags: ["GBA", "ARPG", "改版", "攻略", "宝箱"],
      files: ["data/shining-soul.js", "data/shining-soul-map.js"]
    },
    {
      slug: "gujian",
      title: "古剑奇谭",
      en: "GuJian",
      platform: "PC",
      year: "2010",
      status: "工具集",
      accent: "b",
      cover: "assets/img/covers/cover-gujian.jpg",
      summary:
        "PC《古剑奇谭》工具、Mod 与资料：QoL 体验优化 Mod、存档收集查看器、地图攻略集（程序版）与工具书 v4.6 Win11 兼容版的下载及使用指南。",
      tags: ["PC", "RPG", "工具", "Mod", "存档", "地图", "攻略"],
      files: ["data/gujian.js"]
    }
  ],
  updates: [
    {
      date: "2026-12-25",
      game: "gujian",
      text: "古剑奇谭 QoL Mod v1.1 发布：新增 F11 设置面板、镜头距离/旋转速度与组合技自动成功，完善剧情无语音台词自动推进与 NPC 对话闪退保护",
      url: "doc.html?game=gujian&doc=qol"
    },
    {
      date: "2026-12-22",
      game: "gujian",
      text: "古剑奇谭 QoL Mod v1.0 发布：自动推进剧情对话、仅玩家移动速度倍率、商店/交换装备“持有”统计与高位指针兼容修复",
      url: "doc.html?game=gujian&doc=qol"
    },
    {
      date: "2026-12-21",
      game: "gujian",
      text: "古剑存档查看器 v1.1 发布：新增多地图 HUD（61 张攻略地图）、词条/宝箱/支线原版图层与焦点定位，查看器可直接打开地图 HUD",
      url: "doc.html?game=gujian&doc=guide"
    },
    {
      date: "2026-12-20",
      game: "gujian",
      text: "古剑奇谭工具使用指南更新：补充作者与资源声明、界面截图、快速上手与 SHA256 校验方法",
      url: "doc.html?game=gujian&doc=guide"
    },
    {
      date: "2026-12-19",
      game: "gujian",
      text: "古剑奇谭工具集 v1.0 发布：古剑存档查看器、地图攻略集与工具书下载及使用指南",
      url: "doc.html?game=gujian&doc=guide"
    },
    {
      date: "2026-12-06",
      game: "shining-soul",
      text: "全区域地图攻略上线：8 个主线区域与 EX 迷宫，共 92 层、74 张逐层地图",
      url: "doc.html?game=shining-soul&doc=map"
    },
    {
      date: "2026-11-18",
      game: "shining-soul",
      text: "v1.0 改版发布：铁匠强化、词条重洗、元素重洗，以及经验值、蓄力与商店调整",
      url: "doc.html?game=shining-soul&doc=mod"
    },
    {
      date: "2026-11-17",
      game: "shining-soul",
      text: "宝箱掉落表更新：8 个主线区域的普通箱、Boss 箱与隐藏宝箱数据",
      url: "doc.html?game=shining-soul&doc=chests"
    }
  ]
};
