window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA["gujian"] = {
  slug: "gujian",
  title: "古剑奇谭",
  en: "GuJian",
  jp: "古剣奇譚",
  platform: "PC",
  release: "2010-07-10",
  status: "工具集",
  cover: "assets/cover-gujian.jpg",
  coverCredit: "封面素材：游戏地图攻略集",
  summary:
    "《古剑奇谭》PC 版工具与资料条目：收录存档收集查看器、地图攻略集（程序版）与工具书 v4.6 Win11 兼容版的下载及使用指南。",
  intro:
    "本条目汇总《古剑奇谭》存档收集、地图查询与资料查阅相关的三款工具，提供统一说明与下载入口。",
  download: {
    label: "下载存档解析器",
    url: "https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.0/gujian-save-viewer-v1.0.exe",
    size: "约 72 MB",
    sha256: "2bcf94f67ddd86a1616d3de310facb64f51ca8dcc3dcbff5c71030e6b3d37589"
  },
  docs: [
    {
      slug: "guide",
      type: "攻略",
      title: "古剑奇谭工具使用指南",
      cover: "assets/cover-gujian.jpg",
      subtitle: "存档解析器 · 地图攻略集 · 工具书",
      updated: "2026-12-19",
      tags: ["工具", "存档", "地图", "宝箱", "下载"],
      summary:
        "介绍古剑奇谭存档收集查看器、地图攻略集（程序版）与工具书 v4.6 Win11 兼容版的使用方法，并附上 GitHub Release 下载链接。",
      facts: [
        { v: "3 款", l: "工具" },
        { v: "61 张", l: "宝箱地图" },
        { v: "535", l: "宝箱落点" },
        { v: "v1.0", l: "工具集" }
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
    <tr><td>古剑存档查看器</td><td>只读解析存档，展示主线、支线、词条、书信、侠义榜与宝箱进度，并可打开宝箱所在地图</td><td>想确认自己还差哪些收集要素</td></tr>
    <tr><td>地图攻略集（程序版）</td><td>离线查看游戏地图与攻略标注</td><td>需要按区域查阅地图、路线与标注</td></tr>
    <tr><td>工具书 v4.6 Win11 兼容版</td><td>查阅游戏资料与攻略内容</td><td>Win11 下的资料查询与速查</td></tr>
  </tbody>
</table>
<p class="muted">三款工具均为离线工具，不依赖游戏运行；存档查看器只读取存档，不会修改任何存档文件。</p>`
        },
        {
          id: "save-viewer",
          title: "存档解析器：古剑存档查看器",
          en: "SAVE VIEWER",
          html: `
<p><a class="dl-btn" href="https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.0/gujian-save-viewer-v1.0.exe" download>下载古剑存档查看器 <small>v1.0 · 约 72 MB</small></a></p>
<p>古剑存档查看器是一款面向收集玩家的只读存档解析工具。启动后会自动定位存档并以中文界面展示当前收集进度：</p>
<ul class="note">
  <li><b>进度总览</b>：总览页汇总主线、支线、宝箱、灵兽宝箱、词条（广记）、书信与侠义榜进度，点击卡片可跳转到对应页签。</li>
  <li><b>宝箱进度</b>：按真实宝箱实体统计普通宝箱与灵兽宝箱，支持按区域、场景、类别、状态与关键词筛选；双击宝箱或按 <b>Return</b> 可打开对应攻略地图并标出位置。</li>
  <li><b>地图定位</b>：宝箱地图与词条地图支持局部放大、查看全图、拖动、滚轮浏览、Ctrl+滚轮缩放，以及“＋ / －”按钮缩放；地图窗口会复用同一个窗口，不会连续弹出多个。</li>
  <li><b>搜索与筛选</b>：各页签提供统一搜索框与状态筛选，支持“重置筛选”；搜索输入带短延迟，避免频繁重绘。</li>
  <li><b>状态记忆</b>：窗口位置、当前页签、筛选条件、搜索词与最近打开的存档会自动保存；窗口重新获得焦点时会检查存档是否更新并自动刷新。</li>
</ul>
<h3 class="sub">使用方法</h3>
<table class="tbl">
  <thead><tr><th>步骤</th><th>操作</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>运行程序。Steam 版会通过注册表与安装目录自动读取 <code>userdata</code> 下的存档；官方本地版会扫描 <code>%LOCALAPPDATA%\\Aurogon Games\\GuJian\\SaveData</code>。</td></tr>
    <tr><td>2</td><td>如果使用 WeGame / TGP 或非常规安装位置，点击顶部「手动打开存档…」，选择单个 <code>.SAV</code> 文件即可；程序会记住最近手动打开的文件。</td></tr>
    <tr><td>3</td><td>在顶部下拉框切换存档；点击各页签左上角筛选栏的状态按钮、下拉框或搜索框筛选当前页。</td></tr>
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
</ul>`
        },
        {
          id: "toolbook",
          title: "古剑奇谭工具书 v4.6 Win11 兼容版",
          en: "TOOLBOOK",
          html: `
<p><a class="dl-btn" href="https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.0/gujian-toolbook-v4.6-win11.exe" download>下载工具书 v4.6 Win11 兼容版 <small>exe · 约 53 MB</small></a></p>
<p>古剑奇谭工具书 v4.6 的 Windows 11 兼容版本，适合在较新的 Windows 系统上运行，用于集中查阅游戏资料与攻略内容。</p>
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
</ul>`
        },
        {
          id: "downloads",
          title: "下载与版本信息",
          en: "DOWNLOADS",
          html: `
<p>以下文件统一发布在 GitHub Release <a href="https://github.com/Zaxuk/zgame/releases/tag/gujian-tools-v1.0" target="_blank" rel="noopener">古剑奇谭工具集 v1.0</a>：</p>
<table class="tbl">
  <thead><tr><th>文件</th><th>大小</th><th>下载</th></tr></thead>
  <tbody>
    <tr><td><code>gujian-save-viewer-v1.0.exe</code><br><span class="muted">古剑存档查看器</span></td><td>约 72 MB</td><td><a href="https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.0/gujian-save-viewer-v1.0.exe" download>下载</a></td></tr>
    <tr><td><code>gujian-map-guide-v1.0.zip</code><br><span class="muted">地图攻略集（程序版）</span></td><td>约 135 MB</td><td><a href="https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.0/gujian-map-guide-v1.0.zip" download>下载</a></td></tr>
    <tr><td><code>gujian-toolbook-v4.6-win11.exe</code><br><span class="muted">工具书 v4.6 Win11 兼容版</span></td><td>约 53 MB</td><td><a href="https://github.com/Zaxuk/zgame/releases/download/gujian-tools-v1.0/gujian-toolbook-v4.6-win11.exe" download>下载</a></td></tr>
  </tbody>
</table>
<ul class="note">
  <li><b>存档查看器 SHA256</b>：<code>2bcf94f67ddd86a1616d3de310facb64f51ca8dcc3dcbff5c71030e6b3d37589</code></li>
  <li><b>工具书 SHA256</b>：<code>ecaed0fb49c87c1a7a85bc0f46e7ce221824564dcd6285d1b007b74962086921</code></li>
  <li><b>地图攻略集 SHA256</b>：<code>1ffcc84d235bbd0cb7fcfc49de6d469385b99a17bb5bb4baba71f1635889fcd0</code></li>
</ul>`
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
  <li>如果系统弹出兼容性提示，可尝试以兼容模式运行或确认解压目录完整。</li>
</ul>
<h3 class="sub">为什么推荐 Win11 兼容版工具书？</h3>
<p>工具书 v4.6 的 Win11 兼容版针对较新的 Windows 系统环境做了适配，Windows 11 用户优先使用该版本即可。</p>`
        }
      ],
      sources: [
        { label: "GitHub Release · 古剑奇谭工具集 v1.0", url: "https://github.com/Zaxuk/zgame/releases/tag/gujian-tools-v1.0" }
      ]
    }
  ]
};
