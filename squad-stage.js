// CSTG 团播篇 · 茶超虎扑式实时评分与神评「亮了」引擎（纯原生零构建，持久化至 localStorage）
(() => {
  const STORAGE_KEY = "cstg_chachao_hupu_v1";
  const STAR_VERDICTS = {
    1: "2 分 · 建议罚跑绿茵十圈",
    2: "4 分 · 节目效果在线，脚法再练",
    3: "6 分 · 中规中矩，继续加练",
    4: "8 分 · 稳中带秀，可圈可点",
    5: "10 分 · 满分封神，直接给亮！"
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatVotes(n) {
    if (n >= 10000) return `${(n / 10000).toFixed(1)}w评`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k评`;
    return `${n}评`;
  }

  function starGlyphs(stars) {
    const s = Math.max(1, Math.min(5, Math.round(stars || 5)));
    return "★".repeat(s) + "☆".repeat(5 - s);
  }

  function loadStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (raw && typeof raw === "object") {
        return {
          userRatings: raw.userRatings || {},
          userComments: raw.userComments || {},
          litComments: raw.litComments || {},
          lastNick: raw.lastNick || ""
        };
      }
    } catch (_) {}
    return { userRatings: {}, userComments: {}, litComments: {}, lastNick: "" };
  }

  function saveStore(store) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (_) {}
  }

  window.createSquadTheater = function createSquadTheater(api) {
    const { CFG, playNote, playChord, openAgent, showToast } = api;
    const data = CFG.chachaoRating;
    if (!data) {
      return { init() {}, renderSquadUI() {}, resizeSquadCanvas() {}, resetSceneState() {}, updateSquadHUDTop() {} };
    }

    const BOARD_META = {
      player: {
        heading: "人物评分榜",
        title: "茶超 · 人物评分榜",
        subtitle: "仅收录 24 位茶超官方参赛队员 · 虎扑实时打分与神评「亮了」",
        seal: "队员",
        searchPlaceholder: "寻参赛队员 / 房号...",
        unit: "位队员",
        emptyText: "未寻得匹配的参赛队员"
      },
      moment: {
        heading: "事件榜",
        title: "茶超 · 事件榜",
        subtitle: "茶超赛场名场面与大事件 · 虎扑实时打分与神评「亮了」",
        seal: "事件",
        searchPlaceholder: "寻茶超事件 / 名场面...",
        unit: "件事件",
        emptyText: "未寻得匹配的茶超事件"
      }
    };

    const store = loadStore();
    const firstPlayer = data.items.find((x) => x.type === "player") || data.items[0];
    const ui = {
      selectedId: firstPlayer ? firstPlayer.id : "",
      filter: "player",
      lastSelected: { player: firstPlayer ? firstPlayer.id : "", moment: "" },
      sort: "score",
      commentSort: "lights",
      search: "",
      hoverStars: 0,
      bumpNext: false
    };

    const posterMapByRoom = new Map();
    const posterMapByAgent = new Map();
    if (Array.isArray(window.CHACHAO_POSTERS)) {
      window.CHACHAO_POSTERS.forEach((p) => {
        if (p && p.src) {
          if (p.room) posterMapByRoom.set(String(p.room), p.src);
          if (p.agentId) posterMapByAgent.set(String(p.agentId), p.src);
        }
      });
    }

    function resolveItem(raw) {
      const ag = raw.agentId ? CFG.agents.find((a) => a.id === raw.agentId) : null;
      const room = raw.room || (ag ? ag.room : "");
      const posterFallback =
        raw.type === "player"
          ? posterMapByRoom.get(String(room)) || (raw.agentId ? posterMapByAgent.get(String(raw.agentId)) : "") || ""
          : "";
      return {
        id: raw.id,
        type: raw.type,
        agentId: raw.agentId || "",
        name: raw.name || (ag ? ag.name : raw.id),
        room,
        avatar: raw.avatar || (ag ? ag.avatar : "") || posterFallback,
        seal: raw.seal || (ag ? ag.seal : "茶"),
        meta: raw.meta || (room ? `DOUYU · ${room}` : "茶超 · CSTG"),
        tagline: raw.tagline || (ag ? ag.scrollQuote : ""),
        baseStars: raw.stars || [100, 10, 2, 1, 1],
        baseComments: raw.comments || []
      };
    }

    function syncBoardHeader() {
      const meta = BOARD_META[ui.filter] || BOARD_META.player;
      const headingEl = document.getElementById("hupu-board-heading");
      const titleEl = document.getElementById("squad-title");
      const subEl = document.getElementById("squad-subtitle");
      const sealEl = document.getElementById("squad-seal");
      const searchEl = document.getElementById("hupu-search");
      if (headingEl) headingEl.textContent = meta.heading;
      if (titleEl) titleEl.textContent = meta.title;
      if (subEl) subEl.textContent = meta.subtitle;
      if (sealEl) sealEl.textContent = meta.seal;
      if (searchEl) searchEl.placeholder = meta.searchPlaceholder;
    }

    const resolvedItems = data.items.map(resolveItem);

    // 针对仅在茶超评分榜收录且无本地预填头像的成员（如嘟嘟大王吖、雪桃儿J），静默拉取斗鱼公开头像
    function hydrateMissingAvatars() {
      resolvedItems.forEach((item) => {
        if (item.avatar || !item.room) return;
        fetch(`https://open.douyucdn.cn/api/RoomApi/room/${encodeURIComponent(item.room)}`)
          .then((res) => (res.ok ? res.json() : null))
          .then((json) => {
            const url = json && json.data && json.data.avatar;
            if (url && typeof url === "string") {
              item.avatar = url.startsWith("//") ? `https:${url}` : url;
              renderSidebarList();
              if (ui.selectedId === item.id) renderDetail();
            }
          })
          .catch(() => {});
      });
    }

    function getItemStats(item) {
      const counts = [...item.baseStars]; // [5★, 4★, 3★, 2★, 1★]
      const myStar = store.userRatings[item.id] || 0;
      if (myStar >= 1 && myStar <= 5) {
        counts[5 - myStar] += 1;
      }
      const total = counts.reduce((acc, v) => acc + v, 0) || 1;
      const weighted = counts[0] * 10 + counts[1] * 8 + counts[2] * 6 + counts[3] * 4 + counts[4] * 2;
      const scoreNum = weighted / total;
      const scoreStr = scoreNum.toFixed(1);
      const pcts = counts.map((c) => Math.round((c / total) * 100));

      const extraComments = store.userComments[item.id] || [];
      const allComments = [
        ...extraComments.map((c) => ({ ...c, isUser: true })),
        ...item.baseComments.map((c) => ({ ...c, isUser: false }))
      ].map((c) => ({
        ...c,
        lit: Boolean(store.litComments[c.id]),
        displayLights: (c.lights || 0) + (store.litComments[c.id] ? 1 : 0)
      }));

      const totalLights = allComments.reduce((sum, c) => sum + c.displayLights, 0);

      return {
        counts,
        total,
        scoreNum,
        scoreStr,
        pcts,
        myStar,
        allComments,
        commentCount: allComments.length,
        totalLights
      };
    }

    function getFilteredList() {
      const kw = ui.search.trim().toLowerCase();
      let list = resolvedItems.filter((item) => {
        if (ui.filter !== "all" && item.type !== ui.filter) return false;
        if (!kw) return true;
        return (
          item.name.toLowerCase().includes(kw) ||
          item.room.includes(kw) ||
          item.tagline.toLowerCase().includes(kw)
        );
      });

      const enriched = list.map((item, idx) => ({ item, idx, stats: getItemStats(item) }));
      if (ui.sort === "score") {
        enriched.sort((a, b) => b.stats.scoreNum - a.stats.scoreNum || b.stats.total - a.stats.total);
      } else if (ui.sort === "hot") {
        enriched.sort((a, b) => b.stats.totalLights - a.stats.totalLights || b.stats.commentCount - a.stats.commentCount);
      } else {
        enriched.sort((a, b) => a.idx - b.idx);
      }
      return enriched;
    }

    function renderSidebarList() {
      const listEl = document.getElementById("hupu-list");
      const countEl = document.getElementById("hupu-total-count");
      if (!listEl) return;

      const meta = BOARD_META[ui.filter] || BOARD_META.player;
      const list = getFilteredList();
      if (countEl) countEl.textContent = `${list.length} ${meta.unit}`;

      if (!list.length) {
        listEl.innerHTML = `<div class="roster-empty">${meta.emptyText}</div>`;
        return;
      }

      if (!list.some((entry) => entry.item.id === ui.selectedId)) {
        const remembered = ui.lastSelected[ui.filter];
        ui.selectedId = list.some((entry) => entry.item.id === remembered)
          ? remembered
          : list[0].item.id;
      }
      ui.lastSelected[ui.filter] = ui.selectedId;

      listEl.innerHTML = "";
      list.forEach(({ item, stats }, rankIdx) => {
        const active = item.id === ui.selectedId;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `hupu-row interactive${active ? " active" : ""}`;
        btn.setAttribute("role", "option");
        btn.setAttribute("aria-selected", String(active));

        const rankNum = String(rankIdx + 1).padStart(2, "0");
        const mediaHtml = item.avatar
          ? `<span class="row-avatar"><img src="${escapeHtml(item.avatar)}" alt="${escapeHtml(item.name)}" loading="lazy" referrerpolicy="no-referrer" /></span>`
          : `<span class="hupu-row-seal">${escapeHtml(item.seal)}</span>`;

        btn.innerHTML = `
          <span class="hupu-rank${rankIdx < 3 ? " top" : ""}">${rankNum}</span>
          ${mediaHtml}
          <span class="hupu-row-name">${escapeHtml(item.name)}</span>
          <span class="hupu-row-scorebox">
            <span class="hupu-row-score${stats.scoreNum >= 9.4 ? " god" : ""}">${stats.scoreStr}</span>
            <span class="hupu-row-votes">${formatVotes(stats.total)}${stats.myStar ? " · 已评" : ""}</span>
          </span>
        `;

        btn.addEventListener("click", () => {
          ui.selectedId = item.id;
          ui.lastSelected[ui.filter] = item.id;
          ui.hoverStars = 0;
          renderSidebarList();
          renderDetail();
          playNote(329.63 + (rankIdx % 5) * 32, 0.16, 0.032);
        });

        listEl.appendChild(btn);
      });
    }

    function renderStarPicker(myStar) {
      const picker = document.getElementById("hupu-star-picker");
      const verdict = document.getElementById("hupu-rate-verdict");
      if (!picker || !verdict) return;

      const shown = ui.hoverStars || myStar;
      picker.innerHTML = "";

      for (let s = 1; s <= 5; s++) {
        const btn = document.createElement("button");
        btn.type = "button";
        const isLit = s <= shown;
        const isHot = shown === 5 && isLit;
        btn.className = `hupu-star-btn interactive${isLit ? " lit" : ""}${isHot ? " hot" : ""}`;
        btn.setAttribute("aria-label", `打 ${s * 2} 分`);
        btn.innerHTML = `
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M12 2.4l2.86 5.8 6.4.93-4.63 4.52 1.09 6.37L12 17l-5.72 3.02 1.09-6.37L2.74 9.13l6.4-.93L12 2.4z" fill="currentColor" />
          </svg>
        `;

        btn.addEventListener("mouseenter", () => {
          ui.hoverStars = s;
          renderStarPicker(myStar);
        });

        btn.addEventListener("click", () => {
          const item = resolvedItems.find((x) => x.id === ui.selectedId);
          if (!item) return;
          store.userRatings[item.id] = s;
          saveStore(store);
          ui.hoverStars = 0;
          ui.bumpNext = true;
          renderSidebarList();
          renderDetail();
          if (s === 5) playChord([0, 2, 4]);
          else playNote(261.63 + s * 42, 0.2, 0.04);
          if (showToast) showToast(`已为「${item.name}」打出 ${s * 2}.0 分！`);
        });

        picker.appendChild(btn);
      }

      picker.onmouseleave = () => {
        if (ui.hoverStars !== 0) {
          ui.hoverStars = 0;
          renderStarPicker(myStar);
        }
      };

      if (ui.hoverStars) {
        verdict.textContent = STAR_VERDICTS[ui.hoverStars];
      } else if (myStar) {
        verdict.textContent = `你已打出 ${myStar * 2}.0 分 · ${STAR_VERDICTS[myStar].split(" · ")[1]}`;
      } else {
        verdict.textContent = "轻点星芒给出你的虎扑评分";
      }
    }

    function renderComments(item, stats) {
      const countEl = document.getElementById("hupu-comments-count");
      const listEl = document.getElementById("hupu-comments-list");
      if (!listEl) return;

      const sorted = stats.allComments.slice();
      if (ui.commentSort === "lights") {
        sorted.sort((a, b) => b.displayLights - a.displayLights);
      } else {
        sorted.sort((a, b) => Number(b.isUser) - Number(a.isUser) || (b.createdAt || 0) - (a.createdAt || 0));
      }

      if (countEl) countEl.textContent = `${sorted.length} 条`;

      if (!sorted.length) {
        listEl.innerHTML = `<div class="roster-empty">暂无评语，快来抢占首条神评</div>`;
        return;
      }

      listEl.innerHTML = "";
      sorted.forEach((c, idx) => {
        const isHot = idx < 2 && c.displayLights >= 120;
        const card = document.createElement("article");
        card.className = `hupu-comment-card${isHot ? " top-lit" : ""}`;

        card.innerHTML = `
          <div class="hupu-comment-top">
            <div class="hupu-comment-author-wrap">
              <span class="hupu-comment-author">${escapeHtml(c.author)}</span>
              <span class="hupu-comment-stars" aria-label="${c.stars}星">${starGlyphs(c.stars)}</span>
              <span class="hupu-comment-score-num">${c.stars * 2}分</span>
              ${isHot ? `<span class="hupu-hot-stamp">热评</span>` : ""}
            </div>
            <span class="hupu-comment-time">${escapeHtml(c.time || "刚刚")}</span>
          </div>
          <p class="hupu-comment-body">${escapeHtml(c.text)}</p>
          <div class="hupu-comment-foot">
            <button type="button" class="hupu-light-btn interactive${c.lit ? " lit" : ""}" data-cid="${escapeHtml(c.id)}">
              <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
                <path d="M8 1.5a4.5 4.5 0 0 0-2.6 8.17c.42.31.6.78.6 1.33h4c0-.55.18-1.02.6-1.33A4.5 4.5 0 0 0 8 1.5ZM6.2 12.2h3.6v1.1H6.2v-1.1Zm.8 1.8h2v.8H7V14Z" fill="currentColor" />
              </svg>
              <span>${c.lit ? "已点亮" : "亮了"}</span>
              <span class="hupu-light-num">(${c.displayLights})</span>
            </button>
            ${c.isUser ? `<button type="button" class="hupu-sort-btn interactive" data-del="${escapeHtml(c.id)}">撤回</button>` : ""}
          </div>
        `;

        const lightBtn = card.querySelector("[data-cid]");
        if (lightBtn) {
          lightBtn.addEventListener("click", () => {
            if (store.litComments[c.id]) {
              delete store.litComments[c.id];
              playNote(293.66, 0.12, 0.024);
            } else {
              store.litComments[c.id] = true;
              playNote(523.25, 0.18, 0.038);
            }
            saveStore(store);
            renderSidebarList();
            renderDetail();
          });
        }

        const delBtn = card.querySelector("[data-del]");
        if (delBtn) {
          delBtn.addEventListener("click", () => {
            const list = store.userComments[item.id] || [];
            store.userComments[item.id] = list.filter((x) => x.id !== c.id);
            delete store.litComments[c.id];
            saveStore(store);
            renderSidebarList();
            renderDetail();
            if (showToast) showToast("已撤回该条评语");
          });
        }

        listEl.appendChild(card);
      });
    }

    function renderDetail() {
      const heroEl = document.getElementById("hupu-hero");
      if (!heroEl) return;
      const item = resolvedItems.find((x) => x.id === ui.selectedId) || resolvedItems[0];
      if (!item) return;

      const stats = getItemStats(item);
      const starSummary = starGlyphs(Math.round(stats.scoreNum / 2));

      const mediaHtml = item.avatar
        ? `<div class="hupu-hero-avatar"><img src="${escapeHtml(item.avatar)}" alt="${escapeHtml(item.name)}" referrerpolicy="no-referrer" /></div>`
        : `<div class="hupu-hero-seal">${escapeHtml(item.seal)}</div>`;

      const actionBtns = [];
      if (item.agentId) {
        actionBtns.push(`<button type="button" id="hupu-open-roster" class="hupu-inline-action interactive">查看披挂档案</button>`);
      }
      if (item.room) {
        actionBtns.push(`<a class="hupu-inline-action interactive" href="https://www.douyu.com/${escapeHtml(item.room)}" target="_blank" rel="noopener">直达斗鱼 ${escapeHtml(item.room)} ↗</a>`);
      }
      const actionLinksHtml = actionBtns.length
        ? `<div class="hupu-hero-actions">${actionBtns.join("")}</div>`
        : "";

      const distRows = [5, 4, 3, 2, 1]
        .map((star, idx) => {
          const pct = stats.pcts[idx];
          return `
            <div class="hupu-dist-row${star === 5 ? " star5" : ""}">
              <span class="hupu-dist-label">${star}星</span>
              <div class="hupu-dist-track"><div class="hupu-dist-fill" style="width:${pct}%"></div></div>
              <span class="hupu-dist-pct">${pct}%</span>
            </div>
          `;
        })
        .join("");

      heroEl.innerHTML = `
        <div class="hupu-hero-left">
          ${mediaHtml}
          <div class="hupu-hero-info">
            <div class="hupu-hero-name-row">
              <h3 class="hupu-hero-name">${escapeHtml(item.name)}</h3>
              <span class="hupu-hero-meta">${escapeHtml(item.meta)}</span>
            </div>
            <p class="hupu-hero-tagline">${escapeHtml(item.tagline)}</p>
            ${actionLinksHtml}
          </div>
        </div>
        <div class="hupu-scoreboard">
          <div class="hupu-big-col">
            <div class="hupu-big-score-line">
              <span id="hupu-big-score" class="hupu-big-score">${stats.scoreStr}</span>
              <span class="hupu-big-unit">分</span>
            </div>
            <div class="hupu-big-stars" aria-hidden="true">${starSummary}</div>
            <div class="hupu-big-votes">${stats.total.toLocaleString()} 人评分</div>
          </div>
          <div class="hupu-dist">${distRows}</div>
        </div>
      `;

      if (ui.bumpNext) {
        ui.bumpNext = false;
        const scoreNode = document.getElementById("hupu-big-score");
        if (scoreNode) {
          scoreNode.classList.add("bump");
          setTimeout(() => scoreNode.classList.remove("bump"), 280);
        }
      }

      const rosterBtn = document.getElementById("hupu-open-roster");
      if (rosterBtn && item.agentId) {
        rosterBtn.addEventListener("click", () => openAgent(item.agentId));
      }

      renderStarPicker(stats.myStar);
      renderComments(item, stats);
    }

    const arena =
      typeof window.createChachaoArena === "function"
        ? window.createChachaoArena(
            api,
            resolvedItems.filter((item) => item.type === "player")
          )
        : null;

    function renderSquadUI() {
      const badgeEl = document.getElementById("squad-badge");
      const linksEl = document.getElementById("squad-links");

      if (badgeEl) badgeEl.textContent = data.badge;
      syncBoardHeader();
      if (linksEl) {
        linksEl.innerHTML = data.links
          .map((l) => `<a class="link-subtle interactive" href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.label)} ↗</a>`)
          .join("");
      }

      renderSidebarList();
      renderDetail();
      if (arena && arena.onShow) arena.onShow();
    }

    function init() {
      const searchEl = document.getElementById("hupu-search");
      if (searchEl) {
        searchEl.addEventListener("input", (e) => {
          ui.search = e.target.value;
          renderSidebarList();
          renderDetail();
        });
      }

      document.querySelectorAll(".hupu-filter-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".hupu-filter-btn").forEach((b) => {
            b.classList.remove("active");
            b.setAttribute("aria-selected", "false");
          });
          btn.classList.add("active");
          btn.setAttribute("aria-selected", "true");
          ui.filter = btn.dataset.filter === "moment" ? "moment" : "player";
          ui.hoverStars = 0;
          syncBoardHeader();
          renderSidebarList();
          renderDetail();
          playNote(392.0, 0.14, 0.03);
        });
      });

      document.querySelectorAll(".hupu-sort-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".hupu-sort-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          ui.sort = btn.dataset.sort || "score";
          renderSidebarList();
          playNote(329.63, 0.14, 0.03);
        });
      });

      document.querySelectorAll(".hupu-csort-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".hupu-csort-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          ui.commentSort = btn.dataset.csort || "lights";
          renderDetail();
          playNote(329.63, 0.14, 0.03);
        });
      });

      const nickInput = document.getElementById("hupu-nick-input");
      if (nickInput && store.lastNick) {
        nickInput.value = store.lastNick;
      }

      const form = document.getElementById("hupu-comment-form");
      if (form) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const item = resolvedItems.find((x) => x.id === ui.selectedId);
          if (!item) return;
          const textInput = document.getElementById("hupu-text-input");
          const text = textInput ? textInput.value.trim() : "";
          if (!text) {
            if (showToast) showToast("先写一句虎扑锐评再发表吧");
            return;
          }
          const nick = (nickInput && nickInput.value.trim()) || "CSTG水友";
          store.lastNick = nick;

          // 如果尚未打分，默认给 5 星（10 分）
          let stars = store.userRatings[item.id] || 0;
          if (!stars) {
            stars = 5;
            store.userRatings[item.id] = 5;
          }

          const now = new Date();
          const timeStr = `${String(now.getMonth() + 1).padStart(2, "0")}.${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
          const newComment = {
            id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            author: nick,
            stars,
            text,
            lights: 1,
            time: timeStr,
            createdAt: Date.now()
          };

          if (!store.userComments[item.id]) store.userComments[item.id] = [];
          store.userComments[item.id].unshift(newComment);
          saveStore(store);

          if (textInput) textInput.value = "";
          ui.bumpNext = true;
          renderSidebarList();
          renderDetail();
          playChord([0, 2, 4]);
          if (showToast) showToast(`已为「${item.name}」发表神评（${stars * 2}.0 分）`);
        });
      }

      hydrateMissingAvatars();
      if (arena && arena.init) arena.init();
    }

    return {
      init,
      renderSquadUI,
      resizeSquadCanvas() {},
      resetSceneState() {},
      updateSquadHUDTop() {}
    };
  };
})();
