/* ==========================================================================
   365-Day Living Okinawa Sky, Automatic Time-of-Day & Teru-Teru Weather Engine:
   - Automatic JST Sky Transitions:
       * 17:00 – 07:59 -> Night (Moon, Twinkling Stars & Sea-Fireflies)
       * 15:00 – 16:59 -> Evening (Crimson-Gold Sunset)
       * 08:00 – 14:59 -> Morning & Day (Bright Okinawa Sun & Coral/Azure Sky)
   - Interactive "🎐 てるてる坊主に祈る" Weather Prayer Attraction:
       * Sunny / Miracle Rainbow / Okinawa Katabui Rain / Okinawa Typhoon Storm!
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

  /* Optional URL query parameters for testing (?tod=night|evening|day|morning, ?month=1..12, ?wd=0..6, ?wx=rain|typhoon|rainbow) */
  var overrideTod = null;
  var overrideMonth = null;
  var overrideWeekday = null;
  var currentWeather = "clear"; // "clear" | "rain" | "typhoon" | "rainbow"

  try {
    var qt = /[?&]tod=(morning|day|evening|night)/.exec(location.search);
    if (qt) overrideTod = qt[1];
    var qm = /[?&]month=(\d{1,2})/.exec(location.search);
    if (qm) overrideMonth = Math.min(12, Math.max(1, parseInt(qm[1], 10)));
    var qw = /[?&]wd=([0-6])/.exec(location.search);
    if (qw) overrideWeekday = parseInt(qw[1], 10);
    var qwx = /[?&]wx=(clear|rain|typhoon|rainbow)/.exec(location.search);
    if (qwx) currentWeather = qwx[1];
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

  /* Automatic JST Sky Schedule:
     - 17:00 to next 08:00 (17 <= h || h < 8) -> "night" (Moon & Stars)
     - 15:00 to 17:00      (15 <= h < 17)     -> "evening" (Sunset)
     - 08:00 to 10:30      (8 <= hm < 10.5)   -> "morning" (Crisp Morning Sun)
     - 10:30 to 15:00      (10.5 <= hm < 15)  -> "day" (Bright Tropical Day Sun) */
  function autoTodFromHour(h, min) {
    var hm = h + min / 60;
    if (h >= 17 || h < 8) return "night";
    if (h >= 15 && h < 17) return "evening";
    if (hm >= 8 && hm < 10.5) return "morning";
    return "day";
  }

  function currentTod() {
    if (overrideTod) return overrideTod;
    var j = getJstParts();
    return autoTodFromHour(j.hour, j.minute);
  }

  function currentTalkTodKey() {
    var t = currentTod();
    if (t === "morning") return "morning";
    if (t === "day") return "day";
    if (t === "evening") return "evening";
    var j = getJstParts();
    if (!overrideTod && (j.hour >= 23 || j.hour < 4)) return "late";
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

  var lastAppliedTod = "";

  function applyWorldState() {
    var tod = currentTod();
    var j = getJstParts();
    var root = document.documentElement;
    root.setAttribute("data-tod", tod);
    root.setAttribute("data-month", String(j.month));
    root.setAttribute("data-wd", String(j.weekday));
    root.setAttribute("data-weather", currentWeather);
    root.classList.toggle("is-fullmoon-month", j.month === 9);
    root.classList.toggle("is-friday-carnival", j.weekday === 5);

    buildGarland();

    if (lastAppliedTod && lastAppliedTod !== tod) {
      try {
        document.dispatchEvent(new CustomEvent("hp:worldchange", {
          detail: { tod: tod, month: j.month, weekday: j.weekday }
        }));
      } catch (e) {}
    }
    lastAppliedTod = tod;
  }

  /* ==========================================================================
     "🎐 てるてる坊主に祈る" Interactive Weather Prayer Attraction
     ========================================================================== */
  var prayingBusy = false;
  var prayerBag = [];
  var rainFailIdx = 0;
  var typhoonFailIdx = 0;
  var clearWinIdx = 0;

  var RAIN_FAIL_LINES = [
    "あちゃー…てるてる坊主には願いが届かなかったさー☔💦 沖縄のカタブイ（通り雨）がザァーッと降ってきたよ！もう一回お祈りしてみる？",
    "あららっ、てるてる坊主には願いが届かず雨模様さー☔ でも恵みの雨でハイビスカスは喜んでるよ！もう一回祈ったら晴れるかも？",
    "ざんねん〜！てるてる坊主くんが居眠りしちゃって雨が降ってきたさー☔💦 もう一回パンパンって祈ってみて！"
  ];

  var TYPHOON_FAIL_LINES = [
    "あきさみよー！！てるてる坊主には願いが届かなかったどころか、沖縄台風が来ちゃったさー🌀💦 おじさんのシャツの花びらが風で飛んでいく〜！！",
    "ひゃーっ！てるてる坊主に願いが届かず大暴風さー🌀 でもサトウキビみたいに風にしなってやり過ごせば、台風のあとは最高の青空が来るよー！",
    "うわわわっ！願いが逆回転して台風接近さー🌀💦 シーサーも必死に踏ん張ってるよ！もう一回てるてる坊主にお祈りしてー！"
  ];

  var CLEAR_SUCCESS_LINES = {
    day: [
      "やったさー！！てるてる坊主に願いがバッチリ届いたよー☀️🌈 雨雲が吹き飛んで、ちゅら海の空に七色の虹がかかったさー！",
      "大成功〜！！あなたの祈りが届いてピッカピカの沖縄晴れ＆レインボーさー🌈✨ きょうは最高にいいことあるよー！"
    ],
    evening: [
      "やったさー！！てるてる坊主に願いが届いて、雲が晴れて黄金色の夕焼けと虹が出たよー🌇🌈 でーじきれいさー！"
    ],
    night: [
      "やったさー！！てるてる坊主に願いが届いて、嵐が去って満天のちゅら星空とお月さまが顔を出したよー🌙✨"
    ]
  };

  function updateTeruteruButtonUi() {
    var btn = document.getElementById("teruteru-btn");
    var lbl = document.getElementById("teruteru-label");
    if (!btn || !lbl) return;
    btn.setAttribute("data-wx-state", currentWeather);
    if (currentWeather === "rain") {
      lbl.textContent = "雨だ…もう一回祈る！";
    } else if (currentWeather === "typhoon") {
      lbl.textContent = "台風だ！晴れるよう祈る";
    } else if (currentWeather === "rainbow") {
      lbl.textContent = "虹が出た！てるてる坊主";
    } else {
      lbl.textContent = "てるてる坊主に祈る";
    }
  }

  function nextWeatherOutcome() {
    // When currently clear or rainbow: guarantee visitors get to enjoy the hilarious rain/typhoon bad-weather reactions!
    if (currentWeather === "clear" || currentWeather === "rainbow") {
      if (!prayerBag.length) {
        prayerBag = currentWeather === "rainbow"
          ? ["rain", "typhoon"]
          : ["rain", "typhoon", "rainbow"];
        // Shuffle slightly while keeping bad weather first most of the time
        if (Math.random() < 0.45) {
          var tmp = prayerBag[0]; prayerBag[0] = prayerBag[1]; prayerBag[1] = tmp;
        }
      }
      return prayerBag.shift();
    }
    // When currently rain: 40% chance it escalates hilariously into a full Okinawa Typhoon, 60% chance prayer succeeds into Rainbow/Clear!
    if (currentWeather === "rain") {
      return Math.random() < 0.42 ? "typhoon" : "rainbow";
    }
    // When currently typhoon: prayer succeeds gloriously into bright Rainbow/Starry Clear sky!
    return "rainbow";
  }

  function setWeatherState(nextWx, announce) {
    currentWeather = nextWx;
    document.documentElement.setAttribute("data-weather", currentWeather);
    updateTeruteruButtonUi();

    if (!announce || !window.HPOjisan) return;
    var tod = currentTod();

    if (currentWeather === "rain") {
      if (window.HPAudio) window.HPAudio.playTinySynth("splash");
      var rLine = RAIN_FAIL_LINES[rainFailIdx++ % RAIN_FAIL_LINES.length];
      window.HPOjisan.speakNext(rLine, "sweat", "impact");
    } else if (currentWeather === "typhoon") {
      if (window.HPAudio) window.HPAudio.playTinySynth("achoo");
      var tLine = TYPHOON_FAIL_LINES[typhoonFailIdx++ % TYPHOON_FAIL_LINES.length];
      window.HPOjisan.speakNext(tLine, "surprise", "impact");
    } else {
      // Miracle clear / rainbow!
      if (window.HPAudio) window.HPAudio.playRyukyuRiff("celebrate");
      if (tod === "night") {
        spawnShootingStar();
        window.HPOjisan.runTheatricalFx("fireworks");
        window.HPOjisan.speakNext(CLEAR_SUCCESS_LINES.night[0], "kachashi", "upbeat");
      } else if (tod === "evening") {
        window.HPOjisan.runTheatricalFx("rainbow");
        window.HPOjisan.speakNext(CLEAR_SUCCESS_LINES.evening[0], "hibiscus", "upbeat");
      } else {
        window.HPOjisan.runTheatricalFx("rainbow");
        var list = CLEAR_SUCCESS_LINES.day;
        window.HPOjisan.speakNext(list[clearWinIdx++ % list.length], "kachashi", "upbeat");
      }
    }
  }

  function prayToTeruteru() {
    if (prayingBusy) return;
    var btn = document.getElementById("teruteru-btn");
    if (!btn) return;

    prayingBusy = true;
    btn.classList.add("is-praying");
    if (window.HPAudio) {
      window.HPAudio.playRyukyuNote(4, true);
      setTimeout(function () { window.HPAudio.playRyukyuNote(5, true); }, 180);
    }
    if (window.HPOjisan) {
      var r = btn.getBoundingClientRect();
      window.HPOjisan.burstSymbolsAt(r.left + r.width / 2, r.top, ["🙏", "🎐", "✨"], 6);
    }

    setTimeout(function () {
      btn.classList.remove("is-praying");
      prayingBusy = false;
      var outcome = nextWeatherOutcome();
      setWeatherState(outcome, true);
    }, 680);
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
      if (seconds === 0 && !overrideTod) applyWorldState();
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
    if (reduceMotion || currentWeather === "rain" || currentWeather === "typhoon") return;
    var tod = currentTod();
    if (tod !== "night" && tod !== "evening") return;
    var cel = document.querySelector(".sky-celestial");
    if (!cel) return;
    var st = document.createElement("i");
    st.className = "shooting-star";
    st.style.top = (10 + Math.random() * 26) + "%";
    st.style.left = (50 + Math.random() * 35) + "%";
    cel.appendChild(st);
    setTimeout(function () { if (st.parentNode) st.remove(); }, 1500);
  }

  /* ==========================================================================
     60fps GPU Canvas: Seasonal Petals + Katabui Raindrops + Typhoon Storm!
     ========================================================================== */
  function initWeatherAndSeasonalCanvas() {
    var canvas = document.getElementById("petals-canvas");
    if (!canvas || reduceMotion) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var W = 0, H = 0;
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

    var N = window.innerWidth >= 900 ? 28 : 18;
    var particles = [];
    for (var i = 0; i < N; i++) {
      particles.push({
        x: Math.random() * (W || 400),
        y: Math.random() * (H || 700),
        r: 5 + Math.random() * 7.5,
        vx: -0.3 + Math.random() * 0.75,
        vy: 0.35 + Math.random() * 0.75,
        rot: Math.random() * Math.PI * 2,
        vrot: (-0.022 + Math.random() * 0.044),
        phase: Math.random() * Math.PI * 2,
        alpha: 0.48 + Math.random() * 0.42
      });
    }

    // Dedicated Rain / Typhoon drop pool + splash ripples
    var MAX_DROPS = window.innerWidth >= 900 ? 95 : 62;
    var drops = [];
    for (var d = 0; d < MAX_DROPS; d++) {
      drops.push({
        x: Math.random() * (W || 400),
        y: Math.random() * (H || 700),
        len: 14 + Math.random() * 20,
        spd: 11 + Math.random() * 8,
        alpha: 0.32 + Math.random() * 0.42
      });
    }
    var ripples = [];
    var lastLightning = 0;

    function frame(now) {
      requestAnimationFrame(frame);
      if (document.hidden || document.body.classList.contains("modal-active")) return;
      ctx.clearRect(0, 0, W, H);

      var wx = currentWeather;
      var tod = currentTod();
      var j = getJstParts();
      var isNight = (tod === "night");

      /* --- RAIN OR TYPHOON RENDERING --- */
      if (wx === "rain" || wx === "typhoon") {
        var isTyphoon = (wx === "typhoon");
        var countD = isTyphoon ? MAX_DROPS : Math.round(MAX_DROPS * 0.68);
        var windX = isTyphoon ? -14.5 : -2.6;
        var fallY = isTyphoon ? 16.5 : 13.5;

        ctx.lineCap = "round";
        for (var k = 0; k < countD; k++) {
          var dr = drops[k];
          var mul = dr.spd / 14;
          dr.x += windX * mul;
          dr.y += fallY * mul;

          if (dr.y > H + 20) {
            if (!isTyphoon && ripples.length < 14 && Math.random() < 0.25) {
              ripples.push({ x: dr.x, y: H - 8 - Math.random() * 28, r: 2, a: 0.65 });
            }
            dr.y = -20;
            dr.x = Math.random() * (W + (isTyphoon ? 280 : 80));
          }
          if (dr.x < -40) {
            dr.x = W + 30;
            dr.y = Math.random() * H;
          }

          ctx.strokeStyle = isTyphoon
            ? "rgba(215, 240, 255, " + (dr.alpha * 1.1).toFixed(2) + ")"
            : "rgba(195, 232, 255, " + dr.alpha.toFixed(2) + ")";
          ctx.lineWidth = isTyphoon ? 1.8 : 1.35;
          ctx.beginPath();
          ctx.moveTo(dr.x, dr.y);
          ctx.lineTo(dr.x + windX * 1.45, dr.y + fallY * 1.45);
          ctx.stroke();
        }

        // Puddle splash ripples in rain
        for (var rp = ripples.length - 1; rp >= 0; rp--) {
          var rip = ripples[rp];
          rip.r += 0.85;
          rip.a -= 0.026;
          if (rip.a <= 0) {
            ripples.splice(rp, 1);
            continue;
          }
          ctx.strokeStyle = "rgba(210, 242, 255, " + rip.a.toFixed(2) + ")";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(rip.x, rip.y, rip.r * 1.8, rip.r * 0.55, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // In Typhoon mode: whip hibiscus petals & green sugarcane/palm leaves horizontally across screen + occasional lightning!
        if (isTyphoon) {
          if (now - lastLightning > 3800 && Math.random() < 0.02) {
            lastLightning = now;
            var veil = document.getElementById("hero-weather-veil");
            if (veil) {
              veil.classList.add("is-flash");
              setTimeout(function () { veil.classList.remove("is-flash"); }, 180);
            }
          }
          for (var tp = 0; tp < Math.min(16, particles.length); tp++) {
            var fp = particles[tp];
            fp.x -= (9.5 + (tp % 5) * 2.2);
            fp.y += (2.2 + Math.sin(now * 0.008 + fp.phase) * 2.4);
            fp.rot += 0.16;
            if (fp.x < -30) { fp.x = W + 30; fp.y = Math.random() * H * 0.85; }
            if (fp.y > H + 30) { fp.y = -20; fp.x = Math.random() * W; }

            ctx.save();
            ctx.translate(fp.x, fp.y);
            ctx.rotate(fp.rot);
            ctx.globalAlpha = 0.88;
            ctx.fillStyle = (tp % 3 === 0) ? "#34d399" : "#ff3366";
            ctx.beginPath();
            ctx.moveTo(0, -fp.r * 1.1);
            ctx.quadraticCurveTo(fp.r * 0.9, 0, 0, fp.r * 1.1);
            ctx.quadraticCurveTo(-fp.r * 0.9, 0, 0, -fp.r * 1.1);
            ctx.fill();
            ctx.restore();
          }
        }
        return;
      }

      /* --- CLEAR / MIRACLE RAINBOW SEASONAL PARTICLES --- */
      var AT = window.HP_ATTRACTIONS || {};
      var pKind = (AT.months && AT.months[j.month] && AT.months[j.month].particle) || "petal";
      if (j.weekday === 5 && pKind === "petal") pKind = "confetti";

      for (var m = 0; m < particles.length; m++) {
        var p = particles[m];
        var rising = (pKind === "bubble" && m % 2 === 0) || (isNight && m % 3 === 0);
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

        if (isNight && m % 3 === 0) {
          var pulse = 0.45 + 0.5 * Math.sin(now * 0.004 + p.phase);
          ctx.globalAlpha = pulse;
          ctx.fillStyle = m % 6 === 0 ? "#7ef9ff" : "#ffe98a";
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.38, 0, Math.PI * 2);
          ctx.fill();
        } else if (wx === "rainbow" && m % 2 === 0) {
          ctx.globalAlpha = 0.78;
          ctx.fillStyle = "#fff4a3";
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.35, 0, Math.PI * 2);
          ctx.fill();
        } else if (pKind === "bubble" && m % 2 === 0) {
          ctx.globalAlpha = p.alpha * 0.75;
          ctx.strokeStyle = "#b8f8ff";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.75, 0, Math.PI * 2);
          ctx.stroke();
        } else if (pKind === "snowhibiscus" && m % 3 === 0) {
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
          ctx.fillStyle = cols[m % cols.length];
          ctx.fillRect(-p.r * 0.6, -p.r * 0.32, p.r * 1.2, p.r * 0.64);
        } else if (pKind === "sakura") {
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = m % 2 === 0 ? "#ff4d94" : "#ff85b8";
          ctx.beginPath();
          ctx.moveTo(0, p.r);
          ctx.bezierCurveTo(p.r, p.r * 0.2, p.r * 0.9, -p.r, 0, -p.r * 0.45);
          ctx.bezierCurveTo(-p.r * 0.9, -p.r, -p.r, p.r * 0.2, 0, p.r);
          ctx.fill();
        } else if (m % 4 === 0 || pKind === "gold" || pKind === "lantern") {
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = pKind === "lantern" ? "#ffb347" : "#ffe885";
          ctx.beginPath();
          ctx.arc(0, 0, p.r * 0.36, 0, Math.PI * 2);
          ctx.fill();
        } else {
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

  function initInteractiveBindings() {
    var teruBtn = document.getElementById("teruteru-btn");
    if (teruBtn) {
      teruBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        prayToTeruteru();
      });
    }
    updateTeruteruButtonUi();

    // Sun & Moon gentle tap easter eggs (positioned well clear of sound button)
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
          window.HPOjisan.speakNext("お月さまにタッチ！ 流れ星と夜空のハイビスカス花火、願いごと唱えてねー🎆🌙", "kiss", "upbeat");
        }
      });
    }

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
          window.HPOjisan.speakNext("わあ！海のぬし・ジンベエザメくんをなでてくれたね！でーじ縁起がいいさー🐋✨", "surprise", "impact");
        }
      });
    }

    setInterval(spawnShootingStar, 10000);
  }

  function isLowBandwidthMode() {
    try {
      var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (!conn) return false;
      if (conn.saveData === true) return true;
      var eff = String(conn.effectiveType || "").toLowerCase();
      return eff === "slow-2g" || eff === "2g";
    } catch (e) {
      return false;
    }
  }

  function init() {
    buildStars();
    applyWorldState();
    tickCountdown();
    setInterval(tickCountdown, 1000);
    initWeatherAndSeasonalCanvas();
    initInteractiveBindings();

    var vid = document.getElementById("hero-bg-video");
    if (vid && !reduceMotion && !isLowBandwidthMode()) {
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
    currentWeather: function () { return currentWeather; },
    isLowBandwidthMode: isLowBandwidthMode,
    prayToTeruteru: prayToTeruteru,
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
