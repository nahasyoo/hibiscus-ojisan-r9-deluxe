/* ==========================================================================
   365-Day Living Okinawa World Engine:
   - JST Countdown & 12-Month Hibiscus Bloom Tracker
   - 6 Time-of-Day Skies (dawn / morning / day / evening / night / midnight)
   - 12 Monthly / Seasonal Worlds + 7 Weekday Personalities
   - Interactive Time-Travel Preview Popover (explore any season/time/day!)
   - Clickable Sun (Rainbow!), Moon (Fireworks!), and Whale Shark Easter Eggs!
   ========================================================================== */
(function () {
  "use strict";

  var CFG = window.HP_CONFIG || {};
  var TARGET_MS = Date.parse(CFG.target || "2027-11-17T14:00:00+09:00");
  var END_MS = Date.parse(CFG.end || "2027-11-18T11:00:00+09:00");
  var DAY_MS = 86400000;
  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}

  var GARLAND_BY_MONTH = {
    1:  ["🎍", "🌅", "🌺", "🎌", "🎍", "🌺"],
    2:  ["🌸", "🐝", "🌺", "🌸", "💝", "🌺"],
    3:  ["🎎", "🌿", "🌺", "🌷", "🎎", "🌺"],
    4:  ["🏖️", "🦋", "🌺", "🐚", "🏖️", "🌺"],
    5:  ["🎏", "🌿", "🌺", "☀️", "🎏", "🌺"],
    6:  ["🌈", "💠", "🌺", "☀️", "🌈", "🌺"],
    7:  ["🥭", "🌴", "🌺", "⭐", "🥭", "🌺"],
    8:  ["🥁", "🏮", "🌺", "🍉", "🥁", "🌺"],
    9:  ["🌕", "🎑", "🌺", "🌾", "🌕", "🌺"],
    10: ["🍂", "🌴", "🌺", "🌙", "🍂", "🌺"],
    11: ["🎉", "🌺", "🏝️", "✨", "🎉", "🌺"],
    12: ["🎄", "🎅", "🔔", "🌺", "⛄", "✨"]
  };

  /* Interactive Time-Travel Overrides ("auto" = real Okinawa JST) */
  var overrideTod = null;
  var overrideMonth = null;
  var overrideWeekday = null;

  try {
    var qt = /[?&]tod=(dawn|morning|day|evening|night|midnight)/.exec(location.search);
    if (qt) overrideTod = qt[1];
    var qm = /[?&]month=(\d{1,2})/.exec(location.search);
    if (qm) overrideMonth = Math.min(12, Math.max(1, parseInt(qm[1], 10)));
    var qw = /[?&]wd=([0-6])/.exec(location.search);
    if (qw) overrideWeekday = parseInt(qw[1], 10);
  } catch (e) {}

  function getJstParts() {
    var d = new Date(Date.now() + 9 * 3600000);
    var realM = d.getUTCMonth() + 1;
    var realW = d.getUTCDay();
    return {
      year: d.getUTCFullYear(),
      month: overrideMonth || realM,
      realMonth: realM,
      day: d.getUTCDate(),
      hour: d.getUTCHours(),
      minute: d.getUTCMinutes(),
      weekday: overrideWeekday !== null ? overrideWeekday : realW,
      realWeekday: realW
    };
  }

  function getPhase() {
    var now = Date.now();
    if (now < TARGET_MS) return "before";
    if (now < END_MS) return "during";
    return "after";
  }

  function getBloomCount() {
    var j = getJstParts();
    if (overrideMonth) {
      return overrideMonth === 12 ? 1 : overrideMonth + 1;
    }
    var idx = (j.year - 2026) * 12 + (j.realMonth - 12) + 1;
    return Math.max(1, Math.min(12, idx));
  }

  function autoTodFromHour(h, min) {
    var hm = h + min / 60;
    if (hm >= 4 && hm < 7) return "dawn";
    if (hm >= 7 && hm < 11) return "morning";
    if (hm >= 11 && hm < 15.5) return "day";
    if (hm >= 15.5 && hm < 18) return "evening";
    if (hm >= 18 && hm < 22.5) return "night";
    return "midnight";
  }

  function currentTod() {
    if (overrideTod) return overrideTod;
    var j = getJstParts();
    return autoTodFromHour(j.hour, j.minute);
  }

  /* Map 6 rich worlds onto base OJI_LINES keys too (`morning`, `day`, `evening`, `night`, `late`) */
  function currentTalkTodKey() {
    var t = currentTod();
    if (t === "dawn" || t === "morning") return "morning";
    if (t === "day") return "day";
    if (t === "evening") return "evening";
    if (t === "midnight") return "late";
    return "night";
  }

  function buildGarland() {
    var garland = document.getElementById("seasonal-garland");
    if (!garland) return;
    var m = getJstParts().month;
    var icons = GARLAND_BY_MONTH[m] || GARLAND_BY_MONTH[11];
    garland.innerHTML = "";
    var count = window.innerWidth >= 900 ? 18 : 10;
    for (var k = 0; k < count; k++) {
      var sp = document.createElement("span");
      sp.textContent = icons[k % icons.length];
      sp.style.animationDelay = (-k * 0.35).toFixed(2) + "s";
      garland.appendChild(sp);
    }
  }

  function applyWorldState(announce) {
    var tod = currentTod();
    var j = getJstParts();
    var root = document.documentElement;
    root.setAttribute("data-tod", tod);
    root.setAttribute("data-month", String(j.month));
    root.setAttribute("data-wd", String(j.weekday));
    root.classList.toggle("is-fullmoon-month", j.month === 9);
    root.classList.toggle("is-friday-carnival", j.weekday === 5);

    var AT = window.HP_ATTRACTIONS || {};
    var tInfo = (AT.times && AT.times[tod]) || { icon: "☀️", label: "沖縄の空" };
    var mInfo = (AT.months && AT.months[j.month]) || { badge: "🌺 沖縄モード", note: "" };
    var wInfo = (AT.weekdays && AT.weekdays[j.weekday]) || { badge: "", tip: "" };

    var skyBtn = document.getElementById("sky-switch-btn");
    if (skyBtn) {
      var lbl = skyBtn.querySelector("[data-sky-label]");
      var isCustom = (overrideTod !== null || overrideMonth !== null || overrideWeekday !== null);
      if (lbl) {
        lbl.textContent = tInfo.icon + " " + (isCustom ? "体験中" : (tod === "night" || tod === "midnight" ? "夜空" : tod === "evening" ? "夕空" : tod === "dawn" ? "朝焼" : "昼空"));
      }
    }

    var almanacEl = document.getElementById("almanac-ribbon-text");
    if (almanacEl) {
      almanacEl.textContent = wInfo.badge + " ｜ " + mInfo.badge;
    }

    // Highlight active pills inside Time-Travel Popover if open
    document.querySelectorAll("[data-tt-tod]").forEach(function (b) {
      var v = b.getAttribute("data-tt-tod");
      b.classList.toggle("is-active", (v === "auto" && !overrideTod) || v === overrideTod);
    });
    document.querySelectorAll("[data-tt-month]").forEach(function (b) {
      var v = b.getAttribute("data-tt-month");
      b.classList.toggle("is-active", (v === "auto" && !overrideMonth) || String(overrideMonth) === v);
    });
    document.querySelectorAll("[data-tt-wd]").forEach(function (b) {
      var v = b.getAttribute("data-tt-wd");
      b.classList.toggle("is-active", (v === "auto" && overrideWeekday === null) || String(overrideWeekday) === v);
    });

    buildGarland();

    if (announce) {
      try {
        document.dispatchEvent(new CustomEvent("hp:worldchange", {
          detail: { tod: tod, month: j.month, weekday: j.weekday, mInfo: mInfo, wInfo: wInfo, tInfo: tInfo }
        }));
      } catch (e) {}
    }
  }

  /* Countdown Tick */
  var lastSecStr = "";
  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  function tickCountdown() {
    var now = Date.now();
    var ph = getPhase();
    var diff = Math.max(0, TARGET_MS - now);
    var days = Math.floor(diff / DAY_MS);
    var hours = Math.floor((diff % DAY_MS) / 3600000);
    var minutes = Math.floor((diff % 3600000) / 60000);
    var seconds = Math.floor((diff % 60000) / 1000);

    var labelEl = document.getElementById("countdown-label");
    if (labelEl) {
      labelEl.textContent = ph === "before" ? "開催まで" : (ph === "during" ? "ただいま沖縄で開催中！" : "ご参加ありがとうございました！");
    }

    var units = { days: String(days), hours: pad2(hours), minutes: pad2(minutes), seconds: pad2(seconds) };
    Object.keys(units).forEach(function (u) {
      var el = document.querySelector('[data-count-unit="' + u + '"]');
      if (el && el.textContent !== units[u]) {
        el.textContent = units[u];
        if (u === "seconds" && !reduceMotion) {
          el.classList.add("is-tick");
          setTimeout(function () { el.classList.remove("is-tick"); }, 160);
        }
      }
    });

    var blooms = getBloomCount();
    var bloomEl = document.getElementById("countdown-bloom-pill");
    if (bloomEl) {
      bloomEl.textContent = "🌺 " + blooms + "/12輪 開花";
    }

    document.querySelectorAll("[data-live-countdown]").forEach(function (el) {
      if (ph === "before") {
        el.textContent = "開催まで あと " + days + "日 " + pad2(hours) + "時間 " + pad2(minutes) + "分 " + pad2(seconds) + "秒";
      } else if (ph === "during") {
        el.textContent = "沖縄ハーバービューホテルにて本日開催中！";
      } else {
        el.textContent = "令和9年度 沖縄県開催 — にふぇーでーびる！";
      }
    });

    document.querySelectorAll("[data-days-badge]").forEach(function (el) {
      el.textContent = ph === "before" ? ("あと " + days + " 日") : (ph === "during" ? "開催当日！" : "開催御礼");
    });

    if (lastSecStr !== units.seconds) {
      lastSecStr = units.seconds;
      if (seconds === 0 && !overrideTod) applyWorldState(false);
    }
  }

  /* Stars & Periodic Shooting Stars */
  function buildStars() {
    var starBox = document.getElementById("sky-stars");
    if (starBox && !starBox.children.length) {
      for (var i = 0; i < 44; i++) {
        var s = document.createElement("i");
        s.className = "sky-star" + (i % 4 === 0 ? " is-lg" : "");
        s.style.left = (2 + (i * 31) % 95) + "%";
        s.style.top = (2 + (i * 19) % 62) + "%";
        s.style.animationDelay = (-(i * 0.39) % 3.2).toFixed(2) + "s";
        starBox.appendChild(s);
      }
    }
  }

  function spawnShootingStar() {
    if (reduceMotion) return;
    var tod = currentTod();
    if (tod !== "night" && tod !== "midnight" && tod !== "evening") return;
    var cel = document.querySelector(".sky-celestial");
    if (!cel) return;
    var st = document.createElement("i");
    st.className = "shooting-star";
    st.style.top = (8 + Math.random() * 28) + "%";
    st.style.left = (55 + Math.random() * 35) + "%";
    cel.appendChild(st);
    setTimeout(function () { if (st.parentNode) st.remove(); }, 1500);
  }

  /* Multi-Season Adaptive 60fps GPU Canvas Particles */
  function initSeasonalCanvas() {
    var canvas = document.getElementById("petals-canvas");
    if (!canvas || reduceMotion) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var W = 0, H = 0, particles = [];
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth || window.innerWidth;
      H = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    var N = window.innerWidth >= 900 ? 28 : 17;
    for (var i = 0; i < N; i++) {
      particles.push({
        x: Math.random() * (W || 400),
        y: Math.random() * (H || 700),
        r: 5 + Math.random() * 7.5,
        vx: -0.3 + Math.random() * 0.75,
        vy: 0.35 + Math.random() * 0.75,
        rot: Math.random() * Math.PI * 2,
        vrot: (-0.022 + Math.random() * 0.044),
        slot: i,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.48 + Math.random() * 0.42
      });
    }

    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden || document.body.classList.contains("modal-active")) return;
      ctx.clearRect(0, 0, W, H);

      var tod = currentTod();
      var j = getJstParts();
      var AT = window.HP_ATTRACTIONS || {};
      var pKind = (AT.months && AT.months[j.month] && AT.months[j.month].particle) || "petal";
      if (j.weekday === 5 && pKind === "petal") pKind = "confetti";
      var isNight = (tod === "night" || tod === "midnight");

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        var rising = (pKind === "bubble" && i % 2 === 0) || (isNight && i % 3 === 0);
        p.x += p.vx + Math.sin((now * 0.0015) + p.phase) * 0.35;
        p.y += rising ? -Math.abs(p.vy * 0.75) : p.vy;
        p.rot += p.vrot;

        if (!rising && p.y > H + 22) { p.y = -18; p.x = Math.random() * W; }
        if (rising && p.y < -22) { p.y = H + 18; p.x = Math.random() * W; }
        if (p.x > W + 22) p.x = -18;
        if (p.x < -22) p.x = W + 18;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        if (isNight && i % 3 === 0) {
          // Bioluminescent Okinawa sea-fireflies (海ほたる)
          var pulse = 0.45 + 0.5 * Math.sin(now * 0.004 + p.phase);
          ctx.globalAlpha = pulse;
          ctx.fillStyle = i % 6 === 0 ? "#7ef9ff" : "#ffe98a";
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.38, 0, Math.PI * 2);
          ctx.fill();
        } else if (pKind === "bubble" && i % 2 === 0) {
          ctx.globalAlpha = p.alpha * 0.75;
          ctx.strokeStyle = "#b8f8ff";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.75, 0, Math.PI * 2);
          ctx.stroke();
        } else if (pKind === "snowhibiscus" && i % 3 === 0) {
          // Tropical December snow crystal
          ctx.globalAlpha = p.alpha * 0.85;
          ctx.strokeStyle = "#fff8eb";
          ctx.lineWidth = 1.3;
          for (var s = 0; s < 3; s++) {
            ctx.beginPath();
            ctx.moveTo(-p.r * 0.65, 0);
            ctx.lineTo(p.r * 0.65, 0);
            ctx.stroke();
            ctx.rotate(Math.PI / 3);
          }
        } else if (pKind === "confetti") {
          var cols = ["#ffd95a", "#ff3b75", "#2ee6d6", "#ff9442", "#fff3b0"];
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = cols[i % cols.length];
          ctx.fillRect(-p.r * 0.6, -p.r * 0.32, p.r * 1.2, p.r * 0.64);
        } else if (pKind === "sakura") {
          // Feb Okinawa Hikanzakura (deep vivid pink cherry petal with cleft)
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = i % 2 === 0 ? "#ff4d94" : "#ff85b8";
          ctx.beginPath();
          ctx.moveTo(0, p.r);
          ctx.bezierCurveTo(p.r, p.r * 0.2, p.r * 0.9, -p.r, 0, -p.r * 0.45);
          ctx.bezierCurveTo(-p.r * 0.9, -p.r, -p.r, p.r * 0.2, 0, p.r);
          ctx.fill();
        } else if (i % 4 === 0 || pKind === "gold" || pKind === "lantern") {
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = pKind === "lantern" ? "#ffb347" : "#ffe885";
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.36, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Signature Hibiscus petal
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = isNight ? "#ff6b98" : "#ff366b";
          ctx.beginPath();
          ctx.moveTo(0, -p.r);
          ctx.quadraticCurveTo(p.r * 0.88, -p.r * 0.2, 0, p.r);
          ctx.quadraticCurveTo(-p.r * 0.88, -p.r * 0.2, 0, -p.r);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    requestAnimationFrame(frame);
  }

  /* Time-Travel Popover & Celestial/Ocean Easter Eggs */
  function initTimeTravelAndEasterEggs() {
    var pop = document.getElementById("timetravel-popover");
    var skyBtn = document.getElementById("sky-switch-btn");
    var almanacBtn = document.getElementById("almanac-ribbon-btn");
    var closeBtn = document.getElementById("timetravel-close-btn");

    function togglePop() {
      if (!pop) return;
      pop.hidden = !pop.hidden;
      if (!pop.hidden && window.HPAudio) window.HPAudio.playTinySynth("pop");
    }

    if (skyBtn) skyBtn.addEventListener("click", togglePop);
    if (almanacBtn) almanacBtn.addEventListener("click", togglePop);
    if (closeBtn && pop) closeBtn.addEventListener("click", function () { pop.hidden = true; });

    document.addEventListener("click", function (e) {
      if (pop && !pop.hidden) {
        if (!pop.contains(e.target) && e.target !== skyBtn && (!skyBtn || !skyBtn.contains(e.target)) && e.target !== almanacBtn && (!almanacBtn || !almanacBtn.contains(e.target))) {
          pop.hidden = true;
        }
      }

      var ttTod = e.target.closest && e.target.closest("[data-tt-tod]");
      if (ttTod) {
        var tv = ttTod.getAttribute("data-tt-tod");
        overrideTod = tv === "auto" ? null : tv;
        if (window.HPAudio) window.HPAudio.playRyukyuNote(3);
        applyWorldState(true);
        return;
      }

      var ttMonth = e.target.closest && e.target.closest("[data-tt-month]");
      if (ttMonth) {
        var mv = ttMonth.getAttribute("data-tt-month");
        overrideMonth = mv === "auto" ? null : parseInt(mv, 10);
        if (window.HPAudio) window.HPAudio.playRyukyuNote(5);
        applyWorldState(true);
        tickCountdown();
        return;
      }

      var ttWd = e.target.closest && e.target.closest("[data-tt-wd]");
      if (ttWd) {
        var wv = ttWd.getAttribute("data-tt-wd");
        overrideWeekday = wv === "auto" ? null : parseInt(wv, 10);
        if (window.HPAudio) window.HPAudio.playRyukyuNote(4);
        applyWorldState(true);
        return;
      }
    });

    // Easter Egg 1: Clickable Sun & Moon!
    var sunEl = document.getElementById("sky-sun-btn");
    if (sunEl) {
      sunEl.addEventListener("click", function () {
        if (window.HPOjisan && window.HPOjisan.runTheatricalFx) {
          window.HPOjisan.runTheatricalFx("rainbow");
          window.HPOjisan.speakNext("おっ、太陽にタッチしたね！ ちゅら海の空に幸せの七色レインボーがかかったさー🌈", "kachashi", "upbeat");
        }
      });
    }

    var moonEl = document.getElementById("sky-moon-btn");
    if (moonEl) {
      moonEl.addEventListener("click", function () {
        spawnShootingStar();
        if (window.HPOjisan && window.HPOjisan.runTheatricalFx) {
          window.HPOjisan.runTheatricalFx("fireworks");
          window.HPOjisan.speakNext("三日月にタッチ！ 流れ星と夜空のハイビスカス花火、願いごと3回唱えてねー🎆🌙", "kiss", "upbeat");
        }
      });
    }

    // Easter Egg 2: Clickable Countdown Whale Shark!
    var jinbeiBtn = document.getElementById("countdown-jinbei-btn");
    if (jinbeiBtn) {
      jinbeiBtn.addEventListener("click", function (e) {
        if (window.HPAudio) window.HPAudio.playTinySynth("splash");
        jinbeiBtn.classList.remove("is-splash");
        void jinbeiBtn.offsetWidth;
        jinbeiBtn.classList.add("is-splash");
        if (window.HPOjisan) {
          var r = jinbeiBtn.getBoundingClientRect();
          window.HPOjisan.burstSymbolsAt(e.clientX || (r.left + r.width / 2), e.clientY || (r.top + r.height / 2), ["🫧", "🐋", "💙", "✨", "🌺"], 14);
          window.HPOjisan.speakNext("わあ！海のぬし・ジンベエザメくんを見つけてなでてくれたね！でーじ縁起がいいさー🐋✨", "surprise", "impact");
        }
      });
    }

    setInterval(spawnShootingStar, 9500);
  }

  function init() {
    buildStars();
    applyWorldState(false);
    tickCountdown();
    setInterval(tickCountdown, 1000);
    initSeasonalCanvas();
    initTimeTravelAndEasterEggs();

    var vid = document.getElementById("hero-bg-video");
    if (vid && !reduceMotion) {
      vid.src = (window.__HP_BASE || "") + "assets/slots/hero_loop_v43e.mp4";
      var p = vid.play();
      if (p && p.catch) p.catch(function () {});
    }
  }

  window.HPSkyClock = {
    getJstParts: getJstParts,
    getPhase: getPhase,
    getBloomCount: getBloomCount,
    currentTod: currentTod,
    currentTalkTodKey: currentTalkTodKey,
    spawnShootingStar: spawnShootingStar,
    getCalendarDaysLeft: function () {
      return Math.max(0, Math.floor((TARGET_MS - Date.now()) / DAY_MS));
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
