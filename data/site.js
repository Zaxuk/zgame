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
      cover: "assets/cover-shining-soul.jpg",
      summary:
        "GBA《Shining Soul》汉化版改版：城镇铁匠提供装备强化、词条重洗与武器元素重洗，并包含经验值修正、自动蓄力与道具店属性道具；附全区域地图与宝箱掉落。",
      tags: ["GBA", "ARPG", "改版", "攻略", "宝箱"],
      files: ["data/shining-soul.js", "data/shining-soul-map.js"]
    }
  ],
  updates: [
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
