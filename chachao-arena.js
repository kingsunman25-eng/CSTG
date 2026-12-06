// CSTG 团播篇 · 茶超四人制战术沙盘（1前锋·1中场·1后卫·1门将 + 1替补） & 玄墨八卦惩罚签筒
(() => {
  const TACTICS_STORAGE_KEY = "cstg_chachao_tactics_v1";
  const WHEEL_STORAGE_KEY = "cstg_chachao_wheel_v2";
  const DANMAKU_STORAGE_KEY = "cstg_danmaku_v4";

  const SLOTS = [
    { key: "FW", label: "前锋", short: "锋", roleHint: "锋芒破阵", onField: true, px: 0.5, py: 0.16 },
    { key: "MF", label: "中场", short: "中", roleHint: "攻防枢纽", onField: true, px: 0.5, py: 0.41 },
    { key: "DF", label: "后卫", short: "卫", roleHint: "铁闸护门", onField: true, px: 0.5, py: 0.66 },
    { key: "GK", label: "门将", short: "门", roleHint: "一夫当关", onField: true, px: 0.5, py: 0.87 },
    { key: "SUB", label: "替补", short: "替", roleHint: "场边奇兵", onField: false, px: 0.84, py: 0.84 }
  ];

  const TACTIC_STYLES = {
    bus: {
      id: "bus",
      name: "寅式摆大巴",
      seal: "阵",
      desc: "己方半场三人铁桶阵",
      coachLead: "寅教练拍案：好家伙！己方半场直接站三个人死守禁区，能拖进点球绝不浪攻，一碗水端平的铁血大巴！",
      positions: {
        FW: { px: 0.5, py: 0.56 },
        MF: { px: 0.25, py: 0.69 },
        DF: { px: 0.75, py: 0.69 },
        GK: { px: 0.5, py: 0.88 }
      }
    },
    blitz: {
      id: "blitz",
      name: "疯狗逼抢流",
      seal: "疾",
      desc: "前场三人高位压迫",
      coachLead: "寅教练开麦：别站着看球！前场三个人直接压上去疯狗逼抢，体能拉满，把对面后场抢到心态炸裂！",
      positions: {
        FW: { px: 0.5, py: 0.16 },
        MF: { px: 0.25, py: 0.3 },
        DF: { px: 0.75, py: 0.3 },
        GK: { px: 0.5, py: 0.87 }
      }
    },
    counter: {
      id: "counter",
      name: "读秒绝杀阵",
      seal: "绝",
      desc: "纵贯中轴一剑封喉",
      coachLead: "茶叔搓手：纵贯中轴拉满层次，前半段稳住心态别慌，留足后手等最后十秒，直接复刻读秒绝杀名场面！",
      positions: {
        FW: { px: 0.5, py: 0.16 },
        MF: { px: 0.5, py: 0.41 },
        DF: { px: 0.5, py: 0.66 },
        GK: { px: 0.5, py: 0.87 }
      }
    }
  };

  function clonePositions(posMap) {
    const out = {};
    ["FW", "MF", "DF", "GK"].forEach((k) => {
      const p = posMap && posMap[k] ? posMap[k] : { px: 0.5, py: 0.5 };
      out[k] = {
        px: Math.max(0.11, Math.min(0.89, Number(p.px) || 0.5)),
        py: Math.max(0.1, Math.min(0.9, Number(p.py) || 0.5))
      };
    });
    return out;
  }

  const PLAYER_QUIPS = {
    meiya: { FW: "美伢顶在锋线，读秒绝杀剧本已提前写好！", any: "美伢自带绝杀气场，关键球腿不软。" },
    feifei: { any: "菲菲在阵中，压哨双火箭级逆转玄学直接拉满！" },
    lili: { any: "李李全勤状态在线，跑位积极镜头感十足。" },
    keke: { DF: "可可坐镇后卫线，55588 定海神针稳如泰山。", GK: "可可把守最后一道关，失误率低得让教练放心。", any: "可可一上场，整条中轴线节奏立稳。" },
    xiaoting: { FW: "小婷快跑突前，边路疾风一脚油门甩开防线！", MF: "小婷中场满场飞奔，回追补位一步不落。", any: "小婷这速度，打反击就是天然优势。" },
    hebaodan: { GK: "荷包蛋守门自带折射欧气，立柱和横梁都是自己人！", SUB: "荷包蛋坐替补席当锦鲤奇兵，一换上就改运。", any: "荷包蛋登场自带好运 buff。" },
    pingguo: { any: "苹果连鲱鱼罐头都能淡定咽下，场上对抗绝不怵！" },
    wangduidui: { DF: "王怼怼硬核防守，贴身对抗寸土不让！", any: "王怼怼直率敢拼，气势先赢一半。" },
    yuchujiu: { MF: "余初九中场扫荡，跑动覆盖直接拉满。", any: "9997 首发猛将，拼抢衔接极顺。" },
    sumojiang: { MF: "苏袜酱灵动调度，关键停球能让 OB 间当场夸出口。", any: "苏袜酱脚下灵巧，小范围配合很丝滑。" },
    yuxiang: { any: "余想体能充沛满场飞奔，镜头切过去永远在冲刺。" },
    xiaoyu: { any: "小雨灵动造梗，踢着踢着就能踢出下饭名场面。" },
    dudu: { any: "嘟嘟大王吖活力在线，攻防衔接很有冲劲。" },
    xuetaoer: { any: "雪桃儿J越打越放得开，奇兵属性拉满。" }
  };

  const DEFAULT_WHEEL_ITEMS = [
    { id: "w_surstromming", title: "罚吃鲱鱼罐头", seal: "臭", quote: "开罐全员捂鼻，输队必须实打实吃下一口", enabled: true, custom: false },
    { id: "w_bluecheese", title: "罚吃蓝纹奶酪", seal: "酪", quote: "红队经典味觉暴击，细品一口看能不能吃出奶香味", enabled: true, custom: false },
    { id: "w_bitterdrink", title: "罚喝苦瓜汁 / 豆汁", seal: "苦", quote: "满杯一口干不许皱眉，喝完对着镜头笑三秒", enabled: true, custom: false },
    { id: "w_lemon", title: "罚生啃整片柠檬", seal: "酸", quote: "连皮带肉啃下去，强忍酸爽保持五秒表情管理", enabled: true, custom: false },
    { id: "w_wasabi", title: "罚吃厚涂芥末饼干", seal: "辣", quote: "绿芥末铺满一口闷，当场直冲天灵盖", enabled: true, custom: false },
    { id: "w_tent", title: "球场搭帐篷露营", seal: "营", quote: "输队今晚绿茵搭帐篷，沉浸式荒野集训", enabled: true, custom: false },
    { id: "w_shuttlerun", title: "罚跑折返跑十组", seal: "跑", quote: "绿茵体能加练，跑完十组才准休息喝水", enabled: true, custom: false },
    { id: "w_squat", title: "全队深蹲三十个", seal: "蹲", quote: "镜头前同步深蹲大声报数，一个不许偷懒", enabled: true, custom: false },
    { id: "w_juggle", title: "留堂加训颠球百次", seal: "训", quote: "基本功不过关直接加练，累计颠满一百下才下班", enabled: true, custom: false },
    { id: "w_sticker", title: "脑门贴惩罚条出镜", seal: "贴", quote: "额头贴满惩罚标签，下一整场直播都不许撕", enabled: true, custom: false }
  ];

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadJson(key, fallback) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || "null");
      if (raw && typeof raw === "object") return raw;
    } catch (_) {}
    return fallback;
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {}
  }

  window.createChachaoArena = function createChachaoArena(api, resolvedPlayers) {
    const { playNote, playChord, showToast } = api;
    const players = Array.isArray(resolvedPlayers) ? resolvedPlayers : [];
    const playerMap = new Map(players.map((p) => [p.id, p]));

    // ===== 0. 模式切换状态（评分双榜 / 战术沙盘 / 惩罚签筒） =====
    let currentMode = "rating";

    function switchSquadMode(mode, silent) {
      const next = mode === "tactics" || mode === "wheel" ? mode : "rating";
      currentMode = next;
      document.querySelectorAll(".squad-mode-btn").forEach((btn) => {
        const active = btn.dataset.squadMode === next;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      const panes = {
        rating: document.getElementById("squad-pane-rating"),
        tactics: document.getElementById("squad-pane-tactics"),
        wheel: document.getElementById("squad-pane-wheel")
      };
      Object.entries(panes).forEach(([k, el]) => {
        if (el) el.classList.toggle("hidden", k !== next);
      });
      if (next === "tactics") {
        renderTacticsAll();
      } else if (next === "wheel") {
        resizeAndDrawWheel();
      }
      if (!silent && playNote) playNote(next === "tactics" ? 392.0 : next === "wheel" ? 440.0 : 329.63, 0.16, 0.032);
    }

    // ===== 1. 四人制战术沙盘（1前锋·1中场·1后卫·1门将 + 1替补） =====
    const savedTactics = loadJson(TACTICS_STORAGE_KEY, null);
    const initTacticKey = savedTactics && TACTIC_STYLES[savedTactics.tactic] ? savedTactics.tactic : "bus";
    const tacticsState = {
      lineup: {
        FW: savedTactics && savedTactics.lineup && playerMap.has(savedTactics.lineup.FW) ? savedTactics.lineup.FW : "",
        MF: savedTactics && savedTactics.lineup && playerMap.has(savedTactics.lineup.MF) ? savedTactics.lineup.MF : "",
        DF: savedTactics && savedTactics.lineup && playerMap.has(savedTactics.lineup.DF) ? savedTactics.lineup.DF : "",
        GK: savedTactics && savedTactics.lineup && playerMap.has(savedTactics.lineup.GK) ? savedTactics.lineup.GK : "",
        SUB: savedTactics && savedTactics.lineup && playerMap.has(savedTactics.lineup.SUB) ? savedTactics.lineup.SUB : ""
      },
      tactic: initTacticKey,
      positions:
        savedTactics && savedTactics.positions && savedTactics.positions.FW
          ? clonePositions(savedTactics.positions)
          : clonePositions(TACTIC_STYLES[initTacticKey].positions),
      activeSlot: "FW",
      search: ""
    };

    function persistTactics() {
      saveJson(TACTICS_STORAGE_KEY, {
        lineup: tacticsState.lineup,
        tactic: tacticsState.tactic,
        positions: tacticsState.positions
      });
    }

    function updateFormationLinksSvg() {
      const svgLinks = document.getElementById("tactics-formation-links");
      if (!svgLinks) return;
      const pos = tacticsState.positions;
      const toPt = (k) => ({ x: pos[k].px * 420, y: pos[k].py * 520 });
      const fw = toPt("FW"), mf = toPt("MF"), df = toPt("DF"), gk = toPt("GK");
      const pairs =
        tacticsState.tactic === "counter"
          ? [[fw, mf], [mf, df], [df, gk]]
          : [[fw, mf], [fw, df], [mf, df], [mf, gk], [df, gk]];
      svgLinks.innerHTML = pairs
        .map(
          ([a, b]) =>
            `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="rgba(235,226,204,0.24)" stroke-width="1.3" stroke-dasharray="5 6" />`
        )
        .join("");
    }

    function getPlayerSlot(playerId) {
      for (const s of SLOTS) {
        if (tacticsState.lineup[s.key] === playerId) return s;
      }
      return null;
    }

    function getNextEmptySlot(afterKey) {
      const order = SLOTS.map((s) => s.key);
      const startIdx = Math.max(0, order.indexOf(afterKey));
      for (let i = 1; i <= order.length; i++) {
        const key = order[(startIdx + i) % order.length];
        if (!tacticsState.lineup[key]) return key;
      }
      return afterKey;
    }

    function buildCoachReview() {
      const style = TACTIC_STYLES[tacticsState.tactic] || TACTIC_STYLES.bus;
      const filled = SLOTS.filter((s) => Boolean(tacticsState.lineup[s.key]));
      if (filled.length === 0) {
        return {
          badge: "待点将 · 0 / 5",
          text: "寅教练端起茶杯：左侧 24 位茶超队员任君调遣，先点前锋、中场、后卫、门将与替补，排好四人制阵型我再给你逐帧点评！"
        };
      }

      const remarks = [style.coachLead];
      const highlightLines = [];
      SLOTS.forEach((s) => {
        const pid = tacticsState.lineup[s.key];
        if (!pid) return;
        const quip = PLAYER_QUIPS[pid];
        if (quip) {
          const line = quip[s.key] || quip.any;
          if (line && highlightLines.length < 2) highlightLines.push(line);
        }
      });

      if (highlightLines.length) {
        remarks.push(highlightLines.join(" "));
      } else {
        const names = filled.map((s) => `${s.label}${playerMap.get(tacticsState.lineup[s.key]).name}`).join("、");
        remarks.push(`目前已披挂：${names}，中轴层次初具雏形。`);
      }

      if (filled.length < 5) {
        const missing = SLOTS.filter((s) => !tacticsState.lineup[s.key]).map((s) => s.label).join("、");
        remarks.push(`还缺【${missing}】，补齐 4 首发 + 1 替补即可满编出征！`);
      } else {
        const fw = playerMap.get(tacticsState.lineup.FW);
        const gk = playerMap.get(tacticsState.lineup.GK);
        const sub = playerMap.get(tacticsState.lineup.SUB);
        remarks.push(`满编成阵！「${fw.name}」冲锋、「${gk.name}」把关、场边「${sub.name}」随时奇兵轮换，这把茶超直接稳了！`);
      }

      return {
        badge: filled.length === 5 ? "满编出征 · 5 / 5" : `已布阵 · ${filled.length} / 5`,
        text: remarks.join(" ")
      };
    }

    function renderTacticsRoster() {
      const listEl = document.getElementById("tactics-roster-list");
      const countEl = document.getElementById("tactics-filled-count");
      if (!listEl) return;

      const filledCount = SLOTS.filter((s) => Boolean(tacticsState.lineup[s.key])).length;
      if (countEl) countEl.textContent = `已布阵 ${filledCount} / 5`;

      const kw = tacticsState.search.trim().toLowerCase();
      const filtered = players.filter((p) => {
        if (!kw) return true;
        return p.name.toLowerCase().includes(kw) || String(p.room || "").includes(kw);
      });

      if (!filtered.length) {
        listEl.innerHTML = `<div class="roster-empty">未寻得匹配的参赛队员</div>`;
        return;
      }

      listEl.innerHTML = "";
      filtered.forEach((p) => {
        const assignedSlot = getPlayerSlot(p.id);
        const card = document.createElement("button");
        card.type = "button";
        card.className = `tactics-pick-card interactive${assignedSlot ? " deployed" : ""}`;
        const mediaHtml = p.avatar
          ? `<span class="tactics-pick-avatar"><img src="${escapeHtml(p.avatar)}" alt="${escapeHtml(p.name)}" loading="lazy" referrerpolicy="no-referrer" /></span>`
          : `<span class="tactics-pick-seal">${escapeHtml(p.seal)}</span>`;

        card.innerHTML = `
          ${mediaHtml}
          <span class="tactics-pick-info">
            <span class="tactics-pick-name">${escapeHtml(p.name)}</span>
            <span class="tactics-pick-room">${escapeHtml(p.room || "茶超")}</span>
          </span>
          ${assignedSlot ? `<span class="tactics-pos-tag">${escapeHtml(assignedSlot.label)}</span>` : `<span class="tactics-pick-plus">+</span>`}
        `;

        card.addEventListener("click", () => {
          if (assignedSlot) {
            tacticsState.lineup[assignedSlot.key] = "";
            tacticsState.activeSlot = assignedSlot.key;
            persistTactics();
            renderTacticsAll();
            if (playNote) playNote(293.66, 0.12, 0.028);
            return;
          }
          const targetKey = tacticsState.activeSlot || "FW";
          tacticsState.lineup[targetKey] = p.id;
          tacticsState.activeSlot = getNextEmptySlot(targetKey);
          persistTactics();
          renderTacticsAll();
          const filledNow = SLOTS.filter((s) => Boolean(tacticsState.lineup[s.key])).length;
          if (filledNow === 5 && playChord) playChord([0, 2, 4]);
          else if (playNote) playNote(392.0 + filledNow * 28, 0.16, 0.032);
        });

        listEl.appendChild(card);
      });
    }

    function renderSlotNode(slot) {
      const pid = tacticsState.lineup[slot.key];
      const p = pid ? playerMap.get(pid) : null;
      const isActive = tacticsState.activeSlot === slot.key;

      const node = document.createElement("div");
      node.className = `tactics-slot-node${slot.onField ? " on-field" : " on-bench"}${isActive ? " active" : ""}${p ? " filled" : ""} interactive`;
      node.dataset.slot = slot.key;
      if (slot.onField) {
        const pos = tacticsState.positions[slot.key] || { px: slot.px, py: slot.py };
        node.style.left = `${pos.px * 100}%`;
        node.style.top = `${pos.py * 100}%`;
      }

      const avatarInner = p
        ? p.avatar
          ? `<img src="${escapeHtml(p.avatar)}" alt="${escapeHtml(p.name)}" draggable="false" referrerpolicy="no-referrer" />`
          : `<span class="tactics-node-seal">${escapeHtml(p.seal)}</span>`
        : `<span class="tactics-node-empty-glyph">${escapeHtml(slot.short)}</span>`;

      node.innerHTML = `
        <div class="tactics-node-ring">
          ${avatarInner}
          ${p ? `<button type="button" class="tactics-node-clear interactive" data-clear-slot="${slot.key}" title="撤下${slot.label}" aria-label="撤下${slot.label}">×</button>` : ""}
        </div>
        <div class="tactics-node-caption">
          <span class="tactics-node-role">${escapeHtml(slot.label)}</span>
          <span class="tactics-node-name">${p ? escapeHtml(p.name) : escapeHtml(slot.roleHint)}</span>
        </div>
      `;

      let suppressClick = false;
      if (slot.onField) {
        node.addEventListener("pointerdown", (e) => {
          if (e.button !== 0 || e.target.closest("[data-clear-slot]")) return;
          const pitch = node.closest(".tactics-pitch");
          if (!pitch) return;
          const rect = pitch.getBoundingClientRect();
          if (!rect.width || !rect.height) return;

          const startX = e.clientX;
          const startY = e.clientY;
          let moved = false;

          try {
            node.setPointerCapture(e.pointerId);
          } catch (_) {}

          function onMove(ev) {
            if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) < 4) return;
            if (!moved) {
              moved = true;
              suppressClick = true;
              node.classList.add("dragging");
            }
            const nx = Math.max(0.11, Math.min(0.89, (ev.clientX - rect.left) / rect.width));
            const ny = Math.max(0.1, Math.min(0.9, (ev.clientY - rect.top) / rect.height));
            tacticsState.positions[slot.key] = { px: nx, py: ny };
            node.style.left = `${nx * 100}%`;
            node.style.top = `${ny * 100}%`;
            updateFormationLinksSvg();
          }

          function onUp(ev) {
            node.removeEventListener("pointermove", onMove);
            node.removeEventListener("pointerup", onUp);
            node.removeEventListener("pointercancel", onUp);
            try {
              if (node.hasPointerCapture(ev.pointerId)) node.releasePointerCapture(ev.pointerId);
            } catch (_) {}
            node.classList.remove("dragging");
            if (moved) {
              tacticsState.activeSlot = slot.key;
              persistTactics();
              const activeHintEl = document.getElementById("tactics-active-hint");
              if (activeHintEl) {
                activeHintEl.textContent = `当前点将阵位：【${slot.label} · ${slot.roleHint}】`;
              }
              document.querySelectorAll(".tactics-slot-node").forEach((el) => {
                el.classList.toggle("active", el.dataset.slot === slot.key);
              });
              if (playNote) playNote(392.0, 0.09, 0.02);
              setTimeout(() => {
                suppressClick = false;
              }, 0);
            }
          }

          node.addEventListener("pointermove", onMove);
          node.addEventListener("pointerup", onUp);
          node.addEventListener("pointercancel", onUp);
        });
      }

      node.addEventListener("click", (e) => {
        if (suppressClick) return;
        const clearBtn = e.target.closest("[data-clear-slot]");
        if (clearBtn) {
          e.stopPropagation();
          tacticsState.lineup[slot.key] = "";
          tacticsState.activeSlot = slot.key;
          persistTactics();
          renderTacticsAll();
          if (playNote) playNote(261.63, 0.12, 0.025);
          return;
        }
        tacticsState.activeSlot = slot.key;
        renderTacticsPitchAndPanel();
        if (playNote) playNote(349.23, 0.12, 0.026);
      });

      return node;
    }

    function renderTacticsPitchAndPanel() {
      const pitchNodesEl = document.getElementById("tactics-pitch-nodes");
      const benchSlotEl = document.getElementById("tactics-bench-slot");
      const activeHintEl = document.getElementById("tactics-active-hint");
      const coachBadgeEl = document.getElementById("tactics-coach-badge");
      const coachTextEl = document.getElementById("tactics-coach-text");
      const coachSealEl = document.getElementById("tactics-coach-seal");

      const activeSlotObj = SLOTS.find((s) => s.key === tacticsState.activeSlot) || SLOTS[0];
      if (activeHintEl) {
        activeHintEl.textContent = `当前点将阵位：【${activeSlotObj.label} · ${activeSlotObj.roleHint}】`;
      }

      if (pitchNodesEl) {
        pitchNodesEl.innerHTML = "";
        SLOTS.filter((s) => s.onField).forEach((s) => pitchNodesEl.appendChild(renderSlotNode(s)));
      }
      updateFormationLinksSvg();

      if (benchSlotEl) {
        benchSlotEl.innerHTML = "";
        const subSlot = SLOTS.find((s) => !s.onField);
        if (subSlot) benchSlotEl.appendChild(renderSlotNode(subSlot));
      }

      document.querySelectorAll(".tactics-style-btn").forEach((btn) => {
        const active = btn.dataset.tactic === tacticsState.tactic;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      const review = buildCoachReview();
      const styleObj = TACTIC_STYLES[tacticsState.tactic] || TACTIC_STYLES.bus;
      if (coachBadgeEl) coachBadgeEl.textContent = review.badge;
      if (coachTextEl) coachTextEl.textContent = review.text;
      if (coachSealEl) coachSealEl.textContent = styleObj.seal;
    }

    function renderTacticsAll() {
      renderTacticsRoster();
      renderTacticsPitchAndPanel();
    }

    function loadImageSafe(src) {
      return new Promise((resolve) => {
        if (!src) return resolve(null);
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });
    }

    async function exportTacticsCard() {
      const styleObj = TACTIC_STYLES[tacticsState.tactic] || TACTIC_STYLES.bus;
      const review = buildCoachReview();

      async function drawBoard(allowImages) {
        const W = 1200, H = 760;
        const canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext("2d");

        // 玄墨底纹
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, "#0b0a08");
        bg.addColorStop(0.55, "#14110d");
        bg.addColorStop(1, "#090806");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // 金线外框
        ctx.strokeStyle = "rgba(191, 160, 101, 0.42)";
        ctx.lineWidth = 2;
        ctx.strokeRect(22, 22, W - 44, H - 44);
        ctx.strokeStyle = "rgba(191, 160, 101, 0.16)";
        ctx.lineWidth = 1;
        ctx.strokeRect(30, 30, W - 60, H - 60);

        // 标题区
        ctx.fillStyle = "#bfa065";
        ctx.font = "600 15px 'Cinzel', 'Noto Serif SC', serif";
        ctx.fillText("CSTG · CHACHAO 4-A-SIDE TACTICAL SCROLL", 56, 70);
        ctx.fillStyle = "#f2e6cf";
        ctx.font = "700 36px 'Noto Serif SC', serif";
        ctx.fillText(`茶超四人制战术阵型 · ${styleObj.name}`, 56, 114);

        // 左侧玄墨绿茵球场
        const fx = 58, fy = 148, fw = 520, fh = 556;
        const pitchGrad = ctx.createLinearGradient(fx, fy, fx, fy + fh);
        pitchGrad.addColorStop(0, "#102119");
        pitchGrad.addColorStop(0.5, "#142a1f");
        pitchGrad.addColorStop(1, "#0d1b14");
        ctx.fillStyle = pitchGrad;
        ctx.fillRect(fx, fy, fw, fh);

        ctx.strokeStyle = "rgba(191, 160, 101, 0.55)";
        ctx.lineWidth = 2;
        ctx.strokeRect(fx + 18, fy + 18, fw - 36, fh - 36);
        // 中线与中圈
        ctx.beginPath();
        ctx.moveTo(fx + 18, fy + fh / 2);
        ctx.lineTo(fx + fw - 18, fy + fh / 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(fx + fw / 2, fy + fh / 2, 58, 0, Math.PI * 2);
        ctx.stroke();
        // 上下禁区
        ctx.strokeRect(fx + fw / 2 - 110, fy + 18, 220, 76);
        ctx.strokeRect(fx + fw / 2 - 110, fy + fh - 94, 220, 76);

        // 阵型连接金线（按当前实际拖动/布阵坐标实时连线）
        const pOf = (k) => {
          const pt = tacticsState.positions[k] || { px: 0.5, py: 0.5 };
          return { x: fx + fw * pt.px, y: fy + fh * pt.py };
        };
        const ptFW = pOf("FW"), ptMF = pOf("MF"), ptDF = pOf("DF"), ptGK = pOf("GK");
        const linkPairs =
          tacticsState.tactic === "counter"
            ? [[ptFW, ptMF], [ptMF, ptDF], [ptDF, ptGK]]
            : [[ptFW, ptMF], [ptFW, ptDF], [ptMF, ptDF], [ptMF, ptGK], [ptDF, ptGK]];
        ctx.strokeStyle = "rgba(235, 226, 204, 0.28)";
        ctx.setLineDash([6, 6]);
        linkPairs.forEach(([a, b]) => {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        });
        ctx.setLineDash([]);

        // 绘制 4 位场上队员
        for (const s of SLOTS.filter((x) => x.onField)) {
          const curPos = tacticsState.positions[s.key] || { px: s.px, py: s.py };
          const cx = fx + fw * curPos.px;
          const cy = fy + fh * curPos.py;
          const pid = tacticsState.lineup[s.key];
          const p = pid ? playerMap.get(pid) : null;
          let img = null;
          if (allowImages && p && p.avatar) img = await loadImageSafe(p.avatar);

          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, 40, 0, Math.PI * 2);
          ctx.fillStyle = p ? "#1b1611" : "rgba(16, 14, 11, 0.78)";
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = p ? "#e3c58a" : "rgba(191, 160, 101, 0.45)";
          ctx.stroke();

          if (img) {
            ctx.beginPath();
            ctx.arc(cx, cy, 37, 0, Math.PI * 2);
            ctx.clip();
            const ratio = Math.max(74 / img.width, 74 / img.height);
            const dw = img.width * ratio, dh = img.height * ratio;
            ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
          } else {
            ctx.fillStyle = p ? "#9f271d" : "rgba(191, 160, 101, 0.18)";
            ctx.beginPath();
            ctx.arc(cx, cy, 35, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#f6ead4";
            ctx.font = "700 28px 'Noto Serif SC', serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(p ? p.seal : s.short, cx, cy + 2);
          }
          ctx.restore();

          // 名牌
          ctx.fillStyle = "rgba(11, 10, 8, 0.88)";
          ctx.fillRect(cx - 72, cy + 45, 144, 28);
          ctx.strokeStyle = "rgba(191, 160, 101, 0.5)";
          ctx.lineWidth = 1;
          ctx.strokeRect(cx - 72, cy + 45, 144, 28);
          ctx.fillStyle = "#f3e7d0";
          ctx.font = "700 15px 'Noto Serif SC', serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`${s.label} · ${p ? p.name : "待定"}`, cx, cy + 59);
        }

        // 右侧信息面板（替补 + 战术 + 锐评）
        const rx = 618, rw = 524;
        ctx.fillStyle = "rgba(22, 18, 13, 0.9)";
        ctx.fillRect(rx, fy, rw, 148);
        ctx.strokeStyle = "rgba(191, 160, 101, 0.36)";
        ctx.strokeRect(rx, fy, rw, 148);
        ctx.fillStyle = "#bfa065";
        ctx.font = "700 16px 'Noto Serif SC', serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText("场边奇兵 · 替补席（1 人）", rx + 24, fy + 22);

        const subPlayer = tacticsState.lineup.SUB ? playerMap.get(tacticsState.lineup.SUB) : null;
        ctx.fillStyle = "#f2e6cf";
        ctx.font = "700 28px 'Noto Serif SC', serif";
        ctx.fillText(subPlayer ? `${subPlayer.name}  (DOUYU ${subPlayer.room || "茶超"})` : "暂未指定替补队员", rx + 24, fy + 62);
        ctx.fillStyle = "#bfa065";
        ctx.font = "400 15px 'Noto Serif SC', serif";
        ctx.fillText("赛制：茶超四人制足球（1前锋 · 1中场 · 1后卫 · 1门将 + 1替补）", rx + 24, fy + 106);

        // 战前锐评区
        const cy2 = fy + 174, ch2 = 382;
        ctx.fillStyle = "rgba(22, 18, 13, 0.9)";
        ctx.fillRect(rx, cy2, rw, ch2);
        ctx.strokeStyle = "rgba(191, 160, 101, 0.36)";
        ctx.strokeRect(rx, cy2, rw, ch2);

        // 朱砂战术印章
        ctx.fillStyle = "#9f271d";
        ctx.fillRect(rx + rw - 82, cy2 + 22, 56, 56);
        ctx.strokeStyle = "#f2dfc0";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(rx + rw - 77, cy2 + 27, 46, 46);
        ctx.fillStyle = "#f7ead4";
        ctx.font = "700 28px 'Noto Serif SC', serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(styleObj.seal, rx + rw - 54, cy2 + 51);

        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillStyle = "#e3c58a";
        ctx.font = "700 22px 'Noto Serif SC', serif";
        ctx.fillText(`寅教练 & 茶叔战前锐评`, rx + 24, cy2 + 28);
        ctx.fillStyle = "#9f271d";
        ctx.font = "700 15px 'Noto Serif SC', serif";
        ctx.fillText(`${styleObj.name} · ${review.badge}`, rx + 24, cy2 + 64);

        // 自动换行绘制锐评正文
        ctx.fillStyle = "#ebe2cc";
        ctx.font = "400 19px 'Noto Serif SC', serif";
        const maxLineW = rw - 52;
        let line = "", lineY = cy2 + 108;
        for (const ch of review.text) {
          const test = line + ch;
          if (ctx.measureText(test).width > maxLineW) {
            ctx.fillText(line, rx + 24, lineY);
            line = ch;
            lineY += 32;
          } else {
            line = test;
          }
        }
        if (line) ctx.fillText(line, rx + 24, lineY);

        // 底部署名
        ctx.fillStyle = "rgba(191, 160, 101, 0.65)";
        ctx.font = "500 14px 'Noto Serif SC', serif";
        ctx.fillText("CSTG · 仓鼠特工 · 茶超足球训练营战术板", rx + 24, cy2 + ch2 - 36);

        return canvas;
      }

      try {
        let canvas = await drawBoard(true);
        let url;
        try {
          url = canvas.toDataURL("image/png");
        } catch (_) {
          // file:// 协议下跨域保护回退至纯矢量玄墨印章版，保证 100% 可导出
          canvas = await drawBoard(false);
          url = canvas.toDataURL("image/png");
        }
        const a = document.createElement("a");
        a.href = url;
        a.download = `CSTG_茶超四人制战术阵型_${styleObj.name}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        if (playChord) playChord([0, 2, 4]);
        if (showToast) showToast("已导出高清四人制战术阵型图！");
      } catch (_) {
        if (showToast) showToast("导出失败，请稍后重试");
      }
    }

    // ===== 2. 茶超惩罚签筒 · 玄墨八卦转盘 =====
    const savedWheel = loadJson(WHEEL_STORAGE_KEY, null);
    const wheelState = {
      items:
        savedWheel && Array.isArray(savedWheel.items) && savedWheel.items.length >= 2
          ? savedWheel.items
          : DEFAULT_WHEEL_ITEMS.map((x) => ({ ...x })),
      history: savedWheel && Array.isArray(savedWheel.history) ? savedWheel.history.slice(0, 12) : [],
      angle: 0, // 弧度
      spinning: false,
      lastResult: null
    };

    function persistWheel() {
      saveJson(WHEEL_STORAGE_KEY, { items: wheelState.items, history: wheelState.history.slice(0, 12) });
    }

    function getEnabledWheelItems() {
      return wheelState.items.filter((x) => x.enabled);
    }

    function drawWheelCanvas() {
      const canvas = document.getElementById("punish-wheel-canvas");
      if (!canvas) return;
      const arena = canvas.closest(".wheel-arena");
      const isMobile = window.innerWidth <= 860;
      const maxW = arena && arena.clientWidth > 60 ? arena.clientWidth - 20 : window.innerWidth - 40;
      const maxH = isMobile
        ? Math.min(window.innerWidth - 44, 348)
        : arena && arena.clientHeight > 60
        ? arena.clientHeight - 24
        : 400;
      const size = Math.max(248, Math.min(410, Math.floor(Math.min(maxW || 340, maxH || 340))));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(size * dpr) || canvas.height !== Math.round(size * dpr)) {
        canvas.width = Math.round(size * dpr);
        canvas.height = Math.round(size * dpr);
        canvas.style.width = `${size}px`;
        canvas.style.height = `${size}px`;
      }

      const ctx = canvas.getContext("2d");
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2;
      const outerR = size / 2 - 12;
      const items = getEnabledWheelItems();
      const n = items.length || 1;
      const arc = (Math.PI * 2) / n;

      // 外圈玄墨金环阴影
      ctx.beginPath();
      ctx.arc(cx, cy, outerR + 6, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(8, 7, 5, 0.9)";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(191, 160, 101, 0.52)";
      ctx.stroke();

      const palette = [
        { fill: "#171410", text: "#ebe2cc" },
        { fill: "#231c14", text: "#e6cf9f" },
        { fill: "#461511", text: "#f6e9d2" }
      ];

      // 绘制各扇区（顶部 -Math.PI/2 为指针正上方）
      for (let i = 0; i < n; i++) {
        const start = wheelState.angle + i * arc - Math.PI / 2;
        const end = start + arc;
        const style = palette[i % palette.length];

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, outerR, start, end);
        ctx.closePath();
        ctx.fillStyle = style.fill;
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = "rgba(191, 160, 101, 0.42)";
        ctx.stroke();

        // 扇区文字
        const mid = start + arc / 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(mid);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillStyle = style.text;
        const fontSize = n > 10 ? 11.5 : n > 8 ? 12.5 : 13.5;
        ctx.font = `600 ${fontSize}px 'Noto Serif SC', serif`;
        const label = items[i].title.length > 9 ? `${items[i].title.slice(0, 8)}…` : items[i].title;
        ctx.fillText(label, outerR - 18, 0);
        ctx.restore();
      }

      // 装饰内金圈
      ctx.beginPath();
      ctx.arc(cx, cy, outerR - 4, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(235, 226, 204, 0.35)";
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 46, 0, Math.PI * 2);
      ctx.fillStyle = "#100d0a";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(191, 160, 101, 0.65)";
      ctx.stroke();

      ctx.restore();
    }

    function resizeAndDrawWheel() {
      requestAnimationFrame(() => drawWheelCanvas());
    }

    function renderWheelResult(entry) {
      const sealEl = document.getElementById("wheel-result-seal");
      const titleEl = document.getElementById("wheel-result-title");
      const quoteEl = document.getElementById("wheel-result-quote");
      const sendBtn = document.getElementById("wheel-send-dm-btn");
      if (!titleEl || !quoteEl) return;

      if (!entry) {
        if (sealEl) sealEl.textContent = "签";
        titleEl.textContent = "点击中央「抽」字抽取本轮惩罚";
        quoteEl.textContent = "纯惩罚池已就绪，支持右侧勾选开关或自定义新增惩罚签条";
        if (sendBtn) sendBtn.disabled = true;
        return;
      }

      if (sealEl) sealEl.textContent = entry.seal || "罚";
      titleEl.textContent = entry.title;
      quoteEl.textContent = entry.quote || "水友自定义整活签条 · 愿赌服输！";
      if (sendBtn) sendBtn.disabled = false;
    }

    function renderWheelControls() {
      const poolEl = document.getElementById("wheel-pool-list");
      const countEl = document.getElementById("wheel-enabled-count");
      const histEl = document.getElementById("wheel-history-list");

      const enabledCount = getEnabledWheelItems().length;
      if (countEl) countEl.textContent = `已启用 ${enabledCount} / ${wheelState.items.length}`;

      if (poolEl) {
        poolEl.innerHTML = "";
        wheelState.items.forEach((item) => {
          const row = document.createElement("div");
          row.className = `wheel-pool-row${item.enabled ? " active" : ""}`;
          row.innerHTML = `
            <button type="button" class="wheel-toggle-btn interactive" data-toggle-id="${escapeHtml(item.id)}" aria-pressed="${item.enabled}">
              <span class="wheel-check">${item.enabled ? "✓" : ""}</span>
              <span class="wheel-item-title">${escapeHtml(item.title)}</span>
            </button>
            ${item.custom ? `<button type="button" class="wheel-del-btn interactive" data-del-id="${escapeHtml(item.id)}" title="删除自定义签条">✕</button>` : ""}
          `;

          const toggleBtn = row.querySelector("[data-toggle-id]");
          if (toggleBtn) {
            toggleBtn.addEventListener("click", () => {
              if (wheelState.spinning) return;
              if (item.enabled && getEnabledWheelItems().length <= 2) {
                if (showToast) showToast("转盘至少保留 2 条启用的签条");
                return;
              }
              item.enabled = !item.enabled;
              persistWheel();
              renderWheelControls();
              drawWheelCanvas();
              if (playNote) playNote(item.enabled ? 440 : 293.66, 0.12, 0.025);
            });
          }

          const delBtn = row.querySelector("[data-del-id]");
          if (delBtn) {
            delBtn.addEventListener("click", () => {
              if (wheelState.spinning) return;
              if (item.enabled && getEnabledWheelItems().length <= 2) {
                if (showToast) showToast("转盘至少保留 2 条启用的签条");
                return;
              }
              wheelState.items = wheelState.items.filter((x) => x.id !== item.id);
              persistWheel();
              renderWheelControls();
              drawWheelCanvas();
              if (showToast) showToast(`已移除「${item.title}」`);
            });
          }

          poolEl.appendChild(row);
        });
      }

      if (histEl) {
        if (!wheelState.history.length) {
          histEl.innerHTML = `<div class="wheel-history-empty">尚未抽签 · 来一发看看今晚谁吃鲱鱼罐头</div>`;
        } else {
          histEl.innerHTML = wheelState.history
            .slice(0, 6)
            .map(
              (h) => `
              <div class="wheel-history-item">
                <span class="wheel-hist-time">${escapeHtml(h.time)}</span>
                <span class="wheel-hist-title">${escapeHtml(h.title)}</span>
              </div>
            `
            )
            .join("");
        }
      }
    }

    function spinWheel() {
      if (wheelState.spinning) return;
      const enabled = getEnabledWheelItems();
      if (enabled.length < 2) {
        if (showToast) showToast("请至少启用 2 个惩罚签条");
        return;
      }

      wheelState.spinning = true;
      const spinBtn = document.getElementById("wheel-spin-btn");
      if (spinBtn) spinBtn.classList.add("spinning");

      const n = enabled.length;
      const arc = (Math.PI * 2) / n;
      const targetIndex = Math.floor(Math.random() * n);

      // 计算最终角度，使 targetIndex 扇区中点精准落于正上方指针处（0 弧度偏移）
      // 扇区 i 在顶部指针处需满足: (angle + (i + 0.5) * arc) % (2π) ≈ 0
      const jitter = (Math.random() - 0.5) * arc * 0.62;
      const desiredMod = (((-(targetIndex + 0.5) * arc + jitter) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const currentMod = ((wheelState.angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      let deltaMod = desiredMod - currentMod;
      if (deltaMod < 0) deltaMod += Math.PI * 2;
      const extraTurns = (5 + Math.floor(Math.random() * 3)) * Math.PI * 2;
      const startAngle = wheelState.angle;
      const totalDelta = extraTurns + deltaMod;

      const duration = 4100;
      const t0 = performance.now();
      let lastSector = -1;

      function frame(now) {
        const p = Math.min(1, (now - t0) / duration);
        // 五次缓出曲线，收尾干脆利落
        const ease = 1 - Math.pow(1 - p, 5);
        wheelState.angle = startAngle + totalDelta * ease;
        drawWheelCanvas();

        const norm = (((-wheelState.angle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const curSector = Math.floor(norm / arc) % n;
        if (curSector !== lastSector) {
          lastSector = curSector;
          if (playNote) playNote(520 + (curSector % 4) * 35, 0.045, 0.018);
        }

        if (p < 1) {
          requestAnimationFrame(frame);
        } else {
          wheelState.spinning = false;
          if (spinBtn) spinBtn.classList.remove("spinning");
          const landed = enabled[targetIndex];
          wheelState.lastResult = landed;
          const d = new Date();
          const timeStr = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
          wheelState.history.unshift({ title: landed.title, time: timeStr });
          wheelState.history = wheelState.history.slice(0, 12);
          persistWheel();
          renderWheelResult(landed);
          renderWheelControls();
          if (playChord) playChord([0, 2, 4]);
          if (showToast) showToast(`签筒落定：【${landed.title}】！`);
        }
      }

      requestAnimationFrame(frame);
    }

    function sendWheelResultToDanmaku() {
      if (!wheelState.lastResult) return;
      const text = `【茶超惩罚签筒】抽中「${wheelState.lastResult.title}」！${wheelState.lastResult.quote.slice(0, 22)}`;
      try {
        const saved = JSON.parse(localStorage.getItem(DANMAKU_STORAGE_KEY) || "null");
        const list = Array.isArray(saved) ? saved : [];
        list.unshift({ text, color: "crimson" });
        localStorage.setItem(DANMAKU_STORAGE_KEY, JSON.stringify(list.slice(0, 40)));
      } catch (_) {}
      if (playNote) playNote(523.25, 0.16, 0.036);
      if (showToast) showToast("已同步写入「水友留言板」弹幕墙！");
    }

    function init() {
      // 顶栏子模式切换
      document.querySelectorAll(".squad-mode-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          switchSquadMode(btn.dataset.squadMode || "rating", false);
        });
      });

      // 战术板交互
      const tSearch = document.getElementById("tactics-search");
      if (tSearch) {
        tSearch.addEventListener("input", (e) => {
          tacticsState.search = e.target.value;
          renderTacticsRoster();
        });
      }

      document.querySelectorAll(".tactics-style-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.dataset.tactic;
          if (!TACTIC_STYLES[key]) return;
          tacticsState.tactic = key;
          tacticsState.positions = clonePositions(TACTIC_STYLES[key].positions);
          persistTactics();
          renderTacticsPitchAndPanel();
          if (playNote) playNote(392.0, 0.14, 0.03);
        });
      });

      const randomBtn = document.getElementById("tactics-random-btn");
      if (randomBtn) {
        randomBtn.addEventListener("click", () => {
          const pool = players.slice();
          for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
          }
          SLOTS.forEach((s, idx) => {
            tacticsState.lineup[s.key] = pool[idx] ? pool[idx].id : "";
          });
          tacticsState.activeSlot = "FW";
          persistTactics();
          renderTacticsAll();
          if (playChord) playChord([0, 2, 4]);
          if (showToast) showToast("已随机点将 4 首发 + 1 替补！");
        });
      }

      const clearBtn = document.getElementById("tactics-clear-btn");
      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          SLOTS.forEach((s) => (tacticsState.lineup[s.key] = ""));
          tacticsState.activeSlot = "FW";
          persistTactics();
          renderTacticsAll();
          if (playNote) playNote(261.63, 0.14, 0.028);
          if (showToast) showToast("已清空阵型");
        });
      }

      const exportBtn = document.getElementById("tactics-export-btn");
      if (exportBtn) {
        exportBtn.addEventListener("click", exportTacticsCard);
      }

      // 惩罚签筒交互
      const spinBtn = document.getElementById("wheel-spin-btn");
      if (spinBtn) spinBtn.addEventListener("click", spinWheel);

      const addForm = document.getElementById("wheel-add-form");
      if (addForm) {
        addForm.addEventListener("submit", (e) => {
          e.preventDefault();
          if (wheelState.spinning) return;
          const input = document.getElementById("wheel-add-input");
          const title = input ? input.value.trim() : "";
          if (!title) return;
          wheelState.items.unshift({
            id: `wc_${Date.now()}`,
            title,
            seal: title.slice(0, 1) || "罚",
            quote: "自定义惩罚签条 · 抽中立刻执行，愿赌服输！",
            enabled: true,
            custom: true
          });
          persistWheel();
          if (input) input.value = "";
          renderWheelControls();
          drawWheelCanvas();
          if (playNote) playNote(493.88, 0.14, 0.03);
          if (showToast) showToast(`已添入签条「${title}」`);
        });
      }

      const resetBtn = document.getElementById("wheel-reset-btn");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          if (wheelState.spinning) return;
          wheelState.items = DEFAULT_WHEEL_ITEMS.map((x) => ({ ...x }));
          persistWheel();
          renderWheelControls();
          drawWheelCanvas();
          if (playNote) playNote(329.63, 0.14, 0.03);
          if (showToast) showToast("已恢复默认 10 条惩罚签");
        });
      }

      const sendDmBtn = document.getElementById("wheel-send-dm-btn");
      if (sendDmBtn) {
        sendDmBtn.addEventListener("click", sendWheelResultToDanmaku);
      }

      window.addEventListener("resize", () => {
        if (currentMode === "wheel") drawWheelCanvas();
      });

      renderTacticsAll();
      renderWheelControls();
      renderWheelResult(wheelState.lastResult);
      switchSquadMode("rating", true);
    }

    return {
      init,
      onShow() {
        if (currentMode === "tactics") renderTacticsAll();
        else if (currentMode === "wheel") resizeAndDrawWheel();
      }
    };
  };
})();
