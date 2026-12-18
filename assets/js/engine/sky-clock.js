/* ==========================================================================
   Okinawa JST Countdown, 12-Month Bloom & Time-of-Day Sky Engine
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
    2:  ["🌸", "💝", "🌺", "🫘", "🌸", "🌺"],
    3:  ["🎎", "🌸", "🌺", "🌷", "🎎", "🌺"],
    4:  ["🌸", "🦋", "🌺", "🌷", "🌸", "🌺"],
    5:  ["🎏", "🌿", "🌺", "☀️", "🎏", "🌺"],
    6:  ["💠", "🌈", "🌺", "☂️", "💠", "🌺"],
    7:  ["🎋", "⭐", "🌺", "🌴", "🎋", "🌺"],
    8:  ["🥁", "🏮", "🌺", "🌴", "🥁", "🌺"],
    9:  ["🎑", "🌕", "🌺", "🌾", "🎑", "🌺"],
    10: ["🎃", "🍂", "🌺", "🌙", "🎃", "🌺"],
    11: ["🌺", "🎉", "🌴", "✨", "🌺", "🎉"],
    12: ["🎄", "🎅", "🔔", "🌺", "⛄", "✨"]
  };

  function getJstParts() {
    var d = new Date(Date.now() + 9 * 3600000);
    var qMonth = 0;
    try {
      var m = /[?&]month=(\d{1,2})/.exec(location.search);
      if (m) qMonth = Math.min(12, Math.max(1, parseInt(m[1], 10)));
    } catch (e) {}
    return {
      year: d.getUTCFullYear(),
      month: qMonth || (d.getUTCMonth() + 1),
      realMonth: d.getUTCMonth() + 1,
      day: d.getUTCDate(),
      hour: d.getUTCHours(),
      minute: d.getUTCMinutes(),
      weekday: d.getUTCDay()
    };
  }

  function getPhase() {
    var now = Date.now();
    if (now < TARGET_MS) return "before";
    if (now < END_MS) return "during";
    return "after";
  }

  /* 12 flowers from Dec 2026 (1st bloom) through Nov 2027 (12th bloom) */
  function getBloomCount() {
    var j = getJstParts();
    try {
      var qm = /[?&]month=(\d{1,2})/.exec(location.search);
      if (qm) {
        var mm = Math.min(12, Math.max(1, parseInt(qm[1], 10)));
        return mm === 12 ? 1 : mm + 1;
      }
    } catch (e) {}
    var idx = (j.year - 2026) * 12 + (j.realMonth - 12) + 1;
    return Math.max(1, Math.min(12, idx));
  }

  /* Sky Time-of-Day Engine: supports auto JST + manual preview toggle */
  var skyModes = ["auto", "day", "evening", "night"];
  var skyModeIdx = 0;

  function autoTodFromHour(h, min) {
    var hm = h + min / 60;
    if (hm >= 4 && hm < 10) return "morning";
    if (hm >= 10 && hm < 16) return "day";
    if (hm >= 16 && hm < 17.5) return "evening";
    return "night";
  }

  function currentTod() {
    var mode = skyModes[skyModeIdx];
    if (mode !== "auto") return mode;
    try {
      var qt = /[?&]tod=(morning|day|evening|night)/.exec(location.search);
      if (qt) return qt[1];
    } catch (e) {}
    var j = getJstParts();
    return autoTodFromHour(j.hour, j.minute);
  }

  function applySky() {
    var tod = currentTod();
    var mode = skyModes[skyModeIdx];
    document.documentElement.setAttribute("data-tod", tod);
    var btn = document.getElementById("sky-switch-btn");
    if (btn) {
      var labels = {
        auto: (tod === "night" ? "🌙 夜空" : tod === "evening" ? "🌅 夕空" : "☀️ 昼空"),
        day: "☀️ 昼の空",
        evening: "🌅 夕焼け",
        night: "🌙 月と星"
      };
      var lbl = btn.querySelector("[data-sky-label]");
      if (lbl) lbl.textContent = labels[mode];
    }
    try {
      document.dispatchEvent(new CustomEvent("hp:skychange", { detail: { tod: tod, mode: mode } }));
    } catch (e) {}
  }

  function cycleSky() {
    skyModeIdx = (skyModeIdx + 1) % skyModes.length;
    applySky();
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
      bloomEl.textContent = "🌺 いま " + blooms + " / 12 輪 開花中";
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
      if (seconds === 0 && skyModes[skyModeIdx] === "auto") applySky();
    }
  }

  /* Stars & Garland Builder */
  function buildDecor() {
    var starBox = document.getElementById("sky-stars");
    if (starBox && !starBox.children.length) {
      for (var i = 0; i < 36; i++) {
        var s = document.createElement("i");
        s.className = "sky-star" + (i % 4 === 0 ? " is-lg" : "");
        s.style.left = (3 + (i * 29) % 94) + "%";
        s.style.top = (3 + (i * 17) % 58) + "%";
        s.style.animationDelay = (-(i * 0.43) % 3.2).toFixed(2) + "s";
        starBox.appendChild(s);
      }
    }

    var garland = document.getElementById("seasonal-garland");
    if (garland) {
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
  }

  /* GPU Canvas Floating Hibiscus Petals & Golden Sparkles */
  function initPetalsCanvas() {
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

    var N = window.innerWidth >= 900 ? 22 : 13;
    for (var i = 0; i < N; i++) {
      particles.push({
        x: Math.random() * (W || 400),
        y: Math.random() * (H || 700),
        r: 5 + Math.random() * 7,
        vx: -0.25 + Math.random() * 0.65,
        vy: 0.35 + Math.random() * 0.65,
        rot: Math.random() * Math.PI * 2,
        vrot: (-0.018 + Math.random() * 0.036),
        gold: i % 3 === 0,
        alpha: 0.45 + Math.random() * 0.42
      });
    }

    function frame() {
      requestAnimationFrame(frame);
      if (document.hidden || document.body.classList.contains("modal-active")) return;
      ctx.clearRect(0, 0, W, H);
      var isNight = document.documentElement.getAttribute("data-tod") === "night";
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx + Math.sin(p.y * 0.015) * 0.25;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > H + 20) { p.y = -18; p.x = Math.random() * W; }
        if (p.x > W + 20) p.x = -18;
        if (p.x < -20) p.x = W + 18;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = isNight && p.gold ? Math.min(1, p.alpha + 0.2) : p.alpha;
        if (p.gold) {
          ctx.fillStyle = "#ffe885";
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.34, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = isNight ? "#ff6b98" : "#ff3d6e";
          ctx.beginPath();
          ctx.moveTo(0, -p.r);
          ctx.quadraticCurveTo(p.r * 0.85, -p.r * 0.2, 0, p.r);
          ctx.quadraticCurveTo(-p.r * 0.85, -p.r * 0.2, 0, -p.r);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    requestAnimationFrame(frame);
  }

  function init() {
    applySky();
    buildDecor();
    tickCountdown();
    setInterval(tickCountdown, 1000);
    initPetalsCanvas();

    var skyBtn = document.getElementById("sky-switch-btn");
    if (skyBtn) skyBtn.addEventListener("click", cycleSky);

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
    cycleSky: cycleSky,
    getCalendarDaysLeft: function () {
      return Math.max(0, Math.floor((TARGET_MS + 9 * 3600000) / DAY_MS) - Math.floor((Date.now() + 9 * 3600000) / DAY_MS));
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
