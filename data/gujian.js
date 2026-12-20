window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA["gujian"] = {
  slug: "gujian",
  title: "古剑奇谭",
  en: "GuJian",
  jp: "古剣奇譚",
  platform: "PC",
  release: "2010-07-10",
  status: "工具集",
  cover: "assets/img/covers/cover-gujian.jpg",
  coverCredit: "封面素材：游戏地图攻略集",
  summary:
    "《古剑奇谭》PC 版工具与资料条目：收录存档收集查看器、地图攻略集（程序版）与工具书 v4.6 Win11 兼容版的下载及使用指南。",
  intro:
    "本条目汇总《古剑奇谭》存档收集、地图查询与资料查阅相关的三款工具，提供统一说明与下载入口。",
  download: {
    label: "下载古剑存档查看器",
    url: "https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.1/gujian-save-viewer-v1.1.exe",
    size: "约 94 MB",
    sha256: "fd049ccf9b1789189d8c4f735e656aaa2776aaeaa74be5bd3b2d3633a1b28c76"
  },
  docs: [
    {
      slug: "guide",
      type: "攻略",
      title: "古剑奇谭工具使用指南",
      cover: "assets/img/covers/cover-gujian.jpg",
      subtitle: "古剑存档查看器 · 地图攻略集 · 工具书",
      updated: "2026-12-21",
      tags: ["工具", "存档", "地图", "宝箱", "下载"],
      summary:
        "重点介绍古剑存档查看器的功能与使用方法（附实际界面截图），并简要说明地图攻略集与工具书 v4.6 Win11 兼容版的使用方式及下载链接。",
      facts: [
        { v: "3 款", l: "工具" },
        { v: "61 张", l: "标注地图" },
        { v: "535", l: "宝箱落点" },
        { v: "v1.1", l: "工具集" }
      ],
      sections: [
        {
          id: "overview",
          title: "工具一览",
          en: "OVERVIEW",
          html: `
<p>本文介绍《古剑奇谭》存档收集与查询常用的三款工具。它们分别面向<strong>收集进度追踪</strong>、<strong>地图标注查询</strong>与<strong>资料查阅</strong>，可单独使用，也可以配合使用。</p>
<table class="tbl">
  <thead><tr><th>工具</th><th>主要用途</th><th>适用场景</th></tr></thead>
  <tbody>
    <tr><td><a href="#save-viewer">古剑存档查看器</a></td><td>只读解析存档，展示主线、支线、词条、书信、侠义榜与宝箱进度，并可打开地图 HUD 查看宝箱/词条位置</td><td>想确认自己还差哪些收集要素</td></tr>
    <tr><td><a href="#map-guide">地图攻略集（程序版）</a></td><td>离线查看游戏地图与攻略标注</td><td>需要按区域查阅地图、路线与标注</td></tr>
    <tr><td><a href="#toolbook">工具书 v4.6 Win11 兼容版</a></td><td>查阅游戏资料与攻略内容</td><td>Win11 下的资料查询与速查</td></tr>
  </tbody>
</table>
<p><b>快速上手：</b>先用<strong>古剑存档查看器</strong>确认还差哪些收集要素；需要对照宝箱或词条的具体位置时，用<strong>地图攻略集</strong>按区域查看；查阅游戏资料与攻略文字时打开<strong>工具书</strong>。</p>
<p class="muted">三款工具均为 Windows 离线工具，不依赖游戏运行，也无需安装 Python；完整下载与校验信息见文末「<a href="#downloads">下载与版本信息</a>」。</p>
<p class="muted">古剑存档查看器作者：Zaxuk · 原始发布页为 <a href="https://github.com/Zaxuk/zgame/releases/tag/gujian-tools-v1.1" target="_blank" rel="noopener">GitHub Release</a>（界面与文件属性中已注明作者）；本页内容仅供个人学习与游戏资料整理使用，请勿用于商业用途或未经许可的二次分发。地图攻略集与工具书的来源及免责声明见文末「<a href="#disclaimer">资源来源与免责声明</a>」。</p>`
        },
        {
          id: "save-viewer",
          title: "古剑存档查看器",
          en: "SAVE VIEWER",
          html: `
<p><a class="dl-btn" href="https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.1/gujian-save-viewer-v1.1.exe" download>下载古剑存档查看器 <small>v1.1 · 约 94 MB</small></a></p>
<p>古剑存档查看器是一款面向收集玩家的<strong>只读存档查看工具</strong>。启动后会自动定位存档，并以中文界面展示当前收集进度；支持 Steam 与官方本地版，其他安装方式也可以手动选择单个存档文件打开。</p>
<h3 class="sub">主要功能</h3>
<p class="muted">以下截图均来自工具实际运行界面（演示存档）。</p>
<figure class="doc-figure">
  <img src="assets/img/gujian/shot-overview.jpg" alt="古剑存档查看器总览页截图" loading="lazy">
  <figcaption><b>总览页</b>：顶部展示当前主线与进度条，下方六张卡片汇总支线、宝箱、灵兽宝箱、词条（广记）、书信与侠义榜进度；点击卡片可直接跳转到对应页签。</figcaption>
</figure>
<ul class="note">
  <li><b>统计口径清晰</b>：宝箱与灵兽宝箱卡片同时标注“按已到达场景统计”和全游戏总数，未到达场景不会计入已到达进度。</li>
  <li><b>自动刷新</b>：窗口重新获得焦点时会检查当前存档是否更新，有变化时重新读取并保留当前选中项、展开状态与滚动位置。</li>
</ul>
<figure class="doc-figure">
  <img src="assets/img/gujian/shot-chests.jpg" alt="古剑存档查看器宝箱进度页截图" loading="lazy">
  <figcaption><b>宝箱进度页</b>：按“大区域 → 场景 → 宝箱”展示普通宝箱与灵兽宝箱，可切换类别、范围与状态，并按关键词搜索；顶部显示已开启 / 已到达数量与全游戏总数。</figcaption>
</figure>
<ul class="note">
  <li><b>统一筛选栏</b>：类别（全部 / 普通宝箱 / 灵兽宝箱）、范围（已到达场景 / 全部场景）、状态（全部 / 未开启 / 已开启）、搜索与“重置筛选”保持统一布局。</li>
  <li><b>看地图</b>：选中具体宝箱后双击、按 <b>Return</b> 或点击「查看宝箱位置」，即可打开攻略地图并标出位置；分组行双击则展开 / 收起。</li>
</ul>
<figure class="doc-figure">
  <img src="assets/img/gujian/shot-chest-map.jpg" alt="宝箱地图位置窗口截图" loading="lazy">
  <figcaption><b>宝箱地图定位</b>：在攻略集“宝箱模式”地图上保留原地图图标与文字，并用红圈标出当前宝箱位置；支持局部放大 / 查看全图、左键拖动、滚轮浏览、Ctrl+滚轮缩放与“＋ / －”按钮缩放。</figcaption>
</figure>
<div class="doc-figure-row">
  <figure class="doc-figure">
    <img src="assets/img/gujian/shot-notes.jpg" alt="词条（广记）页截图" loading="lazy">
    <figcaption><b>词条（广记）页</b>：支持按大区域或广记分类分组，按未解锁 / 已解锁筛选，并展示获取时间段与多种获取方式。</figcaption>
  </figure>
  <figure class="doc-figure">
    <img src="assets/img/gujian/shot-note-map.jpg" alt="词条地图位置窗口截图" loading="lazy">
    <figcaption><b>词条地图位置</b>：选中词条或获取方式后打开“词条模式”地图，红圈对应红色引线的 NPC 位置；多个获取方式可一键切换。</figcaption>
  </figure>
</div>
<ul class="note">
  <li><b>更多收集页</b>：主线、支线、词条、书信与侠义榜均提供分组、状态筛选与搜索；各页共享统一的筛选栏布局。</li>
  <li><b>只读安全</b>：查看器只读取存档，不修改任何存档文件；窗口重复启动时会自动激活已有窗口。</li>
</ul>
<h3 class="sub">使用方法</h3>
<table class="tbl">
  <thead><tr><th>步骤</th><th>操作</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>运行程序。Steam 版会通过注册表与安装目录自动读取 <code>userdata</code> 下的存档；官方本地版会扫描 <code>%LOCALAPPDATA%\Aurogon Games\GuJian\SaveData</code>。</td></tr>
    <tr><td>2</td><td>如果使用 WeGame / TGP 或非常规安装位置，点击顶部「手动打开存档…」，选择单个 <code>.SAV</code> 文件即可；程序会记住最近手动打开的文件。</td></tr>
    <tr><td>3</td><td>在顶部下拉框切换存档；点击各页签筛选栏的状态按钮、下拉框或搜索框筛选当前页。</td></tr>
    <tr><td>4</td><td>在「宝箱进度」页双击具体宝箱查看地图位置；在「词条(广记)」页双击词条或获取方式查看词条地图位置。</td></tr>
    <tr><td>5</td><td>需要重新读取时按 <code>F5</code> 或点击「刷新」；切换回窗口时如果存档有变化也会自动更新。</td></tr>
  </tbody>
</table>
<h3 class="sub">快捷键</h3>
<ul class="note">
  <li><code>F5</code> 刷新当前存档；<code>Ctrl+O</code> 手动打开存档。</li>
  <li><code>Ctrl+F</code> 聚焦当前页搜索框；<code>Ctrl+1~8</code> 切换页签。</li>
  <li><code>Return</code> 打开选中项地图；<code>Esc</code> 清空搜索或关闭地图窗口。</li>
</ul>
<div class="callout">
  <span class="ic">!</span>
  <div><b>说明：</b>查看器完全只读，不会修改存档。建议在尝试任何工具前自行备份存档目录；如果杀毒软件拦截，请确认文件来自本页 Release 后再运行。</div>
</div>`
        },
        {
          id: "map-guide",
          title: "地图攻略集（程序版）",
          en: "MAP GUIDE",
          html: `
<p><a class="dl-btn" href="https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.0/gujian-map-guide-v1.0.zip" download>下载地图攻略集（程序版） <small>zip · 约 135 MB</small></a></p>
<p>地图攻略集（程序版）是《古剑奇谭》的离线地图攻略程序，包含游戏各区域地图以及攻略标注内容。压缩包内保留了完整的程序目录结构，需要整体解压后使用：</p>
<figure class="doc-figure">
  <img src="assets/img/gujian/shot-map-guide.jpg" alt="古剑奇谭地图攻略集（程序版）主界面截图" loading="lazy">
  <figcaption><b>地图攻略集主界面</b>：顶部可切换普通模式 / 词条模式 / 图例说明，底部可按需显示宝箱、支线、人物、怪物等标注图层。</figcaption>
</figure>
<table class="tbl">
  <thead><tr><th>步骤</th><th>操作</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>下载并解压 <code>gujian-map-guide-v1.0.zip</code>，保留解压后的完整文件夹。</td></tr>
    <tr><td>2</td><td>进入解压目录，运行 <code>GujianMap.exe</code>。</td></tr>
    <tr><td>3</td><td>在程序界面中选择区域/地图，按需切换地图标注与显示模式查看攻略信息。</td></tr>
  </tbody>
</table>
<ul class="note">
  <li><b>保留目录结构</b>：<code>map/</code>、<code>pic/</code> 与各 <code>.swf</code> 文件需要和程序放在一起，单独复制 exe 无法运行。</li>
  <li><b>配合查看器</b>：存档查看器的宝箱地图与词条地图数据来自攻略集标注内容；查看器可以快速定位“差哪一个”，地图攻略集用于进一步查看完整地图。</li>
  <li><b>系统提示</b>：如 Windows 弹出兼容性或安全提示，请确认文件来源后允许运行。</li>
  <li><b>资源来源</b>：本程序来源于网络网友分享，原作者不可考；版权归原作者所有，详见文末「<a href="#disclaimer">资源来源与免责声明</a>」。</li>
</ul>`
        },
        {
          id: "toolbook",
          title: "古剑奇谭工具书 v4.6 Win11 兼容版",
          en: "TOOLBOOK",
          html: `
<p><a class="dl-btn" href="https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.0/gujian-toolbook-v4.6-win11.exe" download>下载工具书 v4.6 Win11 兼容版 <small>exe · 约 53 MB</small></a></p>
<p>古剑奇谭工具书 v4.6 的 Windows 11 兼容版本，适合在较新的 Windows 系统上运行，用于集中查阅游戏资料与攻略内容。</p>
<figure class="doc-figure">
  <img src="assets/img/gujian/shot-toolbook.jpg" alt="古剑奇谭工具书 v4.6 首页截图" loading="lazy">
  <figcaption><b>工具书首页</b>：可按攻略、秘籍、DLC、对话、工具五个分类检索并跳转到对应条目。</figcaption>
</figure>
<table class="tbl">
  <thead><tr><th>步骤</th><th>操作</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>下载 <code>gujian-toolbook-v4.6-win11.exe</code>，运行程序。</td></tr>
    <tr><td>2</td><td>按界面中的分类、搜索或目录查阅需要的内容；具体功能以工具内部界面为准。</td></tr>
  </tbody>
</table>
<ul class="note">
  <li><b>系统要求</b>：面向 Windows 11 环境，建议使用 Win11 兼容版而非旧版工具书。</li>
  <li><b>安全提示</b>：如果 SmartScreen 提示“未知发布者”，请确认文件来自本页 Release 链接后再选择继续运行。</li>
  <li><b>资源来源</b>：工具书来源于网络网友分享，原作者不可考；版权归原作者所有，详见文末「<a href="#disclaimer">资源来源与免责声明</a>」。</li>
</ul>`
        },
        {
          id: "downloads",
          title: "下载与版本信息",
          en: "DOWNLOADS",
          html: `
<p>古剑存档查看器发布在 GitHub Release <a href="https://github.com/Zaxuk/zgame/releases/tag/gujian-tools-v1.1" target="_blank" rel="noopener">古剑奇谭工具集 v1.1</a>；地图攻略集与工具书仍发布在 <a href="https://github.com/Zaxuk/zgame/releases/tag/gujian-tools-v1.0" target="_blank" rel="noopener">v1.0</a>：</p>
<table class="tbl">
  <thead><tr><th>文件</th><th>大小</th><th>下载</th></tr></thead>
  <tbody>
    <tr><td><code>gujian-save-viewer-v1.1.exe</code><br><span class="muted">古剑存档查看器</span></td><td>约 94 MB</td><td><a href="https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.1/gujian-save-viewer-v1.1.exe" download>下载</a></td></tr>
    <tr><td><code>gujian-map-guide-v1.0.zip</code><br><span class="muted">地图攻略集（程序版）</span></td><td>约 135 MB</td><td><a href="https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.0/gujian-map-guide-v1.0.zip" download>下载</a></td></tr>
    <tr><td><code>gujian-toolbook-v4.6-win11.exe</code><br><span class="muted">工具书 v4.6 Win11 兼容版</span></td><td>约 53 MB</td><td><a href="https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.0/gujian-toolbook-v4.6-win11.exe" download>下载</a></td></tr>
  </tbody>
</table>
<p>下载后可在 PowerShell 中校验 SHA256（结果与下方一致即说明文件完整且未被改动；其他文件替换文件名即可）：</p>
<pre><code>Get-FileHash .\gujian-save-viewer-v1.1.exe -Algorithm SHA256</code></pre>
<p class="muted">请从上方原始 Release 页面下载；如需分享，请附上原始发布页链接，勿直接转发二次打包文件。</p>
<ul class="note">
  <li><b>存档查看器 SHA256</b>：<code>fd049ccf9b1789189d8c4f735e656aaa2776aaeaa74be5bd3b2d3633a1b28c76</code></li>
  <li><b>工具书 SHA256</b>：<code>ecaed0fb49c87c1a7a85bc0f46e7ce221824564dcd6285d1b007b74962086921</code></li>
  <li><b>地图攻略集 SHA256</b>：<code>1ffcc84d235bbd0cb7fcfc49de6d469385b99a17bb5bb4baba71f1635889fcd0</code></li>
</ul>`
        },
        {
          id: "disclaimer",
          title: "资源来源与免责声明",
          en: "DISCLAIMER",
          html: `
<p>本文涉及的《古剑奇谭》<strong>地图攻略集（程序版）</strong>与<strong>工具书 v4.6 Win11 兼容版</strong>均来源于网络网友的分享，原作者与最初发布者信息已无法查证。</p>
<ul class="note">
  <li>相关资源的著作权及其他权利归原作者或相应权利人所有；本页仅作资料整理与个人学习、交流展示之用。</li>
  <li>如原作者或权利人介意本页收录、转载相关内容，请通过 <a href="https://github.com/Zaxuk/zgame/issues" target="_blank" rel="noopener">GitHub Issues</a> 或 <a href="https://github.com/Zaxuk/zgame/releases/tag/gujian-tools-v1.1" target="_blank" rel="noopener">发布页</a> 联系删除，核实后会尽快移除。</li>
  <li>请勿将上述资源用于商业用途或未经许可的二次分发。</li>
</ul>
<p class="muted">古剑存档查看器由 Zaxuk 维护，与上述网络来源资源的原作者无关。</p>`
        },
        {
          id: "faq",
          title: "常见问题",
          en: "FAQ",
          html: `
<h3 class="sub">存档查看器没有自动检测到存档？</h3>
<ul class="note">
  <li>Steam 版：确认游戏已保存过进度，并查看 Steam 云存档是否已同步到本地 <code>userdata</code> 目录。</li>
  <li>官方本地版：确认 <code>%LOCALAPPDATA%\\Aurogon Games\\GuJian\\SaveData</code> 下存在 <code>.SAV</code> 文件。</li>
  <li>WeGame / TGP 或其他安装方式：点击顶部「手动打开存档…」，直接选择存档文件即可，无需配置文件夹。</li>
</ul>
<h3 class="sub">查看器会修改存档吗？</h3>
<p>不会。查看器只读取存档文件，所有解析与展示都在本地完成；但使用任何第三方工具前，仍建议自行备份原始存档。</p>
<h3 class="sub">地图攻略集打不开或显示异常？</h3>
<ul class="note">
  <li>请确认压缩包已完整解压，且 <code>GujianMap.exe</code> 与同级资源文件保持相对位置不变。</li>
  <li>如果系统弹出兼容性提示，可右键 <code>GujianMap.exe</code> → 属性 → 兼容性，勾选以兼容模式运行，并确认解压目录完整。</li>
</ul>
<h3 class="sub">为什么推荐 Win11 兼容版工具书？</h3>
<p>工具书 v4.6 的 Win11 兼容版针对较新的 Windows 系统环境做了适配，Windows 11 用户优先使用该版本即可。</p>`
        }
      ],
      sources: [
        { label: "GitHub Release · 古剑奇谭工具集 v1.1", url: "https://github.com/Zaxuk/zgame/releases/tag/gujian-tools-v1.1" },
        { label: "GitHub Release · 古剑奇谭工具集 v1.0", url: "https://github.com/Zaxuk/zgame/releases/tag/gujian-tools-v1.0" }
      ]
    }
  ]
};
