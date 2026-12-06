// CSTG 团播篇 · 茶超八人两队战术沙盘（红队 4+1 vs 蓝队 4+1 · 支持左栏拖出头像自由摆位） & 玄墨八卦惩罚签筒
(() => {
  const TACTICS_STORAGE_KEY = "cstg_chachao_tactics_v2";
  const WHEEL_STORAGE_KEY = "cstg_chachao_wheel_v2";
  const DANMAKU_STORAGE_KEY = "cstg_danmaku_v4";

  // 两队共 8 名场上首发（红队左攻右、蓝队右攻左）+ 每队 1 名场边替补 = 10 阵位
  const SLOTS = [
    { key: "R_GK", team: "red", role: "GK", label: "门将", fullLabel: "红·门将", short: "门", roleHint: "红门铁闸", onField: true },
    { key: "R_DF", team: "red", role: "DF", label: "后卫", fullLabel: "红·后卫", short: "卫", roleHint: "红队铁卫", onField: true },
    { key: "R_MF", team: "red", role: "MF", label: "中场", fullLabel: "红·中场", short: "中", roleHint: "红队枢纽", onField: true },
    { key: "R_FW", team: "red", role: "FW", label: "前锋", fullLabel: "红·前锋", short: "锋", roleHint: "红队尖刀", onField: true },
    { key: "R_SUB", team: "red", role: "SUB", label: "替补", fullLabel: "红·替补", short: "替", roleHint: "红队奇兵", onField: false },
    { key: "B_GK", team: "blue", role: "GK", label: "门将", fullLabel: "蓝·门将", short: "门", roleHint: "蓝门守护", onField: true },
    { key: "B_DF", team: "blue", role: "DF", label: "后卫", fullLabel: "蓝·后卫", short: "卫", roleHint: "蓝队铁卫", onField: true },
    { key: "B_MF", team: "blue", role: "MF", label: "中场", fullLabel: "蓝·中场", short: "中", roleHint: "蓝队枢纽", onField: true },
    { key: "B_FW", team: "blue", role: "FW", label: "前锋", fullLabel: "蓝·前锋", short: "锋", roleHint: "蓝队尖刀", onField: true },
    { key: "B_SUB", team: "blue", role: "SUB", label: "替补", fullLabel: "蓝·替补", short: "替", roleHint: "蓝队奇兵", onField: false }
  ];

  const ON_FIELD_SLOTS = SLOTS.filter((s) => s.onField);

  // 红队（左半场为己方半场，攻向右）；蓝队（右半场为己方半场，攻向左）
  const TEAM_TACTICS = {
    bus: {
      id: "bus",
      name: "寅式摆大巴",
      seal: "阵",
      desc: "己方半场三人铁桶阵",
      red: {
        R_GK: { px: 0.08, py: 0.5 },
        R_DF: { px: 0.24, py: 0.24 },
        R_MF: { px: 0.24, py: 0.76 },
        R_FW: { px: 0.39, py: 0.5 }
      },
      blue: {
        B_GK: { px: 0.92, py: 0.5 },
        B_DF: { px: 0.76, py: 0.24 },
        B_MF: { px: 0.76, py: 0.76 },
        B_FW: { px: 0.61, py: 0.5 }
      }
    },
    blitz: {
      id: "blitz",
      name: "疯狗逼抢流",
      seal: "疾",
      desc: "前场三人高位压迫",
      red: {
        R_GK: { px: 0.09, py: 0.5 },
        R_DF: { px: 0.59, py: 0.23 },
        R_MF: { px: 0.59, py: 0.77 },
        R_FW: { px: 0.76, py: 0.5 }
      },
      blue: {
        B_GK: { px: 0.91, py: 0.5 },
        B_DF: { px: 0.41, py: 0.23 },
        B_MF: { px: 0.41, py: 0.77 },
        B_FW: { px: 0.24, py: 0.5 }
      }
    },
    counter: {
      id: "counter",
      name: "读秒绝杀阵",
      seal: "绝",
      desc: "纵贯中轴一剑封喉",
      red: {
        R_GK: { px: 0.08, py: 0.5 },
        R_DF: { px: 0.19, py: 0.5 },
        R_MF: { px: 0.31, py: 0.5 },
        R_FW: { px: 0.43, py: 0.5 }
      },
      blue: {
        B_GK: { px: 0.92, py: 0.5 },
        B_DF: { px: 0.81, py: 0.5 },
        B_MF: { px: 0.69, py: 0.5 },
        B_FW: { px: 0.57, py: 0.5 }
      }
    }
  };

  function clampPos(px, py) {
    return {
      px: Math.max(0.06, Math.min(0.94, Number(px) || 0.5)),
      py: Math.max(0.11, Math.min(0.89, Number(py) || 0.5))
    };
  }

  function buildDefaultPositions(redTactic, blueTactic) {
    const r = (TEAM_TACTICS[redTactic] || TEAM_TACTICS.bus).red;
    const b = (TEAM_TACTICS[blueTactic] || TEAM_TACTICS.bus).blue;
    const out = {};
    Object.keys(r).forEach((k) => {
      out[k] = clampPos(r[k].px, r[k].py);
    });
    Object.keys(b).forEach((k) => {
      out[k] = clampPos(b[k].px, b[k].py);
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

    // ===== 0. 模式切换状态（评分双榜 / 八人两队战术沙盘 / 惩罚签筒） =====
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

    // ===== 1. 八人两队战术沙盘（红队 4+1 vs 蓝队 4+1 · 左栏拖出头像 + 球场自由拖动） =====
    const savedTactics = loadJson(TACTICS_STORAGE_KEY, null);
    const initRedTactic = savedTactics && TEAM_TACTICS[savedTactics.redTactic] ? savedTactics.redTactic : "bus";
    const initBlueTactic = savedTactics && TEAM_TACTICS[savedTactics.blueTactic] ? savedTactics.blueTactic : "counter";

    const initLineup = {};
    SLOTS.forEach((s) => {
      const savedId = savedTactics && savedTactics.lineup ? savedTactics.lineup[s.key] : "";
      initLineup[s.key] = savedId && playerMap.has(savedId) ? savedId : "";
    });

    const defaultPos = buildDefaultPositions(initRedTactic, initBlueTactic);
    const initPositions = {};
    ON_FIELD_SLOTS.forEach((s) => {
      const sp = savedTactics && savedTactics.positions ? savedTactics.positions[s.key] : null;
      initPositions[s.key] = sp ? clampPos(sp.px, sp.py) : defaultPos[s.key];
    });

    const tacticsState = {
      lineup: initLineup,
      redTactic: initRedTactic,
      blueTactic: initBlueTactic,
      positions: initPositions,
      activeSlot: "R_FW",
      search: ""
    };

    function persistTactics() {
      saveJson(TACTICS_STORAGE_KEY, {
        lineup: tacticsState.lineup,
        redTactic: tacticsState.redTactic,
        blueTactic: tacticsState.blueTactic,
        positions: tacticsState.positions
      });
    }

    function getPlayerSlot(playerId) {
      for (const s of SLOTS) {
        if (tacticsState.lineup[s.key] === playerId) return s;
      }
      return null;
    }

    function assignPlayerToSlot(playerId, targetSlotKey, customPos) {
      const existing = getPlayerSlot(playerId);
      const displacedPlayer = tacticsState.lineup[targetSlotKey] || "";

      if (existing && existing.key !== targetSlotKey) {
        // 如果该队员原本在别的阵位，且目标阵位有人，直接互换；否则迁入新阵位
        tacticsState.lineup[existing.key] = displacedPlayer;
      }
      tacticsState.lineup[targetSlotKey] = playerId;
      if (customPos && tacticsState.positions[targetSlotKey]) {
        tacticsState.positions[targetSlotKey] = clampPos(customPos.px, customPos.py);
      }
      tacticsState.activeSlot = getNextEmptySlot(targetSlotKey);
      persistTactics();
      renderTacticsAll();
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

    function isVerticalPitch() {
      return window.innerWidth <= 860;
    }

    function canonicalToScreen(pos) {
      return isVerticalPitch() ? { sx: pos.py, sy: pos.px } : { sx: pos.px, sy: pos.py };
    }

    function screenToCanonical(sx, sy) {
      return isVerticalPitch() ? clampPos(sy, sx) : clampPos(sx, sy);
    }

    function updateFormationLinksSvg() {
      const pos = tacticsState.positions;

      const buildTeamLines = (team, tactic, stroke, toPt) => {
        const p = team === "red" ? "R" : "B";
        const gk = toPt(`${p}_GK`), df = toPt(`${p}_DF`), mf = toPt(`${p}_MF`), fw = toPt(`${p}_FW`);
        const pairs =
          tactic === "counter"
            ? [[gk, df], [df, mf], [mf, fw]]
            : [[gk, df], [gk, mf], [df, mf], [df, fw], [mf, fw]];
        return pairs
          .map(
            ([a, b]) =>
              `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="5 6" />`
          )
          .join("");
      };

      const svgH = document.getElementById("tactics-formation-links");
      if (svgH) {
        const toPtH = (k) => ({ x: pos[k].px * 720, y: pos[k].py * 440 });
        svgH.innerHTML =
          buildTeamLines("red", tacticsState.redTactic, "rgba(239, 83, 70, 0.42)", toPtH) +
          buildTeamLines("blue", tacticsState.blueTactic, "rgba(61, 184, 255, 0.42)", toPtH);
      }

      const svgV = document.getElementById("tactics-formation-links-mobile");
      if (svgV) {
        const toPtV = (k) => ({ x: pos[k].py * 420, y: pos[k].px * 640 });
        svgV.innerHTML =
          buildTeamLines("red", tacticsState.redTactic, "rgba(239, 83, 70, 0.45)", toPtV) +
          buildTeamLines("blue", tacticsState.blueTactic, "rgba(61, 184, 255, 0.45)", toPtV);
      }
    }

    function buildCoachReview() {
      const rStyle = TEAM_TACTICS[tacticsState.redTactic] || TEAM_TACTICS.bus;
      const bStyle = TEAM_TACTICS[tacticsState.blueTactic] || TEAM_TACTICS.counter;
      const redFilled = SLOTS.filter((s) => s.team === "red" && tacticsState.lineup[s.key]);
      const blueFilled = SLOTS.filter((s) => s.team === "blue" && tacticsState.lineup[s.key]);
      const total = redFilled.length + blueFilled.length;

      if (total === 0) {
        return {
          badge: "红 0/5 · 蓝 0/5",
          text: "寅教练拍案：左边 24 位茶超队员随便往球场里拖！红队守左、蓝队守右，每边 4 名首发 + 1 名替补，摆完我来逐帧点评这场 4v4 强强对话！"
        };
      }

      const clashLines = {
        "bus_blitz": "红队己方半场摆铁桶大巴，迎面撞上蓝队前场三人疯狗逼抢，矛盾大战一触即发！",
        "blitz_bus": "红队前场三人高位狂压，蓝队己方半场死守大巴等反击，谁先体能见底谁就危险！",
        "bus_bus": "两边全员摆大巴死守半场，寅教练直呼内行——这局大概率直奔点球决胜！",
        "blitz_blitz": "两队全押前场疯狗逼抢，半场打成对攻绞肉机，直播间弹幕怕是要炸锅！"
      };
      const lead =
        clashLines[`${rStyle.id}_${bStyle.id}`] ||
        `红队「${rStyle.name}」对阵蓝队「${bStyle.name}」，攻防层次瞬间拉开！`;

      const highlights = [];
      SLOTS.forEach((s) => {
        const pid = tacticsState.lineup[s.key];
        if (!pid) return;
        const quip = PLAYER_QUIPS[pid];
        if (quip) {
          const line = quip[s.role] || quip.any;
          if (line && highlights.length < 2) highlights.push(line);
        }
      });

      const parts = [lead];
      if (highlights.length) parts.push(highlights.join(" "));
      if (total < 10) {
        parts.push(`当前红队已就位 ${redFilled.length}/5、蓝队 ${blueFilled.length}/5，直接从左栏拖头像丢进球场即可补齐。`);
      } else {
        parts.push("红蓝两队全员满编 4+1 对阵就位，这把茶超可以直接吹哨开球！");
      }

      return {
        badge: total === 10 ? "满编开战 · 10 / 10" : `红 ${redFilled.length}/5 · 蓝 ${blueFilled.length}/5`,
        text: parts.join(" ")
      };
    }

    // 查找指针下方的目标槽位或球场坐标（供左侧拖出头像放下时精准落位）
    function findDropTargetAt(clientX, clientY) {
      // 1. 优先命中任意已有阵位（场上 8 位 + 红蓝 2 替补席）
      let bestSlotKey = "";
      let bestDist = 56;
      document.querySelectorAll("#squad-pane-tactics .tactics-slot-node").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const d = Math.hypot(clientX - cx, clientY - cy);
        // 替补席卡片宽一点，允许矩形内直接命中
        const inBox = clientX >= r.left - 6 && clientX <= r.right + 6 && clientY >= r.top - 6 && clientY <= r.bottom + 6;
        if (inBox && el.classList.contains("on-bench")) {
          bestSlotKey = el.dataset.slot;
          bestDist = 0;
        } else if (d < bestDist) {
          bestDist = d;
          bestSlotKey = el.dataset.slot;
        }
      });
      if (bestSlotKey) return { type: "slot", slotKey: bestSlotKey };

      // 2. 落在球场空白区域：桌面按左右半场、手机竖场按上下半场归属红/蓝队，并精准落到松手坐标！
      const pitch = document.querySelector("#squad-pane-tactics .tactics-pitch");
      if (pitch) {
        const pr = pitch.getBoundingClientRect();
        if (clientX >= pr.left && clientX <= pr.right && clientY >= pr.top && clientY <= pr.bottom) {
          const sx = (clientX - pr.left) / pr.width;
          const sy = (clientY - pr.top) / pr.height;
          const pos = screenToCanonical(sx, sy);
          const team = pos.px < 0.5 ? "red" : "blue";
          const teamSlots = ON_FIELD_SLOTS.filter((s) => s.team === team);
          const emptyTeamSlots = teamSlots.filter((s) => !tacticsState.lineup[s.key]);
          const candidates = emptyTeamSlots.length ? emptyTeamSlots : teamSlots;
          let nearest = candidates[0];
          let minD = Infinity;
          candidates.forEach((s) => {
            const sp = tacticsState.positions[s.key];
            const d = Math.hypot(sp.px - pos.px, sp.py - pos.py);
            if (d < minD) {
              minD = d;
              nearest = s;
            }
          });
          return { type: "pitch", slotKey: nearest.key, pos };
        }
      }
      return null;
    }

    function clearDropHighlights() {
      document.querySelectorAll(".tactics-slot-node.drop-target").forEach((el) => el.classList.remove("drop-target"));
      const pitch = document.querySelector("#squad-pane-tactics .tactics-pitch");
      if (pitch) pitch.classList.remove("drop-hover");
    }

    function startSidebarPlayerDrag(e, player) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      const startX = e.clientX;
      const startY = e.clientY;
      let dragging = false;
      let ghost = null;
      const isTouch = e.pointerType !== "mouse";

      function createGhost(x, y) {
        const el = document.createElement("div");
        el.className = "tactics-drag-ghost";
        const avatarInner = player.avatar
          ? `<img src="${escapeHtml(player.avatar)}" alt="${escapeHtml(player.name)}" />`
          : `<span class="tactics-node-seal">${escapeHtml(player.seal)}</span>`;
        el.innerHTML = `<div class="tactics-ghost-ring">${avatarInner}</div><span class="tactics-ghost-name">${escapeHtml(player.name)}</span>`;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        document.body.appendChild(el);
        return el;
      }

      function onMove(ev) {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!dragging) {
          // 触屏横向滚动左侧选人条时不抢手势；向下拖向球场或鼠标移动 >= 6px 立即起拖
          if (isTouch && Math.abs(dx) > Math.abs(dy) * 1.15 && Math.abs(dy) < 18) return;
          if (Math.hypot(dx, dy) < 6) return;
          dragging = true;
          ghost = createGhost(ev.clientX, ev.clientY);
          document.body.classList.add("tactics-dragging-active");
        }
        if (ev.cancelable) ev.preventDefault();
        if (ghost) {
          ghost.style.left = `${ev.clientX}px`;
          ghost.style.top = `${ev.clientY}px`;
        }
        clearDropHighlights();
        const hit = findDropTargetAt(ev.clientX, ev.clientY);
        if (hit) {
          const targetEl = document.querySelector(`.tactics-slot-node[data-slot="${hit.slotKey}"]`);
          if (targetEl) targetEl.classList.add("drop-target");
          if (hit.type === "pitch") {
            const pitch = document.querySelector("#squad-pane-tactics .tactics-pitch");
            if (pitch) pitch.classList.add("drop-hover");
          }
        }
      }

      function onUp(ev) {
        window.removeEventListener("pointermove", onMove, true);
        window.removeEventListener("pointerup", onUp, true);
        window.removeEventListener("pointercancel", onUp, true);
        document.body.classList.remove("tactics-dragging-active");
        clearDropHighlights();
        if (ghost) {
          ghost.remove();
          ghost = null;
        }
        if (dragging) {
          ev.preventDefault();
          const hit = findDropTargetAt(ev.clientX, ev.clientY);
          if (hit) {
            assignPlayerToSlot(player.id, hit.slotKey, hit.type === "pitch" ? hit.pos : null);
            const filledNow = SLOTS.filter((s) => Boolean(tacticsState.lineup[s.key])).length;
            if (filledNow === 10 && playChord) playChord([0, 2, 4]);
            else if (playNote) playNote(440 + (filledNow % 5) * 26, 0.15, 0.032);
          }
          // 防止紧随其后的 click 再次误触发
          player._suppressClickUntil = performance.now() + 260;
        }
      }

      window.addEventListener("pointermove", onMove, { capture: true, passive: false });
      window.addEventListener("pointerup", onUp, true);
      window.addEventListener("pointercancel", onUp, true);
    }

    function renderTacticsRoster() {
      const listEl = document.getElementById("tactics-roster-list");
      const countEl = document.getElementById("tactics-filled-count");
      if (!listEl) return;

      const filledCount = SLOTS.filter((s) => Boolean(tacticsState.lineup[s.key])).length;
      if (countEl) countEl.textContent = `已布阵 ${filledCount} / 10`;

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
        card.className = `tactics-pick-card interactive${assignedSlot ? ` deployed team-${assignedSlot.team}` : ""}`;
        const mediaHtml = p.avatar
          ? `<span class="tactics-pick-avatar"><img src="${escapeHtml(p.avatar)}" alt="${escapeHtml(p.name)}" draggable="false" loading="lazy" referrerpolicy="no-referrer" /></span>`
          : `<span class="tactics-pick-seal">${escapeHtml(p.seal)}</span>`;

        card.innerHTML = `
          ${mediaHtml}
          <span class="tactics-pick-info">
            <span class="tactics-pick-name">${escapeHtml(p.name)}</span>
            <span class="tactics-pick-room">${escapeHtml(p.room || "茶超")}</span>
          </span>
          ${assignedSlot ? `<span class="tactics-pos-tag team-${assignedSlot.team}">${escapeHtml(assignedSlot.fullLabel)}</span>` : `<span class="tactics-pick-plus" title="拖到球场或点击上场">⋮⋮</span>`}
        `;

        card.addEventListener("pointerdown", (e) => startSidebarPlayerDrag(e, p));

        card.addEventListener("click", () => {
          if (p._suppressClickUntil && performance.now() < p._suppressClickUntil) return;
          if (assignedSlot) {
            tacticsState.lineup[assignedSlot.key] = "";
            tacticsState.activeSlot = assignedSlot.key;
            persistTactics();
            renderTacticsAll();
            if (playNote) playNote(293.66, 0.12, 0.028);
            return;
          }
          const targetKey = tacticsState.activeSlot || "R_FW";
          assignPlayerToSlot(p.id, targetKey, null);
          const filledNow = SLOTS.filter((s) => Boolean(tacticsState.lineup[s.key])).length;
          if (filledNow === 10 && playChord) playChord([0, 2, 4]);
          else if (playNote) playNote(392.0 + (filledNow % 5) * 28, 0.15, 0.03);
        });

        listEl.appendChild(card);
      });
    }

    function renderSlotNode(slot) {
      const pid = tacticsState.lineup[slot.key];
      const p = pid ? playerMap.get(pid) : null;
      const isActive = tacticsState.activeSlot === slot.key;

      const node = document.createElement("div");
      node.className = `tactics-slot-node team-${slot.team}${slot.onField ? " on-field" : " on-bench"}${isActive ? " active" : ""}${p ? " filled" : ""} interactive`;
      node.dataset.slot = slot.key;
      if (slot.onField) {
        const pos = tacticsState.positions[slot.key] || { px: 0.5, py: 0.5 };
        const scr = canonicalToScreen(pos);
        node.style.left = `${scr.sx * 100}%`;
        node.style.top = `${scr.sy * 100}%`;
      }

      const avatarInner = p
        ? p.avatar
          ? `<img src="${escapeHtml(p.avatar)}" alt="${escapeHtml(p.name)}" draggable="false" referrerpolicy="no-referrer" />`
          : `<span class="tactics-node-seal">${escapeHtml(p.seal)}</span>`
        : `<span class="tactics-node-empty-glyph">${escapeHtml(slot.short)}</span>`;

      node.innerHTML = `
        <div class="tactics-node-ring">
          ${avatarInner}
          ${p ? `<button type="button" class="tactics-node-clear interactive" data-clear-slot="${slot.key}" title="撤下${slot.fullLabel}" aria-label="撤下${slot.fullLabel}">×</button>` : ""}
        </div>
        <div class="tactics-node-caption">
          <span class="tactics-node-role">${escapeHtml(slot.fullLabel)}</span>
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
            const nextPos = screenToCanonical((ev.clientX - rect.left) / rect.width, (ev.clientY - rect.top) / rect.height);
            tacticsState.positions[slot.key] = nextPos;
            const scr = canonicalToScreen(nextPos);
            node.style.left = `${scr.sx * 100}%`;
            node.style.top = `${scr.sy * 100}%`;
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
                activeHintEl.textContent = `拖左栏头像入场 · 当前阵位：【${slot.fullLabel}】`;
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
      const redBenchEl = document.getElementById("tactics-bench-red");
      const blueBenchEl = document.getElementById("tactics-bench-blue");
      const activeHintEl = document.getElementById("tactics-active-hint");
      const coachBadgeEl = document.getElementById("tactics-coach-badge");
      const coachTextEl = document.getElementById("tactics-coach-text");
      const coachSealEl = document.getElementById("tactics-coach-seal");

      const activeSlotObj = SLOTS.find((s) => s.key === tacticsState.activeSlot) || SLOTS[3];
      if (activeHintEl) {
        const isMobile = window.innerWidth <= 860;
        activeHintEl.textContent = isMobile
          ? `左右滑选人 · 往下拖入球场或点选：【${activeSlotObj.fullLabel}】`
          : `拖左栏头像入场 · 当前阵位：【${activeSlotObj.fullLabel}】`;
      }

      if (pitchNodesEl) {
        pitchNodesEl.innerHTML = "";
        ON_FIELD_SLOTS.forEach((s) => pitchNodesEl.appendChild(renderSlotNode(s)));
      }
      updateFormationLinksSvg();

      if (redBenchEl) {
        redBenchEl.innerHTML = "";
        const rSub = SLOTS.find((s) => s.key === "R_SUB");
        if (rSub) redBenchEl.appendChild(renderSlotNode(rSub));
      }
      if (blueBenchEl) {
        blueBenchEl.innerHTML = "";
        const bSub = SLOTS.find((s) => s.key === "B_SUB");
        if (bSub) blueBenchEl.appendChild(renderSlotNode(bSub));
      }

      document.querySelectorAll(".tactics-style-btn").forEach((btn) => {
        const team = btn.dataset.team === "blue" ? "blue" : "red";
        const curKey = team === "red" ? tacticsState.redTactic : tacticsState.blueTactic;
        const active = btn.dataset.tactic === curKey;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
      });

      const review = buildCoachReview();
      if (coachBadgeEl) coachBadgeEl.textContent = review.badge;
      if (coachTextEl) coachTextEl.textContent = review.text;
      if (coachSealEl) coachSealEl.textContent = "阵";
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
      const rStyle = TEAM_TACTICS[tacticsState.redTactic] || TEAM_TACTICS.bus;
      const bStyle = TEAM_TACTICS[tacticsState.blueTactic] || TEAM_TACTICS.counter;
      const review = buildCoachReview();

      async function drawBoard(allowImages) {
        const W = 1280, H = 780;
        const canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext("2d");

        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, "#0b0a08");
        bg.addColorStop(0.55, "#14110d");
        bg.addColorStop(1, "#090806");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = "rgba(191, 160, 101, 0.42)";
        ctx.lineWidth = 2;
        ctx.strokeRect(20, 20, W - 40, H - 40);

        // 标题
        ctx.fillStyle = "#bfa065";
        ctx.font = "600 14px 'Cinzel', 'Noto Serif SC', serif";
        ctx.fillText("CSTG · CHACHAO 4V4 TWO-TEAM TACTICAL BOARD", 48, 58);
        ctx.fillStyle = "#f2e6cf";
        ctx.font = "700 32px 'Noto Serif SC', serif";
        ctx.fillText(`茶超八人两队对阵 · 红队(${rStyle.name}) VS 蓝队(${bStyle.name})`, 48, 98);

        // 横版全场玄墨绿茵
        const fx = 48, fy = 122, fw = 1184, fh = 468;
        const pitchGrad = ctx.createLinearGradient(fx, fy, fx + fw, fy);
        pitchGrad.addColorStop(0, "#12241b");
        pitchGrad.addColorStop(0.5, "#152d21");
        pitchGrad.addColorStop(1, "#10211c");
        ctx.fillStyle = pitchGrad;
        ctx.fillRect(fx, fy, fw, fh);

        ctx.strokeStyle = "rgba(191, 160, 101, 0.52)";
        ctx.lineWidth = 2;
        ctx.strokeRect(fx + 22, fy + 20, fw - 44, fh - 40);
        // 中线 + 中圈
        ctx.beginPath();
        ctx.moveTo(fx + fw / 2, fy + 20);
        ctx.lineTo(fx + fw / 2, fy + fh - 20);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(fx + fw / 2, fy + fh / 2, 62, 0, Math.PI * 2);
        ctx.stroke();
        // 左右禁区
        ctx.strokeRect(fx + 22, fy + fh / 2 - 108, 124, 216);
        ctx.strokeRect(fx + fw - 146, fy + fh / 2 - 108, 124, 216);

        // 连线
        const drawTeamLines = (team, tactic, color) => {
          const p = team === "red" ? "R" : "B";
          const pt = (k) => ({ x: fx + fw * tacticsState.positions[k].px, y: fy + fh * tacticsState.positions[k].py });
          const gk = pt(`${p}_GK`), df = pt(`${p}_DF`), mf = pt(`${p}_MF`), fwPt = pt(`${p}_FW`);
          const pairs = tactic === "counter" ? [[gk, df], [df, mf], [mf, fwPt]] : [[gk, df], [gk, mf], [df, mf], [df, fwPt], [mf, fwPt]];
          ctx.strokeStyle = color;
          ctx.setLineDash([6, 6]);
          pairs.forEach(([a, b]) => {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          });
          ctx.setLineDash([]);
        };
        drawTeamLines("red", tacticsState.redTactic, "rgba(218, 86, 72, 0.45)");
        drawTeamLines("blue", tacticsState.blueTactic, "rgba(86, 178, 228, 0.45)");

        // 8 名场上球员
        for (const s of ON_FIELD_SLOTS) {
          const cur = tacticsState.positions[s.key];
          const cx = fx + fw * cur.px;
          const cy = fy + fh * cur.py;
          const pid = tacticsState.lineup[s.key];
          const p = pid ? playerMap.get(pid) : null;
          const ringColor = s.team === "red" ? "#ef5346" : "#3db8ff";
          const glowColor = s.team === "red" ? "rgba(239, 83, 70, 0.72)" : "rgba(61, 184, 255, 0.72)";
          let img = null;
          if (allowImages && p && p.avatar) img = await loadImageSafe(p.avatar);

          ctx.save();
          ctx.shadowColor = glowColor;
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(cx, cy, 34, 0, Math.PI * 2);
          ctx.fillStyle = "#14110d";
          ctx.fill();
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = ringColor;
          ctx.stroke();
          ctx.shadowBlur = 0;

          if (img) {
            ctx.beginPath();
            ctx.arc(cx, cy, 31, 0, Math.PI * 2);
            ctx.clip();
            const ratio = Math.max(62 / img.width, 62 / img.height);
            const dw = img.width * ratio, dh = img.height * ratio;
            ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
          } else {
            ctx.fillStyle = s.team === "red" ? "rgba(159, 39, 29, 0.85)" : "rgba(38, 108, 152, 0.85)";
            ctx.beginPath();
            ctx.arc(cx, cy, 29, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#f7ead4";
            ctx.font = "700 24px 'Noto Serif SC', serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(p ? p.seal : s.short, cx, cy + 1);
          }
          ctx.restore();

          ctx.fillStyle = "rgba(10, 9, 7, 0.9)";
          ctx.fillRect(cx - 64, cy + 38, 128, 24);
          ctx.strokeStyle = ringColor;
          ctx.lineWidth = 1;
          ctx.strokeRect(cx - 64, cy + 38, 128, 24);
          ctx.fillStyle = "#f3e7d0";
          ctx.font = "700 13px 'Noto Serif SC', serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`${s.fullLabel} · ${p ? p.name.slice(0, 5) : "待定"}`, cx, cy + 50);
        }

        // 底部替补 + 锐评栏
        const by = 608, bh = 132;
        ctx.fillStyle = "rgba(20, 16, 12, 0.92)";
        ctx.fillRect(48, by, 1184, bh);
        ctx.strokeStyle = "rgba(191, 160, 101, 0.34)";
        ctx.strokeRect(48, by, 1184, bh);

        const rSub = tacticsState.lineup.R_SUB ? playerMap.get(tacticsState.lineup.R_SUB) : null;
        const bSub = tacticsState.lineup.B_SUB ? playerMap.get(tacticsState.lineup.B_SUB) : null;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillStyle = "#e06c60";
        ctx.font = "700 16px 'Noto Serif SC', serif";
        ctx.fillText(`红队替补：${rSub ? rSub.name : "待定"}`, 72, by + 20);
        ctx.fillStyle = "#6bc0f0";
        ctx.fillText(`蓝队替补：${bSub ? bSub.name : "待定"}`, 320, by + 20);
        ctx.fillStyle = "#bfa065";
        ctx.fillText(`寅教练 & 茶叔点评（${review.badge}）`, 600, by + 20);

        ctx.fillStyle = "#ebe2cc";
        ctx.font = "400 15px 'Noto Serif SC', serif";
        let line = "", ly = by + 52;
        for (const ch of review.text) {
          if (ctx.measureText(line + ch).width > 1136) {
            ctx.fillText(line, 72, ly);
            line = ch;
            ly += 24;
            if (ly > by + bh - 20) break;
          } else {
            line += ch;
          }
        }
        if (line && ly <= by + bh - 16) ctx.fillText(line, 72, ly);

        return canvas;
      }

      try {
        let canvas = await drawBoard(true);
        let url;
        try {
          url = canvas.toDataURL("image/png");
        } catch (_) {
          canvas = await drawBoard(false);
          url = canvas.toDataURL("image/png");
        }
        const a = document.createElement("a");
        a.href = url;
        a.download = `CSTG_茶超八人两队对阵_${rStyle.name}_vs_${bStyle.name}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        if (playChord) playChord([0, 2, 4]);
        if (showToast) showToast("已导出高清八人两队战术阵型图！");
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
      angle: 0,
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
      quoteEl.textContent = entry.quote || "水友自定义惩罚签条 · 愿赌服输！";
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
      document.querySelectorAll(".squad-mode-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          switchSquadMode(btn.dataset.squadMode || "rating", false);
        });
      });

      const tSearch = document.getElementById("tactics-search");
      if (tSearch) {
        tSearch.addEventListener("input", (e) => {
          tacticsState.search = e.target.value;
          renderTacticsRoster();
        });
      }

      document.querySelectorAll(".tactics-style-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const team = btn.dataset.team === "blue" ? "blue" : "red";
          const key = btn.dataset.tactic;
          if (!TEAM_TACTICS[key]) return;
          if (team === "red") {
            tacticsState.redTactic = key;
            Object.entries(TEAM_TACTICS[key].red).forEach(([k, v]) => {
              tacticsState.positions[k] = clampPos(v.px, v.py);
            });
          } else {
            tacticsState.blueTactic = key;
            Object.entries(TEAM_TACTICS[key].blue).forEach(([k, v]) => {
              tacticsState.positions[k] = clampPos(v.px, v.py);
            });
          }
          persistTactics();
          renderTacticsPitchAndPanel();
          if (playNote) playNote(team === "red" ? 392.0 : 440.0, 0.14, 0.03);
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
          tacticsState.activeSlot = "R_FW";
          persistTactics();
          renderTacticsAll();
          if (playChord) playChord([0, 2, 4]);
          if (showToast) showToast("已随机分出红队 4+1 vs 蓝队 4+1！");
        });
      }

      const clearBtn = document.getElementById("tactics-clear-btn");
      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          SLOTS.forEach((s) => (tacticsState.lineup[s.key] = ""));
          tacticsState.activeSlot = "R_FW";
          persistTactics();
          renderTacticsAll();
          if (playNote) playNote(261.63, 0.14, 0.028);
          if (showToast) showToast("已清空红蓝两队阵型");
        });
      }

      const exportBtn = document.getElementById("tactics-export-btn");
      if (exportBtn) {
        exportBtn.addEventListener("click", exportTacticsCard);
      }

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

      let lastVertical = isVerticalPitch();
      window.addEventListener("resize", () => {
        if (currentMode === "wheel") drawWheelCanvas();
        const nowVertical = isVerticalPitch();
        if (nowVertical !== lastVertical) {
          lastVertical = nowVertical;
          if (currentMode === "tactics") renderTacticsPitchAndPanel();
        }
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
