/* ==========================================================================
   Interactive Okinawa Playgrounds Module ("おじさんの遊び場"):
   1. 🌀 悩みかき回しミキサー ("かき回せ、悩みなんて。" — Tornado Vortex + Prescription)
   2. 🌺 ハイビスカス開運おみくじ (Shake & Draw Okinawa Fortune)
   3. 🎸 琉球音階タッチ三線 (6-Pad Live Ryukyu Pentatonic Instrument + Ojisan Auto-Riff)
   4. 🌺 みんなの笑顔エールカウンター (1-Tap Cheer Bouquet on Home Stage)
   ========================================================================== */
(function () {
  "use strict";

  var BASE = window.__HP_BASE || "";
  var CHEER_KEY = "hp-okinawa-cheers";

  function getCheers() {
    try {
      var v = parseInt(localStorage.getItem(CHEER_KEY) || "0", 10);
      return isNaN(v) || v < 0 ? 0 : v;
    } catch (e) { return 0; }
  }

  function saveCheers(v) {
    try { localStorage.setItem(CHEER_KEY, String(v)); } catch (e) {}
  }

  function initCheerButton() {
    var btn = document.getElementById("cheer-flower-btn");
    var cntEl = document.getElementById("cheer-flower-count");
    if (!btn || !cntEl) return;

    // Seed with a cheerful base + personal taps so it feels alive and personal
    var myCount = getCheers();
    function renderCount() {
      cntEl.textContent = String(41 + myCount);
    }
    renderCount();

    var CHEER_QUIPS = [
      "にふぇーでーびる！ あなたの笑顔の花が沖縄に1輪届いたさー🌺",
      "わあ、また咲いた！ 画面がどんどん花畑になっていくよー✨",
      "ちむどんどんするねえ！ 九州と沖縄が笑顔でつながってるさー！",
      "でーじうれしい！！ おじさんも負けずにカチャーシー踊るよー💃",
      "満開パワー充電中！ 来年11月のハーバービューが楽しみすぎるさー🎉"
    ];

    btn.addEventListener("click", function (e) {
      myCount++;
      saveCheers(myCount);
      renderCount();

      btn.classList.remove("is-pop");
      void btn.offsetWidth;
      btn.classList.add("is-pop");

      if (window.HPAudio) {
        window.HPAudio.playRyukyuNote(myCount % 7);
      }
      if (window.HPOjisan) {
        var r = btn.getBoundingClientRect();
        window.HPOjisan.burstSymbolsAt(e.clientX || (r.left + r.width / 2), e.clientY || r.top, ["🌺", "🌸", "✨", "💛"], 10);
        if (myCount % 5 === 0) {
          window.HPOjisan.runTheatricalFx("hibiscus_shower");
          window.HPOjisan.speakNext("すごーい！" + myCount + "回も笑顔の花を咲かせてくれたね！特大の花吹雪でお礼さー🌺🎉", "kachashi", "upbeat");
        } else if (myCount === 1) {
          window.HPOjisan.speakNext(CHEER_QUIPS[0], "hibiscus", "upbeat");
        }
      }
    });
  }

  /* ---------- Playground Modal (3 Mini-Attractions) ---------- */
  var activeTab = "mixer";
  var mounted = false;

  function openPlayground(initialTab) {
    var modal = document.getElementById("playground-modal");
    if (!modal) return;
    var bd = document.getElementById("menu-sheet-backdrop");
    var sh = document.getElementById("menu-sheet");
    if (bd) bd.hidden = true;
    if (sh) sh.hidden = true;
    if (!mounted) {
      buildPlaygroundDom();
      mounted = true;
    }
    if (initialTab) switchTab(initialTab);
    modal.hidden = false;
    document.body.classList.add("modal-active", "lock-scroll");
    if (window.HPOjisan) window.HPOjisan.clearAllGags();
    if (window.HPAudio) window.HPAudio.playTransSfx("yubi");
  }

  function closePlayground() {
    var modal = document.getElementById("playground-modal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-active", "lock-scroll");
  }

  function switchTab(tabId) {
    activeTab = tabId;
    document.querySelectorAll("[data-pg-tab]").forEach(function (b) {
      var on = b.getAttribute("data-pg-tab") === tabId;
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    ["mixer", "omikuji", "sanshin"].forEach(function (id) {
      var p = document.getElementById("pg-panel-" + id);
      if (p) p.hidden = (id !== tabId);
    });
    if (window.HPAudio) window.HPAudio.playTinySynth("pop");
  }

  function buildPlaygroundDom() {
    var AT = window.HP_ATTRACTIONS || {};

    /* --- 1. Worry Mixer Panel --- */
    var mixerPanel = document.getElementById("pg-panel-mixer");
    if (mixerPanel) {
      var presetsHtml = (AT.worryPresets || []).map(function (p, i) {
        return '<button type="button" class="worry-chip' + (i === 0 ? ' is-picked' : '') + '" data-worry-preset="' + p.text + '">' + p.icon + ' ' + p.text + '</button>';
      }).join("");

      mixerPanel.innerHTML =
        '<div class="pg-hero-head">' +
          '<img class="pg-oji-avatar" id="mixer-oji-img" src="' + BASE + 'assets/img/motions/m02_kachashi.webp" alt="">' +
          '<div>' +
            '<h3 class="pg-subhead">🌀 悩みかき回しミキサー</h3>' +
            '<p class="pg-sublead">気になるモヤモヤをひとつ選んで（または書いて）、おじさんのハイビスカス旋風で豪快にかき回して吹き飛ばそう！</p>' +
          '</div>' +
        '</div>' +
        '<div class="worry-chips-grid" id="worry-chips-grid">' + presetsHtml + '</div>' +
        '<div class="worry-input-row">' +
          '<input type="text" id="worry-custom-input" class="worry-input" maxlength="40" value="' + ((AT.worryPresets && AT.worryPresets[0] && AT.worryPresets[0].text) || "書類や事務作業が山積み…") + '" aria-label="かき回したい悩み">' +
          '<button type="button" class="stir-action-btn" id="stir-go-btn">🌀 せーの、かき回せ！！</button>' +
        '</div>' +
        '<div class="vortex-stage" id="vortex-stage" hidden>' +
          '<div class="vortex-ring"></div>' +
          '<div class="vortex-worry-text" id="vortex-worry-text"></div>' +
        '</div>' +
        '<div class="prescription-card" id="prescription-card" hidden></div>';

      var inputEl = document.getElementById("worry-custom-input");
      var chipsBox = document.getElementById("worry-chips-grid");
      var goBtn = document.getElementById("stir-go-btn");
      var vortexEl = document.getElementById("vortex-stage");
      var vortexTxt = document.getElementById("vortex-worry-text");
      var prescEl = document.getElementById("prescription-card");
      var mixerOji = document.getElementById("mixer-oji-img");

      chipsBox.addEventListener("click", function (e) {
        var c = e.target.closest && e.target.closest("[data-worry-preset]");
        if (!c) return;
        chipsBox.querySelectorAll(".worry-chip").forEach(function (x) { x.classList.remove("is-picked"); });
        c.classList.add("is-picked");
        inputEl.value = c.getAttribute("data-worry-preset");
        if (window.HPAudio) window.HPAudio.playTinySynth("pop");
      });

      var pIdx = Math.floor(Math.random() * 10);
      goBtn.addEventListener("click", function () {
        var val = (inputEl.value || "モヤモヤ").trim();
        prescEl.hidden = true;
        vortexEl.hidden = false;
        vortexTxt.textContent = "💭「" + val + "」";
        vortexEl.classList.remove("is-spinning");
        void vortexEl.offsetWidth;
        vortexEl.classList.add("is-spinning");
        mixerOji.src = BASE + "assets/img/motions/m10_step.webp";

        if (window.HPAudio) window.HPAudio.playRyukyuRiff("celebrate");

        setTimeout(function () {
          vortexEl.hidden = true;
          mixerOji.src = BASE + "assets/img/motions/m03_hibiscus.webp";
          var list = AT.prescriptions || [];
          var rx = list[pIdx++ % list.length];
          prescEl.hidden = false;
          prescEl.innerHTML =
            '<p class="rx-badge">✨ かき回し完了！ 沖縄の海風へ吹き飛んださー！ ✨</p>' +
            '<h4 class="rx-title">🌺 ' + rx.title + '</h4>' +
            '<p class="rx-body">' + rx.msg + '</p>' +
            '<p class="rx-lucky">🍀 ラッキーアクション：<strong>' + rx.lucky + '</strong></p>';
          if (window.HPOjisan) {
            var r = prescEl.getBoundingClientRect();
            window.HPOjisan.burstSymbolsAt(r.left + r.width / 2, r.top + 30, ["🌺", "✨", "🌈", "🎉"], 18);
          }
        }, 1550);
      });
    }

    /* --- 2. Hibiscus Omikuji Panel --- */
    var omiPanel = document.getElementById("pg-panel-omikuji");
    if (omiPanel) {
      omiPanel.innerHTML =
        '<div class="pg-hero-head">' +
          '<img class="pg-oji-avatar" id="omi-oji-img" src="' + BASE + 'assets/img/motions/m03_hibiscus.webp" alt="">' +
          '<div>' +
            '<h3 class="pg-subhead">🌺 ハイビスカス開運おみくじ</h3>' +
            '<p class="pg-sublead">ハズレなし・引けば必ず笑顔になる沖縄うちなーおみくじ！ きょうの運勢と沖縄ことばを引いてみよう！</p>' +
          '</div>' +
        '</div>' +
        '<div style="text-align:center;margin:14px 0;">' +
          '<button type="button" class="stir-action-btn" id="omikuji-draw-btn">🌺 おみくじを振って引く！</button>' +
        '</div>' +
        '<div class="prescription-card" id="omikuji-result-card" hidden></div>';

      var drawBtn = document.getElementById("omikuji-draw-btn");
      var omiRes = document.getElementById("omikuji-result-card");
      var omiOji = document.getElementById("omi-oji-img");
      var oIdx = Math.floor(Math.random() * 10);

      drawBtn.addEventListener("click", function () {
        drawBtn.disabled = true;
        drawBtn.textContent = "シャカシャカ…🌺";
        omiOji.src = BASE + "assets/img/motions/m02_kachashi.webp";
        if (window.HPAudio) window.HPAudio.playQuizSfx("drumroll");

        setTimeout(function () {
          drawBtn.disabled = false;
          drawBtn.textContent = "🌺 もう一回おみくじを引く！";
          omiOji.src = BASE + "assets/img/motions/m07_kiss.webp";
          var list = AT.omikuji || [];
          var f = list[oIdx++ % list.length];
          if (window.HPAudio) window.HPAudio.playQuizSfx("shine");
          omiRes.hidden = false;
          omiRes.innerHTML =
            '<p class="rx-rank">' + f.rank + '</p>' +
            '<h4 class="rx-title">' + f.lead + '</h4>' +
            '<p class="rx-body">' + f.detail + '</p>' +
            '<p class="rx-lucky">🗣️ きょうの沖縄ことば：<strong>' + f.word + '</strong><br>🎁 ラッキーアイテム：<strong>' + f.item + '</strong></p>';
          if (window.HPOjisan) {
            var r = omiRes.getBoundingClientRect();
            window.HPOjisan.burstSymbolsAt(r.left + r.width / 2, r.top + 30, ["🌺", "🎉", "✨", "🍍"], 16);
          }
        }, 900);
      });
    }

    /* --- 3. Ryukyu Pentatonic Touch Sanshin Panel --- */
    var sanPanel = document.getElementById("pg-panel-sanshin");
    if (sanPanel) {
      var NOTES = [
        { step: 0, jp: "ド", ryu: "合", col: "#ff3b75" },
        { step: 1, jp: "ミ", ryu: "乙", col: "#ff7b39" },
        { step: 2, jp: "ファ", ryu: "老", col: "#eab308" },
        { step: 3, jp: "ソ", ryu: "四", col: "#10b981" },
        { step: 4, jp: "シ", ryu: "七", col: "#06b6d4" },
        { step: 5, jp: "高ド", ryu: "八", col: "#a855f7" }
      ];
      var padsHtml = NOTES.map(function (n) {
        return '<button type="button" class="sanshin-pad" data-ryukyu-step="' + n.step + '" style="--pad-col:' + n.col + ';">' +
          '<span class="spad-ryu">' + n.ryu + '</span>' +
          '<span class="spad-jp">' + n.jp + '</span>' +
        '</button>';
      }).join("");

      sanPanel.innerHTML =
        '<div class="pg-hero-head">' +
          '<img class="pg-oji-avatar" id="san-oji-img" src="' + BASE + 'assets/img/motions/m01_sanshin.webp" alt="">' +
          '<div>' +
            '<h3 class="pg-subhead">🎸 琉球音階タッチ三線（さんしん）</h3>' +
            '<p class="pg-sublead">沖縄の『琉球音階（レとラを抜いた音階）』だから、どの順番で押しても沖縄のメロディになる不思議楽器さー！（※音OFFでもここは鳴ります♪）</p>' +
          '</div>' +
        '</div>' +
        '<div class="sanshin-pads-grid" id="sanshin-pads-grid">' + padsHtml + '</div>' +
        '<div style="text-align:center;margin-top:14px;">' +
          '<button type="button" class="action-btn action-btn-gold" id="sanshin-demo-btn">♪ おじさんのお手本カチャーシー演奏</button>' +
        '</div>';

      var padsGrid = document.getElementById("sanshin-pads-grid");
      var sanOji = document.getElementById("san-oji-img");
      padsGrid.addEventListener("pointerdown", function (e) {
        var pad = e.target.closest && e.target.closest("[data-ryukyu-step]");
        if (!pad) return;
        var st = parseInt(pad.getAttribute("data-ryukyu-step"), 10);
        if (window.HPAudio) window.HPAudio.playRyukyuNote(st, true);
        pad.classList.remove("is-plucked");
        void pad.offsetWidth;
        pad.classList.add("is-plucked");
        sanOji.classList.remove("is-bounce");
        void sanOji.offsetWidth;
        sanOji.classList.add("is-bounce");
        if (window.HPOjisan) {
          var r = pad.getBoundingClientRect();
          window.HPOjisan.burstSymbolsAt(r.left + r.width / 2, r.top, ["♪", "♫", "🌺"], 4);
        }
      });

      var demoBtn = document.getElementById("sanshin-demo-btn");
      demoBtn.addEventListener("click", function () {
        var riff = [0, 1, 3, 5, 4, 3, 1, 3, 5, 5];
        var pads = padsGrid.querySelectorAll(".sanshin-pad");
        riff.forEach(function (st, idx) {
          setTimeout(function () {
            if (window.HPAudio) window.HPAudio.playRyukyuNote(st, true);
            var p = pads[st];
            if (p) {
              p.classList.remove("is-plucked");
              void p.offsetWidth;
              p.classList.add("is-plucked");
            }
          }, idx * 175);
        });
      });
    }
  }

  function init() {
    initCheerButton();

    document.addEventListener("click", function (e) {
      var openTrigger = e.target.closest && e.target.closest("[data-open-playground]");
      if (openTrigger) {
        e.preventDefault();
        var tab = openTrigger.getAttribute("data-open-playground") || "mixer";
        openPlayground(tab);
        return;
      }
      var tabBtn = e.target.closest && e.target.closest("[data-pg-tab]");
      if (tabBtn) {
        switchTab(tabBtn.getAttribute("data-pg-tab"));
      }
    });

    var closeBtn = document.getElementById("playground-close-btn");
    var modal = document.getElementById("playground-modal");
    if (closeBtn) closeBtn.addEventListener("click", closePlayground);
    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) closePlayground();
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal && !modal.hidden) {
        closePlayground();
      }
    });
  }

  window.HPPlaygrounds = {
    open: openPlayground,
    close: closePlayground
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
