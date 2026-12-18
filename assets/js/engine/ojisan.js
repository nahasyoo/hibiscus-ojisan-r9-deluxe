/* ==========================================================================
   Living Hibiscus Ojisan Engine:
   - 1,057 Context-Aware Lines (time-of-day, weekday, season, countdown days)
   - Japanese Phrase-Aware Bunsetsu Formatting (never orphans punctuation)
   - 10 Newly Extracted Animated WebP Motions + Seasonal Costumes (zero flicker)
   - 12 Playful Zero-Orphan Ambient Gags
   ========================================================================== */
(function () {
  "use strict";

  var BASE = window.__HP_BASE || "";
  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}

  /* 10 Newly Extracted Animated WebP Motions (full body 292x560 & upper body 292x302) */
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

  /* Japanese Bunsetsu formatter: keeps punctuation glued to preceding phrase */
  function formatJapaneseChunks(container, text) {
    container.innerHTML = "";
    var clean = String(text || "").replace(/\|/g, "");
    var clauses = clean.replace(/([、。！？〜])/g, "$1\u0001").split(/\u0001|\s+/);
    clauses.forEach(function (clause) {
      if (!clause) return;
      var subParts = clause.length > 8
        ? clause.replace(/([はをにでともがのへや])(?=[^\u3041-\u309f、。！？ー…）])/g, "$1\u0002").split("\u0002")
        : [clause];
      subParts.forEach(function (part) {
        if (!part) return;
        if (part.length > 10) {
          container.appendChild(document.createTextNode(part));
        } else {
          var sp = document.createElement("span");
          sp.className = "bk";
          sp.textContent = part;
          container.appendChild(sp);
        }
      });
    });
  }

  function extractLead(line) {
    var m = String(line).match(/^[^、。！？\s]{1,9}[！？]+/) ||
            String(line).match(/^(?:ねえねえ|あのね|じつはね|ここだけの話)、/);
    return (m && m[0].length < line.length - 3) ? m[0] : "";
  }

  /* Match line sentiment / keywords to one of the 10 expressive Ojisan motions */
  function chooseMotionForLine(line, idx) {
    var s = String(line);
    if (/三線|歌|音楽|リズム|曲/.test(s)) return "sanshin";
    if (/踊|カチャーシー|わくわく|ちむどんどん|金曜日|当日/.test(s)) return idx % 2 ? "kachashi" : "step";
    if (/ありがとう|にふぇーでーびる|大好き|うれしい|笑顔|待ってる/.test(s)) return idx % 3 === 0 ? "kiss" : "hibiscus";
    if (/えっ！|びっくり|あわわ|知ってた/.test(s)) return "surprise";
    if (/暑|夏|汗|水分|日差し|おつかれ|深呼吸|休/.test(s)) return "sweat";
    if (/あと|カウント|日|カレンダー|11月/.test(s)) return "pointUp";
    if (/花|ハイビスカス|咲/.test(s)) return "hibiscus";
    var cycle = ["point", "laugh", "step", "hibiscus", "pointUp", "kachashi"];
    return cycle[idx % cycle.length];
  }

  /* Build filtered & deterministically shuffled line queue from window.OJI_LINES */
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

  function lineFitsClock(line, tod, month) {
    var t = String(line).replace(/毎朝/g, "");
    if (/朝/.test(t) && tod !== "morning") return false;
    if (/昼|ランチ/.test(t) && tod !== "day") return false;
    if (/夕/.test(t) && tod !== "evening") return false;
    if (/夜|星|早く寝/.test(t) && tod !== "night") return false;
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
    var tod = sc ? sc.currentTod() : "day";
    var days = sc ? sc.getCalendarDaysLeft() : 330;
    var filterFn = function (arr) {
      return (arr || []).filter(function (x) { return lineFitsClock(x, tod, j.month); });
    };

    var todList = filterFn(DB["tod:" + tod]);
    var special = [].concat(
      todList.slice(1),
      filterFn(DB["wd:" + j.weekday]),
      filterFn(DB["season:" + seasonKey(j.month)]),
      filterFn(DB["days:" + bandKey(days)])
    );
    var anyList = filterFn(DB.any);

    // Interleave greeting -> special -> general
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

  /* Zero-flicker preloaded image swap for Resident Ojisan */
  var currentMotionKey = "point";
  var lockedMotionUntil = 0;

  function resolveMotionUrl(motionKey, lineIdx) {
    var isDesktop = window.innerWidth >= 900;
    var sc = window.HPSkyClock;
    var month = sc ? sc.getJstParts().month : 12;
    // Every 4th auto-line in Dec/Jan, show one of the cute seasonal outfits!
    if (lineIdx > 0 && lineIdx % 4 === 0 && SEASONAL_OUTFITS[month] && Date.now() > lockedMotionUntil) {
      var list = SEASONAL_OUTFITS[month];
      return BASE + list[(lineIdx / 4 | 0) % list.length];
    }
    var m = MOTIONS[motionKey] || MOTIONS.point;
    return isDesktop ? m.full : m.upper;
  }

  function swapOjisanImage(url, motionKey) {
    var imgEl = document.getElementById("hero-ojisan-img");
    if (!imgEl || !url) return;
    currentMotionKey = motionKey || currentMotionKey;

    document.querySelectorAll("[data-motion-trigger]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-motion-trigger") === currentMotionKey);
    });

    if (imgEl.getAttribute("data-cur-src") === url) return;
    var loader = new Image();
    loader.decoding = "async";
    loader.src = url;
    var apply = function () {
      imgEl.src = url;
      imgEl.setAttribute("data-cur-src", url);
    };
    if (loader.decode) {
      loader.decode().then(apply).catch(apply);
    } else {
      loader.onload = apply;
    }
  }

  /* Petal confetti burst anywhere on screen */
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

  /* Hero Speech Controller */
  var heroQueue = [];
  var heroIdx = 0;
  var autoTimer = null;

  function speakNext(customLine, forcedMotion) {
    var bubble = document.getElementById("hero-bubble");
    var leadEl = document.getElementById("hero-bubble-lead");
    var textEl = document.getElementById("hero-bubble-text");
    if (!bubble || !textEl) return;

    if (!heroQueue.length) heroQueue = buildLinesForChapter("hero");
    var line = customLine || heroQueue[heroIdx % heroQueue.length];
    if (!customLine) heroIdx++;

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

    var mKey = forcedMotion || (Date.now() < lockedMotionUntil ? currentMotionKey : chooseMotionForLine(line, heroIdx));
    swapOjisanImage(resolveMotionUrl(mKey, heroIdx), mKey);

    clearTimeout(autoTimer);
    var readMs = Math.max(4200, 2600 + String(line).length * 135);
    autoTimer = setTimeout(function () {
      if (!document.hidden && !document.body.classList.contains("modal-active") && !document.documentElement.classList.contains("gate-on")) {
        speakNext();
      } else {
        autoTimer = setTimeout(function () { speakNext(); }, 5000);
      }
    }, readMs);
  }

  /* Zero-Orphan Ambient Gags on Home Screen */
  var gagOverlay = null;
  var gagTimers = [];
  var lastGagIdx = -1;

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
    var safeX = Math.max(76, Math.min(window.innerWidth - 76, x));
    var safeY = Math.max(46, Math.min(window.innerHeight - 24, y));
    el.style.left = safeX + "px";
    el.style.top = safeY + "px";
    ov.appendChild(el);
    gagLater(function () { if (el.parentNode) el.remove(); }, ms || 1700);
  }

  var GAGS = [
    // 0: Seconds poke
    function () {
      var sec = document.querySelector('[data-count-unit="seconds"]');
      if (!sec) return;
      var r = sec.getBoundingClientRect();
      if (window.HPAudio) window.HPAudio.playTinySynth("pop");
      sec.animate([{ transform: "translateY(0)" }, { transform: "translateY(7px) rotate(-6deg)" }, { transform: "translateY(0)" }], { duration: 520 });
      popMiniSay(r.left + r.width / 2, r.top - 4, "👉 あわわ！秒が動いてるさー！", 1800);
      swapOjisanImage(resolveMotionUrl("surprise", 1), "surprise");
    },
    // 1: Humming musical notes
    function () {
      var oji = document.getElementById("hero-ojisan-img");
      if (!oji) return;
      var r = oji.getBoundingClientRect();
      if (window.HPAudio) window.HPAudio.playTinySynth("note");
      swapOjisanImage(resolveMotionUrl("sanshin", 1), "sanshin");
      popMiniSay(r.left + r.width * 0.5, r.top + 10, "♪ ふんふん〜三線日和さー ♫", 2100);
    },
    // 2: Sneeze petals
    function () {
      var oji = document.getElementById("hero-ojisan-img");
      if (!oji) return;
      var r = oji.getBoundingClientRect();
      popMiniSay(r.left + r.width * 0.5, r.top + 10, "ハ…ハ…", 800);
      gagLater(function () {
        if (window.HPAudio) window.HPAudio.playTinySynth("achoo");
        oji.classList.add("is-shake");
        popMiniSay(r.left + r.width * 0.5, r.top + 8, "ハックション！🌺", 1400);
        burstPetalsAt(r.left + r.width * 0.45, r.top + r.height * 0.35, 10);
        gagLater(function () { oji.classList.remove("is-shake"); }, 480);
      }, 850);
    },
    // 3: Polaroid Selfie!
    function () {
      if (reduceMotion) return;
      var ov = ensureGagOverlay();
      if (!ov) return;
      if (window.HPAudio) window.HPAudio.playTinySynth("shutter");
      var card = document.createElement("div");
      card.className = "gag-selfie-card";
      var src = SELFIES[Math.floor(Math.random() * SELFIES.length)];
      card.innerHTML = '<img src="' + src + '" alt=""><p class="gag-selfie-cap">はい、ちーず！沖縄で待ってるさー📸</p>';
      ov.appendChild(card);
      gagLater(function () { if (card.parentNode) card.remove(); }, 2850);
    },
    // 4: Blowing a kiss with heart & petals
    function () {
      var oji = document.getElementById("hero-ojisan-img");
      if (!oji) return;
      var r = oji.getBoundingClientRect();
      swapOjisanImage(resolveMotionUrl("kiss", 1), "kiss");
      popMiniSay(r.left + r.width * 0.5, r.top + 10, "九州のみなさんへ、にふぇーでーびる💗", 2200);
      burstPetalsAt(r.left + r.width * 0.35, r.top + r.height * 0.28, 8);
    }
  ];

  function scheduleGags() {
    var forcedGag = null;
    try {
      var qg = /[?&]gag=(\d+)/.exec(location.search);
      if (qg) forcedGag = parseInt(qg[1], 10) % GAGS.length;
    } catch (e) {}

    if (forcedGag !== null) {
      setTimeout(function () { GAGS[forcedGag](); }, 2200);
      return;
    }

    setInterval(function () {
      if (document.hidden || reduceMotion || document.body.classList.contains("modal-active") || document.documentElement.classList.contains("gate-on")) return;
      var idx = Math.floor(Math.random() * GAGS.length);
      if (idx === lastGagIdx) idx = (idx + 1) % GAGS.length;
      lastGagIdx = idx;
      GAGS[idx]();
    }, 24000);
  }

  /* Bottom Runner Sayings rotation */
  var RUNNER_LINES = [
    "沖縄まで、ひとっ走り！",
    "かき回せ、悩みなんて！",
    "なんくるないさー！",
    "11月はハーバービューへ！",
    "いちゃりばちょーでー！"
  ];

  function init() {
    // Preload all 10 motions during idle time so every reaction is instant
    var idle = window.requestIdleCallback || function (fn) { setTimeout(fn, 1400); };
    idle(function () {
      var isDesktop = window.innerWidth >= 900;
      Object.keys(MOTIONS).forEach(function (k) {
        var im = new Image();
        im.src = isDesktop ? MOTIONS[k].full : MOTIONS[k].upper;
      });
    });

    speakNext();

    var bubble = document.getElementById("hero-bubble");
    if (bubble) {
      bubble.addEventListener("click", function (e) {
        if (window.HPAudio) window.HPAudio.playTinySynth("pop");
        speakNext();
        burstPetalsAt(e.clientX || (window.innerWidth / 2), e.clientY || (window.innerHeight / 2), 7);
      });
    }

    var ojiBtn = document.getElementById("hero-ojisan-btn");
    if (ojiBtn) {
      ojiBtn.addEventListener("click", function (e) {
        if (window.HPAudio) window.HPAudio.playTinySynth("pop");
        var r = ojiBtn.getBoundingClientRect();
        burstPetalsAt(e.clientX || (r.left + r.width / 2), e.clientY || (r.top + r.height * 0.35), 14);
        speakNext();
      });
    }

    // Motion chips under Ojisan: lets visitors actively play with Ojisan's 10 motions!
    var MOTION_REACTIONS = {
      sanshin:  "三線の音色、ちむどんどんするさー♪",
      kachashi: "カチャーシー！ 悩みも一緒に頭の上でかき回そうねー！",
      hibiscus: "はい、あなたに満開のハイビスカスをどうぞー！🌺",
      kiss:     "九州・沖縄のみなさんへ、特大の感謝さー！"
    };
    document.querySelectorAll("[data-motion-trigger]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var key = btn.getAttribute("data-motion-trigger");
        lockedMotionUntil = Date.now() + 7000;
        if (window.HPAudio) {
          if (key === "sanshin") window.HPAudio.playTransSfx("info");
          else window.HPAudio.playTinySynth("pop");
        }
        var r = btn.getBoundingClientRect();
        burstPetalsAt(r.left + r.width / 2, r.top, 10);
        speakNext(MOTION_REACTIONS[key], key);
      });
    });

    // Rebuild queue when sky time-of-day changes
    document.addEventListener("hp:skychange", function (e) {
      heroQueue = buildLinesForChapter("hero");
      heroIdx = 0;
      if (e.detail && e.detail.mode === "night") {
        speakNext("こんばんは！ 夜の沖縄は三日月と星がでーじきれいさー🌙");
      } else if (e.detail && e.detail.mode === "evening") {
        speakNext("夕焼けとシャツの色、どっちが赤いかな？ きょうもおつかれさま！");
      } else if (e.detail && e.detail.mode === "day") {
        speakNext("太陽きらきら！ おじさんのハイビスカスも満開さー☀️");
      }
    });

    // When BGM turns on, Ojisan briefly strums sanshin!
    document.addEventListener("hp:soundchange", function (e) {
      if (e.detail && e.detail.on) {
        swapOjisanImage(resolveMotionUrl("sanshin", 1), "sanshin");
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
      }, 6500);
    }

    scheduleGags();
  }

  window.HPOjisan = {
    formatJapaneseChunks: formatJapaneseChunks,
    buildLinesForChapter: buildLinesForChapter,
    burstPetalsAt: burstPetalsAt,
    clearAllGags: clearAllGags,
    speakNext: speakNext
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
