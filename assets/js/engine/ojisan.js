/* ==========================================================================
   Living Hibiscus Ojisan Engine — Deluxe v2:
   - 10 Smooth 20fps (50-frame) Transparent Animated WebP Motions + Seasonal Outfits
   - 60fps Procedural Physics Stunts, BGM Groove & 5-Tap Tickle Fever
   - 4 Dynamic Speech Bubble Tempos (slow / upbeat / impact / whisper) + Kinetic Text
   - Interactive "はい／いいえ" Q&A Dialog Attractions with 10 Theatrical Stage FX
   - Multi-Ojisan Roaming Cameos (Parachute, Top-Peek, Side-Peek, Surfing, Andagi Chase)
   - Interactive Beach Friends & World Time-Travel Reactions
   ========================================================================== */
(function () {
  "use strict";

  var BASE = window.__HP_BASE || "";
  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}

  /* 10 Smooth 20fps Continuous-Loop Animated WebP Motions */
  var MOTIONS = {
    sanshin:  { full: BASE + "assets/img/motions/m01_sanshin.webp",  upper: BASE + "assets/img/motions/m01_sanshin_u.webp",  label: "三線" },
    kachashi: { full: BASE + "assets/img/motions/m02_kachashi.webp", upper: BASE + "assets/img/motions/m02_kachashi_u.webp", label: "カチャーシー" },
    hibiscus: { full: BASE + "assets/img/motions/m03_hibiscus.webp", upper: BASE + "assets/img/motions/m03_hibiscus_u.webp", label: "花をどうぞ" },
    surprise: { full: BASE + "assets/img/motions/m04_surprise.webp", upper: BASE + "assets/img/motions/m04_surprise_u.webp", label: "びっくり" },
    sweat:    { full: BASE + "assets/img/motions/m05_sweat.webp",    upper: BASE + "assets/img/motions/m05_sweat_u.webp",    label: "汗ふき" },
    pointUp:  { full: BASE + "assets/img/motions/m06_point_up.webp", upper: BASE + "assets/img/motions/m06_point_up_u.webp", label: "カウント指さし" },
    kiss:     { full: BASE + "assets/img/motions/m07_kiss.webp",     upper: BASE + "assets/img/motions/m07_kiss_u.webp",     label: "投げキッス" },
    laugh:    { full: BASE + "assets/img/motions/m08_laugh.webp",    upper: BASE + "assets/img/motions/m08_laugh_u.webp",    label: "にっこり" },
    point:    { full: BASE + "assets/img/motions/m09_point.webp",    upper: BASE + "assets/img/motions/m09_point_u.webp",    label: "指さし" },
    step:     { full: BASE + "assets/img/motions/m10_step.webp",     upper: BASE + "assets/img/motions/m10_step_u.webp",     label: "踊るさー" }
  };

  var SEASONAL_OUTFITS = {
    12: ["assets/img/m43/oji_dec1.webp", "assets/img/m43/oji_dec2.webp", "assets/img/m43/oji_dec3.webp", "assets/img/m43/oji_dec4.webp"],
    1:  ["assets/img/m43/oji_jan1.webp", "assets/img/m43/oji_jan2.webp", "assets/img/m43/oji_jan3.webp", "assets/img/m43/oji_jan4.webp"]
  };

  var SELFIES = [
    BASE + "assets/img/gag/oji_selfie_real.webp",
    BASE + "assets/img/gag/oji_selfie_v2.webp",
    BASE + "assets/img/gag/oji_selfie_v3.webp",
    BASE + "assets/img/gag/oji_selfie_v4.webp",
    BASE + "assets/img/gag/oji_selfie_v5.webp",
    BASE + "assets/img/gag/oji_selfie_v6.webp"
  ];

  var TEMPO_META = {
    slow:     { badge: "🍃 ゆったり島風",   readBase: 3600, perChar: 155, stagger: 85 },
    upbeat:   { badge: "🎵 リズミカル！",   readBase: 2500, perChar: 118, stagger: 48 },
    impact:   { badge: "💥 でーじびっくり", readBase: 2800, perChar: 125, stagger: 34 },
    whisper:  { badge: "🤫 ここだけの話",   readBase: 3400, perChar: 145, stagger: 72 },
    question: { badge: "💬 おじさんから質問！", readBase: 18000, perChar: 120, stagger: 52 }
  };

  /* Japanese Bunsetsu formatter with per-phrase kinetic stagger index (--bk-i) */
  function formatJapaneseChunks(container, text) {
    container.innerHTML = "";
    var clean = String(text || "").replace(/\|/g, "");
    var clauses = clean.replace(/([、。！？〜♪♫]+)/g, "$1\u0001").split(/\u0001|\s+/);
    var chunkIdx = 0;
    clauses.forEach(function (clause) {
      if (!clause) return;
      var subParts = clause.length > 9
        ? clause.replace(/([はがをにでともへや])(?=[^、。！？ー…）]{3,})/g, "$1\u0002").split("\u0002")
        : [clause];
      subParts.forEach(function (part) {
        if (!part) return;
        var sp = document.createElement("span");
        sp.className = part.length > 11 ? "bk bk-wrap" : "bk";
        sp.style.setProperty("--bk-i", String(chunkIdx++));
        sp.textContent = part;
        container.appendChild(sp);
      });
    });
  }

  function extractLead(line) {
    var m = String(line).match(/^[^、。！？\s]{1,9}[！？]+/) ||
            String(line).match(/^(?:ねえねえ|あのね|じつはね|ここだけの話|突然クイズ)、?/);
    return (m && m[0].length < line.length - 3) ? m[0] : "";
  }

  /* Detect ideal bubble rhythm & animation tempo from text sentiment & time-of-day */
  function detectTempoForLine(line, idx) {
    var s = String(line || "");
    var sc = window.HPSkyClock;
    var tod = sc ? sc.currentTod() : "day";
    if (/ここだけの話|じつは|内緒|こっそり|ひみつ|しーっ|静か/.test(s) || tod === "midnight") {
      return "whisper";
    }
    if (/えっ！|えっ！？|びっくり|あきさみよー|あわわ|大変|なんと|突然クイズ|！！/.test(s)) {
      return "impact";
    }
    if (/踊|カチャーシー|ちむどんどん|わくわく|金曜日|三線|いくよー|やった|最高|めんそーれ|音楽|歌|ひとっ走り|かき回せ|♪|♫/.test(s)) {
      return "upbeat";
    }
    if (/深呼吸|ゆっくり|風|波|休|おつかれ|さんぴん茶|月|星|夕焼け|おやすみ|ほっと|穏やか|のんびり|お茶/.test(s) || tod === "evening" || tod === "night" || tod === "dawn") {
      return "slow";
    }
    return (idx % 2 === 0) ? "upbeat" : "slow";
  }

  /* Match line sentiment / keywords to one of the 10 expressive 20fps Ojisan motions */
  function chooseMotionForLine(line, idx) {
    var s = String(line);
    if (/三線|歌|音楽|リズム|曲|♪/.test(s)) return "sanshin";
    if (/踊|カチャーシー|わくわく|ちむどんどん|金曜日|当日|かき回/.test(s)) return idx % 2 ? "kachashi" : "step";
    if (/ありがとう|にふぇーでーびる|大好き|うれしい|笑顔|待ってる|仲間/.test(s)) return idx % 3 === 0 ? "kiss" : "hibiscus";
    if (/えっ|びっくり|あわわ|知ってた|なんと/.test(s)) return "surprise";
    if (/暑|夏|汗|水分|日差し|おつかれ|深呼吸|休|さんぴん茶/.test(s)) return "sweat";
    if (/あと|カウント|日|カレンダー|11月|空|虹|花火|星/.test(s)) return "pointUp";
    if (/花|ハイビスカス|咲/.test(s)) return "hibiscus";
    var cycle = ["point", "laugh", "step", "hibiscus", "pointUp", "kachashi", "sanshin", "kiss"];
    return cycle[idx % cycle.length];
  }

  /* Build filtered & deterministically interleaved line queue from window.OJI_LINES */
  function seasonKey(m) {
    if (m >= 3 && m <= 5) return "spring";
    if (m >= 6 && m <= 8) return "summer";
    if (m >= 9 && m <= 11) return "autumn";
    return "winter";
  }

  function bandKey(days) {
    var bands = [300, 200, 100, 60, 30, 14, 7, 1];
    for (var i = 0; i < bands.length; i++) {
      if (days >= bands[i]) return String(bands[i]);
    }
    return "0";
  }

  function lineFitsClock(line, talkTod, month) {
    var t = String(line).replace(/毎朝/g, "");
    if (/朝/.test(t) && talkTod !== "morning") return false;
    if (/昼|ランチ/.test(t) && talkTod !== "day") return false;
    if (/夕/.test(t) && talkTod !== "evening") return false;
    if (/夜|星|早く寝/.test(t) && talkTod !== "night" && talkTod !== "late") return false;
    if (/春/.test(t) && [3, 4, 5].indexOf(month) < 0) return false;
    if (/夏/.test(t) && [6, 7, 8].indexOf(month) < 0) return false;
    if (/秋/.test(t) && [9, 10, 11].indexOf(month) < 0) return false;
    if (/冬/.test(t) && [12, 1, 2].indexOf(month) < 0) return false;
    if (/クリスマス|年末|年の瀬/.test(t) && month !== 12) return false;
    if (/お正月/.test(t) && month !== 1) return false;
    return true;
  }

  function buildLinesForChapter(chapter) {
    var DB = (window.OJI_LINES && window.OJI_LINES[chapter]) || {};
    var sc = window.HPSkyClock;
    var phase = sc ? sc.getPhase() : "before";
    if (phase === "during") return (DB.during || ["きょうは研修会の日さー！めんそーれ！"]).slice();
    if (phase === "after") return (DB.after || ["ご参加ありがとうございました！また沖縄で会おうね"]).slice();

    var j = sc ? sc.getJstParts() : { month: 12, weekday: 5 };
    var talkTod = sc && sc.currentTalkTodKey ? sc.currentTalkTodKey() : (sc ? sc.currentTod() : "day");
    var days = sc ? sc.getCalendarDaysLeft() : 330;
    var filterFn = function (arr) {
      return (arr || []).filter(function (x) { return lineFitsClock(x, talkTod, j.month); });
    };

    var todList = filterFn(DB["tod:" + talkTod]);
    var special = [].concat(
      todList.slice(1),
      filterFn(DB["wd:" + j.weekday]),
      filterFn(DB["season:" + seasonKey(j.month)]),
      filterFn(DB["days:" + bandKey(days)])
    );
    var anyList = filterFn(DB.any);

    var out = todList.slice(0, 1);
    var si = 0, ai = 0;
    while (si < special.length || ai < anyList.length) {
      if (si < special.length) out.push(special[si++]);
      if (ai < anyList.length) out.push(anyList[ai++]);
      if (ai < anyList.length) out.push(anyList[ai++]);
    }
    if (!out.length) out.push("はいさい！ 悩みは、ここでかき回して置いていくといいさー！");
    return out;
  }

  /* Zero-flicker preloaded image swap + 60fps Physics Stunts for Resident Ojisan */
  var currentMotionKey = "point";
  var lockedMotionUntil = 0;

  function resolveMotionUrl(motionKey, lineIdx, forceAnimated) {
    var isDesktop = window.innerWidth >= 900;
    var sc = window.HPSkyClock;
    var month = sc ? sc.getJstParts().month : 12;
    if (!forceAnimated && lineIdx > 0 && lineIdx % 5 === 0 && SEASONAL_OUTFITS[month] && Date.now() > lockedMotionUntil) {
      var list = SEASONAL_OUTFITS[month];
      return BASE + list[(lineIdx / 5 | 0) % list.length];
    }
    var m = MOTIONS[motionKey] || MOTIONS.point;
    return isDesktop ? m.full : m.upper;
  }

  function playOjisanStunt(stuntKind) {
    if (reduceMotion) return;
    var btn = document.getElementById("hero-ojisan-btn");
    if (!btn || !btn.animate) return;

    if (stuntKind === "upbeat" || stuntKind === "hop") {
      btn.animate([
        { transform: "translateY(0) scale(1, 1)" },
        { transform: "translateY(4px) scale(1.06, 0.93)", offset: 0.18 },
        { transform: "translateY(-16px) scale(0.96, 1.05) rotate(-3deg)", offset: 0.48 },
        { transform: "translateY(2px) scale(1.03, 0.97) rotate(2deg)", offset: 0.78 },
        { transform: "translateY(0) scale(1, 1) rotate(0deg)" }
      ], { duration: 560, easing: "cubic-bezier(.22, 1, .36, 1)" });
    } else if (stuntKind === "impact") {
      btn.animate([
        { transform: "scale(0.88) translateY(6px)" },
        { transform: "scale(1.11) translateY(-10px) rotate(4deg)", offset: 0.38 },
        { transform: "scale(0.98) translateY(0) rotate(-2deg)", offset: 0.74 },
        { transform: "scale(1) translateY(0) rotate(0deg)" }
      ], { duration: 520, easing: "cubic-bezier(.2, 1.3, .36, 1)" });
    } else if (stuntKind === "whisper" || stuntKind === "question") {
      var leanX = window.innerWidth >= 900 ? 0 : -10;
      var leanY = window.innerWidth >= 900 ? -8 : -2;
      btn.animate([
        { transform: "translate(0, 0) rotate(0deg)" },
        { transform: "translate(" + leanX + "px, " + leanY + "px) rotate(-5deg) scale(1.04)", offset: 0.45 },
        { transform: "translate(0, 0) rotate(0deg) scale(1)" }
      ], { duration: 780, easing: "ease-in-out" });
    } else if (stuntKind === "spin") {
      btn.animate([
        { transform: "translateY(0) rotateY(0deg) scale(1)" },
        { transform: "translateY(-18px) rotateY(180deg) scale(1.08)", offset: 0.5 },
        { transform: "translateY(0) rotateY(360deg) scale(1)" }
      ], { duration: 680, easing: "cubic-bezier(.22, 1, .36, 1)" });
    } else {
      // slow gentle island sway
      btn.animate([
        { transform: "rotate(0deg) translateY(0)" },
        { transform: "rotate(2.5deg) translateY(-4px)", offset: 0.5 },
        { transform: "rotate(0deg) translateY(0)" }
      ], { duration: 1100, easing: "ease-in-out" });
    }
  }

  function swapOjisanImage(url, motionKey, stuntKind) {
    var imgEl = document.getElementById("hero-ojisan-img");
    if (!imgEl || !url) return;
    currentMotionKey = motionKey || currentMotionKey;

    document.querySelectorAll("[data-motion-trigger]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-motion-trigger") === currentMotionKey);
    });

    if (stuntKind) playOjisanStunt(stuntKind);

    if (imgEl.getAttribute("data-cur-src") === url) return;
    var loader = new Image();
    loader.decoding = "async";
    var apply = function () {
      imgEl.src = url;
      imgEl.setAttribute("data-cur-src", url);
    };
    loader.onload = apply;
    loader.src = url;
  }

  /* Petal & Emoji Symbol Bursts */
  function burstPetalsAt(x, y, count) {
    if (reduceMotion) return;
    var n = count || 12;
    for (var i = 0; i < n; i++) {
      var p = document.createElement("i");
      p.className = "fx-petal-burst";
      p.style.left = x + "px";
      p.style.top = y + "px";
      if (i % 3 === 0) p.style.background = "linear-gradient(135deg, #ffe680, #ffa93a)";
      document.body.appendChild(p);
      var ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.5;
      var dist = 48 + Math.random() * 88;
      var dx = Math.cos(ang) * dist;
      var dy = Math.sin(ang) * dist - 18;
      var anim = p.animate([
        { transform: "translate(-50%, -50%) scale(0.4) rotate(0deg)", opacity: 1 },
        { transform: "translate(calc(-50% + " + dx.toFixed(0) + "px), calc(-50% + " + dy.toFixed(0) + "px)) scale(1) rotate(" + (180 + Math.random() * 220).toFixed(0) + "deg)", opacity: 0.95, offset: 0.6 },
        { transform: "translate(calc(-50% + " + (dx * 1.15).toFixed(0) + "px), calc(-50% + " + (dy + 45).toFixed(0) + "px)) scale(0.7) rotate(420deg)", opacity: 0 }
      ], { duration: 850 + Math.random() * 350, easing: "cubic-bezier(.2,.8,.3,1)" });
      anim.onfinish = (function (node) { return function () { node.remove(); }; })(p);
    }
  }

  function burstSymbolsAt(x, y, symbols, count) {
    if (reduceMotion) return;
    var list = (symbols && symbols.length) ? symbols : ["🌺", "✨", "💛"];
    var n = count || 12;
    for (var i = 0; i < n; i++) {
      var sp = document.createElement("span");
      sp.className = "fx-symbol-burst";
      sp.textContent = list[i % list.length];
      sp.style.left = x + "px";
      sp.style.top = y + "px";
      document.body.appendChild(sp);
      var ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.55;
      var dist = 54 + Math.random() * 105;
      var dx = Math.cos(ang) * dist;
      var dy = Math.sin(ang) * dist - 28;
      var anim = sp.animate([
        { transform: "translate(-50%, -50%) scale(0.35) rotate(-12deg)", opacity: 1 },
        { transform: "translate(calc(-50% + " + dx.toFixed(0) + "px), calc(-50% + " + dy.toFixed(0) + "px)) scale(1.15) rotate(" + (-25 + Math.random() * 50).toFixed(0) + "deg)", opacity: 1, offset: 0.62 },
        { transform: "translate(calc(-50% + " + (dx * 1.18).toFixed(0) + "px), calc(-50% + " + (dy + 42).toFixed(0) + "px)) scale(0.65) rotate(24deg)", opacity: 0 }
      ], { duration: 960 + Math.random() * 380, easing: "cubic-bezier(.2,.85,.32,1)" });
      anim.onfinish = (function (node) { return function () { node.remove(); }; })(sp);
    }
  }

  /* ==========================================================================
     10 Theatrical Full-Screen Stage FX (Triggered by Q&A Replies & Easter Eggs)
     ========================================================================== */
  var gagOverlay = null;
  var gagTimers = [];

  function ensureGagOverlay() {
    if (!gagOverlay) gagOverlay = document.getElementById("fx-overlay");
    return gagOverlay;
  }

  function clearAllGags() {
    gagTimers.forEach(clearTimeout);
    gagTimers = [];
    if (gagOverlay) gagOverlay.innerHTML = "";
    var oji = document.getElementById("hero-ojisan-img");
    if (oji) oji.classList.remove("is-hide", "is-shake");
  }

  function gagLater(fn, ms) {
    var id = setTimeout(function () {
      if (document.body.classList.contains("modal-active") || document.documentElement.classList.contains("gate-on")) {
        clearAllGags();
        return;
      }
      fn();
    }, ms);
    gagTimers.push(id);
  }

  function popMiniSay(x, y, msg, ms) {
    var ov = ensureGagOverlay();
    if (!ov) return;
    var el = document.createElement("div");
    el.className = "gag-pop-say";
    el.textContent = msg;
    var safeX = Math.max(92, Math.min(window.innerWidth - 92, x));
    var safeY = Math.max(54, Math.min(window.innerHeight - 30, y));
    el.style.left = safeX + "px";
    el.style.top = safeY + "px";
    ov.appendChild(el);
    gagLater(function () { if (el.parentNode) el.remove(); }, ms || 1900);
  }

  function runTheatricalFx(kind) {
    if (reduceMotion) return;
    var ov = ensureGagOverlay();
    if (!ov) return;
    var W = window.innerWidth;
    var H = window.innerHeight;

    if (kind === "rainbow") {
      if (window.HPAudio) window.HPAudio.playRyukyuRiff("celebrate");
      var rb = document.createElement("div");
      rb.className = "fx-rainbow-arch";
      ov.appendChild(rb);
      burstSymbolsAt(W * 0.5, H * 0.24, ["🌈", "✨", "🌺", "☀️"], 16);
      gagLater(function () { if (rb.parentNode) rb.remove(); }, 4200);
      return;
    }

    if (kind === "fireworks") {
      var spots = [
        { x: W * 0.26, y: H * 0.24, delay: 0 },
        { x: W * 0.72, y: H * 0.20, delay: 320 },
        { x: W * 0.50, y: H * 0.16, delay: 650 },
        { x: W * 0.38, y: H * 0.28, delay: 980 }
      ];
      spots.forEach(function (sp) {
        gagLater(function () {
          if (window.HPAudio) window.HPAudio.playTinySynth("firework");
          var ring = document.createElement("div");
          ring.className = "fx-firework-ring";
          ring.style.left = sp.x + "px";
          ring.style.top = sp.y + "px";
          ov.appendChild(ring);
          burstSymbolsAt(sp.x, sp.y, ["🌺", "✨", "🎆", "💛", "🌸"], 16);
          gagLater(function () { if (ring.parentNode) ring.remove(); }, 1100);
        }, sp.delay);
      });
      return;
    }

    if (kind === "tornado") {
      if (window.HPAudio) window.HPAudio.playRyukyuRiff("celebrate");
      playOjisanStunt("spin");
      var tor = document.createElement("div");
      tor.className = "fx-tornado-swirl";
      tor.innerHTML = '<div class="fx-tornado-core">🌀</div><p class="fx-tornado-cap">ぐるぐる〜っ！悩み吹き飛び中！！🌺</p>';
      ov.appendChild(tor);
      for (var t = 0; t < 4; t++) {
        (function (step) {
          gagLater(function () {
            burstSymbolsAt(W * (0.28 + step * 0.15), H * 0.42, ["🌀", "🌺", "🍃", "✨"], 10);
          }, step * 220);
        })(t);
      }
      gagLater(function () { if (tor.parentNode) tor.remove(); }, 2300);
      return;
    }

    if (kind === "kachashi_trio") {
      if (window.HPAudio) window.HPAudio.playRyukyuRiff("celebrate");
      var trio = document.createElement("div");
      trio.className = "fx-kachashi-trio";
      trio.innerHTML =
        '<div class="fx-trio-banner">🎉 おじさん3人分身！超カチャーシー祭りさー！！ 🎉</div>' +
        '<div class="fx-trio-row">' +
          '<img src="' + MOTIONS.sanshin.upper + '" alt="">' +
          '<img src="' + MOTIONS.kachashi.upper + '" alt="">' +
          '<img src="' + MOTIONS.step.upper + '" alt="">' +
        '</div>';
      ov.appendChild(trio);
      burstSymbolsAt(W * 0.5, H * 0.72, ["🌺", "💃", "🎸", "🎉", "✨"], 20);
      gagLater(function () { if (trio.parentNode) trio.remove(); }, 3400);
      return;
    }

    if (kind === "healing") {
      if (window.HPAudio) window.HPAudio.playRyukyuRiff("heal");
      var syms = ["🌿", "🌺", "🫧", "🍵", "✨"];
      for (var h = 0; h < 14; h++) {
        (function (i) {
          gagLater(function () {
            var b = document.createElement("span");
            b.className = "fx-healing-float";
            b.textContent = syms[i % syms.length];
            b.style.left = (12 + (i * 6.2) % 78) + "%";
            ov.appendChild(b);
            gagLater(function () { if (b.parentNode) b.remove(); }, 2400);
          }, i * 90);
        })(h);
      }
      return;
    }

    if (kind === "sanshin_notes") {
      if (window.HPAudio) window.HPAudio.playRyukyuRiff("celebrate");
      var oji = document.getElementById("hero-ojisan-img");
      var r = oji ? oji.getBoundingClientRect() : { left: W * 0.6, top: H * 0.45, width: 120 };
      var notes = ["♪", "♫", "🎶", "🌺", "♪", "♫"];
      notes.forEach(function (nt, idx) {
        gagLater(function () {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "fx-tappable-note";
          btn.textContent = nt;
          btn.style.left = Math.min(W - 48, Math.max(36, r.left + (idx - 2) * 38)) + "px";
          btn.style.top = Math.max(70, r.top + 20) + "px";
          btn.addEventListener("click", function (ev) {
            ev.stopPropagation();
            if (window.HPAudio) window.HPAudio.playRyukyuNote(idx, true);
            burstSymbolsAt(ev.clientX || r.left, ev.clientY || r.top, ["♪", "🌺", "✨"], 6);
            btn.remove();
          });
          ov.appendChild(btn);
          gagLater(function () { if (btn.parentNode) btn.remove(); }, 2800);
        }, idx * 160);
      });
      return;
    }

    if (kind === "rain_to_sun") {
      var katabui = document.createElement("div");
      katabui.className = "fx-katabui-cloud";
      katabui.textContent = "☔ カタブイ（沖縄の通り雨）ざぁ〜っ…";
      ov.appendChild(katabui);
      gagLater(function () {
        katabui.textContent = "☀️🌈 パッと快晴！なんくるないさー！！";
        katabui.classList.add("is-sunny");
        if (window.HPAudio) window.HPAudio.playRyukyuNote(5);
        burstSymbolsAt(W * 0.5, H * 0.25, ["☀️", "🌈", "🌺", "✨"], 14);
      }, 950);
      gagLater(function () { if (katabui.parentNode) katabui.remove(); }, 2600);
      return;
    }

    if (kind === "heart_kiss") {
      var oji2 = document.getElementById("hero-ojisan-img");
      var r2 = oji2 ? oji2.getBoundingClientRect() : { left: W * 0.5, top: H * 0.5, width: 100, height: 120 };
      burstSymbolsAt(r2.left + r2.width * 0.4, r2.top + r2.height * 0.3, ["💗", "🌺", "💕", "✨", "🥰"], 18);
      return;
    }

    if (kind === "confetti_gold") {
      burstSymbolsAt(W * 0.35, H * 0.35, ["🎉", "✨", "⭐", "🌺", "🍍"], 16);
      burstSymbolsAt(W * 0.65, H * 0.35, ["🎉", "✨", "⭐", "🌺", "🍩"], 16);
      return;
    }

    // Default: hibiscus_shower
    for (var k = 0; k < 3; k++) {
      (function (s) {
        gagLater(function () {
          burstSymbolsAt(W * (0.25 + s * 0.25), H * 0.28, ["🌺", "🌸", "✨", "💛"], 14);
          burstPetalsAt(W * (0.25 + s * 0.25), H * 0.32, 12);
        }, s * 180);
      })(k);
    }
  }

  /* ==========================================================================
     Hero Speech Bubble Controller (4 Tempos + Interactive "はい／いいえ" Q&A!)
     ========================================================================== */
  var heroQueue = [];
  var heroIdx = 0;
  var turnCounter = 0;
  var autoTimer = null;
  var activeQuestion = null;
  var lastQuestionIds = [];

  function pickContextualQuestion() {
    var AT = window.HP_ATTRACTIONS || {};
    var all = AT.questions || [];
    if (!all.length) return null;

    var sc = window.HPSkyClock;
    var talkTod = sc && sc.currentTalkTodKey ? sc.currentTalkTodKey() : "day";
    var wd = sc ? sc.getJstParts().weekday : 5;

    var eligible = all.filter(function (q) {
      if (!q.cond || q.cond === "any") return true;
      if (q.cond === "tod:morning") return talkTod === "morning";
      if (q.cond === "tod:night") return talkTod === "night" || talkTod === "late";
      if (q.cond.indexOf("wd:") === 0) return parseInt(q.cond.slice(3), 10) === wd;
      return true;
    });

    // Prefer matching time/weekday specific questions if not asked recently
    var freshSpecific = eligible.filter(function (q) {
      return q.cond !== "any" && lastQuestionIds.indexOf(q.id) < 0;
    });
    var freshAny = eligible.filter(function (q) {
      return lastQuestionIds.indexOf(q.id) < 0;
    });

    var pool = freshSpecific.length ? freshSpecific : (freshAny.length ? freshAny : eligible);
    var chosen = pool[Math.floor(Math.random() * pool.length)];
    lastQuestionIds.push(chosen.id);
    if (lastQuestionIds.length > Math.max(4, eligible.length - 2)) {
      lastQuestionIds.shift();
    }
    return chosen;
  }

  function clearReplyUi() {
    activeQuestion = null;
    var box = document.getElementById("bubble-replies");
    if (box) {
      box.innerHTML = "";
      box.hidden = true;
    }
    var hintEl = document.getElementById("bubble-next-hint");
    if (hintEl) hintEl.hidden = false;
  }

  function applyBubbleContent(line, tempoKey, motionKey, forceAnimated) {
    var bubble = document.getElementById("hero-bubble");
    var leadEl = document.getElementById("hero-bubble-lead");
    var textEl = document.getElementById("hero-bubble-text");
    var moodEl = document.getElementById("bubble-mood-tag");
    if (!bubble || !textEl) return;

    var tKey = TEMPO_META[tempoKey] ? tempoKey : "upbeat";
    var meta = TEMPO_META[tKey];

    bubble.setAttribute("data-tempo", tKey);
    bubble.style.setProperty("--bk-stagger", meta.stagger + "ms");
    if (moodEl) moodEl.textContent = meta.badge;

    var lead = extractLead(line);
    var body = lead ? line.slice(lead.length).replace(/^\s+/, "") : line;
    if (leadEl) {
      leadEl.hidden = !lead;
      leadEl.textContent = lead;
    }
    formatJapaneseChunks(textEl, body);

    bubble.classList.remove("is-pop");
    void bubble.offsetWidth;
    if (!reduceMotion) bubble.classList.add("is-pop");

    var mKey = motionKey || (Date.now() < lockedMotionUntil ? currentMotionKey : chooseMotionForLine(line, heroIdx));
    swapOjisanImage(resolveMotionUrl(mKey, heroIdx, forceAnimated), mKey, tKey);
  }

  function scheduleAutoAdvance(ms) {
    clearTimeout(autoTimer);
    autoTimer = setTimeout(function () {
      if (!document.hidden && !document.body.classList.contains("modal-active") && !document.documentElement.classList.contains("gate-on")) {
        speakNext();
      } else {
        scheduleAutoAdvance(5500);
      }
    }, ms);
  }

  /* Trigger Interactive "はい／いいえ" Question Bubble! */
  function askInteractiveQuestion(specificQ) {
    var q = specificQ || pickContextualQuestion();
    if (!q) { speakNext(); return; }

    clearReplyUi();
    activeQuestion = q;
    lockedMotionUntil = Date.now() + 9000;

    applyBubbleContent(q.q, "question", q.askMotion || "point", true);
    if (window.HPAudio) window.HPAudio.playTinySynth("upbeat");

    var box = document.getElementById("bubble-replies");
    var hintEl = document.getElementById("bubble-next-hint");
    if (hintEl) hintEl.hidden = true;

    if (box) {
      box.hidden = false;
      box.innerHTML =
        '<button type="button" class="reply-choice-btn is-yes" data-qa-choice="yes">' + q.yes.label + '</button>' +
        '<button type="button" class="reply-choice-btn is-no" data-qa-choice="no">' + q.no.label + '</button>';
    }

    scheduleAutoAdvance(18500);
  }

  function handleQuestionAnswer(side, ev) {
    if (!activeQuestion) return;
    var q = activeQuestion;
    var ans = side === "no" ? q.no : q.yes;
    clearReplyUi();

    lockedMotionUntil = Date.now() + 8000;
    if (window.HPAudio && ans.sfx && ans.sfx !== "none") {
      window.HPAudio.playTransSfx(ans.sfx);
    }

    if (ev && ev.clientX) {
      burstPetalsAt(ev.clientX, ev.clientY, 10);
    }

    applyBubbleContent(ans.reply, ans.tempo || "upbeat", ans.motion || "kachashi", true);
    if (ans.fx) runTheatricalFx(ans.fx);

    // Show a cheerful "💬 もう1問はなす！" follow-up button for seamless chaining!
    var box = document.getElementById("bubble-replies");
    if (box) {
      box.hidden = false;
      box.innerHTML =
        '<button type="button" class="reply-choice-btn is-more" data-qa-more="1">💬 もう1問 おじさんと話す！</button>';
    }

    scheduleAutoAdvance(7600);
  }

  function speakNext(customLine, forcedMotion, forcedTempo) {
    clearReplyUi();
    turnCounter++;

    // Every 4th natural turn, Ojisan proactively asks a fun Yes/No question!
    if (!customLine && turnCounter > 1 && turnCounter % 4 === 0) {
      askInteractiveQuestion();
      return;
    }

    if (!heroQueue.length) heroQueue = buildLinesForChapter("hero");
    var line = customLine || heroQueue[heroIdx % heroQueue.length];
    if (!customLine) heroIdx++;

    var tempo = forcedTempo || detectTempoForLine(line, heroIdx);
    applyBubbleContent(line, tempo, forcedMotion, !!customLine);

    var meta = TEMPO_META[tempo] || TEMPO_META.upbeat;
    var readMs = Math.max(4000, meta.readBase + String(line).length * meta.perChar);
    scheduleAutoAdvance(readMs);
  }

  /* ==========================================================================
     Ambient Gags & Multi-Ojisan Roaming Cameos (Every ~12s on Home Screen!)
     ========================================================================== */
  var lastGagIdx = -1;

  var GAGS_AND_CAMEOS = [
    // 0: Parachute Ojisan floating down from the sky on a giant hibiscus!
    function () {
      var ov = ensureGagOverlay();
      if (!ov) return;
      var el = document.createElement("button");
      el.type = "button";
      el.className = "fx-cameo fx-cameo-parachute";
      el.style.left = (window.innerWidth >= 900 ? (18 + Math.random() * 24) : (10 + Math.random() * 30)) + "%";
      el.innerHTML =
        '<span class="cameo-canopy" aria-hidden="true">🌺</span>' +
        '<img src="' + MOTIONS.hibiscus.upper + '" alt="">' +
        '<span class="cameo-tag">空からめんそーれ〜♪</span>';
      el.addEventListener("click", function (e) {
        e.stopPropagation();
        if (window.HPAudio) window.HPAudio.playRyukyuNote(5, true);
        burstSymbolsAt(e.clientX || 140, e.clientY || 180, ["🌺", "🪂", "✨", "🎉"], 14);
        speakNext("わあっ、空からパラシュート中のおじさんを見つけてタッチしてくれたね！ナイスキャッチさー🌺", "kachashi", "impact");
        el.remove();
      });
      ov.appendChild(el);
      gagLater(function () { if (el.parentNode) el.remove(); }, 5400);
    },
    // 1: Upside-down Ojisan peeking from the top edge of the screen!
    function () {
      var ov = ensureGagOverlay();
      if (!ov) return;
      var el = document.createElement("button");
      el.type = "button";
      el.className = "fx-cameo fx-cameo-toppeek";
      el.style.left = (28 + Math.random() * 44) + "%";
      el.innerHTML =
        '<img src="' + MOTIONS.point.upper + '" alt="">' +
        '<span class="cameo-tag">上からひょっこり！いい笑顔さー👀</span>';
      el.addEventListener("click", function (e) {
        e.stopPropagation();
        if (window.HPAudio) window.HPAudio.playTinySynth("upbeat");
        burstSymbolsAt(e.clientX || 200, 60, ["👀", "🌺", "😂", "✨"], 12);
        speakNext("あはは！天井から逆さまに覗いてるのがバレちゃったさー！首に血がのぼる〜😂", "surprise", "impact");
        el.remove();
      });
      ov.appendChild(el);
      gagLater(function () { if (el.parentNode) el.remove(); }, 3600);
    },
    // 2: Side-peek Ojisan blowing a heart kiss from the left edge!
    function () {
      var ov = ensureGagOverlay();
      if (!ov) return;
      var el = document.createElement("button");
      el.type = "button";
      el.className = "fx-cameo fx-cameo-sidepeek";
      el.innerHTML =
        '<img src="' + MOTIONS.kiss.upper + '" alt="">' +
        '<span class="cameo-tag">横からちばりよー💗</span>';
      el.addEventListener("click", function (e) {
        e.stopPropagation();
        if (window.HPAudio) window.HPAudio.playRyukyuNote(4, true);
        burstSymbolsAt(80, window.innerHeight * 0.48, ["💗", "🌺", "✨"], 12);
        speakNext("左の物陰からこっそり応援ビーム送ってたさー！受け取ってくれてにふぇーでーびる💗", "kiss", "upbeat");
        el.remove();
      });
      ov.appendChild(el);
      gagLater(function () { if (el.parentNode) el.remove(); }, 3600);
    },
    // 3: Surfing Ojisan riding across the Chura-Umi Countdown wave!
    function () {
      var cd = document.getElementById("countdown");
      var ov = ensureGagOverlay();
      if (!cd || !ov) return;
      var r = cd.getBoundingClientRect();
      var el = document.createElement("div");
      el.className = "fx-cameo fx-cameo-surfer";
      el.style.top = Math.max(44, r.top - 34) + "px";
      el.innerHTML =
        '<img src="' + MOTIONS.step.upper + '" alt="">' +
        '<span class="cameo-wave">🌊🏄‍♂️ ちゅら海サーフィン中さー！</span>';
      ov.appendChild(el);
      if (window.HPAudio) window.HPAudio.playTinySynth("splash");
      gagLater(function () { if (el.parentNode) el.remove(); }, 4100);
    },
    // 4: Rolling Sata Andagi chase across the bottom!
    function () {
      var ov = ensureGagOverlay();
      if (!ov) return;
      var el = document.createElement("div");
      el.className = "fx-cameo fx-cameo-chase";
      el.innerHTML =
        '<img class="chase-oji" src="' + MOTIONS.step.upper + '" alt="">' +
        '<span class="cameo-tag">待て待て〜揚げたてアンダギー！🍩</span>' +
        '<img class="chase-andagi" src="' + BASE + 'assets/img/emoji/emo_andagi.webp" alt="">';
      ov.appendChild(el);
      gagLater(function () { if (el.parentNode) el.remove(); }, 4200);
    },
    // 5: Seconds poke
    function () {
      var sec = document.querySelector('[data-count-unit="seconds"]');
      if (!sec) return;
      var r = sec.getBoundingClientRect();
      if (window.HPAudio) window.HPAudio.playTinySynth("pop");
      if (sec.animate) {
        sec.animate([{ transform: "translateY(0)" }, { transform: "translateY(7px) rotate(-6deg)" }, { transform: "translateY(0)" }], { duration: 520 });
      }
      popMiniSay(r.left + r.width / 2, r.top - 4, "👉 あわわ！秒が元気に進んでるさー！", 2000);
      swapOjisanImage(resolveMotionUrl("surprise", 1, true), "surprise", "impact");
    },
    // 6: Humming musical notes with tappable Ryukyu notes
    function () {
      swapOjisanImage(resolveMotionUrl("sanshin", 1, true), "sanshin", "upbeat");
      runTheatricalFx("sanshin_notes");
    },
    // 7: Sneeze hibiscus petals
    function () {
      var oji = document.getElementById("hero-ojisan-img");
      if (!oji) return;
      var r = oji.getBoundingClientRect();
      popMiniSay(r.left + r.width * 0.5, r.top + 10, "ハ…ハ…ムズムズ…", 800);
      gagLater(function () {
        if (window.HPAudio) window.HPAudio.playTinySynth("achoo");
        oji.classList.add("is-shake");
        popMiniSay(r.left + r.width * 0.5, r.top + 8, "ハックション！！🌺✨", 1500);
        burstPetalsAt(r.left + r.width * 0.45, r.top + r.height * 0.35, 14);
        gagLater(function () { oji.classList.remove("is-shake"); }, 500);
      }, 850);
    },
    // 8: Polaroid Selfie!
    function () {
      var ov = ensureGagOverlay();
      if (!ov) return;
      if (window.HPAudio) window.HPAudio.playTinySynth("shutter");
      var card = document.createElement("div");
      card.className = "gag-selfie-card";
      var src = SELFIES[Math.floor(Math.random() * SELFIES.length)];
      card.innerHTML = '<img src="' + src + '" alt=""><p class="gag-selfie-cap">はい、ちーず！沖縄で待ってるさー📸</p>';
      ov.appendChild(card);
      gagLater(function () { if (card.parentNode) card.remove(); }, 2900);
    }
  ];

  function scheduleGags() {
    var forcedGag = null;
    try {
      var qg = /[?&]gag=(\d+)/.exec(location.search);
      if (qg) forcedGag = parseInt(qg[1], 10) % GAGS_AND_CAMEOS.length;
    } catch (e) {}

    if (forcedGag !== null) {
      setTimeout(function () { GAGS_AND_CAMEOS[forcedGag](); }, 1800);
      return;
    }

    // First playful cameo appears quickly after 9s so visitors immediately feel the living world!
    setTimeout(function () {
      if (!document.hidden && !reduceMotion && !document.body.classList.contains("modal-active") && !document.documentElement.classList.contains("gate-on")) {
        GAGS_AND_CAMEOS[0]();
        lastGagIdx = 0;
      }
    }, 9000);

    setInterval(function () {
      if (document.hidden || reduceMotion || document.body.classList.contains("modal-active") || document.documentElement.classList.contains("gate-on")) return;
      var idx = Math.floor(Math.random() * GAGS_AND_CAMEOS.length);
      if (idx === lastGagIdx) idx = (idx + 1) % GAGS_AND_CAMEOS.length;
      lastGagIdx = idx;
      GAGS_AND_CAMEOS[idx]();
    }, 13500);
  }

  /* Bottom Runner Sayings & Interactive Beach Friends */
  var RUNNER_LINES = [
    "沖縄まで、ひとっ走り！",
    "かき回せ、悩みなんて！",
    "なんくるないさー！",
    "11月はハーバービューへ！",
    "いちゃりばちょーでー！",
    "ちむどんどんするさー♪"
  ];

  var BEACH_FRIENDS = {
    hibiscus: {
      line: "砂浜のハイビスカスにタッチ！ パッと満開、きょうのあなたに花丸100点さー🌺",
      motion: "hibiscus",
      tempo: "upbeat",
      syms: ["🌺", "🌸", "✨", "💛"]
    },
    sanshin: {
      line: "おおっ、砂浜のミニ三線を鳴らしてくれたね！ もっと弾きたい時は『遊び場』のタッチ三線も開いてみてねー🎸♪",
      motion: "sanshin",
      tempo: "upbeat",
      syms: ["♪", "♫", "🎸", "🌺"],
      riff: true
    },
    shisa: {
      line: "シーサーが『ガオー！福よ来い、悩みはあっち行けー！』って全力で守ってくれたさー🦁✨",
      motion: "kachashi",
      tempo: "impact",
      syms: ["🦁", "✨", "🛡️", "🌺"]
    },
    andagi: {
      line: "ぱくっ！ 揚げたてサクサクのサーターアンダギー見つけたね！ さんぴん茶も一緒にどうぞさー🍩🍵",
      motion: "laugh",
      tempo: "slow",
      syms: ["🍩", "🍵", "😋", "✨"]
    }
  };

  function init() {
    var idle = window.requestIdleCallback || function (fn) { setTimeout(fn, 1200); };
    idle(function () {
      var isDesktop = window.innerWidth >= 900;
      Object.keys(MOTIONS).forEach(function (k) {
        var im = new Image();
        im.src = isDesktop ? MOTIONS[k].full : MOTIONS[k].upper;
      });
    });

    speakNext();

    // Bubble tap: advance line (ignoring clicks inside reply buttons)
    var bubble = document.getElementById("hero-bubble");
    if (bubble) {
      bubble.addEventListener("click", function (e) {
        if (e.target.closest && e.target.closest(".bubble-replies")) return;
        if (window.HPAudio) window.HPAudio.playTinySynth("pop");
        speakNext();
        burstPetalsAt(e.clientX || (window.innerWidth / 2), e.clientY || (window.innerHeight / 2), 7);
      });
      bubble.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          if (e.target.closest && e.target.closest(".bubble-replies")) return;
          e.preventDefault();
          speakNext();
        }
      });
    }

    // Delegated clicks for "はい／いいえ" Q&A reply pills and "💬 質問して" button
    document.addEventListener("click", function (e) {
      var choiceBtn = e.target.closest && e.target.closest("[data-qa-choice]");
      if (choiceBtn) {
        e.stopPropagation();
        handleQuestionAnswer(choiceBtn.getAttribute("data-qa-choice"), e);
        return;
      }
      var moreBtn = e.target.closest && e.target.closest("[data-qa-more]");
      if (moreBtn) {
        e.stopPropagation();
        askInteractiveQuestion();
        return;
      }
      var askBtn = e.target.closest && e.target.closest("#ask-ojisan-btn");
      if (askBtn) {
        e.stopPropagation();
        askInteractiveQuestion();
        return;
      }
      var friendBtn = e.target.closest && e.target.closest("[data-beach-friend]");
      if (friendBtn) {
        e.stopPropagation();
        var fKey = friendBtn.getAttribute("data-beach-friend");
        var info = BEACH_FRIENDS[fKey];
        if (!info) return;
        friendBtn.classList.remove("is-jump");
        void friendBtn.offsetWidth;
        friendBtn.classList.add("is-jump");
        if (window.HPAudio) {
          if (info.riff) window.HPAudio.playRyukyuRiff("celebrate");
          else window.HPAudio.playTinySynth("upbeat");
        }
        var fr = friendBtn.getBoundingClientRect();
        burstSymbolsAt(fr.left + fr.width / 2, fr.top, info.syms, 12);
        speakNext(info.line, info.motion, info.tempo);
      }
    });

    // Ojisan figure tap + 5-Tap Rapid Tickle Fever Easter Egg!
    var ojiBtn = document.getElementById("hero-ojisan-btn");
    var tapTimes = [];
    if (ojiBtn) {
      ojiBtn.addEventListener("click", function (e) {
        var now = Date.now();
        tapTimes = tapTimes.filter(function (t) { return now - t < 2400; });
        tapTimes.push(now);

        var r = ojiBtn.getBoundingClientRect();
        var cx = e.clientX || (r.left + r.width / 2);
        var cy = e.clientY || (r.top + r.height * 0.35);

        if (tapTimes.length >= 5) {
          tapTimes = [];
          lockedMotionUntil = now + 9000;
          runTheatricalFx("kachashi_trio");
          burstPetalsAt(cx, cy, 22);
          speakNext("あはははっ！！ 5連打はくすぐったいさー！！ うれしすぎて3人分身カチャーシー祭りだー！！🎉🌺", "kachashi", "impact");
          return;
        }

        if (window.HPAudio) window.HPAudio.playTinySynth("pop");
        burstPetalsAt(cx, cy, 14);
        speakNext();
      });
    }

    // Motion chips under Ojisan
    var MOTION_REACTIONS = {
      sanshin:  { txt: "三線の音色、ちむどんどんするさー♪ テレレレッテンテン〜！", tempo: "upbeat", fx: "sanshin_notes" },
      kachashi: { txt: "カチャーシー！ 悩みも一緒に頭の上でくるくるかき回そうねー！", tempo: "upbeat", fx: "tornado" },
      hibiscus: { txt: "はい、きょう頑張っているあなたに満開のハイビスカスをどうぞー！🌺", tempo: "slow", fx: "hibiscus_shower" },
      kiss:     { txt: "九州・沖縄のみなさんへ、特大のにふぇーでーびる（ありがとう）さー💗", tempo: "upbeat", fx: "heart_kiss" }
    };
    document.querySelectorAll("[data-motion-trigger]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var key = btn.getAttribute("data-motion-trigger");
        var react = MOTION_REACTIONS[key] || { txt: "なんくるないさー！", tempo: "upbeat" };
        lockedMotionUntil = Date.now() + 7500;
        if (window.HPAudio) {
          if (key === "sanshin") window.HPAudio.playTransSfx("info");
          else window.HPAudio.playTinySynth("upbeat");
        }
        var r = btn.getBoundingClientRect();
        burstPetalsAt(r.left + r.width / 2, r.top, 10);
        speakNext(react.txt, key, react.tempo);
        if (react.fx) runTheatricalFx(react.fx);
      });
    });

    // React dynamically when visitor travels across Time-of-Day / Month / Weekday!
    document.addEventListener("hp:worldchange", function (e) {
      heroQueue = buildLinesForChapter("hero");
      heroIdx = 0;
      var d = (e && e.detail) || {};
      var msg = "";
      var mKey = "pointUp";
      var tKey = "upbeat";

      if (d.mInfo && d.mInfo.note && d.tod) {
        if (d.month === 12) {
          msg = "🎄 " + d.mInfo.note + "（" + (d.wInfo ? d.wInfo.badge : "") + "）";
          mKey = "hibiscus";
        } else if (d.month === 11) {
          msg = "🎉 " + d.mInfo.note;
          mKey = "kachashi";
          runTheatricalFx("confetti_gold");
        } else if (d.tod === "night" || d.tod === "midnight") {
          msg = "🌙 " + d.tInfo.label + "へようこそ！ " + d.mInfo.note;
          mKey = "laugh";
          tKey = "slow";
        } else if (d.tod === "evening") {
          msg = "🌇 茜色の夕焼けとシャツの色、どっちが赤いかな？ " + (d.wInfo ? d.wInfo.tip : "");
          mKey = "sweat";
          tKey = "slow";
        } else if (d.tod === "dawn") {
          msg = "🌅 早朝の沖縄は海風がひんやり気持ちいいさー！ " + d.mInfo.note;
          mKey = "hibiscus";
          tKey = "slow";
        } else {
          msg = "☀️ " + d.mInfo.note + " " + (d.wInfo ? d.wInfo.tip : "");
          mKey = d.weekday === 5 ? "kachashi" : "pointUp";
        }
        speakNext(msg, mKey, tKey);
      }
    });

    document.addEventListener("hp:soundchange", function (e) {
      if (e.detail && e.detail.on) {
        swapOjisanImage(resolveMotionUrl("sanshin", 1, true), "sanshin", "upbeat");
      }
    });

    window.addEventListener("resize", function () {
      swapOjisanImage(resolveMotionUrl(currentMotionKey, heroIdx), currentMotionKey);
    });

    var runnerSay = document.getElementById("lane-runner-say");
    if (runnerSay) {
      var ri = 0;
      setInterval(function () {
        ri = (ri + 1) % RUNNER_LINES.length;
        runnerSay.textContent = RUNNER_LINES[ri];
      }, 5500);
    }

    scheduleGags();
  }

  window.HPOjisan = {
    formatJapaneseChunks: formatJapaneseChunks,
    buildLinesForChapter: buildLinesForChapter,
    burstPetalsAt: burstPetalsAt,
    burstSymbolsAt: burstSymbolsAt,
    runTheatricalFx: runTheatricalFx,
    askInteractiveQuestion: askInteractiveQuestion,
    clearAllGags: clearAllGags,
    speakNext: speakNext
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
