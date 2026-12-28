/* ==========================================================================
   12-Month Hibiscus Garden & Authentic 3D Multi-Leaf Picture Diary ("絵日記")
   - Mobile Zero-Scroll First View: Flower Field + Picture Diary Card both fit
     on screen immediately without scrolling so nobody misses the diary!
   - Real 3D Stacked-Paper Book Physics: Cloth cover, month dividers, lined
     notebook pages, paper curl (rotateY/X/Z + skew + curved highlight & shadow),
     live finger-tracking flick/swipe AND tap/button page turning!
   ========================================================================== */
(function () {
  "use strict";

  var BASE = window.__HP_BASE || "";
  var WD = ["日", "月", "火", "水", "木", "金", "土"];
  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}

  var MONTHS_PLAN = [
    { y: 2026, m: 12, label: "12月", say: "1輪目！ 沖縄から九州のみなさんへ種まきスタートさー🌺" },
    { y: 2027, m: 1,  label: "1月",  say: "新しい年！ ことしの11月はいよいよ沖縄大会だよー🎍" },
    { y: 2027, m: 2,  label: "2月",  say: "沖縄では寒緋桜（ヒカンザクラ）がいち早く咲く季節さー🌸" },
    { y: 2027, m: 3,  label: "3月",  say: "春の海風！ 畑のサトウキビ収穫も佳境のころさー" },
    { y: 2027, m: 4,  label: "4月",  say: "新年度スタート！ もう海開きがはじまるよー🏖️" },
    { y: 2027, m: 5,  label: "5月",  say: "うりずんの季節！ 緑がいちばん輝くころさー🌿" },
    { y: 2027, m: 6,  label: "6月",  say: "梅雨明けの太陽！ 空も海も真っ青に晴れわたるさー☀️" },
    { y: 2027, m: 7,  label: "7月",  say: "マンゴーにパイン！ 沖縄の夏本番だよー🥭" },
    { y: 2027, m: 8,  label: "8月",  say: "エイサーの太鼓が島じゅうに響く季節さー🥁" },
    { y: 2027, m: 9,  label: "9月",  say: "研修会まであと2か月！ 準備もどんどん進むさー✨" },
    { y: 2027, m: 10, label: "10月", say: "来月はいよいよ沖縄！ 飛行機の準備はばっちりかな？✈️" },
    { y: 2027, m: 11, label: "11月", say: "満開の12輪目！ 沖縄ハーバービューホテルへめんそーれ！🎉" }
  ];

  var OJI_ART_MAP = {
    wave: BASE + "assets/img/oji_wave_anim.webp",
    jump: BASE + "assets/img/oji_jump_anim.webp",
    scatter: BASE + "assets/img/oji_scatter_anim.webp"
  };

  var EMO_MAP = {
    hibiscus: [BASE + "assets/img/emoji/emo_hibiscus.webp", "にこにこハイビスカス"],
    sanshin:  [BASE + "assets/img/emoji/emo_sanshin.webp",  "三線で一曲"],
    shisa:    [BASE + "assets/img/emoji/emo_shisa.webp",    "ウインクするシーサー"],
    beniimo:  [BASE + "assets/img/emoji/emo_beniimo.webp",  "紅いもで乾杯！"],
    jinbei:   [BASE + "assets/img/emoji/emo_jinbei.webp",   "ジンベエザメくん"],
    good:     [BASE + "assets/img/emoji/emo_good.webp",     "準備はばっちり！"],
    andagi:   [BASE + "assets/img/emoji/emo_andagi.webp",   "おやつにアンダギー"],
    party:    [BASE + "assets/img/emoji/emo_party.webp",    "クラッカーでお祝い！"]
  };

  var COVER_OJI = BASE + "assets/img/quiz/oji_q09_perfect.webp";
  var LAST_OJI = BASE + "assets/img/quiz/oji_q10_cheer.webp";

  function hibiscusSvg(bloomed) {
    if (bloomed) {
      return '<svg class="month-svg" viewBox="0 0 100 100" aria-hidden="true"><use href="#hib-symbol"/></svg>';
    }
    return '<svg class="month-svg" viewBox="0 0 100 100" aria-hidden="true"><use href="#bud-symbol"/></svg>';
  }

  /* ==========================================================================
     1. Garden Pane (Mobile Zero-Scroll First View: Flowers + Picture Diary!)
     ========================================================================== */
  function mountGarden(container) {
    if (!container) return;
    var blooms = window.HPSkyClock ? window.HPSkyClock.getBloomCount() : 1;

    container.innerHTML =
      '<div class="garden-top-bar">' +
        '<div>' +
          '<p class="sec-kicker" style="margin-bottom:1px;">まいつき 古宇利の花畑 ＆ 絵日記</p>' +
          '<h2 class="sec-heading garden-compact-title">毎月1輪、咲いていく。</h2>' +
        '</div>' +
        '<button type="button" class="diary-quick-pill" data-open-diary-quick>' +
          '<span>📖 絵日記を開く</span>' +
        '</button>' +
      '</div>' +
      '<p class="garden-compact-lead">12月〜翌11月まで毎月1輪開花（いま <strong style="color:var(--gold-bright);">' + blooms + ' / 12輪</strong>）。花やつぼみを押すと話すよ！</p>' +
      '<div class="garden-say-strip" data-garden-bubble>' +
        '<span class="garden-say-pin" aria-hidden="true">🌺</span>' +
        '<p class="garden-say-text" data-garden-say>「毎月水やりして、満開の花畑でお迎えするさー！下の絵日記もめくってね📖」</p>' +
      '</div>' +
      '<ol class="garden-months-grid" data-months-grid></ol>' +
      '<button type="button" class="diary-open-card" data-open-diary>' +
        '<span class="diary-mini-book"><img src="' + BASE + 'assets/img/motions/m03_hibiscus_u.webp" alt=""></span>' +
        '<span class="diary-open-copy">' +
          '<span class="diary-open-badge">毎月更新・フリックでめくれる！</span>' +
          '<span class="diary-open-title">📖 ハイビスカスおじさんの絵日記</span>' +
          '<span class="diary-open-sub">本物のノートみたいに指でめくって読んでね</span>' +
        '</span>' +
        '<span class="diary-open-cta">めくる ▶</span>' +
      '</button>';

    var grid = container.querySelector("[data-months-grid]");
    var sayEl = container.querySelector("[data-garden-say]");

    MONTHS_PLAN.forEach(function (item, idx) {
      var isBloomed = (idx + 1) <= blooms;
      var isCurrent = (idx + 1) === blooms;
      var li = document.createElement("li");
      li.className = "month-slot" + (isBloomed ? " is-bloomed" : "") + (isCurrent ? " is-current" : "");
      li.setAttribute("role", "button");
      li.setAttribute("tabindex", "0");
      li.innerHTML =
        hibiscusSvg(isBloomed) +
        '<span class="month-name">' + item.label + '</span>' +
        '<span class="month-status">' + (isBloomed ? "咲いた！" : "つぼみ") + '</span>';

      function onPick(e) {
        if (window.HPAudio) window.HPAudio.playTinySynth("pop");
        if (window.HPOjisan) {
          var r = li.getBoundingClientRect();
          window.HPOjisan.burstPetalsAt(e.clientX || (r.left + r.width / 2), e.clientY || (r.top + r.height / 2), isBloomed ? 12 : 6);
        }
        sayEl.textContent = isBloomed
          ? "【" + item.label + "の花】" + item.say
          : "【" + item.label + "のつぼみ】まだつぼみさー。（" + item.say + "）";
      }
      li.addEventListener("click", onPick);
      li.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(e); }
      });
      grid.appendChild(li);
    });

    container.querySelectorAll("[data-open-diary], [data-open-diary-quick]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openDiaryModal(btn);
      });
    });
  }

  /* ==========================================================================
     2. Authentic 3D Multi-Leaf Book Engine ("ハイビスカスおじさんの絵日記")
     ========================================================================== */
  var pageDescriptors = [];
  var at = 0;
  var busy = false;
  var peeking = false;
  var peekGen = 0;
  var peekTimer = 0;
  var lastOpener = null;

  function buildPageDescriptors() {
    var blooms = window.HPSkyClock ? window.HPSkyClock.getBloomCount() : 1;
    var album = window.__ALBUM40 || {};
    var list = [];

    var firstPlan = MONTHS_PLAN[0];
    var lastPlan = MONTHS_PLAN[Math.max(0, blooms - 1)];
    var spanText = blooms > 1
      ? (firstPlan.y + "年" + firstPlan.label + " 〜 " + lastPlan.y + "年" + lastPlan.label)
      : (firstPlan.y + "年 " + firstPlan.label);
    var latestAlbum = album[String(lastPlan.m)] || {};
    var coverWord = latestAlbum.word || (latestAlbum.garden && latestAlbum.garden.word) || lastPlan.say;

    // Page 0: Cloth-bound Hardcover ("表紙")
    list.push({
      kind: "cover",
      pillKey: "cover",
      pillLabel: "表紙",
      countLabel: "表紙",
      spanText: spanText,
      word: coverWord
    });

    function resolveDiaryItemMedia(it) {
      if (!it) return null;
      if (it.t === "photo") {
        return { type: "photo", src: BASE + it.src, alt: it.alt || "" };
      }
      if (it.t === "video") {
        return { type: "video", src: BASE + it.src };
      }
      if (it.t === "art") {
        return { type: "art", src: BASE + it.src, alt: it.alt || "" };
      }
      if (it.t === "oji") {
        return { type: "art", src: OJI_ART_MAP[it.img] || (BASE + "assets/img/motions/m02_kachashi.webp"), alt: it.alt || "" };
      }
      if (it.t === "emo") {
        var em = EMO_MAP[it.k] || EMO_MAP.hibiscus;
        return { type: "art", src: em[0], fallbackCap: em[1] };
      }
      return null;
    }

    // Count diary entries so each entry shows "1 / N"
    var rawEntries = [];
    for (var i = 0; i < blooms; i++) {
      var plan = MONTHS_PLAN[i];
      var mData = album[String(plan.m)] || {};
      var monthWord = mData.word || (mData.garden && mData.garden.word) || plan.say;
      var mEntries = [];

      function pushEntry(it, defaultCap) {
        var media = resolveDiaryItemMedia(it);
        if (!media) return;
        var dayNum = it.day || Math.min(28, 3 + mEntries.length * 5);
        var wdName = WD[new Date(plan.y, plan.m - 1, dayNum).getDay()];
        mEntries.push({
          y: plan.y,
          m: plan.m,
          day: dayNum,
          wd: wdName,
          wx: it.wx || (mEntries.length % 2 === 0 ? "☀ ぽかぽか沖縄晴れ" : "🌺 南風そよそよ"),
          cap: it.cap || (media.fallbackCap || defaultCap || plan.say),
          media: media
        });
      }

      if (Array.isArray(mData.pages) && mData.pages.length) {
        mData.pages.forEach(function (it) {
          pushEntry(it, monthWord);
        });
      } else {
        ["garden", "sea", "fukugi"].forEach(function (secKey, sIdx) {
          var sec = mData[secKey];
          if (!sec || !sec.items || !sec.items.length) return;
          sec.items.slice(0, sIdx === 0 ? 3 : 1).forEach(function (it) {
            pushEntry(it, sec.word);
          });
        });
      }

      rawEntries.push({
        plan: plan,
        word: monthWord,
        entries: mEntries
      });
    }

    var totalDiaryEntries = rawEntries.reduce(function (acc, g) { return acc + g.entries.length; }, 0);
    var runningNo = 0;

    rawEntries.forEach(function (group) {
      // Month Divider Leaf ("○月 中扉")
      list.push({
        kind: "month",
        pillKey: "m-" + group.plan.m,
        pillLabel: group.plan.m + "月",
        countLabel: group.plan.m + "月 とびら",
        y: group.plan.y,
        m: group.plan.m,
        word: group.word
      });

      group.entries.forEach(function (ent) {
        runningNo++;
        list.push({
          kind: "diary",
          pillKey: "m-" + group.plan.m,
          pillLabel: group.plan.m + "月",
          countLabel: runningNo + " / " + totalDiaryEntries + " ページ",
          entryNo: runningNo,
          totalEntries: totalDiaryEntries,
          ent: ent
        });
      });
    });

    // Final Leaf ("おわり")
    list.push({
      kind: "last",
      pillKey: "end",
      pillLabel: "おわり",
      countLabel: "おわり"
    });

    return list;
  }

  function fillPageFront(frontEl, desc) {
    if (desc.kind === "cover") {
      frontEl.classList.add("is-cover");
      frontEl.innerHTML =
        '<div class="ac-label">' +
          '<span class="ac-t">ハイビスカスおじさんの<b>絵日記</b></span>' +
          '<span class="ac-m">' + desc.spanText + '</span>' +
        '</div>' +
        '<img class="ac-oji" src="' + COVER_OJI + '" alt="笑顔のハイビスカスおじさん" decoding="async">' +
        '<p class="ac-w">「' + desc.word + '」</p>' +
        '<span class="ac-turn-cue">👈 左へフリックして表紙をめくる</span>';
      return;
    }

    if (desc.kind === "month") {
      frontEl.classList.add("is-month");
      frontEl.innerHTML =
        '<span class="am-y">' + desc.y + '年</span>' +
        '<span class="am-m"><b>' + desc.m + '</b>月</span>' +
        '<p class="am-w">「' + desc.word + '」</p>' +
        '<img class="am-f" src="' + BASE + 'assets/img/emoji/emo_hibiscus.webp" alt="" width="64" height="64">';
      return;
    }

    if (desc.kind === "diary") {
      var e = desc.ent;
      frontEl.classList.add("is-diary");
      var mediaHtml = e.media.type === "video"
        ? '<video class="ap-media" data-src="' + e.media.src + '" muted loop playsinline preload="none"></video>'
        : '<img class="ap-media ' + (e.media.type === "photo" ? "is-photo" : "is-art") + '" src="' + e.media.src + '" alt="' + (e.media.alt || "") + '" decoding="async">';
      frontEl.innerHTML =
        '<p class="ap-date"><b>' + e.m + '月' + e.day + '日</b>（' + e.wd + '）<span class="ap-wx">てんき：' + e.wx + '</span></p>' +
        '<figure class="ap-fig">' + mediaHtml + '</figure>' +
        '<p class="ap-text">' + e.cap + '</p>' +
        '<span class="ap-no">' + desc.entryNo + ' / ' + desc.totalEntries + '</span>';
      return;
    }

    // Closing page
    frontEl.classList.add("is-last");
    frontEl.innerHTML =
      '<div class="al-bub">また、絵日記も更新するさー！<br>来月もたのしみにしててね〜🌺</div>' +
      '<img class="al-oji" src="' + LAST_OJI + '" alt="手を振るハイビスカスおじさん" decoding="async">';
  }

  function getBookEl() {
    return document.getElementById("diary-book");
  }

  function getLeaves() {
    var bk = getBookEl();
    return bk ? bk.querySelectorAll(".av-leaf") : [];
  }

  function leafAt(i) {
    return getLeaves()[i] || null;
  }

  /* 3D Paper Curl Physics:
     a = 0 (resting right) -> -180 (turned left).
     Drives rotateY (--a), corner lift rotateX/Z (--rx, --rz), paper flex skew (--b),
     curved sheen/crease gradient (--g), and cast shadow on page below (--cast)! */
  function setLeafAngle(lf, a) {
    if (!lf) return;
    var clamped = Math.max(-180, Math.min(0, Number(a) || 0));
    lf.style.setProperty("--a", clamped.toFixed(1));
    // Swap front/back right at -90deg so WebKit & Chromium never show backface bleed!
    lf.classList.toggle("av-flip", clamped < -90);

    if (reduceMotion) {
      lf.style.setProperty("--g", "0");
      lf.style.setProperty("--b", "0");
      lf.style.setProperty("--s", "1");
      lf.style.setProperty("--rx", "0");
      lf.style.setProperty("--rz", "0");
      return;
    }

    var q = Math.min(1, Math.max(0, -clamped / 180));
    var p = Math.sin(q * Math.PI);
    var lift = Math.sin(Math.min(1, q * 1.6) * Math.PI) * (1 - q);

    lf.style.setProperty("--g", p.toFixed(3));
    lf.style.setProperty("--b", (-p * 6.2).toFixed(2));
    lf.style.setProperty("--s", (1 - p * 0.04).toFixed(3));
    lf.style.setProperty("--rx", (lift * 14).toFixed(2));
    lf.style.setProperty("--rz", (-lift * 5).toFixed(2));

    var bk = getBookEl();
    if (bk) bk.style.setProperty("--cast", p.toFixed(3));
  }

  function cancelPeek() {
    peeking = false;
    peekGen++;
    clearTimeout(peekTimer);
    peekTimer = 0;
    if (at === 0) {
      var lf0 = leafAt(0);
      if (lf0) setLeafAngle(lf0, 0);
    }
  }

  function animateFlip(lf, fromA, toA, durationMs, onDone) {
    if (!lf) { if (onDone) onDone(); return; }
    busy = true;
    lf.style.zIndex = "999";
    lf.classList.add("is-turning");
    if (window.HPAudio && Math.abs(toA - fromA) > 45) {
      window.HPAudio.playTinySynth("pop");
    }

    var ms = reduceMotion ? 10 : Math.max(140, durationMs || 480);
    var t0 = performance.now();

    function step(now) {
      var k = Math.min(1, (now - t0) / ms);
      var ease = k < 0.5 ? (2 * k * k) : (1 - Math.pow(-2 * k + 2, 2) / 2);
      setLeafAngle(lf, fromA + (toA - fromA) * ease);
      if (k < 1) {
        requestAnimationFrame(step);
      } else {
        lf.classList.remove("is-turning");
        var bk = getBookEl();
        if (bk) bk.style.setProperty("--cast", "0");
        busy = false;
        if (onDone) onDone();
      }
    }
    requestAnimationFrame(step);
  }

  function syncBookState() {
    var leaves = getLeaves();
    var n = pageDescriptors.length;

    Array.prototype.forEach.call(leaves, function (lf, i) {
      var turned = i < at;
      lf.classList.toggle("is-turned", turned);
      lf.classList.toggle("is-cur", i === at);
      setLeafAngle(lf, turned ? -180 : 0);
      lf.style.zIndex = String(turned ? (i + 1) : (n * 2 - i));
      lf.setAttribute("aria-hidden", i === at ? "false" : "true");

      Array.prototype.forEach.call(lf.querySelectorAll("video"), function (v) {
        if (i === at) {
          if (!v.getAttribute("src")) v.src = v.getAttribute("data-src");
          var pr = v.play();
          if (pr && pr.catch) pr.catch(function () {});
        } else {
          try { v.pause(); } catch (e) {}
        }
      });
    });

    var bk = getBookEl();
    if (bk) bk.style.setProperty("--cast", "0");

    var curDesc = pageDescriptors[at] || pageDescriptors[0];
    var countEl = document.getElementById("diary-page-count");
    if (countEl && curDesc) countEl.textContent = curDesc.countLabel;

    var prevBtn = document.getElementById("diary-prev-btn");
    var nextBtn = document.getElementById("diary-next-btn");
    var hintPrev = document.getElementById("diary-hint-prev");
    var hintNext = document.getElementById("diary-hint-next");
    if (prevBtn) prevBtn.disabled = (at <= 0);
    if (nextBtn) nextBtn.disabled = (at >= n - 1);
    if (hintPrev) hintPrev.disabled = (at <= 0);
    if (hintNext) hintNext.disabled = (at >= n - 1);

    // Update top quick-jump pills
    var pillsBox = document.getElementById("diary-month-pills");
    if (pillsBox && curDesc) {
      var activePill = null;
      Array.prototype.forEach.call(pillsBox.querySelectorAll("[data-pill-key]"), function (b) {
        var on = b.getAttribute("data-pill-key") === curDesc.pillKey;
        b.classList.toggle("is-active", on);
        if (on) activePill = b;
      });
      if (activePill && pillsBox.scrollWidth > pillsBox.clientWidth) {
        var targetLeft = activePill.offsetLeft - (pillsBox.clientWidth - activePill.offsetWidth) / 2;
        pillsBox.scrollLeft = Math.max(0, targetLeft);
      }
    }

    // Update bottom progress dots
    var dotsBox = document.getElementById("diary-dots");
    if (dotsBox) {
      dotsBox.innerHTML = "";
      for (var d = 0; d < n; d++) {
        var dot = document.createElement("i");
        dot.className = "diary-dot" + (d === at ? " is-on" : "");
        dotsBox.appendChild(dot);
      }
    }
  }

  function goToPage(targetIdx) {
    if (busy || targetIdx < 0 || targetIdx >= pageDescriptors.length || targetIdx === at) return;
    cancelPeek();

    if (Math.abs(targetIdx - at) === 1 && !reduceMotion) {
      var forward = targetIdx > at;
      var turningLeaf = leafAt(forward ? at : at - 1);
      animateFlip(turningLeaf, forward ? 0 : -180, forward ? -180 : 0, 500, function () {
        at = targetIdx;
        syncBookState();
      });
      return;
    }

    // Multi-page jump via month pill: still animate the single active transition leaf so it feels like turning a book!
    var fwJump = targetIdx > at;
    var jumpLeaf = leafAt(fwJump ? at : targetIdx);
    animateFlip(jumpLeaf, fwJump ? 0 : -180, fwJump ? -180 : 0, 400, function () {
      at = targetIdx;
      syncBookState();
    });
  }

  function buildBookDom() {
    var bk = getBookEl();
    var pillsBox = document.getElementById("diary-month-pills");
    if (!bk) return;

    bk.innerHTML = "";
    pageDescriptors = buildPageDescriptors();

    pageDescriptors.forEach(function (desc, idx) {
      var leaf = document.createElement("div");
      leaf.className = "av-leaf";
      leaf.setAttribute("data-leaf-idx", String(idx));
      leaf.style.zIndex = String(pageDescriptors.length * 2 - idx);

      var front = document.createElement("div");
      front.className = "av-page";
      fillPageFront(front, desc);

      var back = document.createElement("div");
      back.className = "av-back";

      leaf.appendChild(front);
      leaf.appendChild(back);
      bk.appendChild(leaf);
    });

    var spine = document.createElement("i");
    spine.className = "av-spine";
    spine.setAttribute("aria-hidden", "true");
    bk.appendChild(spine);

    if (pillsBox) {
      pillsBox.innerHTML = "";
      var seen = {};
      pageDescriptors.forEach(function (desc, idx) {
        if (seen[desc.pillKey]) return;
        seen[desc.pillKey] = true;
        var b = document.createElement("button");
        b.type = "button";
        b.className = "diary-mpill";
        b.setAttribute("data-pill-key", desc.pillKey);
        b.textContent = desc.pillLabel;
        b.addEventListener("click", function () {
          goToPage(idx);
        });
        pillsBox.appendChild(b);
      });
    }
  }

  function runCoverWelcomePeek() {
    if (reduceMotion) return;
    peekTimer = setTimeout(function () {
      var modal = document.getElementById("diary-modal");
      if (!modal || modal.hidden || at !== 0 || busy) return;
      var lf0 = leafAt(0);
      if (!lf0) return;
      var myGen = ++peekGen;
      peeking = true;

      function softCurl(fromA, toA, ms, nextFn) {
        var t0 = performance.now();
        function frame(now) {
          if (!peeking || myGen !== peekGen) return;
          var k = Math.min(1, (now - t0) / ms);
          var e = Math.sin(k * Math.PI * 0.5);
          setLeafAngle(lf0, fromA + (toA - fromA) * e);
          if (k < 1) requestAnimationFrame(frame);
          else if (nextFn) nextFn();
        }
        requestAnimationFrame(frame);
      }

      softCurl(0, -28, 420, function () {
        softCurl(-28, 0, 380, function () {
          if (peeking && myGen === peekGen) {
            peeking = false;
            syncBookState();
          }
        });
      });
    }, 340);
  }

  function openDiaryModal(opener) {
    var modal = document.getElementById("diary-modal");
    if (!modal) return;
    lastOpener = opener || null;
    if (window.HPAudio) window.HPAudio.playTransSfx("garden");

    buildBookDom();
    at = 0;
    modal.hidden = false;
    document.body.classList.add("modal-active", "lock-scroll");
    syncBookState();
    runCoverWelcomePeek();
  }

  function closeDiaryModal() {
    var modal = document.getElementById("diary-modal");
    if (!modal || modal.hidden) return;
    cancelPeek();
    modal.querySelectorAll("video").forEach(function (v) { try { v.pause(); } catch (e) {} });
    modal.hidden = true;

    // Keep modal-active if parent #pane-modal is still open underneath
    var paneModal = document.getElementById("pane-modal");
    if (!paneModal || paneModal.hidden) {
      document.body.classList.remove("modal-active", "lock-scroll");
    }
    if (lastOpener && lastOpener.focus) {
      try { lastOpener.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function initDiaryBindings() {
    var modal = document.getElementById("diary-modal");
    var stage = document.getElementById("diary-book-stage");
    if (!modal || !stage) return;

    var closeBtn = document.getElementById("diary-close-btn");
    var prevBtn = document.getElementById("diary-prev-btn");
    var nextBtn = document.getElementById("diary-next-btn");
    var hintPrev = document.getElementById("diary-hint-prev");
    var hintNext = document.getElementById("diary-hint-next");

    if (closeBtn) closeBtn.addEventListener("click", closeDiaryModal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeDiaryModal();
    });

    if (prevBtn) prevBtn.addEventListener("click", function () { goToPage(at - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { goToPage(at + 1); });
    if (hintPrev) hintPrev.addEventListener("click", function () { goToPage(at - 1); });
    if (hintNext) hintNext.addEventListener("click", function () { goToPage(at + 1); });

    /* Live Finger-Tracking Drag / Flick + Click-to-Turn on 3D Book Stage!
       Supports both PointerEvents (mouse/touch/pen) and TouchEvents (iOS/Android/LINE) cleanly. */
    var startX = null;
    var startY = 0;
    var startTime = 0;
    var dragState = null;
    var dragRaf = 0;
    var pendingAngle = 0;
    var activeChannel = ""; // "pointer" or "touch"

    function beginGesture(x, y, channel) {
      if (busy) return;
      if (activeChannel && activeChannel !== channel) return;
      cancelPeek();
      activeChannel = channel;
      startX = x;
      startY = y;
      startTime = Date.now();
      dragState = null;
    }

    function moveGesture(x, y, rawEv, channel) {
      if (startX === null || busy || activeChannel !== channel) return;
      var dx = x - startX;
      var dy = y - startY;

      if (!dragState) {
        if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.15) return;
        var forward = dx < 0;
        if (forward ? (at >= pageDescriptors.length - 1) : (at <= 0)) {
          startX = null;
          activeChannel = "";
          return;
        }
        var targetLeaf = leafAt(forward ? at : at - 1);
        if (!targetLeaf) return;
        dragState = {
          forward: forward,
          leaf: targetLeaf,
          angle: forward ? 0 : -180
        };
        targetLeaf.style.zIndex = "999";
        targetLeaf.classList.add("is-turning");
        if (rawEv && rawEv.pointerId != null && stage.setPointerCapture) {
          try { stage.setPointerCapture(rawEv.pointerId); } catch (err) {}
        }
      }

      if (dragState) {
        if (rawEv && rawEv.cancelable) rawEv.preventDefault();
        var bk = getBookEl();
        var w = (bk && bk.getBoundingClientRect().width) || 280;
        var ratio = Math.max(0, Math.min(1, Math.abs(dx) / (w * 0.92)));
        dragState.angle = dragState.forward ? (-180 * ratio) : (-180 + 180 * ratio);
        pendingAngle = dragState.angle;
        if (!dragRaf) {
          dragRaf = requestAnimationFrame(function () {
            dragRaf = 0;
            if (dragState) setLeafAngle(dragState.leaf, pendingAngle);
          });
        }
      }
    }

    function finishGesture(x, y, canceled, channel) {
      if (activeChannel !== channel) return;
      if (dragRaf) { cancelAnimationFrame(dragRaf); dragRaf = 0; }
      if (startX === null) { activeChannel = ""; return; }

      var dx = (typeof x === "number") ? (x - startX) : 0;
      var dy = (typeof y === "number") ? (y - startY) : 0;
      var elapsed = Date.now() - startTime;
      startX = null;
      activeChannel = "";

      if (dragState) {
        var d = dragState;
        dragState = null;
        var progress = d.forward ? (-d.angle / 180) : ((180 + d.angle) / 180);
        var isQuickFlick = (elapsed < 340 && progress > 0.07);
        var shouldComplete = !canceled && (progress > 0.28 || isQuickFlick);
        var destAngle = shouldComplete ? (d.forward ? -180 : 0) : (d.forward ? 0 : -180);
        var remMs = Math.round(380 * (shouldComplete ? (1 - progress) : progress) + 140);

        animateFlip(d.leaf, d.angle, destAngle, remMs, function () {
          if (shouldComplete) at += (d.forward ? 1 : -1);
          syncBookState();
        });
        return;
      }

      // Tap / Click on page without dragging: right 68% turns forward, left 32% turns back!
      if (!canceled && Math.abs(dx) < 9 && Math.abs(dy) < 9 && elapsed < 520 && typeof x === "number") {
        var bk = getBookEl();
        if (bk) {
          var r = bk.getBoundingClientRect();
          if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
            goToPage(at + (x < r.left + r.width * 0.32 ? -1 : 1));
          }
        }
      }
    }

    stage.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "touch") return; // let touch handlers handle touch with non-passive touchmove
      beginGesture(e.clientX, e.clientY, "pointer");
    });
    stage.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      moveGesture(e.clientX, e.clientY, e, "pointer");
    });
    stage.addEventListener("pointerup", function (e) {
      if (e.pointerType === "touch") return;
      finishGesture(e.clientX, e.clientY, false, "pointer");
    });
    stage.addEventListener("pointercancel", function (e) {
      if (e.pointerType === "touch") return;
      finishGesture(null, null, true, "pointer");
    });

    stage.addEventListener("touchstart", function (e) {
      if (!e.touches || !e.touches[0]) return;
      beginGesture(e.touches[0].clientX, e.touches[0].clientY, "touch");
    }, { passive: true });
    stage.addEventListener("touchmove", function (e) {
      if (!e.touches || !e.touches[0]) return;
      moveGesture(e.touches[0].clientX, e.touches[0].clientY, e, "touch");
    }, { passive: false });
    stage.addEventListener("touchend", function (e) {
      var t = (e.changedTouches && e.changedTouches[0]) || {};
      finishGesture(t.clientX, t.clientY, false, "touch");
    }, { passive: true });
    stage.addEventListener("touchcancel", function () {
      finishGesture(null, null, true, "touch");
    }, { passive: true });

    document.addEventListener("keydown", function (e) {
      if (modal.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeDiaryModal();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goToPage(at + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToPage(at - 1);
      }
    });
  }

  window.HPGardenDiary = {
    mount: mountGarden,
    openDiary: openDiaryModal,
    closeDiary: closeDiaryModal,
    goToPage: goToPage
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDiaryBindings);
  } else {
    initDiaryBindings();
  }
})();
