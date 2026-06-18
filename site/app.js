/**
 * Awesome Open-Source Games — 交互式看板
 * 从 games.json 加载数据 -> 过滤 -> 排序 -> 渲染卡片
 */
(async function () {
  const GAMES_JSON = "../data/games.json";

  // ---------- DOM refs ----------
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  const grid = $("#game-grid");
  const searchInput = $("#search-input");
  const langFilter = $("#lang-filter");
  const genreFilter = $("#genre-filter");
  const categoryFilter = $("#category-filter");
  const multiplayerFilter = $("#multiplayer-filter");
  const resetBtn = $("#reset-btn");
  const resultCount = $("#result-count");
  const statsBar = $("#stats-bar");

  // ---------- State ----------
  let games = [];
  let filtered = [];

  // ---------- 加载数据 ----------
  async function loadGames() {
    try {
      const resp = await fetch(GAMES_JSON);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      games = await resp.json();
      renderStats();
      populateFilters();
      applyFilters();
    } catch (err) {
      grid.innerHTML = `<div class="empty-state"><h3>数据加载失败</h3><p>${err.message}</p></div>`;
    }
  }

  // ---------- 统计信息 ----------
  function renderStats() {
    const total = games.length;
    const langs = new Set(games.map((g) => g.language.replace(/ \/ .*$/, ""))).size;
    const genres = new Set(games.map((g) => g.genre.replace(/ \/.*$/, ""))).size;
    const multi = games.filter((g) => g.multiplayer).length;
    const totalStars = games.reduce((s, g) => s + g.stars, 0);

    statsBar.innerHTML = `
      <span class="stat"><strong>${total}</strong> 个项目</span>
      <span class="stat"><strong>${langs}</strong> 种语言</span>
      <span class="stat"><strong>${genres}</strong> 种类型</span>
      <span class="stat"><strong>${multi}</strong> 个支持联机</span>
      <span class="stat"><strong>${fmtStars(totalStars)}</strong> ⭐ 总计</span>
    `;
  }

  // ---------- 填充下拉选项 ----------
  function populateFilters() {
    // 语言
    const langs = [...new Set(games.map((g) => g.language))].sort();
    langs.forEach((l) => {
      const opt = document.createElement("option");
      opt.value = l;
      opt.textContent = l;
      langFilter.appendChild(opt);
    });

    // 类型
    const genres = [...new Set(games.map((g) => g.genre))].sort();
    genres.forEach((g) => {
      const opt = document.createElement("option");
      opt.value = g;
      opt.textContent = g;
      genreFilter.appendChild(opt);
    });
  }

  // ---------- 应用过滤 ----------
  function applyFilters() {
    const q = searchInput.value.toLowerCase().trim();
    const lang = langFilter.value;
    const genre = genreFilter.value;
    const cat = categoryFilter.value;
    const multi = multiplayerFilter.value;

    filtered = games.filter((g) => {
      if (q && !g.name.toLowerCase().includes(q) && !g.description.toLowerCase().includes(q)) return false;
      if (lang && g.language !== lang) return false;
      if (genre && g.genre !== genre) return false;
      if (cat && g.category !== cat) return false;
      if (multi !== "" && String(g.multiplayer) !== multi) return false;
      return true;
    });

    // 按 ⭐ 降序
    filtered.sort((a, b) => b.stars - a.stars);

    renderGrid();
  }

  // ---------- 渲染卡片 ----------
  function renderGrid() {
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state"><h3>没有匹配的游戏</h3><p>试试调整筛选条件</p></div>`;
      resultCount.textContent = "0 个结果";
      return;
    }

    grid.innerHTML = filtered
      .map((g) => {
        const catLabel = { elite: "🏆 顶级", notable: "⭐ 优秀", solid: "🔥 优质", gem: "🌱 亮点" }[g.category] || g.category;
        const platforms = g.platform.slice(0, 3);
        if (g.platform.length > 3) platforms.push(`+${g.platform.length - 3}`);

        return `
          <div class="game-card" onclick="window.open('${g.url}','_blank')">
            <div class="card-header">
              <a href="${g.url}" target="_blank" class="game-name" onclick="event.stopPropagation()">${g.name}</a>
              <span class="stars">${fmtStars(g.stars)}</span>
            </div>
            <p class="game-desc">${escHtml(g.description)}</p>
            <div class="card-tags">
              <span class="tag tag-lang">${g.language}</span>
              <span class="tag tag-genre">${g.genre}</span>
              <span class="tag tag-category ${g.category}">${catLabel}</span>
              ${platforms.map((p) => `<span class="tag tag-platform">${p}</span>`).join("")}
            </div>
            <div class="card-footer">
              <span class="multiplayer">${g.multiplayer ? "✅ 支持联机" : "❌ 单人"}</span>
              <a href="${g.url}" target="_blank" class="github-link" onclick="event.stopPropagation()">GitHub →</a>
            </div>
          </div>
        `;
      })
      .join("");

    resultCount.textContent = `${filtered.length} / ${games.length} 个结果`;
  }

  // ---------- 辅助函数 ----------
  function fmtStars(n) {
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
    return String(n);
  }

  function escHtml(s) {
    const d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  // ---------- 事件绑定 ----------
  searchInput.addEventListener("input", applyFilters);
  langFilter.addEventListener("change", applyFilters);
  genreFilter.addEventListener("change", applyFilters);
  categoryFilter.addEventListener("change", applyFilters);
  multiplayerFilter.addEventListener("change", applyFilters);
  resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    langFilter.value = "";
    genreFilter.value = "";
    categoryFilter.value = "";
    multiplayerFilter.value = "";
    applyFilters();
  });

  // ---------- 启动 ----------
  loadGames();
})();
