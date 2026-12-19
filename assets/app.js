/* ZGame攻略站 · 页面渲染与全站检索
 * 数据驱动：新增游戏只需在 data/site.js 注册并添加数据文件，不改本文件结构。
 */
(function () {
  "use strict";

  var SITE = window.SITE || { name: "ZGame攻略站", nameEn: "ZGAME ARCHIVE", games: [], updates: [] };
  var GAMES = {};
  var loading = {};
  var INDEX = null;
  var SEARCH_MOUNTS = [];
  var page = document.body.getAttribute("data-page") || "home";
  var HOME_DOC_PREVIEW = 6;
  var HOME_GAME_PREVIEW = 4;
  /* 页面骨架与内容类型解耦：doc.kind 命中 DOC_RENDERERS 时使用专属渲染器，
     否则走通用 sections；section 内的 data-widget 命中 WIDGETS 时挂载交互组件。 */
  var DOC_RENDERERS = {};
  var WIDGETS = {};

  /* ---------------- utils ---------------- */

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escAttr(s) {
    return esc(s).replace(/\n/g, " ");
  }

  function stripHtml(html) {
    var d = document.createElement("div");
    d.innerHTML = html || "";
    return (d.textContent || "").replace(/\s+/g, " ").trim();
  }

  function norm(s) {
    return String(s == null ? "" : s).toLowerCase().replace(/\s+/g, " ").trim();
  }

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function fmtDate(s) {
    return s || "";
  }

  function bySlug(list, slug) {
    for (var i = 0; i < (list || []).length; i++) if (list[i].slug === slug) return list[i];
    return null;
  }

  function gameMeta(slug) {
    for (var i = 0; i < SITE.games.length; i++) if (SITE.games[i].slug === slug) return SITE.games[i];
    return null;
  }

  function classZh(cls) {
    return { Fighter: "战士", Witch: "魔法师", Archer: "弓箭手", Dragon: "龙战士" }[cls] || cls;
  }

  function typeClass(t) {
    if (t === "数据") return "amber";
    if (t === "逆向") return "blue";
    if (t === "资源") return "red";
    return "mint";
  }

  function kindClass(k) {
    var map = { 数据: "k-数据", 掉落: "k-数据", 逆向: "k-逆向", 机制: "k-逆向", 资源: "k-资源", 楼层: "k-楼层", 区域: "k-楼层", Boss: "k-Boss", 游戏: "k-游戏" };
    return map[k] || "";
  }

  function docCover(doc) {
    if (!doc.cover) return "";
    return '<img class="cover-art" src="' + escAttr(doc.cover) + '" alt="' + escAttr(doc.title + " 封面") + '">';
  }

  /* ---------------- chrome ---------------- */

  function searchBoxHTML(hero) {
    return '<div class="searchbox ' + (hero ? "search-hero" : "topbar-search") + '" data-searchbox>' +
      '<div class="search-input-wrap">' +
      '<svg width="17" height="17" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="4.6" stroke="currentColor" stroke-width="1.4"/><path d="m10.5 10.5 3 3" stroke="currentColor" stroke-width="1.4"/></svg>' +
      '<input type="search" autocomplete="off" placeholder="' + (hero ? "搜索游戏、攻略、资料或关键词…" : "搜索资料") + '" aria-label="全站检索">' +
      (hero ? '<button class="go" type="button" data-search-go>搜索</button>' : '<kbd>/</kbd>') +
      '</div>' +
      '<div class="search-panel" role="listbox" aria-label="检索结果" hidden></div>' +
      '</div>';
  }

  function headerHTML() {
    return '<div class="wrap">' +
      '<a class="brand" href="index.html">' +
      '<span class="mark"><svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.5 14 4.8v6.4L8 14.5 2 11.2V4.8L8 1.5Z" stroke="#6ee7b7" stroke-width="1.1"/><path d="M8 5 11 6.7v3.4L8 11.8 5 10.1V6.7L8 5Z" fill="#6ee7b7" fill-opacity=".35"/></svg></span>' +
      '<span>' + esc(SITE.name) + '<small>' + esc(SITE.nameEn) + '</small></span>' +
      '</a>' +
      '<nav class="nav" aria-label="主导航">' +
      '<a class="' + (page === "home" ? "on" : "") + '" href="index.html">首页</a>' +
      '</nav>' +
      searchBoxHTML(false) +
      '</div>';
  }

  function footerHTML() {
    return '<div class="wrap">' +
      '<span>' + esc(SITE.name) + ' · ' + esc(SITE.nameEn) + '</span>' +
      '<span class="spacer"></span>' +
      '<span>' + esc(SITE.footerNote || "") + '</span>' +
      (page === "home" ? "" : '<a href="index.html">返回首页</a>') +
      '</div>';
  }

  function renderChrome() {
    var h = document.querySelector("[data-header]");
    var f = document.querySelector("[data-footer]");
    if (h) h.innerHTML = headerHTML();
    if (f) f.innerHTML = footerHTML();
  }

  /* ---------------- data loading ---------------- */

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = resolve;
      s.onerror = function () { reject(new Error("脚本加载失败：" + src)); };
      document.head.appendChild(s);
    });
  }

  function loadGame(slug) {
    if (GAMES[slug]) return Promise.resolve(GAMES[slug]);
    if (loading[slug]) return loading[slug];
    var meta = gameMeta(slug);
    if (!meta) return Promise.reject(new Error("未找到游戏：" + slug));
    loading[slug] = (function () {
      var files = meta.files || [];
      return files.reduce(function (p, file) {
        return p.then(function () { return loadScript(file); });
      }, Promise.resolve()).then(function () {
        var g = (window.GAME_DATA || {})[slug];
        if (!g) throw new Error("游戏数据为空：" + slug);
        GAMES[slug] = g;
        INDEX = null;
        return g;
      });
    })();
    return loading[slug];
  }

  function loadAll() {
    return Promise.all(SITE.games.map(function (meta) {
      return loadGame(meta.slug).catch(function (err) {
        console.warn(err);
        return null;
      });
    }));
  }

  /* ---------------- search index ---------------- */

  function addIndex(items, data) {
    var text = norm([data.kind, data.title, data.sub, data.text].join(" "));
    items.push({
      kind: data.kind,
      title: data.title,
      sub: data.sub || "",
      text: data.text || "",
      url: data.url,
      gameTitle: data.gameTitle || "",
      _t: norm(data.title),
      _s: norm(data.sub || ""),
      _x: text
    });
  }

  function buildIndex() {
    if (INDEX) return INDEX;
    var items = [];
    SITE.games.forEach(function (meta) {
      var g = GAMES[meta.slug];
      if (!g) return;
      addIndex(items, {
        kind: "游戏",
        title: g.title + " · " + g.en,
        sub: [g.platform, g.status, g.rom].filter(Boolean).join(" · "),
        text: [g.summary, g.intro, (meta.tags || []).join(" ")].join(" "),
        url: "game.html?game=" + encodeURIComponent(g.slug),
        gameTitle: g.title
      });

      (g.docs || []).forEach(function (doc) {
        var docUrl = "doc.html?game=" + encodeURIComponent(g.slug) + "&doc=" + encodeURIComponent(doc.slug);
        addIndex(items, {
          kind: doc.type,
          title: doc.title,
          sub: g.title + " · " + (doc.subtitle || ""),
          text: [doc.summary, (doc.tags || []).join(" ")].join(" "),
          url: docUrl,
          gameTitle: g.title
        });
        (doc.sections || []).forEach(function (sec) {
          addIndex(items, {
            kind: doc.type,
            title: sec.title,
            sub: doc.title + " · " + g.title,
            text: stripHtml(sec.html),
            url: docUrl + "#" + sec.id,
            gameTitle: g.title
          });
        });
        (doc.sources || []).forEach(function (src) {
          addIndex(items, {
            kind: doc.type,
            title: src.label,
            sub: doc.title + " · 来源链接",
            text: src.url,
            url: src.url,
            gameTitle: g.title
          });
        });
      });

      var mg = g.mapGuide;
      if (mg) {
        var mapUrl = "doc.html?game=" + encodeURIComponent(g.slug) + "&doc=map";
        (mg.areas || []).forEach(function (a) {
          var areaUrl = mapUrl + "#area-" + a.key;
          addIndex(items, {
            kind: "区域",
            title: a.zh + " · Area " + a.id,
            sub: ["A" + a.id, a.en, a.floors.length + " 层"].filter(Boolean).join(" · "),
            text: [a.key, "A" + a.id, a.zh, a.overview, (a.tips || []).join(" "), a.keyItems].join(" "),
            url: areaUrl,
            gameTitle: g.title
          });
          (a.floors || []).forEach(function (f) {
            var names = [];
            [f.normal, f.advance].forEach(function (arr) {
              (arr || []).forEach(function (e) {
                names.push([e.zh, "Lv" + e.lv, "HP" + e.hp, "EXP" + e.exp].filter(Boolean).join(" "));
              });
            });
            var note = "";
            if (mg.forestNotes && mg.forestNotes[String(f.floor)] && a.key === "a4") {
              note = [mg.forestNotes[String(f.floor)].pos, mg.forestNotes[String(f.floor)].note].join(" ");
            }
            addIndex(items, {
              kind: "楼层",
              title: a.zh + " · 第 " + f.floor + " 层",
              sub: "A" + a.id + " · F" + f.floor + " · 宝箱 " + f.chests + (f.hidden ? " · 隐藏 " + f.hidden : ""),
              text: [a.key, "A" + a.id, a.zh, a.en, "第" + f.floor + "层", "F" + f.floor, f.exitNormal, f.exitAdvance, names.join(" "), note].join(" "),
              url: mapUrl + "#" + a.key + "-f" + f.floor,
              gameTitle: g.title
            });
          });
          if (a.boss) {
            addIndex(items, {
              kind: "Boss",
              title: "Boss · " + a.boss.zh,
              sub: a.zh + " · " + [a.boss.en].filter(Boolean).join(" · "),
              text: [a.boss.strategy, JSON.stringify(a.boss.normal || {}), JSON.stringify(a.boss.advance || {})].join(" "),
              url: mapUrl + "#boss-" + a.key,
              gameTitle: g.title
            });
          }
        });

        (mg.global && mg.global.flow || []).forEach(function (s, i) {
          addIndex(items, {
            kind: "机制",
            title: "流程 · " + s.title,
            sub: s.step + " · " + g.title,
            text: s.desc,
            url: mapUrl + "#flow",
            gameTitle: g.title
          });
        });
        (mg.global && mg.global.mechanics || []).forEach(function (s) {
          addIndex(items, {
            kind: "机制",
            title: s.title,
            sub: "核心机制 · " + g.title,
            text: s.desc,
            url: mapUrl + "#mechanics",
            gameTitle: g.title
          });
        });
        (mg.global && mg.global.ninja || []).forEach(function (n) {
          addIndex(items, {
            kind: "机制",
            title: "忍者影丸 · " + n.item,
            sub: n.after + " · " + n.where,
            text: n.item + " " + n.where,
            url: mapUrl + "#extras",
            gameTitle: g.title
          });
        });
        (mg.global && mg.global.monuments || []).forEach(function (m) {
          addIndex(items, {
            kind: "机制",
            title: "纪念碑 · " + m.name,
            sub: m.effect,
            text: m.name + " " + m.effect,
            url: mapUrl + "#extras",
            gameTitle: g.title
          });
        });

        var itemZh = mg.itemZh || {};
        var chestUrl = "doc.html?game=" + encodeURIComponent(g.slug) + "&doc=chests";
        Object.keys(mg.pools && mg.pools.normal || {}).forEach(function (areaId) {
          var area = (mg.areas || []).filter(function (x) { return String(x.id) === String(areaId); })[0];
          var byClass = mg.pools.normal[areaId] || {};
          Object.keys(byClass).forEach(function (cls) {
            byClass[cls].forEach(function (row) {
              var en = row[0], w = row[1];
              addIndex(items, {
                kind: "掉落",
                title: en,
                sub: "普通箱 · " + (area ? area.zh : "Area " + areaId) + " · " + classZh(cls) + " · " + w + "/256",
                text: itemZh[en] || "",
                url: chestUrl + "#pool-normal-" + areaId + "-" + cls,
                gameTitle: g.title
              });
            });
          });
        });
        Object.keys(mg.pools && mg.pools.advanced || {}).forEach(function (cls) {
          mg.pools.advanced[cls].forEach(function (row) {
            var en = row[0], w = row[1];
            addIndex(items, {
              kind: "掉落",
              title: en,
              sub: "进阶普通箱 · " + classZh(cls) + " · " + w + "/256",
              text: itemZh[en] || "",
              url: chestUrl + "#pool-advanced-" + cls,
              gameTitle: g.title
            });
          });
        });
        ((mg.chestData && mg.chestData.lookup) || []).forEach(function (r) {
          addIndex(items, {
            kind: "掉落",
            title: r.en,
            sub: (r.zh || "") + " · 最佳 " + r.best,
            text: [r.category, r.note, r.single, r.expected].join(" "),
            url: chestUrl + "#lookup",
            gameTitle: g.title
          });
        });
      }
    });
    INDEX = items;
    var complete = SITE.games.every(function (m) { return !!GAMES[m.slug]; });
    if (!complete) INDEX = null;
    return items;
  }

  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function highlight(text, query) {
    var raw = String(text == null ? "" : text);
    var tokens = norm(query).split(" ").filter(Boolean).map(escapeRegExp);
    if (!tokens.length) return esc(raw);
    var re = new RegExp("(" + tokens.join("|") + ")", "gi");
    var out = "", last = 0, m;
    while ((m = re.exec(raw))) {
      out += esc(raw.slice(last, m.index)) + "<mark>" + esc(m[0]) + "</mark>";
      last = m.index + m[0].length;
      if (m[0].length === 0) re.lastIndex++;
    }
    out += esc(raw.slice(last));
    return out;
  }

  function snippet(text, query, max) {
    var raw = String(text || "").replace(/\s+/g, " ").trim();
    if (!raw) return "";
    var q = norm(query).split(" ")[0] || "";
    var idx = q ? raw.toLowerCase().indexOf(q) : -1;
    if (idx < 0) return raw.slice(0, max || 110) + (raw.length > (max || 110) ? "…" : "");
    var start = Math.max(0, idx - 34);
    var out = raw.slice(start, start + (max || 110));
    return (start > 0 ? "…" : "") + out + (start + (max || 110) < raw.length ? "…" : "");
  }

  function runSearch(query) {
    var term = norm(query);
    if (!term) return [];
    var tokens = term.split(" ");
    var index = buildIndex();
    var results = [];
    for (var i = 0; i < index.length; i++) {
      var it = index[i], score = 0;
      if (it._t === term) score += 220;
      else if (it._t.indexOf(term) === 0) score += 140;
      else if (it._t.indexOf(term) >= 0) score += 110;
      if (tokens.every(function (t) { return it._t.indexOf(t) >= 0; })) score += 55;
      if (it._s.indexOf(term) >= 0) score += 35;
      if (tokens.every(function (t) { return it._s.indexOf(t) >= 0; })) score += 15;
      if (tokens.every(function (t) { return it._x.indexOf(t) >= 0; })) score += 22;
      for (var j = 0; j < tokens.length; j++) if (it._x.indexOf(tokens[j]) >= 0) score += 4;
      if (score > 0) {
        if (it.kind === "楼层" || it.kind === "Boss" || it.kind === "区域") score += 3;
        results.push({ item: it, score: score });
      }
    }
    results.sort(function (a, b) {
      return b.score - a.score || a.item.title.length - b.item.title.length;
    });
    return results.slice(0, 80);
  }

  function renderSearchPanel(mount, query, results) {
    var panel = mount.panel;
    if (!query.trim()) {
      panel.hidden = true;
      panel.innerHTML = "";
      mount.active = -1;
      return;
    }
    var html = '<div class="sr-head"><span>全站检索</span><span><b>' + results.length + '</b> 条结果</span></div>';
    if (!results.length) {
      html += '<div class="sr-empty">未找到 <b>' + esc(query) + '</b><br><span style="font-size:12.5px">可尝试游戏名、条目名或关键词。</span></div>';
    } else {
      html += '<div class="sr-list">';
      results.forEach(function (r, i) {
        var it = r.item;
        var sub = snippet(it.sub || it.text, query, 90);
        html += '<a class="sr-item" data-i="' + i + '" href="' + escAttr(it.url) + '">' +
          '<div class="line1"><span class="sr-kind ' + kindClass(it.kind) + '">' + esc(it.kind) + '</span>' +
          '<span class="sr-title">' + highlight(it.title, query) + '</span></div>' +
          '<div class="sr-sub">' + (it.gameTitle ? esc(it.gameTitle) + ' · ' : '') + highlight(sub, query) + '</div>' +
          '</a>';
      });
      html += '</div><div class="sr-foot"><span>↑↓ 选择</span><span>Enter 打开</span><span>Esc 关闭</span></div>';
    }
    panel.innerHTML = html;
    panel.hidden = false;
    mount.active = results.length ? 0 : -1;
    updateActive(mount);
  }

  function updateActive(mount) {
    var nodes = mount.panel.querySelectorAll(".sr-item");
    for (var i = 0; i < nodes.length; i++) nodes[i].classList.toggle("on", i === mount.active);
    if (nodes[mount.active]) nodes[mount.active].scrollIntoView({ block: "nearest" });
  }

  function mountSearch(root) {
    if (!root || root._mounted) return;
    root._mounted = true;
    var input = root.querySelector("input[type=search]");
    var panel = root.querySelector(".search-panel");
    var go = root.querySelector("[data-search-go]");
    if (!input || !panel) return;
    var mount = { root: root, input: input, panel: panel, active: -1, results: [] };
    SEARCH_MOUNTS.push(mount);

    function update() {
      var q = input.value;
      mount.results = runSearch(q);
      renderSearchPanel(mount, q, mount.results);
    }

    input.addEventListener("input", update);
    input.addEventListener("focus", function () {
      if (input.value.trim()) update();
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!mount.results.length) return;
        mount.active = Math.min(mount.active + 1, mount.results.length - 1);
        updateActive(mount);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!mount.results.length) return;
        mount.active = Math.max(mount.active - 1, 0);
        updateActive(mount);
      } else if (e.key === "Enter") {
        if (mount.results.length && mount.active >= 0) {
          e.preventDefault();
          location.href = mount.results[mount.active].item.url;
        }
      } else if (e.key === "Escape") {
        panel.hidden = true;
        input.blur();
      }
    });
    if (go) {
      go.addEventListener("click", function () {
        if (mount.results.length) location.href = mount.results[0].item.url;
        else input.focus();
      });
    }
    panel.addEventListener("mousedown", function (e) {
      if (e.target.closest(".sr-item")) e.preventDefault();
    });
    panel.addEventListener("click", function (e) {
      var item = e.target.closest(".sr-item");
      if (item) {
        e.preventDefault();
        window.location.assign(item.getAttribute("href"));
      }
    });
  }

  function mountAllSearch() {
    var boxes = document.querySelectorAll("[data-searchbox]");
    for (var i = 0; i < boxes.length; i++) mountSearch(boxes[i]);
  }

  function fillSearch(query) {
    var hero = document.querySelector(".search-hero input");
    var top = document.querySelector(".topbar-search input");
    var el = (hero && hero.offsetParent !== null) ? hero : top;
    if (!el) return;
    el.value = query;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.focus();
    var box = el.closest("[data-searchbox]");
    if (box && box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  function focusSearch() {
    var hero = document.querySelector(".search-hero input");
    var top = document.querySelector(".topbar-search input");
    var el = (hero && hero.offsetParent !== null) ? hero : top;
    if (el) el.focus();
  }

  /* ---------------- shared blocks ---------------- */

  function docTypeCounts(g) {
    var counts = {};
    (g.docs || []).forEach(function (d) {
      if (d.type) counts[d.type] = (counts[d.type] || 0) + 1;
    });
    return counts;
  }

  function latestDocUpdate(g) {
    var latest = "";
    (g.docs || []).forEach(function (d) {
      if (String(d.updated || "") > latest) latest = d.updated;
    });
    return latest;
  }

  function docFacts(g) {
    var counts = docTypeCounts(g);
    var items = [{ v: (g.docs || []).length, l: "个资料条目" }];
    [["攻略", "篇攻略"], ["数据", "个数据条目"], ["改版说明", "篇改版说明"], ["逆向", "篇逆向资料"], ["资源", "份资源"]].forEach(function (t) {
      if (counts[t[0]]) items.push({ v: counts[t[0]], l: t[1] });
    });
    var latest = latestDocUpdate(g);
    if (latest) items.push({ v: latest, l: "最近更新" });
    return items;
  }

  function factsHTML(items) {
    if (!items || !items.length) return "";
    var cols = Math.min(items.length, 6);
    return '<div class="facts" style="--fact-cols:' + cols + '">' +
      items.map(function (f) { return '<div><b>' + esc(f.v) + '</b><span>' + esc(f.l) + '</span></div>'; }).join("") +
      '</div>';
  }

  function gameCard(meta) {
    var g = GAMES[meta.slug];
    var docCount = g ? (g.docs || []).length : 0;
    var latest = g ? latestDocUpdate(g) : "";
    var links = '<a class="primary" href="game.html?game=' + encodeURIComponent(meta.slug) + '">进入条目</a>';
    return '<article class="game-card">' +
      '<a class="game-cover ' + (meta.accent === "mint" ? "a" : "b") + '" href="game.html?game=' + encodeURIComponent(meta.slug) + '" aria-label="' + escAttr(meta.title) + '">' +
      '<span class="plat">' + esc(meta.platform) + ' · ' + esc(meta.year || "") + '</span>' +
      (meta.status ? '<span class="ver">' + esc(meta.status) + '</span>' : "") +
      (meta.cover ? '<img class="cover-art" src="' + escAttr(meta.cover) + '" alt="' + escAttr(meta.title + " 封面") + '">' : "") +
      '</a>' +
      '<div class="game-card-body">' +
      '<h3><a href="game.html?game=' + encodeURIComponent(meta.slug) + '">' + esc(meta.title) + '</a></h3>' +
      '<div class="en">' + esc(meta.en || "") + '</div>' +
      '<p>' + esc(meta.summary || "") + '</p>' +
      (docCount ? '<div class="meta" style="margin-top:10px"><span class="t">' + docCount + ' 个资料条目</span>' + (latest ? '<span>更新 ' + esc(latest) + '</span>' : '') + '</div>' : '') +
      '<div class="tags">' + (meta.tags || []).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join("") + '</div>' +
      '<div class="game-card-links">' + links + '</div>' +
      '</div></article>';
  }

  function docCard(meta, doc) {
    return '<a class="doc-card" href="doc.html?game=' + encodeURIComponent(meta.slug) + '&doc=' + encodeURIComponent(doc.slug) + '">' +
      '<div class="topline"><span class="tp ' + typeClass(doc.type) + '">' + esc(doc.type) + '</span><span>' + esc(doc.updated || "") + '</span></div>' +
      '<h4>' + esc(doc.title) + '</h4>' +
      '<p>' + esc(doc.summary || "") + '</p>' +
      '<div class="bot"><span>' + esc(doc.subtitle || "") + '</span></div>' +
      '</a>';
  }

  function homeDocCard(meta, doc, i) {
    return '<article class="card">' +
      '<a class="cover ' + "abcdef"[i % 6] + '" href="doc.html?game=' + encodeURIComponent(meta.slug) + '&doc=' + encodeURIComponent(doc.slug) + '">' +
      '<span class="kind">' + esc(doc.type) + ' · ' + esc(meta.title) + '</span>' + docCover(doc) + '</a>' +
      '<div class="card-body"><h3><a href="doc.html?game=' + encodeURIComponent(meta.slug) + '&doc=' + encodeURIComponent(doc.slug) + '">' + esc(doc.title) + '</a></h3>' +
      '<p>' + esc(doc.summary || "") + '</p>' +
      '<div class="meta"><span class="t">' + esc(doc.type) + '</span><span>' + esc(doc.updated || "") + '</span></div>' +
      '</div></article>';
  }

  function updatesPanel(filterGame) {
    var list = (SITE.updates || []).filter(function (u) { return !filterGame || u.game === filterGame; });
    if (!list.length) return '<div class="sr-empty">暂无更新记录</div>';
    return '<ul class="feed">' + list.map(function (u) {
      var meta = gameMeta(u.game);
      return '<li><time>' + esc(u.date) + '</time><div class="txt"><a href="' + escAttr(u.url) + '">' + esc(u.text) + '</a>' +
        (meta ? '<span class="tag">' + esc(meta.title) + '</span>' : '') + '</div></li>';
    }).join("") + '</ul>';
  }

  /* ---------------- home ---------------- */

  function renderHome() {
    var app = document.getElementById("app");
    var totals = { docs: 0 };
    var allDocs = [];
    SITE.games.forEach(function (meta) {
      var g = GAMES[meta.slug];
      if (!g) return;
      totals.docs += (g.docs || []).length;
      (g.docs || []).forEach(function (d) { allDocs.push({ meta: meta, doc: d }); });
    });
    allDocs.sort(function (a, b) { return String(b.doc.updated || "").localeCompare(String(a.doc.updated || "")); });

    var typeCounts = {};
    allDocs.forEach(function (x) {
      var t = x.doc.type || "其他";
      typeCounts[t] = (typeCounts[t] || 0) + 1;
    });
    var typeOrder = ["改版说明", "攻略", "数据", "逆向", "资源"];
    var typeList = typeOrder.filter(function (t) { return typeCounts[t]; })
      .concat(Object.keys(typeCounts).filter(function (t) { return typeOrder.indexOf(t) < 0; }));
    var quickTags = typeList.slice(0, 6).map(function (t) {
      return '<a href="#" data-q="' + escAttr(t) + '">' + esc(t) + '</a>';
    }).join("");

    var latestUpdate = "";
    allDocs.forEach(function (x) {
      if (String(x.doc.updated || "") > latestUpdate) latestUpdate = x.doc.updated;
    });

    var hero = '<section class="hero"><div class="wrap"><div class="hero-grid"><div>' +
      '<div class="eyebrow"><span class="dot"></span>ZGAME · GUIDES · MODS · DATA</div>' +
      '<h1>游戏攻略<br><em>改版与资料</em></h1>' +
      '<p class="lede">收录游戏攻略、改版说明与资料，按游戏分类，支持全文检索。</p>' +
      searchBoxHTML(true) +
      (quickTags ? '<div class="search-suggest"><span>快捷检索：</span>' + quickTags + '</div>' : '') +
      '</div>' +
      '<aside class="now"><h3>ARCHIVE OVERVIEW <span>' + SITE.games.length + ' GAME' + (SITE.games.length > 1 ? 'S' : '') + '</span></h3>' +
      '<div class="row"><span>收录游戏</span><b>' + SITE.games.length + '</b></div>' +
      '<div class="row"><span>资料条目</span><b>' + totals.docs + ' 条</b></div>' +
      '<div class="row"><span>攻略</span><b>' + (typeCounts["攻略"] || 0) + ' 篇</b></div>' +
      '<div class="row"><span>数据</span><b>' + (typeCounts["数据"] || 0) + ' 条</b></div>' +
      (latestUpdate ? '<div class="row"><span>最近更新</span><b>' + esc(latestUpdate) + '</b></div>' : '') +
      '</aside></div>' +
      '<div class="stats">' +
      '<div><b>' + SITE.games.length + '</b><span>部游戏</span></div>' +
      '<div><b>' + totals.docs + '</b><span>个资料条目</span></div>' +
      '<div><b>' + (typeCounts["攻略"] || 0) + '</b><span>篇攻略</span></div>' +
      '<div><b>' + (typeCounts["数据"] || 0) + '</b><span>个数据条目</span></div>' +
      '<div><b>' + typeList.length + '</b><span>种资料类型</span></div>' +
      '</div></div></section>';

    var recentGames = SITE.games.slice(0, HOME_GAME_PREVIEW);
    var games = '<section class="wrap" id="games"><div class="sec-head"><span class="no">01 /</span><h2>游戏条目</h2><p>共 ' + SITE.games.length + ' 部游戏，' + (SITE.games.length > HOME_GAME_PREVIEW ? '展示最近 ' + HOME_GAME_PREVIEW + ' 部' : '选择进入对应资料页') + '</p></div>' +
      '<div class="game-grid">' + recentGames.map(gameCard).join("") +
      (recentGames.length < HOME_GAME_PREVIEW ? '<div class="placeholder-card"><b>更多游戏条目</b><span>更多游戏将陆续补充。</span></div>' : '') +
      '</div>' +
      (SITE.games.length > HOME_GAME_PREVIEW
        ? '<div class="sec-foot"><span>仅显示最近 ' + HOME_GAME_PREVIEW + ' 部游戏，更多游戏将在游戏库页面中列出。</span></div>'
        : '') +
      '</section>';

    var recentDocs = allDocs.slice(0, HOME_DOC_PREVIEW);

    var docs = '<section class="wrap" id="docs"><div class="sec-head"><span class="no">02 /</span><h2>最近资料</h2><p>按更新时间排序，共 ' + allDocs.length + ' 条</p></div><div class="cards">' +
      recentDocs.map(function (x, i) { return homeDocCard(x.meta, x.doc, i); }).join("") + '</div>' +
      (allDocs.length > HOME_DOC_PREVIEW
        ? '<div class="sec-foot"><span>仅显示最近 ' + HOME_DOC_PREVIEW + ' 条，共 ' + allDocs.length + ' 条资料；完整内容见各游戏条目。</span></div>'
        : '') +
      '</section>';

    var categoryRows = typeList.map(function (t) {
      return '<tr><td>' + esc(t) + '</td><td class="r">' + typeCounts[t] + '</td></tr>';
    }).join("");

    var bottom = '<div class="wrap"><div class="cols" id="updates">' +
      '<section class="panel"><div class="panel-head">最近更新 <span>CHANGELOG</span></div>' + updatesPanel() + '</section>' +
      '<section class="panel"><div class="panel-head">资料分类 <span>CATEGORIES</span></div>' +
      (categoryRows
        ? '<table class="quick"><thead><tr><th>分类</th><th style="text-align:right">条目</th></tr></thead><tbody>' + categoryRows + '</tbody></table>'
        : '<div class="sr-empty">暂无资料</div>') +
      '</section></div></div>';

    app.innerHTML = hero + games + docs + bottom;
    mountAllSearch();
  }

  /* ---------------- game page ---------------- */

  function renderGamePage() {
    var app = document.getElementById("app");
    var params = new URLSearchParams(location.search);
    var slug = params.get("game");
    if (!slug) {
      app.innerHTML = '<div class="wrap"><div class="empty-state"><h1>游戏库</h1><p>请选择一个游戏条目。</p><p><a href="index.html#games">返回首页游戏库</a></p></div></div>';
      return;
    }
    loadGame(slug).then(function (g) {
      var meta = gameMeta(slug);
      var facts = docFacts(g);
      var docs = g.docs || [];
      document.title = g.title + " · " + SITE.name;
      var groups = {};
      docs.forEach(function (d) { (groups[d.type] = groups[d.type] || []).push(d); });
      var order = ["改版说明", "攻略", "数据", "逆向", "资源"];
      var groupKeys = Object.keys(groups).sort(function (a, b) {
        var ai = order.indexOf(a), bi = order.indexOf(b);
        return (ai < 0 ? order.length : ai) - (bi < 0 ? order.length : bi);
      });
      var groupHtml = groupKeys.map(function (k) {
        return '<div class="doc-group"><h3>' + esc(k) + '<span>' + groups[k].length + ' 项</span></h3><div class="doc-grid">' +
          groups[k].map(function (d) { return docCard(meta, d); }).join("") + '</div></div>';
      }).join("");

      var quick = docs.slice(0, 3);
      var quickCards = quick.map(function (d, i) {
        return '<article class="card"><a class="cover ' + "abcdef"[i % 6] + '" href="doc.html?game=' + encodeURIComponent(slug) + '&doc=' + encodeURIComponent(d.slug) + '"><span class="kind">' + esc(d.type) + '</span>' + docCover(d) + '</a>' +
          '<div class="card-body"><h3><a href="doc.html?game=' + encodeURIComponent(slug) + '&doc=' + encodeURIComponent(d.slug) + '">' + esc(d.title) + '</a></h3><p>' + esc(d.summary) + '</p>' +
          '<div class="meta"><span class="t">' + esc(d.type) + '</span><span>' + esc(d.updated) + '</span></div></div></article>';
      }).join("");

      var headCover = g.cover
        ? '<div class="head-cover"><img src="' + escAttr(g.cover) + '" alt="' + escAttr(g.title + " 封面") + '">' +
          (g.coverCredit ? '<span class="cover-credit">' + esc(g.coverCredit) + '</span>' : "") + '</div>'
        : "";
      app.innerHTML = '<div class="pagehead game-head">' + headCover + '<div class="wrap">' +
        '<div class="crumb"><a href="index.html">首页</a><i>/</i><a href="index.html#games">游戏库</a><i>/</i><span>' + esc(g.title) + '</span></div>' +
        '<div class="title-row"><div><h1>' + esc(g.title) + '</h1><span class="en">' + esc(g.en) + '</span>' +
        '<div class="badges"><span class="badge mint">' + esc(g.platform) + '</span>' +
        (g.release ? '<span class="badge">' + esc(g.release) + '</span>' : '') +
        (g.status ? '<span class="badge amber">' + esc(g.status) + '</span>' : '') +
        (g.rom ? '<span class="badge">' + esc(g.rom) + '</span>' : '') + '</div>' +
        (g.download && g.download.url ? '<a class="dl-btn" href="' + escAttr(encodeURI(g.download.url)) + '" download>' + esc(g.download.label || "下载 ROM") + (g.download.size ? ' <small>' + esc(g.download.size) + '</small>' : '') + '</a>' : '') +
        '</div>' +
        '</div></div></div>' +
        '<main class="wrap">' +
        '<div class="lead" style="margin-top:24px"><b>条目说明：</b>' + esc(g.summary) + '</div>' +
        factsHTML(facts) +
        '<div class="sec-head"><span class="no">01 /</span><h2>快速入口</h2><p>常用资料入口</p></div>' +
        '<div class="cards' + (quick.length === 4 ? " four" : "") + '">' + quickCards + '</div>' +
        '<div class="sec-head"><span class="no">02 /</span><h2>全部条目</h2><p>改版说明、攻略与数据</p></div>' +
        '<div class="doc-groups">' + groupHtml + '</div>' +
        '<div class="cols single" style="margin-top:34px"><section class="panel"><div class="panel-head">本条目更新 <span>CHANGELOG</span></div>' + updatesPanel(slug) + '</section></div>' +
        '</main>';
      mountAllSearch();
    }).catch(function (err) {
      app.innerHTML = '<div class="wrap"><div class="empty-state"><h1>没有找到这个条目</h1><p>' + esc(err.message) + '</p><p><a href="index.html#games">返回游戏库</a></p></div></div>';
    });
  }

  /* ---------------- article / TOC ---------------- */

  function renderSections(doc) {
    return (doc.sections || []).map(function (s, i) {
      return '<h2 class="sec" id="' + escAttr(s.id) + '"><span class="n">' + pad2(i + 1) + '</span>' + esc(s.title) +
        (s.en ? '<small>' + esc(s.en) + '</small>' : '') + '</h2>' + (s.html || '');
    }).join("");
  }

  function tocFromSections(doc) {
    return '<h3>本页目录</h3>' + (doc.sections || []).map(function (s, i) {
      return '<a href="#' + escAttr(s.id) + '">' + esc(s.title) + '</a>';
    }).join("") + '<div class="divider"></div><a href="#related">相关条目</a>';
  }

  function sourceList(doc) {
    if (!doc.sources || !doc.sources.length) return "";
    return '<div class="box"><h3>资料来源 <span>SOURCES</span></h3>' +
      doc.sources.map(function (s) {
        return '<a class="rel" href="' + escAttr(s.url) + '"' + (/^https?:/.test(s.url) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(s.label) + '<span class="tag" style="margin-left:auto">LINK</span></a>';
      }).join("") + '</div>';
  }

  function relatedBox(game, doc) {
    var list = (game.docs || []).filter(function (d) { return d.slug !== doc.slug; });
    var order = [doc.type];
    list.sort(function (a, b) {
      var ai = order.indexOf(a.type), bi = order.indexOf(b.type);
      return (ai < 0 ? 9 : ai) - (bi < 0 ? 9 : bi);
    });
    return '<div class="box" id="related"><h3>相关条目 <span>RELATED</span></h3>' +
      list.slice(0, 6).map(function (d) {
        return '<a class="rel" href="doc.html?game=' + encodeURIComponent(game.slug) + '&doc=' + encodeURIComponent(d.slug) + '">' + esc(d.title) +
          '<span class="tag" style="margin-left:auto">' + esc(d.type) + '</span></a>';
      }).join("") + '</div>';
  }

  function infoBox(game, doc) {
    return '<div class="box"><h3>本页信息 <span>INFO</span></h3><div class="in">' +
      '<div class="kv"><span>游戏</span><b>' + esc(game.title) + '</b></div>' +
      '<div class="kv"><span>类型</span><b>' + esc(doc.type) + '</b></div>' +
      '<div class="kv"><span>更新</span><b>' + esc(doc.updated || "—") + '</b></div>' +
      '<div class="kv"><span>版本</span><b>' + esc(game.status || "—") + '</b></div>' +
      '</div></div>';
  }

  function downloadBox(game) {
    var d = game.download;
    if (!d || !d.url) return "";
    return '<div class="box"><h3>下载 <span>DOWNLOAD</span></h3><div class="in">' +
      '<a class="rel" href="' + escAttr(encodeURI(d.url)) + '" download>' + esc(d.label || "ROM") +
      '<span class="tag" style="margin-left:auto">' + esc(d.size || "GBA") + '</span></a>' +
      (d.sha256 ? '<p class="muted" style="font-size:12px;margin:8px 0 0">SHA256 ' + esc(d.sha256.slice(0, 12)) + '…</p>' : '') +
      '</div></div>';
  }

  function gameQuickBox(game) {
    var counts = docTypeCounts(game);
    var latest = latestDocUpdate(game);
    var rows = '<div class="kv"><span>资料条目</span><b>' + (game.docs || []).length + '</b></div>';
    ["改版说明", "攻略", "数据", "逆向", "资源"].forEach(function (t) {
      if (counts[t]) rows += '<div class="kv"><span>' + esc(t) + '</span><b>' + counts[t] + '</b></div>';
    });
    if (latest) rows += '<div class="kv"><span>最近更新</span><b>' + esc(latest) + '</b></div>';
    return '<div class="box"><h3>条目速查 <span>' + esc(game.status || "") + '</span></h3><div class="in">' + rows +
      '<a class="link" href="game.html?game=' + encodeURIComponent(game.slug) + '">进入游戏条目 →</a>' +
      '</div></div>';
  }

  function pager(game, doc) {
    var docs = game.docs || [];
    var i = docs.indexOf(doc);
    var prev = i > 0 ? docs[i - 1] : docs[docs.length - 1];
    var next = i < docs.length - 1 ? docs[i + 1] : docs[0];
    return '<div class="pager">' +
      '<a href="doc.html?game=' + encodeURIComponent(game.slug) + '&doc=' + encodeURIComponent(prev.slug) + '"><span>PREV · ' + esc(prev.type) + '</span><b>◀ ' + esc(prev.title) + '</b></a>' +
      '<a class="next" href="doc.html?game=' + encodeURIComponent(game.slug) + '&doc=' + encodeURIComponent(next.slug) + '"><span>NEXT · ' + esc(next.type) + '</span><b>' + esc(next.title) + ' ▶</b></a></div>';
  }

  function scrollSpy(toc) {
    if (!toc) return;
    var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
    var targets = links.map(function (a) {
      var id = a.getAttribute("href").slice(1);
      return document.getElementById(id);
    }).filter(Boolean);
    if (!targets.length) return;
    function update() {
      var y = window.scrollY + 130, current = targets[0];
      targets.forEach(function (t) { if (t.offsetTop <= y) current = t; });
      links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + current.id); });
    }
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* ---------------- map guide ---------------- */

  function mapPageUrl(game) {
    return "doc.html?game=" + encodeURIComponent(game.slug) + "&doc=map";
  }

  function bossCard(a, game) {
    var b = a.boss;
    if (!b) return "";
    var rows = "";
    if (b.normal) rows += '<tr><td>普通</td><td>Lv' + b.normal.lv + '</td><td><b>' + b.normal.hp + '</b></td><td>' + (b.normal.exp == null ? "—" : b.normal.exp) + '</td><td>' + resText(b.normal.res) + '</td></tr>';
    if (b.advance) rows += '<tr><td>进阶</td><td>Lv' + b.advance.lv + '</td><td><b>' + b.advance.hp + '</b></td><td>' + (b.advance.exp == null ? "—" : b.advance.exp) + '</td><td>' + resText(b.advance.res) + '</td></tr>';
    return '<div class="boss-card" id="boss-' + escAttr(a.key) + '">' +
      '<div class="boss-top"><span class="boss-name">' + esc(b.zh) + '</span><span class="boss-sub">' + esc([b.en].filter(Boolean).join(" / ")) + '</span>' +
      '<span class="boss-sub" style="margin-left:auto">' + esc(a.zh) + '</span></div>' +
      '<table class="boss-table"><thead><tr><th>模式</th><th>Lv</th><th>HP</th><th>EXP</th><th>炎 / 冰 / 雷抗性</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      (b.strategy ? '<div class="boss-strategy"><b>打法</b> · ' + esc(b.strategy) + '</div>' : '') +
      '</div>';
  }

  function resText(res) {
    if (!res) return "—";
    return "炎" + (res["炎"] == null ? "—" : res["炎"]) + " / 冰" + (res["冰"] == null ? "—" : res["冰"]) + " / 雷" + (res["雷"] == null ? "—" : res["雷"]);
  }

  function enemyChips(arr) {
    return (arr || []).map(function (e) {
      var title = [e.zh, "Lv" + e.lv, "HP" + e.hp, "EXP" + e.exp].filter(Boolean).join(" · ");
      if (e.res) title += " · " + resText(e.res);
      return '<span class="chip" title="' + escAttr(title) + '"><b>' + esc(e.zh) + '</b><i>Lv' + e.lv + '</i></span>';
    }).join("");
  }

  function floorCard(a, f, opts) {
    opts = opts || {};
    var mg = opts.mg || {};
    var mapBase = mg.mapBase || "";
    var notes = (a.key === "a4" && mg.forestNotes) ? mg.forestNotes[String(f.floor)] : null;
    var hasMap = a.mapCount && a.key !== "ex";
    var pins = "";
    if (notes && notes.pins) {
      pins = notes.pins.map(function (p) {
        return '<span class="pin" style="left:' + escAttr(p.left) + '%;top:' + escAttr(p.top) + '%" title="游戏内★：本层出入口 / 传送点"></span>';
      }).join("");
    }
    var searchText = [a.key, "A" + a.id, a.zh, a.en, "第" + f.floor + "层", "F" + f.floor, f.exitNormal, f.exitAdvance].join(" ");
    [f.normal, f.advance].forEach(function (arr) {
      (arr || []).forEach(function (e) { searchText += " " + [e.zh, e.lv, e.hp].join(" "); });
    });
    if (notes) searchText += " " + notes.pos + " " + notes.note;
    var exit = "";
    if (f.exitNormal === f.exitAdvance || !f.exitAdvance) {
      exit = '<div class="exitline"><b>出口条件</b><span>' + esc(f.exitNormal || "—") + '</span></div>';
    } else {
      exit = '<div class="exitline"><b>出口条件</b><span class="normal-only">普通：' + esc(f.exitNormal) + '</span><span class="adv-only">进阶：' + esc(f.exitAdvance) + '</span></div>';
    }
    var mapHtml = hasMap
      ? '<div class="mapbox"><img loading="lazy" src="' + escAttr(mapBase + a.key + '-f' + f.floor + '.jpg') + '" alt="' + escAttr(a.zh + " 第 " + f.floor + " 层地图") + '">' + pins + '</div>'
      : '<div class="floor-empty">EX 谜之地下城无逐层地图资料，以下为楼层 / 敌人 / 宝箱数据。</div>';
    var noteHtml = notes && (notes.pos || notes.note)
      ? '<p class="floor-note">' + esc([notes.pos, notes.note].filter(Boolean).join("；")) + '</p>'
      : '';
    return '<article class="floor-card' + (f.hidden ? " hidden-floor" : "") + '" id="' + a.key + '-f' + f.floor + '" data-search="' + escAttr(searchText) + '">' +
      '<div class="floor-head"><span class="flabel">F' + f.floor + '</span><div class="fmeta"><h3>第 ' + f.floor + ' 层</h3>' +
      '<div class="fbadges">' + (f.chests ? '<span>宝箱 ' + f.chests + '</span>' : '<span>无宝箱</span>') + (f.hidden ? '<span class="gold">隐藏 ' + f.hidden + '</span>' : '') + '</div></div>' +
      '<span class="mapno">MAP ' + pad2(f.floor) + '</span></div>' + mapHtml +
      '<div class="floor-body">' + exit +
      (f.normal && f.normal.length ? '<div class="enemies normal-only">' + enemyChips(f.normal) + '</div>' : '') +
      (f.advance && f.advance.length ? '<div class="enemies adv-only">' + enemyChips(f.advance) + '</div>' : '') +
      noteHtml + '</div></article>';
  }

  function areaBlock(a, mg) {
    var floors = (a.floors || []).map(function (f) { return floorCard(a, f, { mg: mg }); }).join("");
    var tips = (a.tips || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join("");
    var src = "";
    if (a.sourceWay78) src += '<a href="' + escAttr(a.sourceWay78) + '" target="_blank" rel="noopener">way78 逐层数据</a>';
    if (a.sourceOxn) src += (src ? " · " : "") + '<a href="' + escAttr(a.sourceOxn) + '" target="_blank" rel="noopener">oxn 地图与宝箱池</a>';
    return '<section class="area-block" id="area-' + escAttr(a.key) + '" data-area="' + escAttr(a.key) + '">' +
      '<div class="area-head"><span class="area-no">' + (a.key === "ex" ? "AREA EX" : "AREA " + pad2(a.id)) + '</span>' +
      '<div class="area-title"><h2>' + esc(a.zh) + '</h2><p>' + esc([a.en].filter(Boolean).join(" · ")) + '</p></div>' +
      '<div class="area-meta"><span>' + a.floors.length + ' 层</span><span>宝箱 ' + a.floors.reduce(function (s, f) { return s + (f.chests || 0); }, 0) + '</span>' +
      (a.floors.reduce(function (s, f) { return s + (f.hidden || 0); }, 0) ? '<span>隐藏 ' + a.floors.reduce(function (s, f) { return s + (f.hidden || 0); }, 0) + '</span>' : '') +
      '<span>' + (a.mapCount || 0) + ' 张地图</span></div></div>' +
      '<div class="area-intro"><p>' + esc(a.overview || "") + '</p>' +
      (tips ? '<ul>' + tips + '</ul>' : '') +
      (a.keyItems ? '<div class="keybox"><b>本区关键</b><span>' + esc(a.keyItems) + '</span></div>' : '') +
      (src ? '<div class="area-src">资料：' + src + '</div>' : '') + '</div>' +
      bossCard(a) +
      '<div class="floor-grid">' + floors + '</div></section>';
  }

  function globalSections(mg) {
    var flow = (mg.global && mg.global.flow || []).map(function (s) {
      return '<div class="global-item"><span class="step">' + esc(s.step) + '</span><b>' + esc(s.title) + '</b><span>' + esc(s.desc) + '</span></div>';
    }).join("");
    var mech = (mg.global && mg.global.mechanics || []).map(function (s) {
      return '<div class="global-item"><b>' + esc(s.title) + '</b><span>' + esc(s.desc) + '</span></div>';
    }).join("");
    var ninja = (mg.global && mg.global.ninja || []).map(function (n) {
      return '<tr><td>' + esc(n.after) + '</td><td>' + esc(n.item) + '</td><td>' + esc(n.where) + '</td></tr>';
    }).join("");
    var mon = (mg.global && mg.global.monuments || []).map(function (m) {
      return '<div class="global-item"><b>' + esc(m.name) + '</b><span>' + esc(m.effect) + '</span></div>';
    }).join("");
    var notes = (mg.global && mg.global.versionNotes || []).map(function (n) {
      return '<tr><td>' + esc(n.topic) + '</td><td>' + esc(n.detail) + '</td><td>' + esc(n.handling) + '</td></tr>';
    }).join("");
    return {
      top: '<section class="map-global-section" id="flow"><h2 class="sec"><span class="n">01</span>流程总览<small>FLOW</small></h2><div class="global-grid">' + flow + '</div></section>' +
        '<section class="map-global-section" id="mechanics"><h2 class="sec"><span class="n">02</span>核心机制<small>MECHANICS</small></h2><div class="global-grid">' + mech + '</div></section>',
      bottom: '<section class="map-global-section" id="extras"><h2 class="sec"><span class="n">04</span>隐藏要素与版本差异<small>EXTRAS</small></h2>' +
        '<h3 class="sub">忍者影丸的 7 次赠礼（错过不可补）</h3><table class="tbl"><thead><tr><th>时机</th><th>物品</th><th>位置</th></tr></thead><tbody>' + ninja + '</tbody></table>' +
        '<h3 class="sub">纪念碑</h3><div class="global-grid">' + mon + '</div>' +
        '<h3 class="sub">资料差异与存疑项</h3><table class="tbl"><thead><tr><th>主题</th><th>差异</th><th>本站处理</th></tr></thead><tbody>' + notes + '</tbody></table>' +
        '<p class="map-note">不同攻略站存在 ±1 宝箱、敌人数值差异与隐藏迷宫解锁条件冲突；本页以 way78 为主，已在数据中逐项标注。密名系统需在游戏内输入日文假名，且汉化版可用名字与原版不同，本站不展开。</p></section>'
    };
  }

  function mapGuideArticle(game, doc) {
    var mg = game.mapGuide;
    if (!mg) return { toc: tocFromSections(doc), html: '<p class="muted">暂未接入地图数据。</p>', after: null };
    var chips = '<button class="on" data-area="all">全部</button>' + (mg.areas || []).map(function (a) {
      return '<button data-area="' + escAttr(a.key) + '">' + esc(a.zh) + '</button>';
    }).join("");
    var gs = globalSections(mg);
    var html = '<div class="map-article" data-mode="normal">' +
      '<div class="map-toolbar"><label class="filter-input">' +
      '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="4.6" stroke="currentColor" stroke-width="1.4"/><path d="m10.5 10.5 3 3" stroke="currentColor" stroke-width="1.4"/></svg>' +
      '<input type="search" id="floor-filter" placeholder="过滤区域 / 楼层 / 敌人 / 出口条件…" aria-label="过滤楼层"></label>' +
      '<div class="mode-switch"><button class="on" data-mode="normal">普通模式</button><button data-mode="adv">进阶模式</button></div>' +
      '<span class="muted" id="floor-count" style="font-size:11px"></span></div>' +
      '<div class="area-chips" id="area-chips">' + chips + '</div>' +
      gs.top +
      '<p class="map-note">出口条件已按敌人与地名统一转为中文；敌人中文名见各楼层卡片。楼层过滤支持区域名、楼层号、敌人名与出口条件。</p>' +
      '<section id="areas"><h2 class="sec"><span class="n">03</span>区域攻略<small>AREAS</small></h2>' +
      (mg.areas || []).map(function (a) { return areaBlock(a, mg); }).join("") + '</section>' +
      gs.bottom + '</div>';
    var toc = '<h3>本页目录</h3>' +
      '<a href="#flow">流程总览</a><a href="#mechanics">核心机制</a><a href="#areas">区域攻略</a>' +
      (mg.areas || []).map(function (a) { return '<a class="sub" href="#area-' + escAttr(a.key) + '">' + esc(a.zh) + '</a>'; }).join("") +
      '<a href="#extras">隐藏要素</a><div class="divider"></div><a href="#related">相关条目</a>';
    return { toc: toc, html: html, after: wireMapGuide };
  }

  function wireMapGuide(article) {
    var wrap = article.querySelector(".map-article");
    if (!wrap) return;
    var chips = wrap.querySelector("#area-chips");
    var filter = wrap.querySelector("#floor-filter");
    var count = wrap.querySelector("#floor-count");
    var blocks = Array.prototype.slice.call(wrap.querySelectorAll(".area-block"));
    var currentArea = "all";

    function apply() {
      var q = norm(filter ? filter.value : "");
      var visibleTotal = 0;
      blocks.forEach(function (block) {
        var areaOk = currentArea === "all" || block.getAttribute("data-area") === currentArea;
        var floors = Array.prototype.slice.call(block.querySelectorAll(".floor-card"));
        var visible = 0;
        floors.forEach(function (fc) {
          var ok = areaOk && (!q || norm(fc.getAttribute("data-search")).indexOf(q) >= 0);
          fc.hidden = !ok;
          if (ok) visible++;
        });
        block.hidden = !areaOk || (floors.length > 0 && visible === 0);
        visibleTotal += visible;
      });
      if (count) count.textContent = visibleTotal + " 层";
    }

    if (filter) filter.addEventListener("input", apply);
    if (chips) {
      chips.addEventListener("click", function (e) {
        var b = e.target.closest("button[data-area]");
        if (!b) return;
        currentArea = b.getAttribute("data-area");
        Array.prototype.forEach.call(chips.querySelectorAll("button"), function (x) { x.classList.toggle("on", x === b); });
        apply();
        if (currentArea !== "all") {
          var t = document.getElementById("area-" + currentArea);
          if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
    var modeButtons = wrap.querySelectorAll(".mode-switch button");
    Array.prototype.forEach.call(modeButtons, function (b) {
      b.addEventListener("click", function () {
        var mode = b.getAttribute("data-mode");
        wrap.setAttribute("data-mode", mode);
        Array.prototype.forEach.call(modeButtons, function (x) { x.classList.toggle("on", x === b); });
      });
    });

    var hash = location.hash || "";
    var areaMatch = hash.match(/^#(?:area-)?([a-z0-9]{1,4})(?:-f\d+)?$/i);
    var bossMatch = hash.match(/^#boss-([a-z0-9]{1,4})$/i);
    var key = bossMatch ? bossMatch[1] : (areaMatch ? areaMatch[1] : null);
    if (key && /^(a\d+|ex)$/i.test(key) && blocks.some(function (b) { return b.getAttribute("data-area") === key; })) {
      currentArea = key;
      var chip = chips && chips.querySelector('button[data-area="' + key + '"]');
      if (chip) {
        Array.prototype.forEach.call(chips.querySelectorAll("button"), function (x) { x.classList.toggle("on", x === chip); });
      }
      apply();
      var target = document.getElementById(hash.slice(1));
      if (target) setTimeout(function () { target.scrollIntoView({ behavior: "auto", block: "start" }); }, 0);
    } else {
      apply();
      if (hash) {
        var t = document.getElementById(hash.slice(1));
        if (t) setTimeout(function () { t.scrollIntoView({ behavior: "auto", block: "start" }); }, 0);
      }
    }
  }

  /* ---------------- 专属内容渲染器注册 ---------------- */

  DOC_RENDERERS.mapguide = mapGuideArticle;

  /* ---------------- 通用资料内容挂载点 ---------------- */

  function hydrateWidgets(article, game, doc) {
    var ctx = { game: game, doc: doc, mg: game.mapGuide || {} };
    article.querySelectorAll("[data-widget]").forEach(function (node) {
      var fn = WIDGETS[node.getAttribute("data-widget")];
      if (fn) fn(node, ctx);
    });
  }

  /* ---------------- chest widgets ---------------- */

  function chestCounts(mg) {
    var data = (mg.chestData && mg.chestData.counts) || [];
    if (!data.length) return '<p class="muted">暂无统计数据。</p>';
    var total = data.reduce(function (s, r) { return s + (parseInt(r.total, 10) || 0); }, 0);
    return '<div class="chest-panel"><div class="chest-scroll"><table class="tbl"><thead><tr><th>区域</th><th>各层宝箱</th><th class="r">普通箱合计</th><th class="r">Boss 箱</th></tr></thead><tbody>' +
      data.map(function (r) {
        return '<tr><td class="area-cell"><b>' + esc(r.area) + ' · ' + esc(r.zh) + '</b><span>' + esc(r.en) + '</span></td><td>' + esc(r.floors) + '</td><td class="r">' + esc(r.total) + '</td><td class="r">' + esc(r.boss) + '</td></tr>';
      }).join("") +
      '<tr><td colspan="2"><b>合计</b></td><td class="r"><b>' + total + '</b></td><td class="r"><b>' + data.length + '</b></td></tr></tbody></table></div></div>' +
      '<p class="chest-note">本表仅 8 个主线区域；EX 谜之地下城另计 29 箱，地图攻略页的 157 箱包含 EX 与隐藏箱。</p>';
  }

  function poolTable(mg, list) {
    var itemZh = mg.itemZh || {};
    var sum = list.reduce(function (s, r) { return s + (Number(r[1]) || 0); }, 0);
    return '<div class="chest-stat"><span>条目 <b>' + list.length + '</b></span><span>权重合计 <b>' + sum + '</b> / 256</span></div>' +
      '<div class="chest-panel"><div class="chest-scroll"><table class="tbl"><thead><tr><th>物品（原文）</th><th>中文</th><th class="r">权重 /256</th></tr></thead><tbody>' +
      list.map(function (r) {
        return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(itemZh[r[0]] || "—") + '</td><td class="r">' + esc(r[1]) + '</td></tr>';
      }).join("") + '</tbody></table></div></div>';
  }

  function chestPools(mg) {
    var areas = (mg.areas || []).filter(function (a) { return a.key !== "ex"; });
    var cls = ["Fighter", "Witch", "Archer", "Dragon"];
    var anchors = "";
    areas.forEach(function (a) {
      cls.forEach(function (c) {
        anchors += '<span id="pool-normal-' + a.id + '-' + c + '"></span>';
      });
    });
    cls.forEach(function (c) {
      anchors += '<span id="pool-advanced-' + c + '"></span>';
    });
    var areaBtns = areas.map(function (a) {
      return '<button data-pool-area="' + a.id + '" class="' + (a.id === 4 ? "on" : "") + '">' + esc(a.zh) + '</button>';
    }).join("");
    return anchors + '<div class="chest-panel" style="padding:12px 13px">' +
      '<div class="tabs" data-pool-mode><button class="on" data-mode="normal">普通模式</button><button class="adv" data-mode="advanced">进阶模式</button></div>' +
      '<div class="tabs" data-pool-area-wrap>' + areaBtns + '</div>' +
      '<div class="tabs" data-pool-class>' + cls.map(function (c) { return '<button data-class="' + c + '" class="' + (c === "Archer" ? "on" : "") + '">' + classZh(c) + '</button>'; }).join("") + '</div>' +
      '<div data-pool-body>' + poolTable(mg, mg.pools.normal["4"].Archer) + '</div>' +
      '<p class="chest-note">普通箱按区域切换；进阶普通箱全区通用，不按区域区分。中文译名来自掉落表，未列出的保留英文。</p></div>';
  }

  function wireChestPools(node, mg) {
    var mode = "normal", area = "4", cls = "Archer";
    var hm = (location.hash || "").match(/^#pool-(normal|advanced)(?:-(\d+))?(?:-([A-Za-z]+))?$/);
    if (hm) {
      mode = hm[1] === "advanced" ? "advanced" : "normal";
      if (hm[2]) area = hm[2];
      if (hm[3]) cls = hm[3];
    }
    function syncButtons() {
      Array.prototype.forEach.call(node.querySelectorAll("[data-pool-mode] button"), function (x) {
        x.classList.toggle("on", x.getAttribute("data-mode") === mode);
      });
      Array.prototype.forEach.call(node.querySelectorAll("[data-pool-area-wrap] button"), function (x) {
        x.classList.toggle("on", x.getAttribute("data-pool-area") === area);
      });
      Array.prototype.forEach.call(node.querySelectorAll("[data-pool-class] button"), function (x) {
        x.classList.toggle("on", x.getAttribute("data-class") === cls);
      });
    }
    function render() {
      var list;
      if (mode === "normal") list = (mg.pools.normal[area] && mg.pools.normal[area][cls]) || [];
      else list = (mg.pools.advanced[cls] || []);
      node.querySelector("[data-pool-body]").innerHTML = poolTable(mg, list);
      var areaWrap = node.querySelector("[data-pool-area-wrap]");
      if (areaWrap) areaWrap.style.display = mode === "normal" ? "" : "none";
      syncButtons();
    }
    node.querySelector("[data-pool-mode]").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-mode]");
      if (!b) return;
      mode = b.getAttribute("data-mode");
      render();
    });
    node.querySelector("[data-pool-area-wrap]").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-pool-area]");
      if (!b) return;
      area = b.getAttribute("data-pool-area");
      render();
    });
    node.querySelector("[data-pool-class]").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-class]");
      if (!b) return;
      cls = b.getAttribute("data-class");
      render();
    });
    render();
    if (hm) {
      var anchor = document.getElementById(location.hash.slice(1));
      if (anchor) setTimeout(function () { anchor.scrollIntoView({ block: "start" }); }, 0);
    }
  }

  function chestBoss(mg) {
    var data = (mg.chestData && mg.chestData.bossByArea) || [];
    return '<div class="chest-panel" style="padding:12px 13px"><div class="tabs" data-boss-area>' +
      data.map(function (a, i) { return '<button data-area="' + i + '" class="' + (i === 0 ? "on" : "") + '">' + esc(a.area) + '</button>'; }).join("") +
      '</div><div data-chest-body>' + chestBossTable(mg, 0) + '</div>' +
      '<p class="chest-note">弓箭手表；Boss 箱每区 1 个，不含药草 / 治疗水。</p></div>';
  }

  function chestBossTable(mg, idx) {
    var data = (mg.chestData && mg.chestData.bossByArea) || [];
    var a = data[idx];
    if (!a) return "";
    return '<div class="chest-scroll"><table class="tbl"><thead><tr><th>物品（原文）</th><th>中文</th><th class="r">权重 /256</th></tr></thead><tbody>' +
      a.items.map(function (r) { return '<tr><td>' + esc(r.en) + '</td><td>' + esc(r.zh) + '</td><td class="r">' + esc(r.weight) + '</td></tr>'; }).join("") +
      '</tbody></table></div>';
  }

  function chestHidden(mg) {
    return '<div class="chest-panel" style="padding:12px 13px"><div class="tabs" data-hidden-mode>' +
      '<button data-mode="normal" class="on">隐藏 · 普通</button><button data-mode="advanced">隐藏 · 进阶</button></div>' +
      '<div data-chest-body>' + chestHiddenTable(mg, "normal") + '</div>' +
      '<p class="chest-note">该表合计 244，比标注少 12；仅供参考。</p></div>';
  }

  function chestHiddenTable(mg, mode) {
    var list = (mg.chestData && mg.chestData.hidden && mg.chestData.hidden[mode]) || [];
    return '<div class="chest-scroll"><table class="tbl"><thead><tr><th>物品（原文）</th><th>中文</th><th class="r">权重 /256</th></tr></thead><tbody>' +
      list.map(function (r) { return '<tr><td>' + esc(r.en) + '</td><td>' + esc(r.zh) + '</td><td class="r">' + esc(r.weight) + '</td></tr>'; }).join("") +
      '</tbody></table></div>';
  }

  function chestLookup(mg) {
    var data = (mg.chestData && mg.chestData.lookup) || [];
    var cats = [];
    data.forEach(function (r) { if (cats.indexOf(r.category) < 0) cats.push(r.category); });
    return '<div class="chest-panel" style="padding:12px 13px"><div class="tabs" data-lookup-cat>' +
      cats.map(function (c, i) { return '<button data-cat="' + escAttr(c) + '" class="' + (i === 0 ? "on" : "") + '">' + esc(c) + '</button>'; }).join("") +
      '</div><div data-chest-body>' + chestLookupTable(mg, cats[0]) + '</div></div>';
  }

  function chestLookupTable(mg, cat) {
    var data = ((mg.chestData && mg.chestData.lookup) || []).filter(function (r) { return r.category === cat; });
    if (!data.length) return "";
    return '<div class="chest-scroll"><table class="tbl"><thead><tr><th>物品</th><th>中文</th><th>推荐获取点</th><th class="r">单箱</th><th class="r">一轮期望</th><th>说明</th></tr></thead><tbody>' +
      data.map(function (r) {
        return '<tr><td>' + esc(r.en) + '</td><td>' + esc(r.zh) + '</td><td>' + esc(r.best) + '</td><td class="r">' + esc(r.single) + '</td><td class="r">' + esc(r.expected) + '</td><td style="font-size:11.5px">' + esc(r.note) + '</td></tr>';
      }).join("") + '</tbody></table></div>';
  }

  function wireTabs(node, attr, cb) {
    var bar = node.querySelector('[data-' + attr + ']');
    if (!bar) return;
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      Array.prototype.forEach.call(bar.querySelectorAll("button"), function (x) { x.classList.toggle("on", x === b); });
      cb(b.getAttribute("data-area") != null ? Number(b.getAttribute("data-area")) : (b.getAttribute("data-mode") || b.getAttribute("data-cat")));
    });
  }

  /* ---------------- 内容组件注册 ---------------- */

  WIDGETS["forest-door"] = function (node, ctx) {
    var a4 = (ctx.mg.areas || []).filter(function (a) { return a.key === "a4"; })[0];
    if (!a4) return;
    node.innerHTML = a4.floors.map(function (f) {
      return '<tr><td>F' + f.floor + '</td><td>' + esc(f.exitNormal || "—") + '</td><td>' + esc(f.exitAdvance || f.exitNormal || "—") + '</td></tr>';
    }).join("");
  };
  WIDGETS["forest-floors"] = function (node, ctx) {
    var area = (ctx.mg.areas || []).filter(function (a) { return a.key === "a4"; })[0];
    if (!area) return;
    node.innerHTML = '<div class="floor-grid">' + area.floors.map(function (f) { return floorCard(area, f, { mg: ctx.mg }); }).join("") + '</div>';
  };
  WIDGETS.boss = function (node, ctx) {
    var key = node.getAttribute("data-area") || "a4";
    var area = (ctx.mg.areas || []).filter(function (a) { return a.key === key; })[0];
    if (area) node.innerHTML = bossCard(area);
  };
  WIDGETS["chest-counts"] = function (node, ctx) {
    node.innerHTML = chestCounts(ctx.mg);
  };
  WIDGETS["chest-pools"] = function (node, ctx) {
    node.innerHTML = chestPools(ctx.mg);
    wireChestPools(node, ctx.mg);
  };
  WIDGETS["chest-boss"] = function (node, ctx) {
    node.innerHTML = chestBoss(ctx.mg);
    wireTabs(node, "boss-area", function (area) {
      node.querySelector("[data-chest-body]").innerHTML = chestBossTable(ctx.mg, area);
    });
  };
  WIDGETS["chest-hidden"] = function (node, ctx) {
    node.innerHTML = chestHidden(ctx.mg);
    wireTabs(node, "hidden-mode", function (mode) {
      node.querySelector("[data-chest-body]").innerHTML = chestHiddenTable(ctx.mg, mode);
    });
  };
  WIDGETS["chest-lookup"] = function (node, ctx) {
    node.innerHTML = chestLookup(ctx.mg);
    wireTabs(node, "lookup-cat", function (cat) {
      node.querySelector("[data-chest-body]").innerHTML = chestLookupTable(ctx.mg, cat);
    });
  };

  /* ---------------- doc page ---------------- */

  function renderDocPage() {
    var app = document.getElementById("app");
    var params = new URLSearchParams(location.search);
    var slug = params.get("game");
    var docSlug = params.get("doc");
    if (!slug || !docSlug) {
      app.innerHTML = '<div class="wrap"><div class="empty-state"><h1>缺少条目参数</h1><p>请从游戏条目进入。</p><p><a href="index.html#games">返回游戏库</a></p></div></div>';
      return;
    }
    loadGame(slug).then(function (game) {
      var doc = bySlug(game.docs, docSlug);
      if (!doc) throw new Error("未找到文档：" + docSlug);
      document.title = doc.title + " · " + game.title + " · " + SITE.name;
      var renderer = doc.kind && DOC_RENDERERS[doc.kind];
      var articleHtml, tocHtml, after;
      if (renderer) {
        var m = renderer(game, doc);
        articleHtml = m.html; tocHtml = m.toc; after = m.after;
      } else {
        articleHtml = renderSections(doc);
        tocHtml = tocFromSections(doc);
        after = function (article) { hydrateWidgets(article, game, doc); };
      }
      var badges = '<span class="badge ' + (doc.type === "数据" ? "amber" : doc.type === "逆向" ? "blue" : doc.type === "资源" ? "red" : "mint") + '">' + esc(doc.type) + '</span>' +
        (doc.updated ? '<span class="badge">更新 ' + esc(fmtDate(doc.updated)) + '</span>' : '') +
        (doc.tags || []).slice(0, 4).map(function (t) { return '<span class="badge">' + esc(t) + '</span>'; }).join("");

      app.innerHTML = '<div class="pagehead"><div class="wrap">' +
        '<div class="crumb"><a href="index.html">首页</a><i>/</i><a href="game.html?game=' + encodeURIComponent(slug) + '">' + esc(game.title) + '</a><i>/</i><span>' + esc(doc.type) + '</span><i>/</i><span>' + esc(doc.title) + '</span></div>' +
        '<div class="title-row"><div><h1>' + esc(doc.title) + '</h1><span class="en">' + esc(doc.subtitle || "") + '</span><div class="badges">' + badges + '</div></div>' +
        '<div class="actions"><a href="game.html?game=' + encodeURIComponent(slug) + '">返回条目</a><button type="button" data-print>打印</button></div></div>' +
        '</div></div>' +
        '<main class="wrap"><div class="layout">' +
        '<aside class="toc" id="toc">' + tocHtml + '</aside>' +
        '<article id="article">' +
        '<div class="lead"><b>摘要：</b>' + esc(doc.summary || "") + '</div>' +
        '<div id="doc-body">' + articleHtml + '</div>' +
        pager(game, doc) + '</article>' +
        '<aside class="rail">' + infoBox(game, doc) + downloadBox(game) + gameQuickBox(game) + sourceList(doc) + relatedBox(game, doc) + '</aside>' +
        '</div></main>';

      var article = document.getElementById("article");
      if (after) after(article);
      scrollSpy(document.getElementById("toc"));
      var print = document.querySelector("[data-print]");
      if (print) print.addEventListener("click", function () { window.print(); });
      mountAllSearch();
    }).catch(function (err) {
      app.innerHTML = '<div class="wrap"><div class="empty-state"><h1>没有找到这个条目</h1><p>' + esc(err.message) + '</p><p><a href="index.html#games">返回游戏库</a></p></div></div>';
    });
  }

  /* ---------------- boot ---------------- */

  document.title = SITE.name + " · " + SITE.tagline;
  renderChrome();
  mountAllSearch();

  document.addEventListener("click", function (e) {
    var q = e.target.closest("[data-q]");
    if (q) {
      e.preventDefault();
      e.stopImmediatePropagation();
      fillSearch(q.getAttribute("data-q"));
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      e.preventDefault();
      focusSearch();
    }
    if (e.key === "Escape") {
      SEARCH_MOUNTS.forEach(function (m) { m.panel.hidden = true; });
    }
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest("[data-searchbox]")) {
      SEARCH_MOUNTS.forEach(function (m) { m.panel.hidden = true; });
    }
  });

  if (page === "home") {
    loadAll().then(function () {
      renderHome();
    }).catch(function (err) {
      document.getElementById("app").innerHTML = '<div class="wrap"><div class="empty-state"><h1>资料加载失败</h1><p>' + esc(err.message) + '</p></div></div>';
    });
  } else if (page === "game") {
    renderGamePage();
    loadAll();
  } else if (page === "doc") {
    renderDocPage();
    loadAll();
  } else {
    loadAll();
  }
})();
