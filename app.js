(() => {
  const CFG = window.CSTG_CONFIG;
  if (!CFG) return;

  const VIEW_ORDER = ["gate", "roster", "squad", "chronicle", "lore", "pass"];

  const state = {
    view: "gate",
    search: "",
    selectedAgentId: CFG.agents[0].id,
    scrollMode: false,
    squadEvent: "langtuan",
    squadScene: "constellation",
    chronicleIdx: 0,
    loreIdx: 0,
    audioOn: true,
    mouseX: window.innerWidth * 0.5,
    mouseY: window.innerHeight * 0.5,
    mouseNormX: 0.5,
    mouseNormY: 0.5
  };

  // 预加载出镜成员真实斗鱼头像用于 Canvas 棋子绘制
  const avatarCache = {};
  function getAvatarImg(agentId) {
    if (avatarCache[agentId]) return avatarCache[agentId];
    const ag = CFG.agents.find((a) => a.id === agentId);
    if (!ag || !ag.avatar) return null;
    const img = new Image();
    img.referrerPolicy = "no-referrer";
    img.src = ag.avatar;
    avatarCache[agentId] = img;
    return img;
  }

  function drawAvatarCircle(ctx, agentId, fallbackText, x, y, r, active = false) {
    const img = getAvatarImg(agentId);
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = active ? "#ebe2cc" : "rgba(18, 15, 11, 0.92)";
    ctx.fill();
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r - 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(img, x - r + 2, y - r + 2, (r - 2) * 2, (r - 2) * 2);
      ctx.restore();
    } else {
      ctx.fillStyle = active ? "#1a1612" : "#ebe2cc";
      ctx.font = `700 ${Math.round(r * 0.72)}px 'Noto Serif SC', serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(fallbackText, x, y);
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = active ? "#c83e32" : "#bfa065";
    ctx.lineWidth = active ? 2.4 : 1.5;
    ctx.stroke();
    ctx.restore();
  }

  // ===== 双曲无损 .flac BGM 无缝轮播 + Web Audio 五声古琴回退 =====
  let audioCtx = null;
  const PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];

  function playNote(freq = 329.63, dur = 0.22, gainVal = 0.045) {
    if (!state.audioOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.992, audioCtx.currentTime + dur);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0008, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  function playChord(indices = [0, 2, 4]) {
    indices.forEach((idx, i) => {
      setTimeout(() => playNote(PENTATONIC[idx % PENTATONIC.length], 0.34, 0.04), i * 65);
    });
  }

  function playHoverTick() {
    playNote(PENTATONIC[Math.floor(Math.random() * 3) + 2], 0.09, 0.014);
  }

  const BGM_CFG = CFG.bgm || { volume: 0.42, fadeMs: 1100, crossfadeSec: 2.2, tracks: [] };
  const BGM_TRACKS = Array.isArray(BGM_CFG.tracks) ? BGM_CFG.tracks : [];
  const bgmState = {
    trackIdx: 0,
    activeSlot: 0,
    decks: [null, null],
    fadeRafs: [0, 0],
    crossfading: false,
    pendingUnlock: false,
    unlockBound: false,
    fallback: BGM_TRACKS.length === 0,
    failedIds: new Set(),
    guqinTimer: null
  };

  function bindAutoplayUnlock() {
    if (bgmState.unlockBound) return;
    bgmState.unlockBound = true;
    const unlock = (e) => {
      if (!bgmState.pendingUnlock) {
        cleanup();
        return;
      }
      if (e && e.target && e.target.closest && e.target.closest("#audio-toggle")) {
        return;
      }
      if (e && e.type === "keydown" && e.key && e.key.toLowerCase() === "m") {
        return;
      }
      bgmState.pendingUnlock = false;
      cleanup();
      if (!state.audioOn) return;
      if (bgmState.fallback) {
        startGuqinAmbient();
      } else {
        playTrackAt(bgmState.trackIdx, { announce: false, resumeIfSame: true });
      }
    };
    const cleanup = () => {
      bgmState.unlockBound = false;
      window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("click", unlock, true);
      window.removeEventListener("keydown", unlock, true);
    };
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("click", unlock, true);
    window.addEventListener("keydown", unlock, true);
  }

  function getTrackUrl(track) {
    const clean = String(track.file || "").replace(/^\.\//, "");
    return `./${clean.split("/").map(encodeURIComponent).join("/")}`;
  }

  function cancelDeckFade(slot) {
    if (bgmState.fadeRafs[slot]) {
      cancelAnimationFrame(bgmState.fadeRafs[slot]);
      bgmState.fadeRafs[slot] = 0;
    }
  }

  function fadeDeck(slot, targetVol, durationMs, onDone) {
    const deck = bgmState.decks[slot];
    if (!deck) {
      if (onDone) onDone();
      return;
    }
    cancelDeckFade(slot);
    const startVol = deck.volume;
    const clampedTarget = Math.max(0, Math.min(1, targetVol));
    if (durationMs <= 16 || Math.abs(clampedTarget - startVol) < 0.002) {
      deck.volume = clampedTarget;
      if (onDone) onDone();
      return;
    }
    const startTime = performance.now();
    function step(now) {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      deck.volume = Math.max(0, Math.min(1, startVol + (clampedTarget - startVol) * eased));
      if (t < 1) {
        bgmState.fadeRafs[slot] = requestAnimationFrame(step);
      } else {
        bgmState.fadeRafs[slot] = 0;
        if (onDone) onDone();
      }
    }
    bgmState.fadeRafs[slot] = requestAnimationFrame(step);
  }

  function stopGuqinAmbient() {
    if (bgmState.guqinTimer) {
      clearTimeout(bgmState.guqinTimer);
      bgmState.guqinTimer = null;
    }
  }

  function startGuqinAmbient() {
    stopGuqinAmbient();
    if (!state.audioOn || !bgmState.fallback) return;
    const phrases = [[0, 2, 4], [2, 3, 5], [4, 2, 0], [1, 3, 4]];
    function scheduleNext() {
      if (!state.audioOn || !bgmState.fallback) return;
      const phrase = phrases[Math.floor(Math.random() * phrases.length)];
      phrase.forEach((idx, i) => {
        setTimeout(() => {
          if (state.audioOn && bgmState.fallback) {
            playNote(PENTATONIC[idx % PENTATONIC.length] * 0.5, 0.95, 0.026);
          }
        }, i * 340);
      });
      bgmState.guqinTimer = setTimeout(scheduleNext, 3200 + Math.random() * 2200);
    }
    scheduleNext();
  }

  function updateAudioHUD() {
    const btn = document.getElementById("audio-toggle");
    const label = document.getElementById("audio-label");
    const nextBtn = document.getElementById("bgm-next");
    if (!btn || !label) return;

    btn.classList.toggle("on", state.audioOn);
    if (nextBtn) {
      nextBtn.classList.toggle("on", state.audioOn);
      nextBtn.classList.toggle("hidden", bgmState.fallback || BGM_TRACKS.length < 2);
    }

    if (!state.audioOn) {
      label.textContent = "静默";
      btn.title = bgmState.fallback ? "开启五声古琴音律 (M)" : "开启双曲无损 BGM (M)";
      return;
    }

    if (bgmState.fallback) {
      label.textContent = "古琴音律";
      btn.title = "当前：五声古琴音律 · 按 M 静音";
      return;
    }

    const track = BGM_TRACKS[bgmState.trackIdx];
    label.textContent = track ? track.title : "音律";
    btn.title = track ? `正在播放：${track.title} · ${track.artist}（M 开关 / N 切歌）` : "正在播放 BGM (M)";
  }

  function enterGuqinFallback(notify = true) {
    bgmState.fallback = true;
    bgmState.crossfading = false;
    bgmState.decks.forEach((d, idx) => {
      cancelDeckFade(idx);
      if (d) {
        try { d.pause(); } catch (_) {}
      }
    });
    updateAudioHUD();
    if (state.audioOn) {
      playChord([0, 2, 4]);
      startGuqinAmbient();
      if (notify) showToast("未检测到本地无损曲目，已自动回退五声古琴音律");
    }
  }

  function ensureDeck(slot) {
    if (bgmState.decks[slot]) return bgmState.decks[slot];
    const audio = new Audio();
    audio.preload = "auto";
    audio.volume = 0;

    audio.addEventListener("timeupdate", () => {
      if (!state.audioOn || bgmState.fallback || bgmState.activeSlot !== slot || bgmState.crossfading) return;
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      const remain = audio.duration - audio.currentTime;
      const crossSec = Math.min(BGM_CFG.crossfadeSec || 2.2, Math.max(0.8, audio.duration * 0.15));
      if (remain <= crossSec) {
        bgmState.crossfading = true;
        playTrackAt((bgmState.trackIdx + 1) % BGM_TRACKS.length, { announce: false });
      }
    });

    audio.addEventListener("ended", () => {
      if (!state.audioOn || bgmState.fallback || bgmState.activeSlot !== slot || bgmState.crossfading) return;
      bgmState.crossfading = true;
      playTrackAt((bgmState.trackIdx + 1) % BGM_TRACKS.length, { announce: false });
    });

    bgmState.decks[slot] = audio;
    return audio;
  }

  function handleTrackLoadFailure(failedIdx, announce) {
    const failedTrack = BGM_TRACKS[failedIdx];
    if (failedTrack) bgmState.failedIds.add(failedTrack.id);
    const nextValidIdx = BGM_TRACKS.findIndex((t) => !bgmState.failedIds.has(t.id));
    if (nextValidIdx === -1) {
      enterGuqinFallback(true);
      return;
    }
    bgmState.crossfading = false;
    playTrackAt(nextValidIdx, { announce });
  }

  function playTrackAt(idx, { announce = false, resumeIfSame = false } = {}) {
    if (BGM_TRACKS.length === 0 || bgmState.fallback) {
      enterGuqinFallback(false);
      return;
    }

    const targetIdx = ((idx % BGM_TRACKS.length) + BGM_TRACKS.length) % BGM_TRACKS.length;
    const track = BGM_TRACKS[targetIdx];
    if (!track || bgmState.failedIds.has(track.id)) {
      handleTrackLoadFailure(targetIdx, announce);
      return;
    }

    const prevSlot = bgmState.activeSlot;
    const prevDeck = bgmState.decks[prevSlot];
    const fadeMs = BGM_CFG.fadeMs || 1100;
    const targetVol = BGM_CFG.volume ?? 0.42;

    if (resumeIfSame && prevDeck && prevDeck.dataset && prevDeck.dataset.trackId === track.id) {
      bgmState.trackIdx = targetIdx;
      bgmState.crossfading = false;
      updateAudioHUD();
      const p = prevDeck.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          fadeDeck(prevSlot, targetVol, fadeMs);
        }).catch((err) => {
          if (err && err.name === "NotAllowedError") return;
          handleTrackLoadFailure(targetIdx, announce);
        });
      } else {
        fadeDeck(prevSlot, targetVol, fadeMs);
      }
      return;
    }

    const nextSlot = prevDeck && !prevDeck.paused ? 1 - prevSlot : prevSlot;
    const nextDeck = ensureDeck(nextSlot);
    cancelDeckFade(nextSlot);
    nextDeck.pause();
    nextDeck.volume = 0;
    nextDeck.dataset.trackId = track.id;
    nextDeck.src = getTrackUrl(track);
    nextDeck.currentTime = 0;

    let handledError = false;
    const onErr = () => {
      if (handledError || bgmState.activeSlot !== nextSlot) return;
      handledError = true;
      handleTrackLoadFailure(targetIdx, announce);
    };
    nextDeck.onerror = onErr;

    bgmState.activeSlot = nextSlot;
    bgmState.trackIdx = targetIdx;
    updateAudioHUD();

    const playPromise = nextDeck.play();
    const onStarted = () => {
      if (!state.audioOn) {
        nextDeck.pause();
        return;
      }
      bgmState.pendingUnlock = false;
      fadeDeck(nextSlot, targetVol, fadeMs, () => {
        bgmState.crossfading = false;
      });
      if (prevDeck && prevSlot !== nextSlot && !prevDeck.paused) {
        fadeDeck(prevSlot, 0, fadeMs, () => {
          prevDeck.pause();
          prevDeck.currentTime = 0;
        });
      }
      if (announce) {
        showToast(`正在播放：《${track.title}》 · ${track.artist}`);
      }
    };

    if (playPromise && typeof playPromise.then === "function") {
      playPromise.then(onStarted).catch((err) => {
        if (err && err.name === "NotAllowedError") {
          bgmState.pendingUnlock = true;
          bgmState.crossfading = false;
          bindAutoplayUnlock();
          updateAudioHUD();
          return;
        }
        onErr();
      });
    } else {
      onStarted();
    }
  }

  function toggleAudio() {
    if (state.audioOn && bgmState.pendingUnlock) {
      bgmState.pendingUnlock = false;
      if (bgmState.fallback) {
        updateAudioHUD();
        playNote(392.0, 0.35, 0.06);
        startGuqinAmbient();
      } else {
        playTrackAt(bgmState.trackIdx, { announce: false, resumeIfSame: true });
      }
      return;
    }
    state.audioOn = !state.audioOn;
    bgmState.pendingUnlock = false;
    if (state.audioOn) {
      stopGuqinAmbient();
      if (bgmState.fallback) {
        updateAudioHUD();
        playNote(392.0, 0.35, 0.06);
        startGuqinAmbient();
      } else {
        const curDeck = bgmState.decks[bgmState.activeSlot];
        const canResume = Boolean(curDeck && curDeck.src && curDeck.readyState >= 1);
        playTrackAt(bgmState.trackIdx, { announce: !canResume, resumeIfSame: canResume });
      }
    } else {
      stopGuqinAmbient();
      bgmState.crossfading = false;
      updateAudioHUD();
      const fadeMs = Math.round((BGM_CFG.fadeMs || 1100) * 0.65);
      bgmState.decks.forEach((deck, slot) => {
        if (deck && !deck.paused) {
          fadeDeck(slot, 0, fadeMs, () => {
            if (!state.audioOn) deck.pause();
          });
        }
      });
    }
  }

  function switchBgmTrack() {
    if (bgmState.fallback || BGM_TRACKS.length < 2) {
      if (!state.audioOn) {
        toggleAudio();
      } else {
        playChord([0, 2, 4]);
      }
      showToast("当前为五声古琴回退模式");
      return;
    }
    const wasOff = !state.audioOn;
    state.audioOn = true;
    bgmState.crossfading = true;
    const nextIdx = (bgmState.trackIdx + 1) % BGM_TRACKS.length;
    playTrackAt(nextIdx, { announce: true, resumeIfSame: false });
    if (wasOff) playNote(392.0, 0.24, 0.035);
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2400);
  }

  function switchView(viewName) {
    state.view = viewName;
    document.querySelectorAll(".view-section").forEach((sec) => {
      sec.classList.toggle("active", sec.id === `view-${viewName}`);
    });
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });
    playNote(PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)], 0.24, 0.045);
    if (viewName === "pass") {
      renderPassCanvas();
      renderDanmaku();
    }
    if (viewName === "squad") {
      squadTheater.renderSquadUI();
      squadTheater.resizeSquadCanvas();
    }
  }

  // ===== 游戏级鼠标交互系统 =====
  function initGameMouseFX() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const cursor = document.getElementById("game-cursor");
    const core = cursor.querySelector(".cursor-core");
    const hamsterSvg = cursor.querySelector(".hamster-cursor-svg");
    const ring = cursor.querySelector(".cursor-ring");
    const gateFounders = document.getElementById("gate-founders-frame");
    const trailCanvas = document.getElementById("cursor-trail-canvas");
    const ctx = trailCanvas.getContext("2d");

    function resize() {
      trailCanvas.width = window.innerWidth;
      trailCanvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    let rx = state.mouseX, ry = state.mouseY;
    let prevX = state.mouseX;
    let tiltDeg = 0;
    let gx = 0.5, gy = 0.5;
    const sparks = [];
    const ripples = [];
    let lastSpawn = 0;

    window.addEventListener("mousemove", (e) => {
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      tiltDeg = Math.max(-14, Math.min(14, tiltDeg + dx * 0.32));

      state.mouseX = e.clientX;
      state.mouseY = e.clientY;
      state.mouseNormX = e.clientX / Math.max(1, window.innerWidth);
      state.mouseNormY = 1.0 - e.clientY / Math.max(1, window.innerHeight);

      cursor.classList.add("visible");
      core.style.left = `${e.clientX}px`;
      core.style.top = `${e.clientY}px`;

      const hit = e.target.closest("button, a, input, select, canvas#squad-canvas, .interactive");
      const wasHovering = cursor.classList.contains("hovering");
      cursor.classList.toggle("hovering", Boolean(hit));
      if (hit && !wasHovering) playHoverTick();

      const now = performance.now();
      if (now - lastSpawn > 18) {
        lastSpawn = now;
        sparks.push({
          x: e.clientX + (Math.random() - 0.5) * 6,
          y: e.clientY + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 0.7,
          vy: -Math.random() * 0.85 - 0.25,
          life: 1,
          r: Math.random() * 1.8 + 0.7,
          red: Math.random() < 0.22
        });
        if (sparks.length > 90) sparks.shift();
      }
    });

    window.addEventListener("mouseleave", () => cursor.classList.remove("visible"));

    window.addEventListener("mousedown", (e) => {
      cursor.classList.add("pressing");
      ripples.push({ x: e.clientX, y: e.clientY, r: 4, maxR: 48, life: 1 });
      for (let i = 0; i < 9; i++) {
        const ang = (Math.PI * 2 * i) / 9 + Math.random() * 0.4;
        const spd = Math.random() * 2.4 + 1.1;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.4,
          life: 1,
          r: Math.random() * 2 + 0.8,
          red: i % 3 === 0
        });
      }
    });

    window.addEventListener("mouseup", () => cursor.classList.remove("pressing"));

    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        card.style.setProperty("--mx", `${px * 100}%`);
        card.style.setProperty("--my", `${py * 100}%`);
        const rxTilt = (0.5 - py) * 7;
        const ryTilt = (px - 0.5) * 9;
        card.style.transform = `perspective(800px) rotateX(${rxTilt}deg) rotateY(${ryTilt}deg) translateY(-3px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });

    const stageBox = document.getElementById("stage-ink-view");
    if (stageBox) {
      stageBox.addEventListener("mousemove", (e) => {
        const rect = stageBox.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        const img = document.getElementById("stage-totem-img");
        if (img && !document.getElementById("stage-totem-wrap").classList.contains("hidden")) {
          img.style.transform = `scale(1.045) translate(${-px * 14}px, ${-py * 10}px)`;
        }
        const pFrame = stageBox.querySelector(".portrait-frame");
        if (pFrame) {
          pFrame.style.transform = `perspective(700px) rotateX(${-py * 10}deg) rotateY(${px * 12}deg) scale(1.04)`;
        }
      });
      stageBox.addEventListener("mouseleave", () => {
        const img = document.getElementById("stage-totem-img");
        if (img) img.style.transform = "";
        const pFrame = stageBox.querySelector(".portrait-frame");
        if (pFrame) pFrame.style.transform = "";
      });
    }

    function loop() {
      rx += (state.mouseX - rx) * 0.18;
      ry += (state.mouseY - ry) * 0.18;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;

      if (hamsterSvg) {
        tiltDeg *= 0.84;
        if (Math.abs(tiltDeg) < 0.05) tiltDeg = 0;
        hamsterSvg.style.transform = `rotate(${tiltDeg.toFixed(2)}deg)`;
      }

      if (gateFounders && state.view === "gate") {
        gx += (state.mouseNormX - gx) * 0.06;
        gy += (1 - state.mouseNormY - gy) * 0.06;
        const dx = (gx - 0.5) * 26;
        const dy = (gy - 0.5) * 16;
        const rotY = (gx - 0.5) * 5.2;
        const rotX = (0.5 - gy) * 3.8;
        gateFounders.style.transform = `perspective(1200px) translate3d(${(-dx).toFixed(2)}px, ${(-dy).toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
        gateFounders.style.setProperty("--gx", `${(gx * 100).toFixed(1)}%`);
        gateFounders.style.setProperty("--gy", `${(gy * 100).toFixed(1)}%`);
      }

      ctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx; s.y += s.vy; s.life -= 0.028;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
        ctx.fillStyle = s.red ? `rgba(200, 62, 50, ${s.life * 0.78})` : `rgba(235, 226, 204, ${s.life * 0.68})`;
        ctx.fill();
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += (rp.maxR - rp.r) * 0.14; rp.life -= 0.04;
        if (rp.life <= 0) { ripples.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(235, 226, 204, ${rp.life * 0.5})`;
        ctx.lineWidth = 1.4 * rp.life;
        ctx.stroke();
      }

      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  // ===== 披挂：39位核验成员全量真实斗鱼头像 + 宽幅主舞台 =====
  function getFilteredAgents() {
    const kw = state.search.trim().toLowerCase();
    if (!kw) return CFG.agents;
    return CFG.agents.filter((a) =>
      a.name.toLowerCase().includes(kw) || (a.room && a.room.includes(kw))
    );
  }

  function renderRosterList() {
    const listWrap = document.getElementById("roster-list");
    const countEl = document.getElementById("roster-count");
    const filtered = getFilteredAgents();
    countEl.textContent = `${filtered.length} / ${CFG.agents.length} 位`;
    listWrap.innerHTML = "";

    if (!filtered.length) {
      listWrap.innerHTML = `<div class="roster-empty">未找到匹配成员，试试清空搜索词</div>`;
      return;
    }

    filtered.forEach((agent) => {
      const globalIdx = CFG.agents.findIndex((x) => x.id === agent.id) + 1;
      const row = document.createElement("button");
      row.className = `roster-row interactive${agent.id === state.selectedAgentId ? " active" : ""}`;
      row.setAttribute("role", "option");
      row.setAttribute("aria-selected", String(agent.id === state.selectedAgentId));

      const avatarWrap = document.createElement("div");
      avatarWrap.className = "row-avatar";
      if (agent.avatar) {
        const img = document.createElement("img");
        img.src = agent.avatar;
        img.alt = agent.name;
        img.loading = "lazy";
        img.referrerPolicy = "no-referrer";
        img.onerror = () => {
          avatarWrap.innerHTML = `<span class="row-seal-char" style="color:#e8cfa0">${agent.seal || agent.name[0]}</span>`;
        };
        avatarWrap.appendChild(img);
      } else {
        avatarWrap.innerHTML = `<span class="row-seal-char" style="color:#e8cfa0">${agent.seal || agent.name[0]}</span>`;
      }

      const info = document.createElement("div");
      info.className = "row-info";
      info.innerHTML = `<div class="row-name">${agent.name}</div>`;

      const meta = document.createElement("div");
      meta.className = "row-meta";
      meta.innerHTML = `
        <span class="row-idx">${String(globalIdx).padStart(2, "0")}</span>
        ${agent.room ? `<span class="row-div-dot">${agent.room}</span>` : ""}
      `;

      row.appendChild(avatarWrap);
      row.appendChild(info);
      row.appendChild(meta);

      row.addEventListener("click", () => {
        state.selectedAgentId = agent.id;
        renderRosterList();
        renderStage();
        playNote(329.63, 0.18, 0.04);
      });

      listWrap.appendChild(row);
    });
  }

  function renderStage() {
    const agent = CFG.agents.find((a) => a.id === state.selectedAgentId) || CFG.agents[0];

    document.getElementById("stage-name").textContent = agent.name;
    const pill = document.getElementById("stage-role-pill");
    if (agent.role) {
      pill.textContent = agent.role;
      pill.classList.remove("hidden");
    } else if (agent.room) {
      pill.textContent = `斗鱼 ${agent.room}`;
      pill.classList.remove("hidden");
    } else {
      pill.classList.add("hidden");
    }

    document.getElementById("stage-bio").textContent = agent.bio || "";

    const totemWrap = document.getElementById("stage-totem-wrap");
    const totemBg = document.getElementById("stage-totem-bg");
    const crestWrap = document.getElementById("stage-crest-wrap");
    const totemImg = document.getElementById("stage-totem-img");

    const chachaoList = Array.isArray(window.CHACHAO_POSTERS) ? window.CHACHAO_POSTERS : [];
    const matchedPoster = !agent.totem
      ? chachaoList.find((p) => (p.room && p.room === String(agent.room)) || (p.agentId && p.agentId === agent.id))
      : null;
    const stageVisualSrc = agent.totem || (matchedPoster ? matchedPoster.src : "");

    if (stageVisualSrc) {
      totemWrap.classList.remove("hidden");
      crestWrap.classList.add("hidden");
      totemImg.referrerPolicy = "no-referrer";
      totemImg.src = stageVisualSrc;
      totemImg.alt = `${agent.name} · ${agent.totemName || (matchedPoster ? "茶超官方定妆海报" : "图腾")}`;
      if (totemBg) totemBg.style.backgroundImage = `url('${stageVisualSrc}')`;
    } else {
      totemWrap.classList.add("hidden");
      crestWrap.classList.remove("hidden");
      crestWrap.innerHTML = `
        <div class="portrait-backdrop" style="background-image:url('${agent.avatar || ""}')"></div>
        <div class="crest-bg-char">${agent.seal || agent.name[0]}</div>
        <div class="portrait-frame">
          <img class="portrait-img" src="${agent.avatar || ""}" alt="${agent.name}" referrerpolicy="no-referrer" />
        </div>
        <div class="crest-totem-name">CSTG · 斗鱼房间 ${agent.room}</div>
      `;
      const pImg = crestWrap.querySelector(".portrait-img");
      if (pImg) {
        pImg.onerror = () => {
          const frame = crestWrap.querySelector(".portrait-frame");
          if (frame) {
            frame.className = "crest-seal-core";
            frame.innerHTML = `<span class="crest-seal-char">${agent.seal || agent.name[0]}</span>`;
          }
        };
      }
    }

    document.getElementById("scroll-seal").textContent = agent.seal || agent.name[0];
    document.getElementById("scroll-totem-label").textContent = agent.totemName || `斗鱼房间 ${agent.room}`;
    document.getElementById("scroll-name").textContent = agent.name;
    document.getElementById("scroll-quote").textContent = agent.scrollQuote || agent.bio;
    document.getElementById("scroll-bio").textContent = agent.bio || "";

    document.getElementById("stage-ink-view").classList.toggle("hidden", state.scrollMode);
    document.getElementById("stage-scroll-view").classList.toggle("hidden", !state.scrollMode);
    document.getElementById("scroll-mode-btn").querySelector("span").textContent = state.scrollMode
      ? "返回玄墨舞台"
      : "展开《影神图》古卷";

    document.getElementById("stage-tags").innerHTML = (agent.tags || [])
      .map((t) => `<span class="stage-meta-text">${t}</span>`)
      .join(`<span class="meta-diamond" aria-hidden="true">◆</span>`);

    const cta = document.getElementById("stage-room-cta");
    cta.href = `https://www.douyu.com/${agent.room}`;
    cta.querySelector("span").textContent = `直达斗鱼 ${agent.room}`;
  }

  // ===== 团播篇：60fps 交互沙盘引擎（10大可玩机关 + 真实头像棋子 + 手绘战术笔） =====
  const LANGTUAN_CAST = ["alang", "lili", "yuxiang", "keke", "meiya", "sumojiang", "naigai", "qianhan", "xiajiyu"];
  const sq = {
    w: 800,
    h: 440,
    t: 0,
    mx: 0.5,
    my: 0.5,
    drawing: false,
    strokes: [],
    particles: [],
    popups: [],
    // 1) 特工选拔星盘
    selIdx: 0,
    selSpin: 0,
    // 2) 带鱼 PK
    pkYinzi: 46,
    bites: 0,
    combo: 0,
    lastBiteTime: 0,
    chopAnim: 0,
    pkWon: false,
    // 3) OB 沙盘 + 手绘战术笔
    formation: 0,
    tokens: [],
    // 4) 一碗水端平天平
    tilt: 0,
    tiltVel: 0,
    balancedSec: 0,
    // 5) 决赛合唱
    rockets: [],
    chorusPulse: 0.4,
    // 6) 茶超摆大巴点球
    busMode: false,
    goals: 0,
    streak: 0,
    saves: 0,
    ball: { x: 0.5, y: 0.82, tx: 0.5, ty: 0.82, flying: false, prog: 0, sx: 0.5, sy: 0.82, trail: [] },
    keeper: { x: 0.5, dir: 1, diveX: 0.5, diving: false },
    netRipple: 0,
    // 7) 茶超训练营（0双球带训 | 1晚间BO5 | 2膝盖夹球赛 | 3护具复盘）
    campMode: 0,
    clampBoost: 0,
    // 8) 压哨双火箭
    rescueScore: 60,
    rescueTimer: 5.0,
    rescued: false,
    twinRockets: [],
    // 9) 带病 OB 仪
    temp: 38.4,
    love: 99,
    refuseCount: 0,
    // 10) 茶超围巾定制
    scarfTheme: 0
  };

  function spawnSquadBurst(x, y, count = 16, vermilion = false) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = Math.random() * 3.4 + 1.2;
      sq.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.8,
        life: 1,
        r: Math.random() * 2.4 + 1,
        vermilion: vermilion || i % 3 === 0
      });
    }
  }

  function spawnPopup(x, y, text, color = "#ebe2cc") {
    sq.popups.push({ x, y, text, color, life: 1, vy: -0.65 });
  }

  function applyFormationTargets() {
    const f = sq.formation;
    const layouts = [
      [[0.5,0.2],[0.34,0.35],[0.66,0.35],[0.22,0.53],[0.5,0.51],[0.78,0.53],[0.34,0.71],[0.66,0.71],[0.5,0.82]],
      Array.from({ length: 9 }, (_, i) => [0.5 + Math.cos((i / 9) * Math.PI * 2) * 0.3, 0.5 + Math.sin((i / 9) * Math.PI * 2) * 0.28]),
      [[0.18,0.3],[0.26,0.5],[0.18,0.7],[0.5,0.26],[0.5,0.5],[0.5,0.74],[0.82,0.3],[0.74,0.5],[0.82,0.7]]
    ];
    const pts = layouts[f % layouts.length];
    sq.tokens.forEach((tk, i) => {
      tk.tx = pts[i][0];
      tk.ty = pts[i][1];
    });
  }

  function resetSceneState(sceneId) {
    sq.particles = [];
    sq.popups = [];
    sq.strokes = [];
    sq.drawing = false;
    if (sceneId === "selection") {
      sq.selIdx = 0; sq.selSpin = 0;
    } else if (sceneId === "hairtail") {
      sq.pkYinzi = 46; sq.bites = 0; sq.combo = 0; sq.chopAnim = 0; sq.pkWon = false;
    } else if (sceneId === "tactics") {
      sq.formation = 0;
      sq.tokens = LANGTUAN_CAST.map((id, i) => {
        const ag = CFG.agents.find((a) => a.id === id);
        return { id, name: ag ? ag.name : id, seal: ag ? ag.seal : "特", x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
      });
      applyFormationTargets();
    } else if (sceneId === "rules") {
      sq.tilt = 0.08; sq.tiltVel = 0; sq.balancedSec = 0;
    } else if (sceneId === "finale") {
      sq.rockets = []; sq.chorusPulse = 0.5;
    } else if (sceneId === "penalty") {
      sq.ball = { x: 0.5, y: 0.82, tx: 0.5, ty: 0.82, flying: false, prog: 0, sx: 0.5, sy: 0.82, trail: [] };
      sq.keeper = { x: 0.5, dir: 1, diveX: 0.5, diving: false };
      sq.netRipple = 0;
    } else if (sceneId === "camp") {
      sq.campMode = 0; sq.clampBoost = 0;
    } else if (sceneId === "rockets") {
      sq.rescueScore = 60; sq.rescueTimer = 5.0; sq.rescued = false; sq.twinRockets = [];
    } else if (sceneId === "sickob") {
      sq.temp = 38.4; sq.love = 99; sq.refuseCount = 0;
    }
  }

  function triggerHairtailBite(px, py, extraBoost = 0) {
    if (sq.pkWon) return;
    const now = performance.now();
    sq.combo = now - sq.lastBiteTime < 900 ? sq.combo + 1 : 1;
    sq.lastBiteTime = now;
    sq.bites += 1;
    sq.chopAnim = 1;
    const boost = 6.5 + Math.min(6, sq.combo * 0.9) + extraBoost;
    sq.pkYinzi = Math.min(100, sq.pkYinzi + boost);
    playNote(PENTATONIC[sq.bites % PENTATONIC.length], 0.18, 0.045);
    const lines = ["不喊不叫！", "闷头干饭中…", "带鱼真香", "分数自己涨了", "一碗水端平", "稳如老狗"];
    spawnSquadBurst(px || sq.w * 0.5, py || sq.h * 0.56, 14, sq.combo >= 4);
    spawnPopup(px || sq.w * 0.5, (py || sq.h * 0.52) - 20, sq.combo >= 4 ? `${sq.combo}连干饭！` : lines[sq.bites % lines.length]);
    if (sq.pkYinzi >= 100) {
      sq.pkWon = true;
      playChord([0, 2, 4, 5]);
      spawnSquadBurst(sq.w * 0.5, sq.h * 0.45, 38, true);
      spawnPopup(sq.w * 0.5, sq.h * 0.34, "带鱼破阵 · PK 胜！", "#c83e32");
    }
    updateSquadHUDTop();
  }

  function launchFinaleRocket(x, y) {
    const rx = x ?? (sq.w * (0.2 + Math.random() * 0.6));
    sq.rockets.push({ x: rx, y: sq.h + 10, ty: y ?? (sq.h * (0.2 + Math.random() * 0.25)), vy: -9.5 });
    sq.chorusPulse = 1.1;
    playNote(PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)], 0.26, 0.04);
  }

  function triggerRescueRockets() {
    sq.rescued = true;
    sq.twinRockets = [
      { x: sq.w * 0.26, y: sq.h + 20, vy: -11, done: false },
      { x: sq.w * 0.74, y: sq.h + 45, vy: -11, done: false }
    ];
    playChord([0, 2, 3, 5]);
    spawnPopup(sq.w * 0.5, sq.h * 0.36, "日出哥压哨两发火箭驰援！菲菲感动落泪！", "#ebe2cc");
  }

  function shootPenalty(nx, ny) {
    if (sq.ball.flying) return;
    sq.ball.flying = true;
    sq.ball.prog = 0;
    sq.ball.sx = 0.5;
    sq.ball.sy = 0.82;
    sq.ball.tx = Math.max(0.24, Math.min(0.76, nx));
    sq.ball.ty = Math.max(0.16, Math.min(0.42, ny));
    sq.ball.trail = [];
    sq.keeper.diving = true;
    sq.keeper.diveX = sq.busMode
      ? sq.ball.tx + (Math.random() - 0.5) * 0.08
      : 0.3 + Math.random() * 0.4;
    playNote(261.63, 0.12, 0.05);
  }

  function updateSquadHUDTop() {
    const hud = document.getElementById("squad-hud-top");
    if (!hud) return;
    const sc = state.squadScene;
    if (sc === "selection") {
      const ag = CFG.agents.find((a) => a.id === LANGTUAN_CAST[sq.selIdx]) || CFG.agents[0];
      hud.innerHTML = `
        <span class="hud-pill">当前锁定：${ag.name} · 斗鱼 ${ag.room}</span>
        <span class="hud-pill">09.24 阿郎选拔官宣 · 9 位特工星盘</span>
      `;
    } else if (sc === "hairtail") {
      hud.innerHTML = `
        <span class="hud-pill">寅子 71415 · ${Math.round(sq.pkYinzi)}%</span>
        <span class="hud-pill ${sq.pkWon ? "alert" : ""}">${sq.pkWon ? "胜局已定 · 闷头吃带鱼" : `已夹带鱼 ${sq.bites} 口 · ${sq.combo} 连击`}</span>
      `;
    } else if (sc === "tactics") {
      const fNames = ["特工集结阵", "深夜查房阵", "一碗水端平"];
      hud.innerHTML = `
        <span class="hud-pill">阵型：${fNames[sq.formation]}</span>
        <span class="hud-pill">按住鼠标直接手绘流金战术路线</span>
      `;
    } else if (sc === "rules") {
      const ok = Math.abs(sq.tilt) < 0.14;
      hud.innerHTML = `
        <span class="hud-pill ${ok ? "" : "alert"}">${ok ? "端平状态 · 不参与开条" : "天平倾斜！快端平！"}</span>
        <span class="hud-pill">平稳端住 ${sq.balancedSec.toFixed(1)} 秒</span>
      `;
    } else if (sc === "finale") {
      hud.innerHTML = `
        <span class="hud-pill">10月末 · 总决赛颁奖 & 全员合唱</span>
        <span class="hud-pill">点击舞台任意处放飞全员火箭</span>
      `;
    } else if (sc === "penalty") {
      hud.innerHTML = `
        <span class="hud-pill">破门 ${sq.goals} · 连胜 ${sq.streak} · 扑救 ${sq.saves}</span>
        <span class="hud-pill ${sq.busMode ? "alert" : ""}">${sq.busMode ? "寅教练指令：全员摆大巴死守！" : "点击球门任意位置起脚射门"}</span>
      `;
    } else if (sc === "camp") {
      const mNames = ["午后 2H · 双球带训", "入夜 · 5v5 BO5 对抗", "趣味赛 · 膝盖夹球冲刺", "鱼吧热议 · 护具与规则复盘"];
      hud.innerHTML = `
        <span class="hud-pill">${mNames[sq.campMode]}</span>
        <span class="hud-pill">午夜抹抹茶主办 · 12月进行中</span>
      `;
    } else if (sc === "rockets") {
      hud.innerHTML = `
        <span class="hud-pill ${sq.rescued ? "" : "alert"}">积分：${Math.round(sq.rescueScore)} ${sq.rescued ? "· 压哨翻盘！" : `· 倒计时 ${sq.rescueTimer.toFixed(1)}s`}</span>
        <span class="hud-pill">12.04 抹茶场 · 日出哥双火箭</span>
      `;
    } else if (sc === "sickob") {
      hud.innerHTML = `
        <span class="hud-pill alert">体温 ${sq.temp.toFixed(1)}°C · 坚持 OB 看球</span>
        <span class="hud-pill">足球真爱度 ${sq.love}% · 已回绝劝休 ${sq.refuseCount} 次</span>
      `;
    } else if (sc === "merch") {
      const themes = ["玄墨流金款", "古朱砂炽焰款", "旧宣纸素雅款"];
      hud.innerHTML = `
        <span class="hud-pill">围巾样式：${themes[sq.scarfTheme]}</span>
        <span class="hud-pill">12.01 围巾筹备 · 12.04 积分查询站上线</span>
      `;
    }
  }

  function renderSquadControls() {
    const wrap = document.getElementById("squad-controls");
    const sc = state.squadScene;
    wrap.innerHTML = "";

    const addBtn = (label, primary, onClick) => {
      const b = document.createElement("button");
      b.className = `${primary ? "game-btn-primary" : "game-btn-ghost"} sm interactive`;
      b.innerHTML = `<span>${label}</span>`;
      b.addEventListener("click", onClick);
      wrap.appendChild(b);
    };

    if (sc === "selection") {
      addBtn("随机抽签查房", true, () => {
        sq.selSpin = 1.6;
        sq.selIdx = (sq.selIdx + 1 + Math.floor(Math.random() * 7)) % LANGTUAN_CAST.length;
        const ag = CFG.agents.find((a) => a.id === LANGTUAN_CAST[sq.selIdx]);
        playChord([0, 2, 4]);
        spawnSquadBurst(sq.w * 0.5, sq.h * 0.46, 20, false);
        if (ag) spawnPopup(sq.w * 0.5, sq.h * 0.36, `锁定特工：${ag.name}！`);
        updateSquadHUDTop();
      });
      addBtn("查看该特工披挂", false, () => {
        state.selectedAgentId = LANGTUAN_CAST[sq.selIdx];
        renderRosterList();
        renderStage();
        switchView("roster");
      });
    } else if (sc === "hairtail") {
      addBtn("夹一块带鱼", true, () => triggerHairtailBite());
      addBtn("蘸点醋暴击", false, () => triggerHairtailBite(sq.w * 0.5, sq.h * 0.5, 10));
      addBtn("重置 PK", false, () => { resetSceneState("hairtail"); updateSquadHUDTop(); });
    } else if (sc === "tactics") {
      ["特工集结阵", "深夜查房阵", "一碗水端平"].forEach((name, idx) => {
        addBtn(name, sq.formation === idx, () => {
          sq.formation = idx;
          applyFormationTargets();
          playNote(PENTATONIC[idx + 1], 0.2, 0.04);
          updateSquadHUDTop();
          renderSquadControls();
        });
      });
      addBtn("清空笔迹", false, () => { sq.strokes = []; playNote(261.63, 0.14, 0.03); });
    } else if (sc === "rules") {
      addBtn("← 往左端平", false, () => { sq.tiltVel -= 0.028; playNote(293.66, 0.14, 0.035); });
      addBtn("往右端平 →", false, () => { sq.tiltVel += 0.028; playNote(329.63, 0.14, 0.035); });
      addBtn("深夜查房献唱", true, () => {
        playChord([0, 2, 4, 5]);
        spawnPopup(sq.w * 0.5, sq.h * 0.34, "“没看直播就是两个世界的人！”");
        spawnSquadBurst(sq.w * 0.5, sq.h * 0.48, 18, false);
      });
    } else if (sc === "finale") {
      addBtn("全员发火箭", true, () => {
        for (let i = 0; i < 4; i++) setTimeout(() => launchFinaleRocket(), i * 140);
      });
      addBtn("大合唱共鸣", false, () => {
        sq.chorusPulse = 1.5;
        playChord([0, 2, 4, 5]);
        spawnPopup(sq.w * 0.5, sq.h * 0.34, "♪ 寅子 × 阿飞 · 全场 CSTG 大合唱 ♪");
      });
    } else if (sc === "penalty") {
      addBtn(sq.busMode ? "解除摆大巴" : "寅教练：摆大巴", true, () => {
        sq.busMode = !sq.busMode;
        playNote(sq.busMode ? 261.63 : 392.0, 0.22, 0.045);
        spawnPopup(sq.w * 0.5, sq.h * 0.44, sq.busMode ? "全员回防摆大巴！" : "拉开阵型点球决胜！");
        updateSquadHUDTop();
        renderSquadControls();
      });
      addBtn("随机抽射一脚", false, () => shootPenalty(0.3 + Math.random() * 0.4, 0.18 + Math.random() * 0.18));
    } else if (sc === "camp") {
      ["双球带训", "5v5 BO5", "膝盖夹球赛", "护具复盘"].forEach((name, idx) => {
        addBtn(name, sq.campMode === idx, () => {
          sq.campMode = idx;
          playNote(PENTATONIC[idx + 1], 0.2, 0.04);
          updateSquadHUDTop();
          renderSquadControls();
        });
      });
    } else if (sc === "rockets") {
      addBtn(sq.rescued ? "再放一次双火箭" : "压哨发射两发火箭", true, () => {
        if (sq.rescued) { sq.rescueScore = 60; sq.rescueTimer = 5.0; sq.rescued = false; }
        triggerRescueRockets();
        updateSquadHUDTop();
        renderSquadControls();
      });
    } else if (sc === "sickob") {
      addBtn("劝哥早点休息", true, () => {
        sq.refuseCount += 1;
        sq.love = Math.min(999, sq.love + 11);
        const lines = [
          "不行！这场茶超球太好看了必须 OB！",
          "咳咳…没事，再看最后一局点球！",
          "对足球绝对是真爱，休息不了！",
          "水友别劝了，寅教练还得指导站位呢！"
        ];
        playNote(392.0, 0.2, 0.045);
        spawnSquadBurst(sq.w * 0.5, sq.h * 0.48, 16, true);
        spawnPopup(sq.w * 0.5, sq.h * 0.36, lines[sq.refuseCount % lines.length], "#f7c7be");
        updateSquadHUDTop();
      });
      addBtn("端杯温水续命", false, () => {
        sq.temp = Math.max(36.8, sq.temp - 0.2);
        playNote(440.0, 0.2, 0.04);
        spawnPopup(sq.w * 0.5, sq.h * 0.36, "润润嗓子，继续解说！");
        updateSquadHUDTop();
      });
    } else if (sc === "merch") {
      ["玄墨流金", "古朱砂", "旧宣纸"].forEach((name, idx) => {
        addBtn(name, sq.scarfTheme === idx, () => {
          sq.scarfTheme = idx;
          playNote(PENTATONIC[idx + 2], 0.18, 0.04);
          updateSquadHUDTop();
          renderSquadControls();
        });
      });
    }
  }

  function renderSquadUI() {
    const ev = CFG.squadEvents[state.squadEvent];
    if (!ev) return;
    if (!ev.scenes.some((s) => s.id === state.squadScene)) {
      state.squadScene = ev.scenes[0].id;
      resetSceneState(state.squadScene);
    }

    document.querySelectorAll(".squad-tab").forEach((btn) => {
      const active = btn.dataset.event === state.squadEvent;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    document.getElementById("squad-badge").textContent = ev.badge;
    document.getElementById("squad-title").textContent = ev.title;
    document.getElementById("squad-subtitle").textContent = ev.subtitle;
    document.getElementById("squad-seal").textContent = ev.seal;

    // 交互时间轴星轨
    const tlWrap = document.getElementById("squad-timeline");
    tlWrap.innerHTML = "";
    (ev.timeline || []).forEach((node) => {
      const b = document.createElement("button");
      b.className = `timeline-node interactive${node.sceneId === state.squadScene ? " active" : ""}`;
      b.innerHTML = `<span class="tl-date">${node.date}</span><span class="tl-label">${node.label}</span>`;
      b.addEventListener("click", () => {
        state.squadScene = node.sceneId;
        resetSceneState(node.sceneId);
        renderSquadUI();
        playNote(392.0, 0.18, 0.04);
      });
      tlWrap.appendChild(b);
    });

    // 左侧机关列表
    const list = document.getElementById("squad-scene-list");
    list.innerHTML = "";
    ev.scenes.forEach((sc) => {
      const btn = document.createElement("button");
      btn.className = `squad-scene-btn interactive${sc.id === state.squadScene ? " active" : ""}`;
      btn.innerHTML = `
        <span class="scene-num">${sc.num}</span>
        <span class="scene-meta">
          <span class="scene-label">${sc.label}</span>
          <span class="scene-tag">${sc.tag}</span>
        </span>
      `;
      btn.addEventListener("click", () => {
        state.squadScene = sc.id;
        resetSceneState(sc.id);
        renderSquadUI();
        playNote(392.0, 0.2, 0.04);
      });
      list.appendChild(btn);
    });

    const curScene = ev.scenes.find((s) => s.id === state.squadScene) || ev.scenes[0];
    document.getElementById("squad-tip").textContent = curScene.tip;

    // 出镜成员快跳（均来自 39 位核验名单）
    const castWrap = document.getElementById("squad-cast-strip");
    castWrap.innerHTML = "";
    ev.castIds.forEach((id) => {
      getAvatarImg(id);
      const ag = CFG.agents.find((a) => a.id === id);
      if (!ag) return;
      const chip = document.createElement("button");
      chip.className = "squad-cast-chip interactive";
      chip.innerHTML = `<img src="${ag.avatar}" alt="${ag.name}" referrerpolicy="no-referrer" /><span>${ag.name}</span>`;
      chip.addEventListener("click", () => {
        state.selectedAgentId = ag.id;
        renderRosterList();
        renderStage();
        switchView("roster");
      });
      castWrap.appendChild(chip);
    });

    document.getElementById("squad-links").innerHTML = ev.links
      .map((l) => `<a class="link-subtle interactive" href="${l.url}" target="_blank" rel="noopener">${l.label} ↗</a>`)
      .join("");

    updateSquadHUDTop();
    renderSquadControls();
  }

  function resizeSquadCanvas() {
    const stage = document.getElementById("squad-canvas-stage");
    const canvas = document.getElementById("squad-canvas");
    if (!stage || !canvas) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    sq.w = rect.width;
    sq.h = rect.height;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initSquadTheater() {
    const canvas = document.getElementById("squad-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    resetSceneState("selection");
    window.addEventListener("resize", resizeSquadCanvas);

    canvas.addEventListener("mousedown", (e) => {
      if (state.squadScene === "tactics") {
        const rect = canvas.getBoundingClientRect();
        sq.drawing = true;
        sq.strokes.push([{ x: e.clientX - rect.left, y: e.clientY - rect.top }]);
        if (sq.strokes.length > 10) sq.strokes.shift();
      }
    });

    window.addEventListener("mouseup", () => { sq.drawing = false; });

    canvas.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      sq.mx = x / Math.max(1, rect.width);
      sq.my = y / Math.max(1, rect.height);
      if (sq.drawing && state.squadScene === "tactics" && sq.strokes.length) {
        const cur = sq.strokes[sq.strokes.length - 1];
        const last = cur[cur.length - 1];
        if (!last || Math.hypot(x - last.x, y - last.y) > 4) {
          cur.push({ x, y });
        }
      }
    });

    canvas.addEventListener("click", (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const nx = x / rect.width;
      const ny = y / rect.height;

      if (state.squadScene === "selection") {
        const cx = sq.w * 0.5, cy = sq.h * 0.48, rad = Math.min(sq.w, sq.h) * 0.31;
        let hit = -1;
        LANGTUAN_CAST.forEach((_, i) => {
          const ang = (i / LANGTUAN_CAST.length) * Math.PI * 2 + sq.t * 0.22;
          const px = cx + Math.cos(ang) * rad;
          const py = cy + Math.sin(ang) * rad;
          if (Math.hypot(px - x, py - y) < 30) hit = i;
        });
        sq.selIdx = hit >= 0 ? hit : (sq.selIdx + 1) % LANGTUAN_CAST.length;
        const ag = CFG.agents.find((a) => a.id === LANGTUAN_CAST[sq.selIdx]);
        playNote(PENTATONIC[sq.selIdx % PENTATONIC.length], 0.2, 0.04);
        spawnSquadBurst(x, y, 14, false);
        if (ag) spawnPopup(cx, cy - 54, `${ag.name} · 斗鱼 ${ag.room}`);
        updateSquadHUDTop();
      } else if (state.squadScene === "hairtail") {
        triggerHairtailBite(x, y);
      } else if (state.squadScene === "tactics") {
        sq.tokens.forEach((tk) => {
          if (Math.hypot(tk.x * sq.w - x, tk.y * sq.h - y) < 30) {
            const quotes = ["没看直播就是两个世界的人", "一碗水端平！", "寅教练正在 OB", "绝密行动执行中", "咔咔就是干"];
            spawnSquadBurst(tk.x * sq.w, tk.y * sq.h, 12, false);
            spawnPopup(tk.x * sq.w, tk.y * sq.h - 26, `${tk.name}：${quotes[Math.floor(Math.random() * quotes.length)]}`);
            playNote(440.0, 0.16, 0.04);
          }
        });
      } else if (state.squadScene === "rules") {
        sq.tiltVel += nx < 0.5 ? -0.025 : 0.025;
        playNote(nx < 0.5 ? 293.66 : 329.63, 0.14, 0.035);
      } else if (state.squadScene === "finale") {
        launchFinaleRocket(x, Math.min(y, sq.h * 0.48));
      } else if (state.squadScene === "penalty") {
        shootPenalty(nx, ny);
      } else if (state.squadScene === "camp") {
        if (sq.campMode === 2) {
          sq.clampBoost = 1.4;
          spawnPopup(x, y - 16, "夹紧球冲鸭！");
          playNote(440.0, 0.16, 0.04);
        } else {
          sq.campMode = (sq.campMode + 1) % 4;
          updateSquadHUDTop();
          renderSquadControls();
          playNote(392.0, 0.18, 0.04);
        }
      } else if (state.squadScene === "rockets") {
        if (sq.rescued) { sq.rescueScore = 60; sq.rescueTimer = 5.0; sq.rescued = false; }
        triggerRescueRockets();
        updateSquadHUDTop();
        renderSquadControls();
      } else if (state.squadScene === "sickob") {
        sq.refuseCount += 1;
        sq.love = Math.min(999, sq.love + 11);
        spawnSquadBurst(x, y, 16, true);
        spawnPopup(x, y - 16, "咳咳…这球太好看了必须 OB！");
        playNote(392.0, 0.18, 0.04);
        updateSquadHUDTop();
      } else if (state.squadScene === "merch") {
        sq.scarfTheme = (sq.scarfTheme + 1) % 3;
        playNote(392.0, 0.18, 0.04);
        updateSquadHUDTop();
        renderSquadControls();
      }
    });

    function drawInkPitch(w, h) {
      ctx.save();
      ctx.strokeStyle = "rgba(191, 160, 101, 0.18)";
      ctx.lineWidth = 1.2;
      const padX = w * 0.11, padY = h * 0.14;
      ctx.strokeRect(padX, padY, w - padX * 2, h - padY * 2);
      ctx.beginPath();
      ctx.moveTo(w * 0.5, padY);
      ctx.lineTo(w * 0.5, h - padY);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, Math.min(w, h) * 0.14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    function loop() {
      if (state.view === "squad" && sq.w > 10) {
        sq.t += 0.016;
        const w = sq.w, h = sq.h;
        ctx.clearRect(0, 0, w, h);

        // 鼠标暖金探照灯底韵
        const glow = ctx.createRadialGradient(sq.mx * w, sq.my * h, 10, sq.mx * w, sq.my * h, 240);
        glow.addColorStop(0, "rgba(232, 207, 160, 0.09)");
        glow.addColorStop(1, "transparent");
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        const sc = state.squadScene;

        if (sc === "selection") {
          // 1. 特工选拔星盘
          const cx = w * 0.5, cy = h * 0.48, rad = Math.min(w, h) * 0.31;
          sq.selSpin *= 0.92;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(191, 160, 101, 0.28)";
          ctx.setLineDash([4, 8]);
          ctx.stroke();
          ctx.setLineDash([]);

          const selAng = (sq.selIdx / LANGTUAN_CAST.length) * Math.PI * 2 + sq.t * 0.22 + sq.selSpin;
          const sx = cx + Math.cos(selAng) * rad;
          const sy = cy + Math.sin(selAng) * rad;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(sx, sy);
          ctx.strokeStyle = "rgba(200, 62, 50, 0.65)";
          ctx.lineWidth = 2;
          ctx.stroke();

          LANGTUAN_CAST.forEach((id, i) => {
            const ag = CFG.agents.find((a) => a.id === id);
            const ang = (i / LANGTUAN_CAST.length) * Math.PI * 2 + sq.t * 0.22 + sq.selSpin;
            const px = cx + Math.cos(ang) * rad;
            const py = cy + Math.sin(ang) * rad;
            const isSel = i === sq.selIdx;
            drawAvatarCircle(ctx, id, ag ? ag.seal : "特", px, py, isSel ? 26 : 19, isSel);
            ctx.fillStyle = isSel ? "#ebe2cc" : "rgba(235, 226, 204, 0.65)";
            ctx.font = isSel ? "700 12px 'Noto Serif SC', serif" : "500 10.5px 'Noto Serif SC', serif";
            ctx.textAlign = "center";
            ctx.fillText(ag ? ag.name.slice(0, 4) : id, px, py + (isSel ? 38 : 30));
          });

          const curAg = CFG.agents.find((a) => a.id === LANGTUAN_CAST[sq.selIdx]);
          drawAvatarCircle(ctx, curAg ? curAg.id : "alang", curAg ? curAg.seal : "郎", cx, cy, 34, true);
          ctx.fillStyle = "#ebe2cc";
          ctx.font = "700 14px 'Noto Serif SC', serif";
          ctx.textAlign = "center";
          ctx.fillText(curAg ? curAg.name : "", cx, cy + 50);
        } else if (sc === "hairtail") {
          // 2. 闷头吃带鱼 PK 动画
          const barW = w * 0.76, barX = w * 0.12, barY = h * 0.24;
          const splitX = barX + barW * (sq.pkYinzi / 100);

          ctx.fillStyle = "rgba(235, 226, 204, 0.08)";
          ctx.fillRect(barX, barY, barW, 18);
          const g1 = ctx.createLinearGradient(barX, 0, splitX, 0);
          g1.addColorStop(0, "#bfa065");
          g1.addColorStop(1, "#ebe2cc");
          ctx.fillStyle = g1;
          ctx.fillRect(barX, barY, Math.max(0, splitX - barX), 18);
          ctx.fillStyle = "rgba(159, 39, 29, 0.65)";
          ctx.fillRect(splitX, barY, Math.max(0, barX + barW - splitX), 18);
          ctx.fillStyle = "#fff4dc";
          ctx.fillRect(splitX - 2, barY - 5, 4, 28);

          drawAvatarCircle(ctx, "yinzi", "猴", barX - 28, barY + 9, 18, true);
          drawAvatarCircle(ctx, "diwang", "帝", barX + barW + 28, barY + 9, 18, false);

          ctx.font = "600 13px 'Noto Serif SC', serif";
          ctx.fillStyle = "#ebe2cc";
          ctx.textAlign = "left";
          ctx.fillText("寅子 71415（闷头干饭）", barX, barY - 10);
          ctx.textAlign = "right";
          ctx.fillStyle = "#c83e32";
          ctx.fillText("帝王 & 尐表哥", barX + barW, barY - 10);

          const cx = w * 0.5, cy = h * 0.56;
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(cx, cy + 16, 122, 36, 0, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(20, 17, 13, 0.92)";
          ctx.fill();
          ctx.strokeStyle = "rgba(232, 207, 160, 0.48)";
          ctx.lineWidth = 1.6;
          ctx.stroke();

          for (let i = -1; i <= 1; i++) {
            ctx.save();
            ctx.translate(cx + i * 44, cy + 12 + Math.abs(i) * 4);
            ctx.rotate(i * 0.14);
            ctx.fillStyle = "#d5b26f";
            ctx.beginPath();
            ctx.roundRect(-24, -10, 48, 20, 6);
            ctx.fill();
            ctx.strokeStyle = "#6c4f2e";
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.restore();
          }

          for (let i = 0; i < 4; i++) {
            const sy = cy - 12 - ((sq.t * 28 + i * 24) % 72);
            const sx = cx - 45 + i * 30 + Math.sin(sq.t * 2 + i) * 8;
            ctx.strokeStyle = `rgba(235, 226, 204, ${0.24 * (1 - (cy - sy) / 86)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.quadraticCurveTo(sx + 6, sy - 10, sx - 4, sy - 20);
            ctx.stroke();
          }

          sq.chopAnim *= 0.86;
          const dip = Math.sin(sq.chopAnim * Math.PI) * 26;
          ctx.strokeStyle = "#ebe2cc";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx + 120, cy - 95 + dip);
          ctx.lineTo(cx + 10, cy + 4 + dip);
          ctx.moveTo(cx + 132, cy - 82 + dip);
          ctx.lineTo(cx + 22, cy + 12 + dip);
          ctx.stroke();

          if (sq.pkWon) {
            ctx.save();
            ctx.translate(cx, cy - 58);
            ctx.rotate(-0.12);
            ctx.fillStyle = "#9f271d";
            ctx.fillRect(-74, -26, 148, 52);
            ctx.strokeStyle = "#ebe2cc";
            ctx.lineWidth = 1.6;
            ctx.strokeRect(-68, -20, 136, 40);
            ctx.fillStyle = "#faf2df";
            ctx.font = "700 22px 'Ma Shan Zheng', serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("带鱼破阵 · 胜", 0, 1);
            ctx.restore();
          }
          ctx.restore();
        } else if (sc === "tactics") {
          // 3. 寅教练 OB 战术画板（带真实头像 + 手绘流金路线）
          drawInkPitch(w, h);
          const scanR = (sq.t * 90) % (Math.min(w, h) * 0.48);
          ctx.beginPath();
          ctx.arc(w * 0.5, h * 0.5, scanR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(191, 160, 101, ${0.26 * (1 - scanR / (Math.min(w, h) * 0.48))})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.strokeStyle = "rgba(235, 226, 204, 0.14)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          sq.tokens.forEach((tk, i) => {
            tk.x += (tk.tx - tk.x) * 0.08;
            tk.y += (tk.ty - tk.y) * 0.08;
            const next = sq.tokens[(i + 1) % sq.tokens.length];
            ctx.moveTo(tk.x * w, tk.y * h);
            ctx.lineTo(next.x * w, next.y * h);
          });
          ctx.stroke();

          // 绘制用户手绘的流金战术笔迹
          sq.strokes.forEach((pts) => {
            if (pts.length < 2) return;
            ctx.save();
            ctx.beginPath();
            pts.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
            ctx.strokeStyle = "rgba(235, 226, 204, 0.78)";
            ctx.lineWidth = 2.6;
            ctx.lineCap = "round";
            ctx.stroke();
            ctx.restore();
          });

          sq.tokens.forEach((tk, i) => {
            const x = tk.x * w + Math.sin(sq.t * 1.8 + i) * 2.5;
            const y = tk.y * h + Math.cos(sq.t * 1.6 + i) * 2.5;
            const hover = Math.hypot(x - sq.mx * w, y - sq.my * h) < 28;
            drawAvatarCircle(ctx, tk.id, tk.seal, x, y, hover ? 23 : 18, hover);
            ctx.fillStyle = hover ? "#ebe2cc" : "rgba(235, 226, 204, 0.72)";
            ctx.font = "600 10.5px 'Noto Serif SC', serif";
            ctx.textAlign = "center";
            ctx.fillText(tk.name.slice(0, 3), x, y + 30);
          });
        } else if (sc === "rules") {
          // 4. 一碗水端平物理天平
          sq.tiltVel += Math.sin(sq.t * 1.7) * 0.00055 + (sq.mx - 0.5) * 0.0012;
          sq.tiltVel *= 0.96;
          sq.tilt = Math.max(-0.42, Math.min(0.42, sq.tilt + sq.tiltVel));
          if (Math.abs(sq.tilt) < 0.14) sq.balancedSec += 0.016;
          if (Math.floor(sq.t * 60) % 12 === 0) updateSquadHUDTop();

          const cx = w * 0.5, cy = h * 0.56;
          // 底座立柱
          ctx.strokeStyle = "#bfa065";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx, cy + 75);
          ctx.lineTo(cx, cy - 26);
          ctx.moveTo(cx - 56, cy + 75);
          ctx.lineTo(cx + 56, cy + 75);
          ctx.stroke();

          // 倾斜横梁与两碗水
          ctx.save();
          ctx.translate(cx, cy - 26);
          ctx.rotate(sq.tilt);
          ctx.strokeStyle = "#ebe2cc";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(-160, 0);
          ctx.lineTo(160, 0);
          ctx.stroke();

          [-150, 150].forEach((bx, idx) => {
            ctx.beginPath();
            ctx.arc(bx, -6, 36, 0, Math.PI, false);
            ctx.fillStyle = "rgba(235, 226, 204, 0.16)";
            ctx.fill();
            ctx.strokeStyle = "#ebe2cc";
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = "#ebe2cc";
            ctx.font = "600 12px 'Noto Serif SC', serif";
            ctx.textAlign = "center";
            ctx.fillText(idx === 0 ? "老兄弟" : "新特工", bx, 46);
          });
          ctx.restore();

          ctx.fillStyle = Math.abs(sq.tilt) < 0.14 ? "#ebe2cc" : "#c83e32";
          ctx.font = "400 30px 'Ma Shan Zheng', serif";
          ctx.textAlign = "center";
          ctx.fillText(Math.abs(sq.tilt) < 0.14 ? "一碗水端平 · 不参与开条" : "快端平！水要洒啦！", cx, h * 0.24);
        } else if (sc === "finale") {
          // 5. 决赛颁奖 & 全员合唱音浪舞台
          sq.chorusPulse = Math.max(0.28, sq.chorusPulse * 0.96);
          const cx = w * 0.5, cy = h * 0.47;

          const bars = 30;
          const bw = (w * 0.76) / bars;
          for (let i = 0; i < bars; i++) {
            const amp = (0.35 + 0.65 * Math.abs(Math.sin(sq.t * 3.2 + i * 0.45))) * sq.chorusPulse * 95;
            const bx = w * 0.12 + i * bw;
            ctx.fillStyle = i % 4 === 0 ? "rgba(200, 62, 50, 0.42)" : "rgba(235, 226, 204, 0.2)";
            ctx.fillRect(bx + 2, cy - amp * 0.5, bw - 5, amp);
          }

          // 环绕真实头像星环
          LANGTUAN_CAST.slice(0, 8).forEach((id, i) => {
            const ang = (i / 8) * Math.PI * 2 + sq.t * 0.26;
            const px = cx + Math.cos(ang) * Math.min(w, h) * 0.34;
            const py = cy + Math.sin(ang) * Math.min(w, h) * 0.28;
            drawAvatarCircle(ctx, id, "特", px, py, 16, false);
          });

          drawAvatarCircle(ctx, "yinzi", "猴", cx - 34, cy - 8, 28, true);
          drawAvatarCircle(ctx, "afei", "蟾", cx + 34, cy - 8, 28, true);
          ctx.font = "600 12.5px 'Noto Serif SC', serif";
          ctx.fillStyle = "#ebe2cc";
          ctx.textAlign = "center";
          ctx.fillText("寅子 × 阿飞 · 总决赛颁奖 & 全员合唱", cx, cy + 40);

          for (let i = sq.rockets.length - 1; i >= 0; i--) {
            const r = sq.rockets[i];
            r.y += r.vy;
            ctx.strokeStyle = "#ebe2cc";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(r.x, r.y);
            ctx.lineTo(r.x, r.y + 24);
            ctx.stroke();
            if (r.y <= r.ty) {
              spawnSquadBurst(r.x, r.y, 26, true);
              spawnPopup(r.x, r.y - 12, "全员火箭！");
              playChord([2, 4, 5]);
              sq.rockets.splice(i, 1);
            }
          }
        } else if (sc === "penalty") {
          // 6. 茶超 · 摆大巴 & 点球决胜
          const gx = w * 0.24, gy = h * 0.14, gw = w * 0.52, gh = h * 0.3;
          sq.netRipple *= 0.9;
          ctx.strokeStyle = "rgba(235, 226, 204, 0.12)";
          ctx.lineWidth = 1;
          for (let x = gx; x <= gx + gw; x += 22) {
            ctx.beginPath();
            ctx.moveTo(x, gy);
            ctx.quadraticCurveTo(x + Math.sin(sq.t * 14) * sq.netRipple * 10, gy + gh * 0.5, x, gy + gh);
            ctx.stroke();
          }
          for (let y = gy; y <= gy + gh; y += 22) {
            ctx.beginPath();
            ctx.moveTo(gx, y);
            ctx.lineTo(gx + gw, y);
            ctx.stroke();
          }
          ctx.strokeStyle = "#ebe2cc";
          ctx.lineWidth = 3;
          ctx.strokeRect(gx, gy, gw, gh);

          ctx.strokeStyle = "rgba(191, 160, 101, 0.24)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(w * 0.08, h * 0.68);
          ctx.lineTo(w * 0.92, h * 0.68);
          ctx.moveTo(w * 0.16, h * 0.44);
          ctx.lineTo(w * 0.84, h * 0.44);
          ctx.stroke();

          if (sq.busMode) {
            const busIds = ["mocha", "keke", "yuxiang", "feifei", "sumojiang"];
            for (let i = 0; i < 5; i++) {
              const bx = gx + gw * (0.14 + i * 0.18) + Math.sin(sq.t * 3 + i) * 4;
              const by = gy + gh + 20;
              drawAvatarCircle(ctx, busIds[i], "守", bx, by, 16, true);
            }
          }

          if (sq.keeper.diving) {
            sq.keeper.x += (sq.keeper.diveX - sq.keeper.x) * 0.18;
          } else {
            sq.keeper.x += sq.keeper.dir * 0.0045;
            if (sq.keeper.x > 0.66) sq.keeper.dir = -1;
            if (sq.keeper.x < 0.34) sq.keeper.dir = 1;
          }
          const kx = sq.keeper.x * w, ky = gy + gh - 24;
          drawAvatarCircle(ctx, "yinzi", "门", kx, ky, 18, false);

          if (sq.ball.flying) {
            sq.ball.prog += 0.055;
            const p = Math.min(1, sq.ball.prog);
            sq.ball.x = sq.ball.sx + (sq.ball.tx - sq.ball.sx) * p;
            sq.ball.y = sq.ball.sy + (sq.ball.ty - sq.ball.sy) * p - Math.sin(p * Math.PI) * 0.12;
            sq.ball.trail.push({ x: sq.ball.x * w, y: sq.ball.y * h });
            if (sq.ball.trail.length > 14) sq.ball.trail.shift();

            if (p >= 1) {
              sq.ball.flying = false;
              const hitBus = sq.busMode && Math.random() < 0.72;
              const saved = hitBus || Math.abs(sq.ball.tx - sq.keeper.x) < 0.085;
              if (saved) {
                sq.saves += 1; sq.streak = 0;
                playNote(293.66, 0.2, 0.05);
                spawnSquadBurst(sq.ball.x * w, sq.ball.y * h, 16, false);
                spawnPopup(sq.ball.x * w, sq.ball.y * h - 18, hitBus ? "摆大巴铁壁解围！" : "关键扑救！", "#e8cfa0");
              } else {
                sq.goals += 1; sq.streak += 1; sq.netRipple = 1;
                playChord([0, 2, 4, 5]);
                spawnSquadBurst(sq.ball.x * w, sq.ball.y * h, 28, true);
                spawnPopup(sq.ball.x * w, sq.ball.y * h - 18, sq.streak >= 3 ? "三连破门 · 下克上！" : "绝杀破门！", "#c83e32");
              }
              updateSquadHUDTop();
              setTimeout(() => {
                sq.ball.x = 0.5; sq.ball.y = 0.82; sq.ball.trail = []; sq.keeper.diving = false;
              }, 520);
            }
          }

          if (sq.ball.trail.length > 1) {
            ctx.beginPath();
            sq.ball.trail.forEach((pt, idx) => idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
            ctx.strokeStyle = "rgba(235, 226, 204, 0.55)";
            ctx.lineWidth = 3;
            ctx.stroke();
          }
          const ballR = sq.ball.flying ? 14 - sq.ball.prog * 4 : 15;
          ctx.beginPath();
          ctx.arc(sq.ball.x * w, sq.ball.y * h, ballR, 0, Math.PI * 2);
          ctx.fillStyle = "#ebe2cc";
          ctx.fill();
          ctx.strokeStyle = "#1a1612";
          ctx.lineWidth = 1.6;
          ctx.stroke();
        } else if (sc === "camp") {
          // 7. 茶超 · 日夜训练与膝盖夹球赛
          drawInkPitch(w, h);
          if (sq.campMode === 2) {
            // 膝盖夹球趣味赛
            sq.clampBoost *= 0.94;
            const racers = ["keke", "yuxiang", "feifei", "meiya"];
            racers.forEach((id, i) => {
              const ry = h * (0.28 + i * 0.14);
              const spd = 48 + i * 7 + sq.clampBoost * 65;
              const rx = w * 0.14 + ((sq.t * spd + i * 80) % (w * 0.7));
              const hop = Math.abs(Math.sin(sq.t * 8 + i)) * 12;
              drawAvatarCircle(ctx, id, "赛", rx, ry - hop, 15, false);
              ctx.beginPath();
              ctx.arc(rx + 18, ry + 6 - hop * 0.5, 5, 0, Math.PI * 2);
              ctx.fillStyle = "#e8cfa0";
              ctx.fill();
            });
            ctx.fillStyle = "#ebe2cc";
            ctx.font = "400 24px 'Ma Shan Zheng', serif";
            ctx.textAlign = "center";
            ctx.fillText("晚间趣味赛 · 膝盖夹球冲刺（点击画布加速）", w * 0.5, h * 0.19);
          } else {
            const count = sq.campMode === 0 ? 6 : 10;
            const ids = ["mocha", "ziyang", "keke", "yuxiang", "feifei", "sumojiang", "lili", "meiya", "qianhan", "xiajiyu"];
            for (let i = 0; i < count; i++) {
              const ang = (i / count) * Math.PI * 2 + sq.t * (sq.campMode === 1 ? 0.55 : 0.3);
              const rx = sq.campMode === 0 ? w * 0.24 : w * (0.18 + (i % 2) * 0.14);
              const ry = sq.campMode === 0 ? h * 0.24 : h * 0.26;
              const px = w * 0.5 + Math.cos(ang) * rx;
              const py = h * 0.5 + Math.sin(ang) * ry;
              if (sq.campMode === 3) {
                ctx.beginPath();
                ctx.arc(px, py, 24 + Math.sin(sq.t * 4 + i) * 2, 0, Math.PI * 2);
                ctx.strokeStyle = "rgba(235, 226, 204, 0.5)";
                ctx.lineWidth = 1.6;
                ctx.stroke();
              }
              drawAvatarCircle(ctx, ids[i % ids.length], "训", px, py, 14, sq.campMode === 3);
            }
            const balls = sq.campMode === 0 ? 2 : 1;
            for (let b = 0; b < balls; b++) {
              const bx = w * 0.5 + Math.cos(sq.t * 2.4 + b * Math.PI) * w * 0.19;
              const by = h * 0.5 + Math.sin(sq.t * 3.1 + b * Math.PI) * h * 0.18;
              ctx.beginPath();
              ctx.arc(bx, by, 7, 0, Math.PI * 2);
              ctx.fillStyle = "#e8cfa0";
              ctx.fill();
            }
            ctx.fillStyle = "#ebe2cc";
            ctx.font = "400 28px 'Ma Shan Zheng', serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            const labels = ["午后 2H · 双球带训", "晚间 5v5 · BO5 对抗", "", "护具第一 · 先学规则"];
            ctx.fillText(labels[sq.campMode], w * 0.5, h * 0.5);
          }
        } else if (sc === "rockets") {
          // 8. 茶超 · 压哨双火箭救场
          const cx = w * 0.5, cy = h * 0.46;
          if (!sq.rescued) {
            sq.rescueTimer = Math.max(0.1, sq.rescueTimer - 0.016);
            if (sq.rescueTimer <= 0.12) sq.rescueTimer = 5.0;
            if (Math.floor(sq.t * 60) % 10 === 0) updateSquadHUDTop();
          } else if (sq.rescueScore < 188) {
            sq.rescueScore += (188 - sq.rescueScore) * 0.08;
            updateSquadHUDTop();
          }

          drawAvatarCircle(ctx, "feifei", "菲", cx, cy - 115, 24, sq.rescued);

          ctx.beginPath();
          ctx.arc(cx, cy, 78, 0, Math.PI * 2);
          ctx.strokeStyle = sq.rescued ? "rgba(235, 226, 204, 0.7)" : `rgba(200, 62, 50, ${0.45 + 0.35 * Math.sin(sq.t * 7)})`;
          ctx.lineWidth = 4;
          ctx.stroke();

          ctx.fillStyle = sq.rescued ? "#ebe2cc" : "#f7c7be";
          ctx.font = "700 42px 'Cinzel', serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(String(Math.round(sq.rescueScore)), cx, cy - 6);
          ctx.font = "600 12.5px 'Noto Serif SC', serif";
          ctx.fillStyle = "#bfa065";
          ctx.fillText(sq.rescued ? "压哨逆转 · 绝境翻盘" : "积分临界 · 等火箭驰援", cx, cy + 28);

          sq.twinRockets.forEach((tr) => {
            if (tr.done) return;
            tr.y += tr.vy;
            ctx.strokeStyle = "#ebe2cc";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(tr.x, tr.y);
            ctx.lineTo(tr.x, tr.y + 42);
            ctx.stroke();
            ctx.fillStyle = "#c83e32";
            ctx.beginPath();
            ctx.arc(tr.x, tr.y, 6, 0, Math.PI * 2);
            ctx.fill();
            if (tr.y < h * 0.24) {
              tr.done = true;
              spawnSquadBurst(tr.x, tr.y, 34, true);
            }
          });
        } else if (sc === "sickob") {
          // 9. 寅子带病 OB 温度与真爱仪
          const cx = w * 0.5, cy = h * 0.48;
          for (let r = 0; r < 3; r++) {
            const rr = 48 + ((sq.t * 42 + r * 38) % 114);
            ctx.beginPath();
            ctx.arc(cx, cy, rr, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(200, 62, 50, ${0.32 * (1 - (rr - 48) / 114)})`;
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }
          drawAvatarCircle(ctx, "yinzi", "猴", cx, cy, 40, true);
          ctx.fillStyle = "#ebe2cc";
          ctx.font = "400 28px 'Ma Shan Zheng', serif";
          ctx.textAlign = "center";
          ctx.fillText("发烧咳嗽也得 OB 看球！", cx, cy + 72);
          ctx.font = "500 12.5px 'Noto Serif SC', serif";
          ctx.fillStyle = "#bfa065";
          ctx.fillText("鱼吧热议 36,765 阅读 · 足球绝对是真爱", cx, cy + 100);
        } else if (sc === "merch") {
          // 10. 茶超定制足球围巾飘动预览
          const palettes = [
            { bg: "#171410", stripe: "#bfa065", text: "#ebe2cc", border: "#e8cfa0" },
            { bg: "#7d1d16", stripe: "#ebe2cc", text: "#faf2df", border: "#e8cfa0" },
            { bg: "#dfd2b5", stripe: "#9f271d", text: "#1a1612", border: "#6c4f2e" }
          ];
          const pal = palettes[sq.scarfTheme];
          const segs = 28;
          const sw = w * 0.64, sx = w * 0.18, sy = h * 0.44, sh = 72;

          ctx.save();
          for (let i = 0; i < segs; i++) {
            const x0 = sx + (i / segs) * sw;
            const x1 = sx + ((i + 1) / segs) * sw;
            const wave0 = Math.sin(sq.t * 3 + i * 0.35 + (sq.mx - 0.5) * 3) * 10;
            const wave1 = Math.sin(sq.t * 3 + (i + 1) * 0.35 + (sq.mx - 0.5) * 3) * 10;
            ctx.beginPath();
            ctx.moveTo(x0, sy + wave0);
            ctx.lineTo(x1, sy + wave1);
            ctx.lineTo(x1, sy + sh + wave1);
            ctx.lineTo(x0, sy + sh + wave0);
            ctx.closePath();
            ctx.fillStyle = (i === 2 || i === segs - 3) ? pal.stripe : pal.bg;
            ctx.fill();
            ctx.strokeStyle = pal.border;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }

          // 左右流苏
          for (let k = 0; k < 6; k++) {
            const fy = sy + 6 + k * 11;
            const wl = Math.sin(sq.t * 4 + k) * 6;
            ctx.strokeStyle = pal.border;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(sx, fy);
            ctx.lineTo(sx - 24, fy + wl);
            ctx.moveTo(sx + sw, fy);
            ctx.lineTo(sx + sw + 24, fy - wl);
            ctx.stroke();
          }

          ctx.fillStyle = pal.text;
          ctx.font = "400 28px 'Ma Shan Zheng', serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("CSTG · 茶超足球训练营 · 2026", w * 0.5, sy + sh * 0.5 + Math.sin(sq.t * 3 + 4) * 5);
          ctx.restore();
        }

        // 通用粒子层
        for (let i = sq.particles.length - 1; i >= 0; i--) {
          const p = sq.particles[i];
          p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.life -= 0.022;
          if (p.life <= 0) { sq.particles.splice(i, 1); continue; }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
          ctx.fillStyle = p.vermilion ? `rgba(200, 62, 50, ${p.life})` : `rgba(235, 226, 204, ${p.life})`;
          ctx.fill();
        }

        // 通用浮字弹幕
        for (let i = sq.popups.length - 1; i >= 0; i--) {
          const pp = sq.popups[i];
          pp.y += pp.vy; pp.life -= 0.014;
          if (pp.life <= 0) { sq.popups.splice(i, 1); continue; }
          ctx.save();
          ctx.globalAlpha = Math.min(1, pp.life * 1.4);
          ctx.font = "700 14px 'Noto Serif SC', serif";
          ctx.fillStyle = pp.color;
          ctx.textAlign = "center";
          ctx.fillText(pp.text, pp.x, pp.y);
          ctx.restore();
        }
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  // ===== 修行 =====
  function renderChronicles() {
    const track = document.getElementById("chronicle-track");
    const detail = document.getElementById("chronicle-detail");
    track.innerHTML = "";

    CFG.chronicles.forEach((c, idx) => {
      const btn = document.createElement("button");
      btn.className = `chronicle-node interactive${idx === state.chronicleIdx ? " active" : ""}`;
      btn.innerHTML = `
        <div class="node-year">${c.year}</div>
        <div class="node-stage">${c.stage}</div>
        <div class="node-title">${c.era}</div>
      `;
      btn.addEventListener("click", () => {
        state.chronicleIdx = idx;
        renderChronicles();
        playNote(392.0, 0.2, 0.04);
      });
      track.appendChild(btn);
    });

    const cur = CFG.chronicles[state.chronicleIdx];
    const hasPrev = state.chronicleIdx > 0;
    const hasNext = state.chronicleIdx < CFG.chronicles.length - 1;

    detail.innerHTML = `
      <div>
        <div class="detail-top">
          <div class="detail-year">${cur.year} · ${cur.era}</div>
          <span class="detail-stage-badge">${cur.stage}</span>
        </div>
        <h3 class="detail-title">${cur.title}</h3>
      </div>
      <blockquote class="detail-quote">${cur.quote}</blockquote>
      <div class="detail-paragraphs">
        ${cur.paragraphs.map((p) => `<p class="detail-summary">${p}</p>`).join("")}
      </div>
      <div class="detail-metrics">
        ${cur.metrics.map((m) => `<span class="metric-chip">${m}</span>`).join("")}
      </div>
      <div class="detail-footer">
        <a class="link-subtle interactive" href="${cur.sourceUrl}" target="_blank" rel="noopener">史料出处：${cur.sourceLabel} ↗</a>
        <div class="detail-nav-btns">
          <button id="chr-prev" class="game-btn-ghost sm interactive" ${hasPrev ? "" : "disabled style='opacity:0.3;'"}><span>← 上一卷</span></button>
          <button id="chr-next" class="game-btn-ghost sm interactive" ${hasNext ? "" : "disabled style='opacity:0.3;'"}><span>下一卷 →</span></button>
        </div>
      </div>
    `;

    const prevBtn = document.getElementById("chr-prev");
    const nextBtn = document.getElementById("chr-next");
    if (prevBtn && hasPrev) prevBtn.addEventListener("click", () => { state.chronicleIdx--; renderChronicles(); playNote(329.63, 0.18, 0.04); });
    if (nextBtn && hasNext) nextBtn.addEventListener("click", () => { state.chronicleIdx++; renderChronicles(); playNote(440.0, 0.18, 0.04); });
  }

  // ===== 影神图 =====
  function renderLore() {
    const tabs = document.getElementById("lore-tabs");
    const paper = document.getElementById("lore-scroll");
    tabs.innerHTML = "";

    CFG.lore.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.className = `lore-tab interactive${idx === state.loreIdx ? " active" : ""}`;
      btn.innerHTML = `
        <div class="lore-tab-chapter">${item.chapter}</div>
        <div class="lore-tab-title">${item.title}</div>
      `;
      btn.addEventListener("click", () => {
        state.loreIdx = idx;
        renderLore();
        playNote(440.0, 0.2, 0.04);
      });
      tabs.appendChild(btn);
    });

    const cur = CFG.lore[state.loreIdx];
    paper.innerHTML = `
      <div class="lore-paper-head">
        <div>
          <div class="lore-paper-title">${cur.title}</div>
          <div class="lore-paper-sub">${cur.subtitle}</div>
        </div>
        <div class="lore-paper-seal">${cur.seal}</div>
      </div>
      ${cur.body.map((p) => `<p class="lore-paper-p">${p}</p>`).join("")}
    `;
  }

  // ===== 印牒 =====
  function renderPassCanvas() {
    const canvas = document.getElementById("pass-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    const nick = (document.getElementById("pass-nick").value || "仓鼠特工水友").trim();
    const title = document.getElementById("pass-title").value || "仓鼠特工 · 老水友";

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#ede4ce");
    grad.addColorStop(0.55, "#dfd2b5");
    grad.addColorStop(1, "#cbb994");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(38, 29, 20, 0.68)";
    ctx.lineWidth = 3; ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.lineWidth = 1; ctx.strokeRect(28, 28, w - 56, h - 56);

    ctx.fillStyle = "#6c5438";
    ctx.font = "600 14px Cinzel, serif";
    ctx.fillText("CSTG · HAMSTER SPECIAL AGENTS · EST. 2015", 54, 68);

    ctx.fillStyle = "#1c1510";
    ctx.font = "700 40px 'Noto Serif SC', serif";
    ctx.fillText("CSTG 仓鼠特工通关文牒", 52, 128);

    ctx.strokeStyle = "rgba(159, 39, 29, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(54, 152); ctx.lineTo(w - 54, 152); ctx.stroke();

    ctx.fillStyle = "#4d3c2b"; ctx.font = "600 18px 'Noto Serif SC', serif"; ctx.fillText("持牒名号：", 54, 210);
    ctx.fillStyle = "#16110d"; ctx.font = "700 30px 'Noto Serif SC', serif"; ctx.fillText(nick, 156, 212);

    ctx.fillStyle = "#4d3c2b"; ctx.font = "600 18px 'Noto Serif SC', serif"; ctx.fillText("江湖称号：", 54, 266);
    ctx.fillStyle = "#9f271d"; ctx.font = "700 24px 'Noto Serif SC', serif"; ctx.fillText(title, 156, 267);

    ctx.fillStyle = "#5c4a37"; ctx.font = "400 15px 'Noto Serif SC', serif";
    ctx.fillText("敕语：始于 K4 沧海，不打国人，聚拢整活，来去皆自由。", 54, 326);

    const today = new Date().toISOString().slice(0, 10);
    ctx.fillStyle = "#7a664e"; ctx.font = "500 13px Cinzel, serif";
    ctx.fillText(`ISSUED ${today} · RECRUIT QQ ${CFG.brand.qqGroup}`, 54, 366);

    ctx.save();
    ctx.translate(w - 134, 250); ctx.rotate(-0.08);
    ctx.fillStyle = "#9f271d"; ctx.fillRect(-52, -52, 104, 104);
    ctx.strokeStyle = "#f2e5ce"; ctx.lineWidth = 2; ctx.strokeRect(-45, -45, 90, 90);
    ctx.fillStyle = "#f7ecda"; ctx.font = "700 32px 'Noto Serif SC', serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("仓鼠", 0, -18); ctx.fillText("特工", 0, 20);
    ctx.restore();
  }

  function renderPoll() {
    const pq = document.getElementById("poll-question");
    const wrap = document.getElementById("poll-options");
    if (!pq || !wrap) return;
    pq.textContent = CFG.poll.question;
    const saved = JSON.parse(localStorage.getItem("cstg_poll_v4") || "{}");
    const votedId = saved.votedId || null;
    const extra = saved.counts || {};
    const totals = CFG.poll.options.map((o) => o.baseVotes + (extra[o.id] || 0));
    const sum = totals.reduce((a, b) => a + b, 0) || 1;

    wrap.innerHTML = "";
    CFG.poll.options.forEach((o, i) => {
      const pct = Math.round((totals[i] / sum) * 100);
      const btn = document.createElement("button");
      btn.className = `poll-opt interactive${votedId === o.id ? " voted" : ""}`;
      btn.innerHTML = `
        <span class="poll-fill" style="width:${votedId ? pct : 0}%"></span>
        <span class="poll-label">${o.label}</span>
        <span class="poll-pct">${votedId ? `${pct}%` : "投票"}</span>
      `;
      btn.addEventListener("click", () => {
        if (votedId) { showToast("你已经投过票啦"); return; }
        extra[o.id] = (extra[o.id] || 0) + 1;
        localStorage.setItem("cstg_poll_v4", JSON.stringify({ votedId: o.id, counts: extra }));
        renderPoll();
        playNote(523.25, 0.22, 0.05);
        showToast("已计入 CSTG 水友投票！");
      });
      wrap.appendChild(btn);
    });
  }

  let dmLoopTimer = null;
  let dmCursor = 0;
  let dmPaused = false;
  let dmSelectedColor = "gold";
  let dmLastLane = -1;

  function getDanmakuItems() {
    const saved = JSON.parse(localStorage.getItem("cstg_danmaku_v4") || "null");
    const raw = saved && saved.length ? saved : CFG.defaultDanmaku;
    return raw.map((x) => (typeof x === "string" ? { text: x, color: "paper" } : x));
  }

  function spawnFlyingDanmaku(text, color = "gold", isFresh = false) {
    const stage = document.getElementById("danmaku-stage");
    if (!stage || dmPaused) return;
    const lanes = 7;
    let lane = isFresh ? 3 : Math.floor(Math.random() * lanes);
    if (!isFresh && lane === dmLastLane) lane = (lane + 1) % lanes;
    dmLastLane = lane;

    const el = document.createElement("div");
    el.className = `dm-fly color-${color}${isFresh ? " is-fresh" : ""}`;
    el.textContent = text;
    const topPct = 6 + lane * 12.8;
    const dur = isFresh ? 10.5 : (10.5 + Math.random() * 4.5);
    el.style.top = `${topPct}%`;
    el.style.animationDuration = `${dur.toFixed(2)}s`;
    el.addEventListener("animationend", () => el.remove());
    stage.appendChild(el);
  }

  function renderDanmaku() {
    const stage = document.getElementById("danmaku-stage");
    if (stage) {
      if (dmLoopTimer) clearInterval(dmLoopTimer);
      stage.innerHTML = "";
      const items = getDanmakuItems();
      const colors = ["gold", "paper", "paper", "crimson"];
      // Initial staggered wave across tracks so screen comes alive immediately
      const bootCount = Math.min(5, items.length);
      for (let i = 0; i < bootCount; i++) {
        const item = items[i];
        setTimeout(() => {
          spawnFlyingDanmaku(item.text, item.color || colors[i % colors.length], false);
        }, i * 520);
      }
      dmCursor = bootCount % Math.max(1, items.length);
      dmLoopTimer = setInterval(() => {
        if (dmPaused) return;
        const passView = document.getElementById("view-pass");
        if (!passView || !passView.classList.contains("active")) return;
        const pool = getDanmakuItems();
        if (!pool.length) return;
        const it = pool[dmCursor % pool.length];
        dmCursor = (dmCursor + 1) % pool.length;
        spawnFlyingDanmaku(it.text, it.color || colors[dmCursor % colors.length], false);
      }, 1350);
    }
    const list = document.getElementById("danmaku-list");
    if (list) {
      const items = getDanmakuItems();
      list.innerHTML = items.map((t) => `<div class="danmaku-item">${t.text.replace(/</g, "&lt;")}</div>`).join("");
    }
  }

  // ===== WebGL 玄墨远山烟岚 =====
  function initWebGL() {
    const canvas = document.getElementById("bg-webgl");
    const gl = canvas.getContext("webgl");
    if (!gl) return;

    const vs = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;
    const fs = `
      precision mediump float;
      uniform vec2 u_res;
      uniform vec2 u_mouse;
      uniform float u_time;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453123); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        vec2 u = f*f*(3.0-2.0*f);
        return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x),
                   mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);
      }
      float fbm(vec2 p){
        float v = 0.0, a = 0.5;
        for(int i=0; i<4; i++){ v += a*noise(p); p *= 2.02; a *= 0.5; }
        return v;
      }
      void main(){
        vec2 uv = gl_FragCoord.xy / u_res.xy;
        vec2 par = (u_mouse - 0.5) * 0.04;
        float t = u_time * 0.05;
        float mist = fbm(vec2((uv.x + par.x) * 2.4 + t, (uv.y + par.y) * 1.8 - t * 0.35));
        float mtn1 = smoothstep(0.37 + 0.09*sin((uv.x + par.x*0.7)*5.0)+0.06*noise(vec2((uv.x+par.x*0.7)*7.0, 1.2)), 0.34, uv.y);
        float mtn2 = smoothstep(0.24 + 0.07*cos((uv.x + par.x*1.4)*6.5+1.4)+0.05*noise(vec2((uv.x+par.x*1.4)*9.0, 4.1)), 0.21, uv.y);

        float d = distance(uv, u_mouse);
        float lantern = exp(-d * 4.2) * 0.14;

        vec3 base = vec3(0.028, 0.024, 0.020);
        vec3 goldGlow = vec3(0.20, 0.14, 0.075) * mist * (1.0 - uv.y * 0.62);
        vec3 col = base + goldGlow + vec3(0.24, 0.16, 0.08) * lantern;
        col = mix(col, vec3(0.042, 0.036, 0.030), mtn1 * 0.74);
        col = mix(col, vec3(0.020, 0.017, 0.014), mtn2 * 0.92);
        gl_FragColor = vec4(col, 1.0);
      }
    `;

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");
    const uTime = gl.getUniformLocation(prog, "u_time");

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    resize();
    window.addEventListener("resize", resize);

    let smX = 0.5, smY = 0.5;
    function loop(ms) {
      smX += (state.mouseNormX - smX) * 0.06;
      smY += (state.mouseNormY - smY) * 0.06;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, smX, smY);
      gl.uniform1f(uTime, ms * 0.001);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function initEmbers() {
    const canvas = document.getElementById("ember-canvas");
    const ctx = canvas.getContext("2d");
    const particles = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 46; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.8 + 0.6,
        vy: -(Math.random() * 0.45 + 0.18),
        vx: (Math.random() - 0.5) * 0.25,
        alpha: Math.random() * 0.5 + 0.14,
        red: Math.random() < 0.22
      });
    }

    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        const dx = p.x - state.mouseX;
        const dy = p.y - state.mouseY;
        const dist = Math.hypot(dx, dy);
        if (dist < 110 && dist > 1) {
          p.x += (dx / dist) * 0.65;
          p.y += (dy / dist) * 0.65;
        }
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.01) * 0.12;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.red ? `rgba(200, 62, 50, ${p.alpha})` : `rgba(235, 226, 204, ${p.alpha})`;
        ctx.fill();
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function bindEvents() {
    document.querySelectorAll("[data-view]").forEach((el) => {
      el.addEventListener("click", () => switchView(el.dataset.view));
    });
    document.querySelectorAll("[data-goto]").forEach((el) => {
      el.addEventListener("click", () => switchView(el.dataset.goto));
    });

    document.getElementById("audio-toggle").addEventListener("click", toggleAudio);
    const bgmNextBtn = document.getElementById("bgm-next");
    if (bgmNextBtn) bgmNextBtn.addEventListener("click", switchBgmTrack);

    document.getElementById("roster-search").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderRosterList();
    });
    document.getElementById("scroll-mode-btn").addEventListener("click", () => {
      state.scrollMode = !state.scrollMode;
      renderStage();
      playNote(440.0, 0.22, 0.045);
    });

    const passRenderBtn = document.getElementById("pass-render-btn");
    if (passRenderBtn) {
      passRenderBtn.addEventListener("click", () => {
        renderPassCanvas();
        playNote(392.0, 0.18, 0.04);
        showToast("通关文牒已刷新");
      });
    }
    const passNick = document.getElementById("pass-nick");
    if (passNick) passNick.addEventListener("input", renderPassCanvas);
    document.querySelectorAll("#pass-title-group .stance-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#pass-title-group .stance-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const pt = document.getElementById("pass-title");
        if (pt) pt.value = btn.dataset.val;
        renderPassCanvas();
        playNote(392.0, 0.16, 0.035);
      });
    });
    const passDlBtn = document.getElementById("pass-download-btn");
    if (passDlBtn) {
      passDlBtn.addEventListener("click", () => {
        renderPassCanvas();
        const link = document.createElement("a");
        link.download = `CSTG_仓鼠特工通关文牒.png`;
        link.href = document.getElementById("pass-canvas").toDataURL("image/png");
        link.click();
        playNote(523.25, 0.26, 0.05);
        showToast("已导出 CSTG 通关文牒 PNG");
      });
    }

    const copyQqBtn = document.getElementById("copy-qq-btn");
    if (copyQqBtn) {
      copyQqBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(CFG.brand.qqGroup);
          showToast(`已复制招募 QQ 群：${CFG.brand.qqGroup}`);
        } catch (_) {
          showToast(`CSTG 招募 QQ 群：${CFG.brand.qqGroup}`);
        }
        playNote(440.0, 0.2, 0.04);
      });
    }

    document.querySelectorAll("#dm-color-group .dm-color-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        document.querySelectorAll("#dm-color-group .dm-color-dot").forEach((d) => d.classList.remove("active"));
        dot.classList.add("active");
        dmSelectedColor = dot.dataset.color || "gold";
        playNote(392.0, 0.12, 0.03);
      });
    });

    const dmToggleBtn = document.getElementById("dm-toggle-btn");
    if (dmToggleBtn) {
      dmToggleBtn.addEventListener("click", () => {
        dmPaused = !dmPaused;
        const stage = document.getElementById("danmaku-stage");
        if (stage) stage.classList.toggle("paused", dmPaused);
        dmToggleBtn.innerHTML = `<span>${dmPaused ? "开启飘屏" : "暂停飘屏"}</span>`;
        showToast(dmPaused ? "已暂停弹幕飘屏" : "弹幕飘屏已恢复");
      });
    }

    const dmForm = document.getElementById("danmaku-form");
    if (dmForm) {
      dmForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = document.getElementById("danmaku-input");
        const val = input.value.trim();
        if (!val) return;
        const items = getDanmakuItems();
        items.unshift({ text: val, color: dmSelectedColor });
        localStorage.setItem("cstg_danmaku_v4", JSON.stringify(items.slice(0, 40)));
        input.value = "";
        if (dmPaused) {
          dmPaused = false;
          const stage = document.getElementById("danmaku-stage");
          if (stage) stage.classList.remove("paused");
          if (dmToggleBtn) dmToggleBtn.innerHTML = "<span>暂停飘屏</span>";
        }
        spawnFlyingDanmaku(val, dmSelectedColor, true);
        playNote(523.25, 0.18, 0.04);
        showToast("弹幕已飘屏上墙！");
      });
    }

    window.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      const k = e.key.toLowerCase();
      if (k === "m") {
        toggleAudio();
      } else if (k === "n") {
        switchBgmTrack();
      } else if (k === "q" || k === "e") {
        const idx = VIEW_ORDER.indexOf(state.view);
        const next = VIEW_ORDER[(idx + (k === "e" ? 1 : -1) + VIEW_ORDER.length) % VIEW_ORDER.length];
        switchView(next);
      }
    });
  }

  const squadTheater = window.createSquadTheater({
    CFG,
    state,
    getAvatarImg,
    drawAvatarCircle,
    playNote,
    playChord,
    switchView,
    showToast,
    openAgent: (agentId) => {
      state.selectedAgentId = agentId;
      renderRosterList();
      renderStage();
      switchView("roster");
    }
  });

  initWebGL();
  initEmbers();
  initGameMouseFX();
  squadTheater.init();
  renderRosterList();
  renderStage();
  squadTheater.renderSquadUI();
  renderChronicles();
  renderLore();
  renderPoll();
  renderDanmaku();
  renderPassCanvas();
  updateAudioHUD();
  bindEvents();
  if (state.audioOn) {
    if (bgmState.fallback) {
      startGuqinAmbient();
    } else {
      playTrackAt(0, { announce: false });
    }
  }
})();
