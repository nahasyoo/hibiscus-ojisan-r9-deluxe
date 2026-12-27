/* ==========================================================================
   Unified "🎮 おじさんと遊ぶ" Play Hub Module:
   Consolidates all 4 Okinawa games into a single clean launcher inside
   the "おじさんと遊ぶ" pane (and Flat Mode):
     1. 🎯 沖縄クイズ (4-choice 5-question Okinawa Quiz)
     2. 🌺 ハイビスカス開運おみくじ (Shake & Draw Okinawa Fortune)
     3. 🌀 悩みかき回しミキサー ("かき回せ、悩みなんて。" Vortex + Prescription)
     4. 🎸 琉球音階タッチ三線 (6-Pad Ryukyu Pentatonic Instrument + Demo Riff)
   ========================================================================== */
(function () {
  "use strict";

  var BASE = window.__HP_BASE || "";

  var GAMES = [
    {
      id: "quiz",
      icon: "🎯",
      badge: "4択・全5問",
      title: "沖縄クイズ",
      desc: "農業・料理・島のことばに挑戦！満点でハイビスカスをプレゼント"
    },
    {
      id: "omikuji",
      icon: "🌺",
      badge: "ハズレなし",
      title: "開運おみくじ",
      desc: "シャカシャカ振って、きょうの運勢と沖縄ことばを引いてみよう"
    },
    {
      id: "mixer",
      icon: "🌀",
      badge: "スッキリ！",
      title: "悩みかき回しミキサー",
      desc: "気になるモヤモヤをハイビスカス旋風で豪快に吹き飛ばそう"
    },
    {
      id: "sanshin",
      icon: "🎸",
      badge: "音が出るよ♪",
      title: "琉球音階タッチ三線",
      desc: "どの順番で押しても沖縄メロディになる不思議楽器で遊ぼう"
    }
  ];

  function buildMixerPanel(panel) {
    var AT = window.HP_ATTRACTIONS || {};
    var presetsHtml = (AT.worryPresets || []).map(function (p, i) {
      return '<button type="button" class="worry-chip' + (i === 0 ? ' is-picked' : '') + '" data-worry-preset="' + p.text + '">' + p.icon + ' ' + p.text + '</button>';
    }).join("");

    panel.innerHTML =
      '<div class="pg-hero-head">' +
        '<img class="pg-oji-avatar" data-mixer-oji src="' + BASE + 'assets/img/motions/m02_kachashi.webp" alt="">' +
        '<div>' +
          '<h3 class="pg-subhead">🌀 悩みかき回しミキサー</h3>' +
          '<p class="pg-sublead">気になるモヤモヤをひとつ選んで（または書いて）、おじさんのハイビスカス旋風で豪快にかき回して吹き飛ばそう！</p>' +
        '</div>' +
      '</div>' +
      '<div class="worry-chips-grid" data-worry-chips>' + presetsHtml + '</div>' +
      '<div class="worry-input-row">' +
        '<input type="text" data-worry-input class="worry-input" maxlength="40" value="' + ((AT.worryPresets && AT.worryPresets[0] && AT.worryPresets[0].text) || "書類や事務作業が山積み…") + '" aria-label="かき回したい悩み">' +
        '<button type="button" class="stir-action-btn" data-stir-go>🌀 せーの、かき回せ！！</button>' +
      '</div>' +
      '<div class="vortex-stage" data-vortex-stage hidden>' +
        '<div class="vortex-ring"></div>' +
        '<div class="vortex-worry-text" data-vortex-text></div>' +
      '</div>' +
      '<div class="prescription-card" data-presc-card hidden></div>';

    var inputEl = panel.querySelector("[data-worry-input]");
    var chipsBox = panel.querySelector("[data-worry-chips]");
    var goBtn = panel.querySelector("[data-stir-go]");
    var vortexEl = panel.querySelector("[data-vortex-stage]");
    var vortexTxt = panel.querySelector("[data-vortex-text]");
    var prescEl = panel.querySelector("[data-presc-card]");
    var mixerOji = panel.querySelector("[data-mixer-oji]");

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
        if (!rx) return;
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

  function buildOmikujiPanel(panel) {
    var AT = window.HP_ATTRACTIONS || {};
    panel.innerHTML =
      '<div class="pg-hero-head">' +
        '<img class="pg-oji-avatar" data-omi-oji src="' + BASE + 'assets/img/motions/m03_hibiscus.webp" alt="">' +
        '<div>' +
          '<h3 class="pg-subhead">🌺 ハイビスカス開運おみくじ</h3>' +
          '<p class="pg-sublead">ハズレなし・引けば必ず笑顔になる沖縄うちなーおみくじ！ きょうの運勢と沖縄ことばを引いてみよう！</p>' +
        '</div>' +
      '</div>' +
      '<div style="text-align:center;margin:14px 0;">' +
        '<button type="button" class="stir-action-btn" data-omi-draw>🌺 おみくじを振って引く！</button>' +
      '</div>' +
      '<div class="prescription-card" data-omi-result hidden></div>';

    var drawBtn = panel.querySelector("[data-omi-draw]");
    var omiRes = panel.querySelector("[data-omi-result]");
    var omiOji = panel.querySelector("[data-omi-oji]");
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
        if (!f) return;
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

  function buildSanshinPanel(panel) {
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

    panel.innerHTML =
      '<div class="pg-hero-head">' +
        '<img class="pg-oji-avatar" data-san-oji src="' + BASE + 'assets/img/motions/m01_sanshin.webp" alt="">' +
        '<div>' +
          '<h3 class="pg-subhead">🎸 琉球音階タッチ三線（さんしん）</h3>' +
          '<p class="pg-sublead">沖縄の『琉球音階（レとラを抜いた音階）』だから、どの順番で押しても沖縄のメロディになる不思議楽器さー！（※音OFFでもここは鳴ります♪）</p>' +
        '</div>' +
      '</div>' +
      '<div class="sanshin-pads-grid" data-san-pads>' + padsHtml + '</div>' +
      '<div style="text-align:center;margin-top:14px;">' +
        '<button type="button" class="action-btn action-btn-gold" data-san-demo>♪ おじさんのお手本カチャーシー演奏</button>' +
      '</div>';

    var padsGrid = panel.querySelector("[data-san-pads]");
    var sanOji = panel.querySelector("[data-san-oji]");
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

    var demoBtn = panel.querySelector("[data-san-demo]");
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

  function mountPlayHub(container, opts) {
    if (!container) return null;
    var isPassive = !!(opts && opts.passive);

    var cardsHtml = GAMES.map(function (g) {
      return '<button type="button" class="play-hub-card is-' + g.id + '" data-play-pick="' + g.id + '">' +
        '<span class="phc-top">' +
          '<span class="phc-icon" aria-hidden="true">' + g.icon + '</span>' +
          '<span class="phc-badge">' + g.badge + '</span>' +
        '</span>' +
        '<strong class="phc-title">' + g.title + '</strong>' +
        '<span class="phc-desc">' + g.desc + '</span>' +
        '<span class="phc-go">あそぶ ▶</span>' +
      '</button>';
    }).join("");

    var switchPillsHtml = GAMES.map(function (g) {
      return '<button type="button" class="play-mini-pill" data-play-pick="' + g.id + '" aria-pressed="false">' + g.icon + ' ' + g.title.replace("ハイビスカス", "").replace("ミキサー", "").replace("琉球音階", "") + '</button>';
    }).join("");

    container.innerHTML =
      '<div class="play-hub-view" data-play-view="hub">' +
        '<p class="sec-kicker">おたのしみ・4つのうちなー遊び</p>' +
        '<h2 class="sec-heading play-hub-heading">🎮 おじさんと遊ぶ</h2>' +
        '<p class="play-hub-lead">好きな遊びを選んでね！ どれも何度でも遊べるさー🌺</p>' +
        '<div class="play-hub-grid">' + cardsHtml + '</div>' +
      '</div>' +
      '<div class="play-active-view" data-play-view="active" hidden>' +
        '<div class="play-active-bar">' +
          '<button type="button" class="play-back-btn" data-play-back>← 遊び一覧へ</button>' +
          '<div class="play-mini-pills" role="group" aria-label="別の遊びに切り替え">' + switchPillsHtml + '</div>' +
        '</div>' +
        '<div class="play-panel" data-play-panel="quiz" hidden></div>' +
        '<div class="play-panel" data-play-panel="omikuji" hidden></div>' +
        '<div class="play-panel" data-play-panel="mixer" hidden></div>' +
        '<div class="play-panel" data-play-panel="sanshin" hidden></div>' +
      '</div>';

    var hubView = container.querySelector('[data-play-view="hub"]');
    var activeView = container.querySelector('[data-play-view="active"]');
    var mountedMap = {};
    var currentGame = null;

    function scrollPaneTop() {
      var sc = document.getElementById("pane-scroll");
      if (sc && !isPassive) sc.scrollTop = 0;
    }

    function showHub() {
      currentGame = null;
      hubView.hidden = false;
      activeView.hidden = true;
      if (!isPassive && window.HPAudio) {
        window.HPAudio.setQuizHold(false);
      }
      scrollPaneTop();
    }

    function openGame(gameId) {
      if (["quiz", "omikuji", "mixer", "sanshin"].indexOf(gameId) < 0) {
        showHub();
        return;
      }
      currentGame = gameId;
      hubView.hidden = true;
      activeView.hidden = false;

      container.querySelectorAll("[data-play-panel]").forEach(function (p) {
        p.hidden = p.getAttribute("data-play-panel") !== gameId;
      });
      container.querySelectorAll(".play-mini-pill").forEach(function (b) {
        var on = b.getAttribute("data-play-pick") === gameId;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });

      var panel = container.querySelector('[data-play-panel="' + gameId + '"]');
      if (panel && !mountedMap[gameId]) {
        mountedMap[gameId] = true;
        if (gameId === "quiz" && window.HPQuiz) {
          window.HPQuiz.mount(panel, { passive: isPassive });
        } else if (gameId === "omikuji") {
          buildOmikujiPanel(panel);
        } else if (gameId === "mixer") {
          buildMixerPanel(panel);
        } else if (gameId === "sanshin") {
          buildSanshinPanel(panel);
        }
      }

      if (!isPassive && window.HPAudio) {
        if (gameId === "quiz") {
          window.HPAudio.setQuizHold(true, "play");
        } else {
          window.HPAudio.setQuizHold(false);
          window.HPAudio.playTinySynth("pop");
        }
      }

      scrollPaneTop();
    }

    container.addEventListener("click", function (e) {
      var pick = e.target.closest && e.target.closest("[data-play-pick]");
      if (pick) {
        e.preventDefault();
        openGame(pick.getAttribute("data-play-pick"));
        return;
      }
      var back = e.target.closest && e.target.closest("[data-play-back]");
      if (back) {
        e.preventDefault();
        if (window.HPAudio) window.HPAudio.playTinySynth("pop");
        showHub();
      }
    });

    return {
      showHub: showHub,
      openGame: openGame,
      getCurrentGame: function () { return currentGame; }
    };
  }

  window.HPPlayHub = {
    mount: mountPlayHub
  };
  window.HPPlaygrounds = {
    mountPlayHub: mountPlayHub
  };
})();
