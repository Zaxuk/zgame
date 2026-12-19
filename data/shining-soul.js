window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA["shining-soul"] = {
  slug: "shining-soul",
  title: "光明之魂",
  en: "Shining Soul",
  jp: "シャイニング・ソウル",
  platform: "GBA",
  release: "2002-03-28",
  rom: "AGB-AHUJ 汉化版",
  status: "v1.0",
  build: "38FE70B8",
  download: {
    label: "下载 v1.0 ROM",
    url: "https://github.com/Zaxuk/zgame/releases/download/shining-soul-mod-v1.0/shining-soul-mod-v1.0.gba",
    size: "8 MB",
    sha256: "38FE70B85C2C0F486D48048E456C6167DC1BF61079D97C4E202C665F396A0E0B"
  },
  cover: "assets/img/covers/cover-shining-soul.jpg",
  coverCredit: "原版包装图 · SEGA",
  summary:
    "《光明之魂》GBA 汉化版的改版资料条目：收录 v1.0 改版说明、全区域地图与宝箱掉落。",
  intro:
    "本条目汇总《光明之魂》改版的版本说明、全区域地图与宝箱数据，可按作品、区域或关键词检索。",
  docs: [
    {
      slug: "mod",
      type: "改版说明",
      title: "v1.0 改版说明",
      cover: "assets/img/covers/doc-mod.jpg",
      subtitle: "铁匠强化 +7 · 29 种词条 · 元素重洗 · 经验修正 · 自动蓄力",
      updated: "2026-12-06",
      tags: ["铁匠", "强化", "洗词条", "洗属性", "经验值", "自动蓄力", "商店"],
      summary:
        "城镇铁匠新增装备强化、词条重洗与武器元素重洗；同时包含经验值修正、自动蓄力与道具店属性道具。旧存档可直接读取，原版打造流程保持不变。",
      facts: [
        { v: "v1.0", l: "当前版本" },
        { v: "+7", l: "强化上限" },
        { v: "29 种", l: "可洗词条" },
        { v: "1000G", l: "单次洗练" },
        { v: "兼容", l: "旧存档" }
      ],
      sections: [
        {
          id: "overview",
          title: "版本内容",
          en: "OVERVIEW",
          html: `
<p>本版本扩展城镇铁匠功能，并包含经验值修正、自动蓄力与道具店属性道具三项基础调整。剧情、地图与原有掉落均未改动。</p>
<table class="tbl">
  <thead><tr><th>类别</th><th>内容</th></tr></thead>
  <tbody>
    <tr><td>铁匠新增</td><td>装备强化（最高 +7）、词条重洗（29 种）、武器元素重洗（火 / 寒 / 雷）</td></tr>
    <tr><td>基础调整</td><td>经验值修正、自动蓄力、道具店追加属性道具</td></tr>
  </tbody>
</table>
<ul class="note">
  <li><b>存档兼容</b>：沿用原版存档结构，旧存档可直接读取，无需重新开始。</li>
  <li><b>流程不变</b>：在铁匠处选择「打造」后进入原版打造流程，文案与结果保持不变。</li>
  <li><b>原版数值不变</b>：原有道具、商店价格与敌人掉落未被改写；新增内容仅作用于上述功能。</li>
</ul>`
        },
        {
          id: "menu",
          title: "铁匠菜单操作",
          en: "MENU",
          html: `
<table class="tbl">
  <thead><tr><th>菜单项</th><th>作用</th><th>说明</th></tr></thead>
  <tbody>
    <tr><td>打造</td><td>原版打造</td><td>关闭菜单后进入原版流程，文案与结果不变</td></tr>
    <tr><td>强化</td><td>逐级提升装备</td><td>必定成功，最高 +7，费用 100 ×（当前等级 + 1）</td></tr>
    <tr><td>洗词条</td><td>重随机附加属性</td><td>所有已装备部位可用，1000G / 次</td></tr>
    <tr><td>洗属性</td><td>重随机武器元素</td><td>仅对武器生效，1000G / 次</td></tr>
    <tr><td>取消</td><td>结束对话</td><td>退出菜单，不影响任何装备</td></tr>
  </tbody>
</table>
<p>菜单以方向键选择、确认键进入。装备列表显示物品名称、费用与当前词条或元素。金币不足或装备已满级时播放提示音，并且不扣除金币。</p>`
        },
        {
          id: "enhance",
          title: "装备强化",
          en: "ENHANCE",
          html: `
<p>强化对象限<strong>当前已装备</strong>的武器、头部、护甲与饰品。每次提升 1 级且<strong>必定成功</strong>，费用按当前等级计算：<b>100 ×（当前等级 + 1）</b>。</p>
<table class="tbl">
  <thead><tr><th>当前等级</th><th>本次费用</th><th>强化后</th></tr></thead>
  <tbody>
    <tr><td>+0</td><td>100G</td><td>+1</td></tr>
    <tr><td>+3</td><td>400G</td><td>+4</td></tr>
    <tr><td>+6</td><td>700G</td><td>+7</td></tr>
    <tr><td>+7</td><td>—</td><td>显示 MAX，无法继续</td></tr>
  </tbody>
</table>
<p>强化等级会与原版打造结果一同显示在装备面板。建议优先强化主力武器，再根据生存压力补充防具与饰品。</p>`
        },
        {
          id: "affix",
          title: "词条重洗",
          en: "AFFIX",
          html: `
<p>每次 1000G，从 29 种词条中随机抽取 1 种替换当前词条。所有已装备部位（武器、头部、护甲、饰品）均可重洗；结果独立随机，可能连续出现同一词条。金币不足时装备不发生变化。</p>
<div class="affix-grid">
  <div><b>01–15</b><span>力之 / 神力之 / 技之 / 神技之 / 智慧之 / 睿智之 / 魂之 / 生命之 / 神圣 / 风之 / 吸血之 / 必杀之 / 疾风之 / 光之 / 暗之</span></div>
  <div><b>16–29</b><span>月之 / 星之 / 防御之 / 诸刃之 / 诅咒之 / 精神之 / 耐火之 / 耐寒之 / 耐雷之 / 远古之 / 太古之 / 坚固之 / 铁壁之 / 心之</span></div>
</div>
<div class="callout">
  <span class="ic">!</span>
  <div><b>心之 / 精神之属于防御型词条。</b>两者分别提供约 10% 与 20% 的受击硬直抗性，不增加面板攻击，也不能抵消全部伤害。需要提升输出时，应优先选择力之、技之、智慧之等对应主属性的词条。</div>
</div>
<h3 class="sub">词条选择建议</h3>
<ul class="note">
  <li><b>物理职业</b>：力之 / 神力之（力量）、技之 / 神技之（敏捷）、必杀之、吸血之。</li>
  <li><b>法系职业</b>：智慧之 / 睿智之（智力）、魂之 / 生命之（SP / HP）。</li>
  <li><b>生存向</b>：生命之、防御之、铁壁之、心之、精神之。</li>
  <li><b>属性对策</b>：耐火之、耐寒之、耐雷之适用于特定区域，无需长期保留。</li>
</ul>
<p>词条效果会直接反映在装备面板。建议在确定核心装备后再集中重洗，以减少过渡装备上的金币消耗。</p>`
        },
        {
          id: "element",
          title: "武器元素重洗",
          en: "ELEMENT",
          html: `
<p>元素重洗仅作用于<strong>武器</strong>，每次 1000G，随机赋予火、寒或雷元素。元素参与命中结算，对相应抗性较低的敌人更有效。</p>
<table class="tbl">
  <thead><tr><th>元素</th><th>适用场景</th></tr></thead>
  <tbody>
    <tr><td>火</td><td>冰属性敌人与寒冷区域</td></tr>
    <tr><td>寒</td><td>火属性敌人与熔岩区域</td></tr>
    <tr><td>雷</td><td>水属性、飞行系与部分机械敌人</td></tr>
  </tbody>
</table>
<p>敌人的属性抗性可在「全区域地图攻略」的楼层与 Boss 表中查阅。面对特定 Boss 时，建议先确认其弱点属性，再进行元素重洗。</p>
<p>护甲与饰品不包含元素字段，菜单中不会列出，以避免影响防御数值。</p>`
        },
        {
          id: "exp",
          title: "经验值修正",
          en: "EXPERIENCE",
          html: `
<p>原版经验值按自身等级与敌人等级的差值缩放，该计算在 60 级后会导致经验获取异常。本修正取消等级差缩放，击败敌人时固定获得其<strong>基础经验值</strong>。</p>
<ul class="note">
  <li><b>适用范围</b>：8 个主线区域与 EX 迷宫。</li>
  <li><b>升级规则</b>：仍按原版经验表结算，每级获得 4 点属性点与 1 点技能点。</li>
  <li><b>等级上限</b>：99 级。</li>
</ul>`
        },
        {
          id: "charge",
          title: "自动蓄力",
          en: "AUTO CHARGE",
          html: `
<p>自动蓄力修改玩家攻击状态机：按下 A 键立即进入蓄力，不再先执行普通攻击；松开 A 键时释放蓄力攻击。蓄力等级为 0 时按 A 键执行普通攻击。</p>
<div class="callout">
  <span class="ic">!</span>
  <div><b>已知限制：</b>蓄力过程中使用 A 键关闭菜单或商店窗口时，状态机可能将这次按键识别为释放蓄力。该情况不影响其他操作。</div>
</div>`
        },
        {
          id: "shop",
          title: "道具店属性道具",
          en: "SHOP",
          html: `
<p>道具店在原 12 格库存末尾追加 4 件属性道具，分别提升力量、体力、敏捷与智力的属性上限，售价均为 <b>5000G</b>。</p>
<ul class="note">
  <li><b>购买地点</b>：仅道具店出售；武器店与防具店不追加。</li>
  <li><b>库存规则</b>：追加在原有商品之后，不替换任何原版商品。</li>
  <li><b>成长方向</b>：四项属性各对应一件，可按角色流派选择。</li>
</ul>`
        },
        {
          id: "tips",
          title: "使用建议",
          en: "TIPS",
          html: `
<ul class="note">
  <li><b>金币规划</b>：强化与重洗均为长期金币消耗。过渡装备强化至 +2～+3 即可，主要资源留给核心装备。</li>
  <li><b>强化与洗练顺序</b>：强化费用固定且可预期，词条重洗随机性较高。建议先确定核心装备，再集中重洗词条。</li>
  <li><b>按流派选择词条</b>：物理职业优先力量与敏捷，法系职业优先智力；生存压力较高时再考虑生命与抗性词条。</li>
  <li><b>元素针对</b>：元素重洗适合针对特定 Boss 或区域，常规探索无需频繁更换。</li>
  <li><b>存档兼容</b>：使用模拟器常规 GBA 存档即可。改版不改变存档格式，也不要求新开进度。</li>
</ul>`
        },
        {
          id: "history",
          title: "版本沿革",
          en: "CHANGELOG",
          html: `
<table class="tbl">
  <thead><tr><th>版本</th><th>内容</th></tr></thead>
  <tbody>
    <tr><td>v1.0 首次发布</td><td>铁匠强化 +7、29 种词条重洗与武器元素重洗；含经验值修正、自动蓄力与道具店属性道具</td></tr>
  </tbody>
</table>`
        }
      ]
    },
    {
      slug: "map",
      type: "攻略",
      kind: "mapguide",
      title: "全区域地图攻略",
      cover: "assets/img/shining-soul/a2-f7.jpg",
      subtitle: "8 个主线区域 + EX 迷宫 · 92 层 · 74 张逐层地图",
      updated: "2026-12-06",
      tags: ["地图", "区域", "楼层", "Boss", "宝箱", "EX"],
      summary:
        "按区域与楼层整理的地图攻略：出口条件、普通/进阶敌人、宝箱与隐藏宝箱数量、Boss 数值与打法。支持按区域、楼层、敌人名检索。",
      facts: [
        { v: "9", l: "区域（含 EX）" },
        { v: "92", l: "楼层" },
        { v: "74", l: "逐层地图" },
        { v: "157", l: "宝箱（含 EX）" },
        { v: "9", l: "Boss" }
      ],
      sources: [
        { label: "way78 逐层数据", url: "https://way78.com/gba/2002/ss1/" },
        { label: "oxn.free.fr 地图素材", url: "http://oxn.free.fr/" }
      ]
    },

    {
      slug: "chests",
      type: "数据",
      title: "宝箱掉落表",
      cover: "assets/img/covers/doc-chests.jpg",
      subtitle: "8 区域普通箱 / Boss 箱 / Aera 4 隐藏箱 · 权重 /256",
      updated: "2026-11-17",
      tags: ["宝箱", "掉落", "权重", "弓箭手", "反查"],
      summary:
        "8 个主线区域共 137 个普通箱与 8 个 Boss 箱；Aera 4 另有 18 个隐藏箱。按区域与职业整理宝箱池，附 Boss 箱、隐藏箱与按物品反查刷取点。权重单位 /256。",
      facts: [
        { v: "8", l: "主线区域" },
        { v: "137", l: "普通箱" },
        { v: "8", l: "Boss 箱" },
        { v: "18", l: "Aera 4 隐藏箱" },
        { v: "/256", l: "权重单位" }
      ],
      sections: [
        {
          id: "basis",
          title: "数据口径",
          en: "BASIS",
          html: `
<p>宝箱分三层：<b>区域（Aera 1→8）→ 模式（普通 / 进阶）→ 宝箱类型（普通 / Boss / 隐藏）</b>。普通模式的普通箱按区域各一张表，同区域所有楼层共用；进阶模式普通箱全区共用一张表；Boss 箱每区一张；隐藏箱仅 Aera 4 有。</p>
<div class="callout"><span class="ic">!</span><div>表中数值是站点原始权重，单位 <b>/256</b>，每张表纵向求和基本为 256，可理解为「单次开箱按权重抽 1 件」。ROM 内没有找到对应表，因此这是<b>相对概率参考</b>，不是精确掉率。</div></div>
<p class="muted">本页只统计 8 个主线区域：普通箱 137 个、Boss 箱 8 个，另有 Aera 4 隐藏箱 18 个。地图攻略页的「157 箱」包含 EX 谜之地下城 29 箱，两处口径不同。普通箱池来自 oxn.free.fr 的法文站整理；Boss 箱与隐藏箱为弓箭手表。</p>`
        },
        {
          id: "counts",
          title: "各区域宝箱数量",
          en: "CHEST COUNT",
          html: `<div data-widget="chest-counts"></div>`
        },
        {
          id: "pools",
          title: "普通箱池",
          en: "NORMAL POOL",
          html: `
<p>普通模式按区域切换，进阶模式全区通用。表格显示物品英文原名、中文译名与权重；中文译名来自现有掉落表，未列出的物品保留英文。</p>
<div data-widget="chest-pools"></div>`
        },
        {
          id: "boss",
          title: "Boss 箱掉落",
          en: "BOSS CHEST",
          html: `
<p>Boss 箱每区 1 个，物品比同区普通箱好，且不含药草 / 治疗水。下表为弓箭手数据，按区域切换查看该区 Boss 箱全部条目与权重。</p>
<div data-widget="chest-boss"></div>`
        },
        {
          id: "hidden",
          title: "Aera 4 隐藏箱",
          en: "HIDDEN CHEST",
          html: `
<p>站点仅在 Aera 4 列出隐藏箱表，分普通与进阶两套。页面未给出隐藏箱数量，且进阶表合计为 244（站点少算 12），因此仅作参考，不宜作为稳定获取途径。</p>
<div data-widget="chest-hidden"></div>`
        },
        {
          id: "lookup",
          title: "按物品反查刷取点",
          en: "WHERE TO FARM",
          html: `
<p>“一轮期望”= 该区域普通箱总数 × 单箱概率 ÷ 256（清完该区域全部楼层并开启全部宝箱的期望件数，不含 Boss 箱与隐藏箱）。Boss 箱仅有 1 个，按一轮期望计算反而不如普通箱。</p>
<div data-widget="chest-lookup"></div>`
        },
        {
          id: "mechanics",
          title: "掉落机制说明",
          en: "MECHANICS",
          html: `
<ul class="note">
  <li><b>敌人掉落</b>（不是宝箱）：单人 32/256、2 人 43/256、3 人 57/256、4 人 64/256。</li>
  <li>敌人掉出的类别权重：金币 85、回复道具 70、武器 54、防具 40、饰品 5、矿石 1、稀有物品 1（单位 /256）。</li>
  <li>武器 / 防具各有 3/4 无附加属性、1/4 带 1 条附加属性；饰品 7/8 普通、1/8 为 Soul Crystal。</li>
  <li>普通模式获取装备效率最高的区域为 Aera 8（25 个普通箱，装备档次最高）；Aera 3 / 4 / 5 各 20 个，适合中段。</li>
  <li>饰品、矿石与魂仅可通过 Boss 箱获取；魂优先选择 Aera 8 Boss 箱，Thor's Soul 仅在该处出现。</li>
</ul>
<p class="muted">来源：oxn.free.fr 的 aera-1.htm ～ aera-8.htm、adv.htm、frequence.htm；2026-11-17 本地解析，逐项抄录。</p>`
        }
      ],
      sources: [
        { label: "oxn.free.fr 索引", url: "http://oxn.free.fr/" }
      ]
    },

  ]
};
