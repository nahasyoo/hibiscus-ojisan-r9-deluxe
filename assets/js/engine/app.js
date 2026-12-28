/* ==========================================================================
   Main Application Orchestrator:
   - Entrance Gate ("NEXT STAGE / OKINAWA 2027" -> 参加 / 不参加)
   - Mobile Menu Drawer & Desktop 4-Card Portal
   - Unified Pane Modal Router (Theater / Venue Info & Access / Garden & Diary / Quiz)
   - 1-Tap Google Calendar & .ics Schedule Saver
   - LINE Share + URL Copy + Pure-JS Standards-Compliant SVG QR Code Modal
   - "ぜんぶ縦にならべて見る" (Flat Full-Scroll Mode)
   ========================================================================== */
(function () {
  "use strict";

  var BASE = window.__HP_BASE || "";
  var PANE_ORDER = [
    { id: "sea",    name: "今月のお届け", short: "おとどけ" },
    { id: "info",   name: "日時と会場",   short: "ごあんない" },
    { id: "garden", name: "毎月咲く花",   short: "花畑・絵日記" },
    { id: "quiz",   name: "おじさんと遊ぶ", short: "あそぶ" }
  ];

  function showToast(msg) {
    var old = document.querySelector(".toast-msg");
    if (old) old.remove();
    var t = document.createElement("div");
    t.className = "toast-msg";
    t.setAttribute("role", "status");
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, 2600);
  }

  /* ---------- Venue Info & Calendar Builder ---------- */
  function buildGoogleCalendarUrl() {
    var title = encodeURIComponent("令和9年度 九州・沖縄ブロック農業委員会女性委員研修会（沖縄県開催）");
    var details = encodeURIComponent("かき回せ、悩みなんて。沖縄県農業委員会女性協議会 主催ブロック研修会。\n特設サイト：" + location.href.split("?")[0].split("#")[0]);
    var loc = encodeURIComponent("沖縄ハーバービューホテル（沖縄県那覇市泉崎2-46）");
    // 2027-11-17 14:00 JST = 20271117T050000Z, 2027-11-18 11:00 JST = 20271118T020000Z
    return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + title +
           "&dates=20271117T050000Z/20271118T020000Z&details=" + details + "&location=" + loc;
  }

  function downloadIcsFile() {
    var url = location.href.split("?")[0].split("#")[0];
    var ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Okinawa Agricultural Committee Women Council//R9 Block Workshop//JA",
      "BEGIN:VEVENT",
      "UID:hibiscus-ojisan-r9-20271117@okinawa",
      "DTSTAMP:20261218T000000Z",
      "DTSTART:20271117T050000Z",
      "DTEND:20271118T020000Z",
      "SUMMARY:令和9年度 九州・沖縄ブロック農業委員会女性委員研修会（沖縄県開催）",
      "LOCATION:沖縄ハーバービューホテル（沖縄県那覇市泉崎2-46）",
      "DESCRIPTION:かき回せ、悩みなんて。ハイビスカスおじさん特設HP: " + url,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    var blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "R9九州沖縄ブロック女性委員研修会_沖縄開催.ics";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
    showToast("📅 カレンダー予定ファイルを保存しました");
  }

  function escapeHtml(str) {
    return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function formatSwitchContact(raw) {
    var val = String(raw || "").trim();
    if (!val) return "";
    if (/^https?:\/\//i.test(val)) {
      return '<a class="venue-link" href="' + escapeHtml(val) + '" target="_blank" rel="noopener">' + escapeHtml(val) + ' ↗</a>';
    }
    if (val.indexOf("@") >= 0 && !/\s/.test(val)) {
      return '<a class="venue-link" href="mailto:' + escapeHtml(val) + '">' + escapeHtml(val) + '</a>';
    }
    if (/^[\d\-\+\(\)\s]{9,}$/.test(val)) {
      var tel = val.replace(/[^\d\+]/g, "");
      return '<a class="venue-link" href="tel:' + escapeHtml(tel) + '">' + escapeHtml(val) + '</a>';
    }
    return escapeHtml(val);
  }

  function isEpisodeSeen(epId) {
    if (!epId) return false;
    try { return localStorage.getItem("hp-seen-ep-" + epId) === "1"; } catch (e) { return false; }
  }

  function markEpisodeSeen(epId) {
    if (!epId) return;
    try { localStorage.setItem("hp-seen-ep-" + epId, "1"); } catch (e) {}
  }

  function refreshLatestDeliveryUi() {
    var eps = window.HPTheater ? window.HPTheater.getPublishedEpisodes() : [];
    var latest = eps[0];
    if (!latest) return;
    var subText = (latest.label || "") + "「" + (latest.title || "") + "」";
    var barText = (latest.label || "") + (latest.month ? "（" + latest.month + "）" : "") + "「" + (latest.title || "") + "」";
    var unseen = !isEpisodeSeen(latest.id);

    document.querySelectorAll("[data-latest-ep-sub]").forEach(function (el) {
      el.textContent = subText;
    });
    document.querySelectorAll("[data-latest-ep-bar-text]").forEach(function (el) {
      el.textContent = barText;
    });
    document.querySelectorAll("[data-latest-ep-badge]").forEach(function (el) {
      el.textContent = unseen ? "🎬 新着" : "🎬 今月号";
      el.classList.toggle("is-unseen", unseen);
    });
  }

  var pendingOpen = null;

  function mountInfoPane(container) {
    if (!container) return;
    var sw = window.HP_SWITCH || {};
    var infoLines = window.HPOjisan ? window.HPOjisan.buildLinesForChapter("info") : [];
    var sayLine = String(infoLines[0] || "沖縄ハーバービューホテルで、満開の笑顔で待ってるさー！").replace(/\|/g, "");
    var datePrefix = sw.datePrefix ? escapeHtml(sw.datePrefix) : "";
    var dateSuffix = sw.dateSuffix ? escapeHtml(sw.dateSuffix) : "";
    var venueVisible = sw.venueVisible !== false;
    var contactHtml = formatSwitchContact(sw.contact);
    var contactLabel = escapeHtml(sw.contactLabel || "お問い合わせ");
    var guidelineUrl = String(sw.guidelineUrl || "").trim();
    var guidelineLabel = escapeHtml(sw.guidelineLabel || "📄 開催要領を見る");

    container.innerHTML =
      '<p class="sec-kicker">ごあんない 開催概要・アクセス</p>' +
      '<h2 class="sec-heading">令和9年度 九州・沖縄ブロック<br>農業委員会女性委員研修会</h2>' +
      '<p class="sec-lead" style="color:var(--gold-bright);font-weight:900;" data-live-countdown></p>' +
      '<div class="info-layout">' +
        '<div class="info-card">' +
          '<dl class="info-dl">' +
            '<div><dt>開催日時</dt><dd>' + datePrefix + '令和9年（2027年）11月17日（水）14:00 から<br>11月18日（木）11:00 まで' + dateSuffix + '</dd></div>' +
            (venueVisible ? '<div><dt>会場</dt><dd>沖縄ハーバービューホテル<br><span style="font-size:0.86rem;font-weight:700;opacity:0.88;">〒900-0021 沖縄県那覇市泉崎 2-46</span></dd></div>' : '') +
            '<div><dt>対象・趣旨</dt><dd style="font-size:0.92rem;font-weight:700;">九州・沖縄各県の農業委員会女性委員および関係事務局を対象としたブロック研修会です（詳細要領は確定次第、順次ご案内いたします）。</dd></div>' +
            (contactHtml ? '<div><dt>' + contactLabel + '</dt><dd style="font-size:0.94rem;font-weight:800;">' + contactHtml + '</dd></div>' : '') +
          '</dl>' +
          '<div class="info-actions-row">' +
            '<a class="action-btn action-btn-gold" href="https://oka-hvh.com/" target="_blank" rel="noopener">🏨 ホテル公式サイトを見る ↗</a>' +
            '<a class="action-btn action-btn-outline" href="https://www.google.com/maps/search/?api=1&query=%E6%B2%96%E7%B8%84%E3%83%8F%E3%83%BC%E3%83%90%E3%83%BC%E3%83%93%E3%83%A5%E3%83%BC%E3%83%9B%E3%83%86%E3%83%AB+%E9%82%A3%E8%A6%87%E5%B8%82%E6%B3%89%E5%B4%8E2-46" target="_blank" rel="noopener">📍 Googleマップで場所を開く ↗</a>' +
            '<a class="action-btn action-btn-outline" href="' + buildGoogleCalendarUrl() + '" target="_blank" rel="noopener">📅 Googleカレンダー登録</a>' +
            '<button type="button" class="action-btn action-btn-outline" data-download-ics>📲 スマホ予定表(.ics)保存</button>' +
            (guidelineUrl ? '<a class="action-btn action-btn-gold" href="' + escapeHtml(guidelineUrl) + '" target="_blank" rel="noopener">' + guidelineLabel + ' ↗</a>' : '') +
          '</div>' +
          '<h3 style="margin:20px 0 6px;font-size:0.95rem;color:var(--gold-bright);">✈️ 那覇空港から会場へのアクセス目安</h3>' +
          '<ul class="access-steps">' +
            '<li><strong>タクシー・お車（約10分）</strong>：那覇空港から国道58号経由で約10分。荷物が多い場合もスムーズです。</li>' +
            '<li><strong>沖縄都市モノレール「ゆいレール」（約20分）</strong>：那覇空港駅から乗車 →「壺川駅」または「旭橋駅」下車、徒歩約10分。</li>' +
          '</ul>' +
        '</div>' +
        '<div class="info-oji-welcome">' +
          '<div class="oji-bubble" style="margin-bottom:14px;width:100%;" data-info-bubble>' +
            '<span class="bubble-flower-pin" aria-hidden="true">🌺</span>' +
            '<p class="bubble-text" data-info-say>' + sayLine + '</p>' +
            '<div class="bubble-footer"><span>おじさんより</span><span class="bubble-next-hint">タップで次へ <b>▶</b></span></div>' +
          '</div>' +
          '<img src="' + BASE + 'assets/img/motions/m09_point.webp" alt="案内するハイビスカスおじさん">' +
        '</div>' +
      '</div>';

    var icsBtn = container.querySelector("[data-download-ics]");
    if (icsBtn) icsBtn.addEventListener("click", downloadIcsFile);

    var bub = container.querySelector("[data-info-bubble]");
    var sayEl = container.querySelector("[data-info-say]");
    var lIdx = 1;
    if (bub && sayEl && infoLines.length) {
      bub.addEventListener("click", function () {
        if (window.HPAudio) window.HPAudio.playTinySynth("pop");
        sayEl.textContent = String(infoLines[lIdx++ % infoLines.length] || "").replace(/\|/g, "");
        bub.classList.remove("is-pop");
        void bub.offsetWidth;
        bub.classList.add("is-pop");
      });
    }
  }

  /* ---------- Entrance Gate ---------- */
  function initGate() {
    var gate = document.getElementById("gate");
    if (!gate) return;
    var entryView = document.getElementById("gate-entry-view");
    var sorryView = document.getElementById("gate-sorry-view");
    var yesBtn = document.getElementById("gate-yes");
    var noBtn = document.getElementById("gate-no");
    var againBtn = document.getElementById("gate-again");

    function enterSite() {
      document.documentElement.classList.remove("gate-on");
      try { sessionStorage.setItem("hp-joined", "1"); } catch (e) {}
      if (window.HPAudio) {
        window.HPAudio.playTransSfx("info");
        window.HPAudio.startFromGesture();
      }
      if (window.HPOjisan) {
        window.HPOjisan.burstPetalsAt(window.innerWidth / 2, window.innerHeight * 0.45, 20);
      }
      if (pendingOpen) {
        var req = pendingOpen;
        pendingOpen = null;
        openPane(req.pane, null, req.ep);
      }
    }

    if (yesBtn) yesBtn.addEventListener("click", enterSite);
    if (againBtn) againBtn.addEventListener("click", enterSite);
    if (noBtn) {
      noBtn.addEventListener("click", function () {
        if (entryView) entryView.hidden = true;
        if (sorryView) sorryView.hidden = false;
      });
    }
  }

  /* ---------- Mobile Menu Sheet & Unified Pane Modal ---------- */
  var activePaneId = null;
  var theaterInstance = null;
  var playHubInstance = null;
  var lastOpener = null;

  function syncModalBodyClass() {
    var menuSheet = document.getElementById("menu-sheet-backdrop");
    var paneModal = document.getElementById("pane-modal");
    var diaryModal = document.getElementById("diary-modal");
    var qrModal = document.getElementById("qr-modal");
    var anyOpen =
      (menuSheet && !menuSheet.hidden) ||
      (paneModal && !paneModal.hidden) ||
      (diaryModal && !diaryModal.hidden) ||
      (qrModal && !qrModal.hidden);
    document.body.classList.toggle("modal-active", !!anyOpen);
    document.body.classList.toggle("lock-scroll", !!anyOpen);
    if (anyOpen && window.HPOjisan) window.HPOjisan.clearAllGags();
  }

  function openMenuSheet(opener) {
    var bd = document.getElementById("menu-sheet-backdrop");
    var sh = document.getElementById("menu-sheet");
    if (!bd || !sh) return;
    lastOpener = opener || null;
    if (window.HPAudio) window.HPAudio.playTransSfx("menu");
    bd.hidden = false;
    sh.hidden = false;
    syncModalBodyClass();
  }

  function closeMenuSheet(silent) {
    var bd = document.getElementById("menu-sheet-backdrop");
    var sh = document.getElementById("menu-sheet");
    if (!bd || !sh || sh.hidden) return;
    bd.hidden = true;
    sh.hidden = true;
    if (!silent) syncModalBodyClass();
  }

  function openPane(paneId, opener, subId) {
    closeMenuSheet(true);
    var modal = document.getElementById("pane-modal");
    var win = document.getElementById("pane-window");
    var scrollArea = document.getElementById("pane-scroll");
    if (!modal || !win || !scrollArea) return;

    if (opener) lastOpener = opener;

    // Clean up previous pane audio/video state
    if (activePaneId === "sea" && theaterInstance) theaterInstance.stop();
    if (activePaneId === "quiz" && paneId !== "quiz" && window.HPAudio) {
      window.HPAudio.setQuizHold(false);
    }

    activePaneId = paneId;
    modal.hidden = false;
    win.setAttribute("data-pane-id", paneId);
    syncModalBodyClass();

    if (window.HPAudio) {
      window.HPAudio.playTransSfx(paneId);
      if (paneId !== "quiz") window.HPAudio.setQuizHold(false);
    }

    // Toggle active content container
    PANE_ORDER.forEach(function (p) {
      var box = document.getElementById("pane-content-" + p.id);
      if (box) box.hidden = (p.id !== paneId);
    });

    // Lazy-mount or update pane content
    if (paneId === "sea") {
      var seaBox = document.getElementById("pane-content-sea");
      var epsList = window.HPTheater ? window.HPTheater.getPublishedEpisodes() : [];
      var targetEpId = subId || (epsList[0] && epsList[0].id);
      if (targetEpId) {
        markEpisodeSeen(targetEpId);
        refreshLatestDeliveryUi();
      }
      if (!theaterInstance) {
        theaterInstance = window.HPTheater.mount(seaBox, subId);
      } else if (subId) {
        theaterInstance.selectEpisode(subId, false);
      }
    } else if (paneId === "info") {
      var infoBox = document.getElementById("pane-content-info");
      if (infoBox && !infoBox.hasAttribute("data-mounted")) {
        mountInfoPane(infoBox);
        infoBox.setAttribute("data-mounted", "1");
      }
    } else if (paneId === "garden") {
      var gardenBox = document.getElementById("pane-content-garden");
      if (gardenBox && !gardenBox.hasAttribute("data-mounted")) {
        window.HPGardenDiary.mount(gardenBox);
        gardenBox.setAttribute("data-mounted", "1");
      }
    } else if (paneId === "quiz") {
      var quizBox = document.getElementById("pane-content-quiz");
      if (quizBox && !playHubInstance && window.HPPlayHub) {
        playHubInstance = window.HPPlayHub.mount(quizBox, { passive: false });
      }
      if (playHubInstance) {
        if (subId && ["quiz", "omikuji", "mixer", "sanshin"].indexOf(subId) >= 0) {
          playHubInstance.openGame(subId);
        } else {
          playHubInstance.showHub();
        }
      }
    }

    scrollArea.scrollTop = 0;
    updatePaneNavUi();
  }

  function closePane() {
    var modal = document.getElementById("pane-modal");
    if (!modal || modal.hidden) return;
    if (theaterInstance) theaterInstance.stop();
    if (window.HPAudio) window.HPAudio.setQuizHold(false);
    modal.hidden = true;
    activePaneId = null;
    syncModalBodyClass();
    if (lastOpener && lastOpener.focus) {
      try { lastOpener.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function updatePaneNavUi() {
    var idx = PANE_ORDER.map(function (p) { return p.id; }).indexOf(activePaneId);
    document.querySelectorAll("[data-pane-tab]").forEach(function (tab) {
      var sel = tab.getAttribute("data-pane-tab") === activePaneId;
      tab.setAttribute("aria-selected", sel ? "true" : "false");
    });

    var prevBtn = document.getElementById("pnav-prev");
    var nextBtn = document.getElementById("pnav-next");
    var dotsBox = document.getElementById("pnav-dots");
    if (prevBtn) {
      var prev = PANE_ORDER[idx - 1];
      prevBtn.disabled = !prev;
      prevBtn.textContent = prev ? ("◀ " + prev.short) : "◀ 前へ";
      prevBtn.onclick = function () { if (prev) openPane(prev.id); };
    }
    if (nextBtn) {
      var next = PANE_ORDER[idx + 1];
      nextBtn.disabled = !next;
      nextBtn.textContent = next ? (next.short + " ▶") : "次へ ▶";
      nextBtn.onclick = function () { if (next) openPane(next.id); };
    }
    if (dotsBox) {
      dotsBox.innerHTML = "";
      PANE_ORDER.forEach(function (p, k) {
        var d = document.createElement("i");
        d.className = "pnav-dot" + (k === idx ? " is-active" : "");
        dotsBox.appendChild(d);
      });
    }
  }

  /* ---------- Pure-JS ISO/IEC 18004 QR Code SVG Generator (Offline & Instant!) ---------- */
  function generateQrSvg(text) {
    // Byte-mode QR Encoder (Versions 1..6, ECC Level L) — zero external dependencies!
    var utf8 = unescape(encodeURIComponent(text));
    var len = utf8.length;
    // Capacities for ECC-L Byte Mode: v2=32, v3=53, v4=78, v5=106, v6=134
    var VERS = [
      null,
      { v: 1, size: 21, total: 26,  ec: 7,  cap: 17,  align: [] },
      { v: 2, size: 25, total: 44,  ec: 10, cap: 32,  align: [6, 18] },
      { v: 3, size: 29, total: 70,  ec: 15, cap: 53,  align: [6, 22] },
      { v: 4, size: 33, total: 100, ec: 20, cap: 78,  align: [6, 26] },
      { v: 5, size: 37, total: 134, ec: 26, cap: 106, align: [6, 30] },
      { v: 6, size: 41, total: 172, ec: 18, blocks: 2, cap: 134, align: [6, 34] }
    ];
    var cfg = VERS[4];
    for (var vi = 1; vi < VERS.length; vi++) {
      if (len <= VERS[vi].cap) { cfg = VERS[vi]; break; }
    }
    var blocks = cfg.blocks || 1;
    var dataCwTotal = cfg.total - cfg.ec * blocks;

    // Bit buffer
    var bits = [];
    function pushBits(val, count) {
      for (var i = count - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    }
    pushBits(4, 4); // Byte mode 0100
    pushBits(len, 8);
    for (var i = 0; i < len; i++) pushBits(utf8.charCodeAt(i), 8);
    var maxBits = dataCwTotal * 8;
    for (var t = 0; t < 4 && bits.length < maxBits; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    var pads = [0xec, 0x11], pi = 0;
    while (bits.length < maxBits) { pushBits(pads[pi++ % 2], 8); }

    var dataBytes = [];
    for (var b = 0; b < bits.length; b += 8) {
      var byte = 0;
      for (var k = 0; k < 8; k++) byte = (byte << 1) | bits[b + k];
      dataBytes.push(byte);
    }

    // GF(256) Reed-Solomon
    var EXP = new Array(512), LOG = new Array(256);
    var x = 1;
    for (var e = 0; e < 255; e++) {
      EXP[e] = x; LOG[x] = e;
      x <<= 1; if (x & 256) x ^= 0x11d;
    }
    for (var e2 = 255; e2 < 512; e2++) EXP[e2] = EXP[e2 - 255];
    function gfMul(a, b2) { return (a === 0 || b2 === 0) ? 0 : EXP[LOG[a] + LOG[b2]]; }

    function rsEncode(msg, nsym) {
      var gen = [1];
      for (var i2 = 0; i2 < nsym; i2++) {
        var next = new Array(gen.length + 1).fill(0);
        for (var j = 0; j < gen.length; j++) {
          next[j] ^= gen[j];
          next[j + 1] ^= gfMul(gen[j], EXP[i2]);
        }
        gen = next;
      }
      var rem = new Array(nsym).fill(0);
      for (var m = 0; m < msg.length; m++) {
        var factor = msg[m] ^ rem.shift();
        rem.push(0);
        for (var g = 0; g < nsym; g++) rem[g] ^= gfMul(gen[g + 1], factor);
      }
      return rem;
    }

    var finalCodewords = [];
    if (blocks === 1) {
      finalCodewords = dataBytes.concat(rsEncode(dataBytes, cfg.ec));
    } else {
      var half = dataBytes.length / 2;
      var b1 = dataBytes.slice(0, half), b2 = dataBytes.slice(half);
      var e1 = rsEncode(b1, cfg.ec), e22 = rsEncode(b2, cfg.ec);
      for (var q = 0; q < half; q++) finalCodewords.push(b1[q], b2[q]);
      for (var r = 0; r < cfg.ec; r++) finalCodewords.push(e1[r], e22[r]);
    }

    var N = cfg.size;
    var mat = [], resv = [];
    for (var ry = 0; ry < N; ry++) {
      mat.push(new Array(N).fill(0));
      resv.push(new Array(N).fill(false));
    }

    function setMod(cx, cy, val) {
      if (cx >= 0 && cy >= 0 && cx < N && cy < N) {
        mat[cy][cx] = val ? 1 : 0;
        resv[cy][cx] = true;
      }
    }

    function finder(ox, oy) {
      for (var dy = -1; dy <= 7; dy++) {
        for (var dx = -1; dx <= 7; dx++) {
          var in7 = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6;
          var on = in7 && (dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4));
          setMod(ox + dx, oy + dy, on);
        }
      }
    }
    finder(0, 0); finder(N - 7, 0); finder(0, N - 7);

    for (var ti = 8; ti < N - 8; ti++) {
      setMod(ti, 6, ti % 2 === 0);
      setMod(6, ti, ti % 2 === 0);
    }

    if (cfg.align.length) {
      for (var ai = 0; ai < cfg.align.length; ai++) {
        for (var aj = 0; aj < cfg.align.length; aj++) {
          var ax = cfg.align[ai], ay = cfg.align[aj];
          if (resv[ay][ax]) continue;
          for (var ady = -2; ady <= 2; ady++) {
            for (var adx = -2; adx <= 2; adx++) {
              setMod(ax + adx, ay + ady, Math.max(Math.abs(adx), Math.abs(ady)) !== 1);
            }
          }
        }
      }
    }

    // Reserve format info bits + dark module
    for (var fi = 0; fi < 9; fi++) {
      if (!resv[8][fi]) resv[8][fi] = true;
      if (!resv[fi][8]) resv[fi][8] = true;
    }
    for (var fi2 = 0; fi2 < 8; fi2++) {
      resv[8][N - 1 - fi2] = true;
      resv[N - 1 - fi2][8] = true;
    }
    setMod(8, N - 8, 1);

    // Place data bits (Mask 0: (row + col) % 2 === 0)
    var allBits = [];
    finalCodewords.forEach(function (cw) {
      for (var bi = 7; bi >= 0; bi--) allBits.push((cw >>> bi) & 1);
    });
    var bitIdx = 0, upward = true;
    for (var col = N - 1; col >= 1; col -= 2) {
      if (col === 6) col = 5;
      for (var step = 0; step < N; step++) {
        var row = upward ? (N - 1 - step) : step;
        for (var cOff = 0; cOff < 2; cOff++) {
          var cc = col - cOff;
          if (!resv[row][cc]) {
            var bit = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
            if ((row + cc) % 2 === 0) bit ^= 1;
            mat[row][cc] = bit;
          }
        }
      }
      upward = !upward;
    }

    // Format info for ECC-L (01) + Mask 0 (000) -> 0x77c4
    var fmt = 0x77c4;
    var fmtCoords1 = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    var fmtCoords2 = [[N-1,8],[N-2,8],[N-3,8],[N-4,8],[N-5,8],[N-6,8],[N-7,8],[8,N-8],[8,N-7],[8,N-6],[8,N-5],[8,N-4],[8,N-3],[8,N-2],[8,N-1]];
    for (var fb = 0; fb < 15; fb++) {
      var vBit = (fmt >>> fb) & 1;
      mat[fmtCoords1[fb][1]][fmtCoords1[fb][0]] = vBit;
      mat[fmtCoords2[fb][1]][fmtCoords2[fb][0]] = vBit;
    }

    var paths = [];
    for (var py = 0; py < N; py++) {
      for (var px = 0; px < N; px++) {
        if (mat[py][px]) paths.push("M" + (px + 2) + "," + (py + 2) + "h1v1h-1z");
      }
    }
    var vb = N + 4;
    return '<svg viewBox="0 0 ' + vb + ' ' + vb + '" width="186" height="186" shape-rendering="crispEdges" role="img" aria-label="サイトQRコード">' +
      '<rect width="' + vb + '" height="' + vb + '" fill="#ffffff"/>' +
      '<path d="' + paths.join("") + '" fill="#2a1026"/>' +
    '</svg>';
  }

  function initSharingAndQr() {
    var cleanUrl = location.href.split("?")[0].split("#")[0];
    var lineShareText = encodeURIComponent("🌺かき回せ、悩みなんて。\nハイビスカスおじさんのカウントダウン特設HP｜令和9年度 九州・沖縄ブロック農業委員会女性委員研修会（沖縄県開催）\n" + cleanUrl);
    var lineHref = "https://line.me/R/share?text=" + lineShareText;

    document.querySelectorAll("[data-line-share]").forEach(function (a) {
      a.setAttribute("href", lineHref);
    });

    var qrModal = document.getElementById("qr-modal");
    var qrBox = document.getElementById("qr-canvas-box");
    var qrClose = document.getElementById("qr-close-btn");
    var copyBtn = document.getElementById("copy-url-btn");

    document.querySelectorAll("[data-open-qr]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!qrModal) return;
        var targetUrl = location.href.split("?")[0].split("#")[0];
        if (qrBox) qrBox.innerHTML = generateQrSvg(targetUrl);
        var urlDisp = document.getElementById("qr-url-display");
        if (urlDisp) urlDisp.textContent = targetUrl;
        qrModal.hidden = false;
        syncModalBodyClass();
      });
    });

    if (qrClose && qrModal) {
      qrClose.addEventListener("click", function () {
        qrModal.hidden = true;
        syncModalBodyClass();
      });
      qrModal.addEventListener("click", function (e) {
        if (e.target === qrModal) {
          qrModal.hidden = true;
          syncModalBodyClass();
        }
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var targetUrl = location.href.split("?")[0].split("#")[0];
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(targetUrl).then(function () {
            showToast("🔗 URLをコピーしました！LINEやメールに貼れます");
          });
        } else {
          showToast("URL: " + targetUrl);
        }
      });
    }
  }

  /* ---------- Full-Scroll ("ぜんぶ縦にならべて見る") Mode ---------- */
  var flatMounted = false;
  function toggleFlatMode() {
    var root = document.documentElement;
    var on = !root.classList.contains("flat-mode");
    root.classList.toggle("flat-mode", on);
    var btn = document.getElementById("flat-toggle-btn");
    if (btn) {
      btn.textContent = on ? "🃏 カード画面（ポップアップ表示）に戻す" : "📜 ぜんぶ縦にならべて見る";
    }
    if (on && !flatMounted) {
      flatMounted = true;
      window.HPTheater.mount(document.getElementById("flat-sea-mount"));
      mountInfoPane(document.getElementById("flat-info-mount"));
      window.HPGardenDiary.mount(document.getElementById("flat-garden-mount"));
      if (window.HPPlayHub) {
        window.HPPlayHub.mount(document.getElementById("flat-quiz-mount"), { passive: true });
      }
    }
    if (on) {
      var fs = document.getElementById("flat-sections");
      if (fs) fs.scrollIntoView({ behavior: "smooth" });
    }
  }

  function init() {
    initGate();
    initSharingAndQr();

    // Menu button
    var menuOpenBtn = document.getElementById("menu-open-btn");
    if (menuOpenBtn) {
      menuOpenBtn.addEventListener("click", function () { openMenuSheet(menuOpenBtn); });
    }
    var menuCloseBtn = document.getElementById("menu-close-btn");
    var menuBackdrop = document.getElementById("menu-sheet-backdrop");
    if (menuCloseBtn) menuCloseBtn.addEventListener("click", function () { closeMenuSheet(false); });
    if (menuBackdrop) menuBackdrop.addEventListener("click", function () { closeMenuSheet(false); });

    // Delegate [data-open-pane] clicks across mobile menu, desktop cards, and tabs
    document.addEventListener("click", function (e) {
      var trigger = e.target.closest && e.target.closest("[data-open-pane]");
      if (trigger) {
        e.preventDefault();
        var paneId = trigger.getAttribute("data-open-pane");
        var subId = trigger.getAttribute("data-ep-id") || trigger.getAttribute("data-play-id") || null;
        openPane(paneId, trigger, subId);
        return;
      }
      var tab = e.target.closest && e.target.closest("[data-pane-tab]");
      if (tab) {
        e.preventDefault();
        openPane(tab.getAttribute("data-pane-tab"));
      }
    });

    var paneCloseBtn = document.getElementById("pane-close-btn");
    var paneModal = document.getElementById("pane-modal");
    if (paneCloseBtn) paneCloseBtn.addEventListener("click", closePane);
    if (paneModal) {
      paneModal.addEventListener("click", function (e) {
        if (e.target === paneModal) closePane();
      });
    }

    document.addEventListener("keydown", function (e) {
      var diary = document.getElementById("diary-modal");
      if (diary && !diary.hidden) return;
      var qr = document.getElementById("qr-modal");
      if (qr && !qr.hidden && e.key === "Escape") {
        qr.hidden = true;
        syncModalBodyClass();
        return;
      }
      if (e.key === "Escape") {
        var sh = document.getElementById("menu-sheet");
        if (sh && !sh.hidden) { closeMenuSheet(false); return; }
        if (activePaneId) { closePane(); }
      }
    });

    var flatBtn = document.getElementById("flat-toggle-btn");
    if (flatBtn) flatBtn.addEventListener("click", toggleFlatMode);

    // Populate latest episode subtitle & mobile 1-tap new delivery bar
    refreshLatestDeliveryUi();

    // URL query (?ep=001 / ?play=quiz|omikuji|mixer|sanshin / ?pane=sea|info|garden|quiz) & hash deep-linking
    var targetPane = null;
    var targetSub = null;
    try {
      var params = new URLSearchParams(location.search);
      var qEp = params.get("ep");
      var qPlay = params.get("play");
      var qPane = params.get("pane");
      if (qEp) {
        targetPane = "sea";
        targetSub = qEp;
      } else if (qPlay && ["quiz", "omikuji", "mixer", "sanshin"].indexOf(qPlay) >= 0) {
        targetPane = "quiz";
        targetSub = qPlay;
      } else if (qPane && ["sea", "info", "garden", "quiz"].indexOf(qPane) >= 0) {
        targetPane = qPane;
      }
    } catch (e) {}
    if (!targetPane) {
      var h = location.hash.replace("#", "");
      if (["sea", "info", "garden", "quiz"].indexOf(h) >= 0) targetPane = h;
    }
    if (targetPane) {
      if (document.documentElement.classList.contains("gate-on")) {
        pendingOpen = { pane: targetPane, ep: targetSub };
      } else {
        openPane(targetPane, null, targetSub);
      }
    }
  }

  window.HPApp = {
    openPane: openPane,
    closePane: closePane,
    showToast: showToast,
    generateQrSvg: generateQrSvg
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
