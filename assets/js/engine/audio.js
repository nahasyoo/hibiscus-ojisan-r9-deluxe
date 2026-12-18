/* ==========================================================================
   Unified Okinawan Sound, BGM & Quiz SFX Engine
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "hibiscus-hp-sound";
  var BGM_HOME_VOL = 0.72;
  var QUIZ_BGM_VOL = 0.42;
  var SFX_VOL = 0.32;

  var BASE = window.__HP_BASE || "";
  var soundWanted = true;
  try {
    soundWanted = localStorage.getItem(STORAGE_KEY) !== "off";
  } catch (e) {}

  var mainBgm = null;
  var videoHolding = false;
  var quizHolding = false;
  var quizMode = "play";
  var pageHidden = false;
  var unlocked = false;

  var TRANS_SFX = {
    menu: BASE + "assets/sfx/tr10_tan.m4a",
    sea: BASE + "assets/sfx/tr10_pon.m4a",
    info: BASE + "assets/sfx/tr10_sanshin.m4a",
    garden: BASE + "assets/sfx/tr10_furin.m4a",
    quiz: BASE + "assets/sfx/tr10_yubi.m4a"
  };

  var QUIZ_BGM_SRC = {
    play: BASE + "assets/audio/quiz/qz_bgm_play.mp3",
    result: BASE + "assets/audio/quiz/qz_bgm_result.mp3"
  };

  var QUIZ_SFX_SRC = {
    don: BASE + "assets/audio/quiz/sfx_don.mp3",
    tap: BASE + "assets/audio/quiz/sfx_tap.mp3",
    ok: BASE + "assets/audio/quiz/sfx_ok.mp3",
    ng: BASE + "assets/audio/quiz/sfx_ng.mp3",
    explain: BASE + "assets/audio/quiz/sfx_explain.mp3",
    drumroll: BASE + "assets/audio/quiz/sfx_drumroll.mp3",
    fan1: BASE + "assets/audio/quiz/sfx_fan1.mp3",
    fan2: BASE + "assets/audio/quiz/sfx_fan2.mp3",
    fan3: BASE + "assets/audio/quiz/sfx_fan3.mp3",
    perfect: BASE + "assets/audio/quiz/sfx_perfect.mp3",
    shine: BASE + "assets/audio/quiz/sfx_shine.mp3",
    cont: BASE + "assets/audio/quiz/sfx_cont.mp3",
    sad: BASE + "assets/audio/quiz/sfx_sad.mp3"
  };

  var transPool = {};
  var quizTracks = {};
  var quizSfxPool = {};
  var audioCtx = null;

  function getBgmEl() {
    if (!mainBgm) {
      mainBgm = document.getElementById("bgm");
      if (mainBgm && !mainBgm.getAttribute("src")) {
        var primary = mainBgm.getAttribute("data-src") || (BASE + "assets/audio/theme.mp3");
        var fallback = mainBgm.getAttribute("data-file") || (BASE + "ハイビスカスおじさん_テーマ_軽量版.mp3");
        mainBgm.src = primary;
        mainBgm.loop = true;
        mainBgm.addEventListener("error", function onErr() {
          mainBgm.removeEventListener("error", onErr);
          mainBgm.src = fallback;
        });
      }
    }
    return mainBgm;
  }

  function fadeAudio(el, targetVol, ms, onDone) {
    if (!el) { if (onDone) onDone(); return; }
    if (el._fadeRaf) cancelAnimationFrame(el._fadeRaf);
    var startVol = typeof el.volume === "number" ? el.volume : 0;
    var t0 = performance.now();
    function step(now) {
      var p = ms <= 0 ? 1 : Math.min(1, (now - t0) / ms);
      el.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * p));
      if (p < 1) {
        el._fadeRaf = requestAnimationFrame(step);
      } else if (onDone) {
        onDone();
      }
    }
    el._fadeRaf = requestAnimationFrame(step);
  }

  function isAudible() {
    if (!soundWanted || pageHidden) return false;
    var b = getBgmEl();
    var mainPlaying = !!(b && !b.paused && !b.ended);
    var qzPlaying = Object.keys(quizTracks).some(function (k) {
      return quizTracks[k] && !quizTracks[k].paused;
    });
    return mainPlaying || qzPlaying || videoHolding;
  }

  function updateUi() {
    var on = soundWanted && (unlocked ? (isAudible() || !getBgmEl()) : false);
    var btns = document.querySelectorAll("[data-sound-toggle]");
    btns.forEach(function (btn) {
      btn.classList.toggle("is-sound-on", on);
      var label = on ? "音を止める" : "音を出す";
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
      var txt = btn.querySelector("[data-sound-label]");
      if (txt) txt.textContent = on ? "音 ON" : "音 OFF";
    });
    var footerBtn = document.getElementById("footer-sound-btn");
    if (footerBtn) {
      footerBtn.textContent = on ? "♪ テーマ曲を止める" : "♪ テーマ曲を流す";
    }
    try {
      document.dispatchEvent(new CustomEvent("hp:soundchange", { detail: { on: on, wanted: soundWanted } }));
    } catch (e) {}
  }

  function syncPlayback() {
    var b = getBgmEl();
    if (!soundWanted || pageHidden) {
      if (b && !b.paused) {
        fadeAudio(b, 0, 220, function () { b.pause(); updateUi(); });
      }
      Object.keys(quizTracks).forEach(function (k) {
        var qt = quizTracks[k];
        if (qt && !qt.paused) fadeAudio(qt, 0, 200, function () { qt.pause(); updateUi(); });
      });
      updateUi();
      return;
    }

    if (videoHolding) {
      if (b && !b.paused) fadeAudio(b, 0, 260, function () { b.pause(); });
      Object.keys(quizTracks).forEach(function (k) {
        var qt = quizTracks[k];
        if (qt && !qt.paused) qt.pause();
      });
      updateUi();
      return;
    }

    if (quizHolding) {
      if (b && !b.paused) fadeAudio(b, 0, 280, function () { b.pause(); });
      var activeQt = quizTracks[quizMode];
      if (!activeQt) {
        activeQt = new Audio(QUIZ_BGM_SRC[quizMode]);
        activeQt.loop = true;
        activeQt.volume = 0;
        quizTracks[quizMode] = activeQt;
      }
      Object.keys(quizTracks).forEach(function (k) {
        if (k !== quizMode && quizTracks[k] && !quizTracks[k].paused) {
          fadeAudio(quizTracks[k], 0, 240, function () { quizTracks[k].pause(); });
        }
      });
      if (activeQt.paused) {
        var qp = activeQt.play();
        if (qp && qp.catch) qp.catch(function () {});
      }
      fadeAudio(activeQt, QUIZ_BGM_VOL, 500, updateUi);
      updateUi();
      return;
    }

    // Normal Home/Pane BGM
    Object.keys(quizTracks).forEach(function (k) {
      var qt = quizTracks[k];
      if (qt && !qt.paused) fadeAudio(qt, 0, 260, function () { qt.pause(); });
    });

    if (b && b.paused) {
      b.volume = 0;
      var pr = b.play();
      if (pr && pr.then) {
        pr.then(function () {
          unlocked = true;
          fadeAudio(b, BGM_HOME_VOL, 750, updateUi);
          updateUi();
        }).catch(function () {
          updateUi();
        });
      }
    } else if (b) {
      unlocked = true;
      fadeAudio(b, BGM_HOME_VOL, 450, updateUi);
    }
    updateUi();
  }

  function playTransSfx(kind) {
    if (!soundWanted || pageHidden || !TRANS_SFX[kind]) return;
    try {
      var a = transPool[kind];
      if (!a) {
        a = new Audio(TRANS_SFX[kind]);
        a.preload = "auto";
        transPool[kind] = a;
      }
      a.volume = 0.42;
      a.currentTime = 0;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  function playQuizSfx(name) {
    if (!soundWanted || pageHidden || !QUIZ_SFX_SRC[name]) return;
    try {
      var list = quizSfxPool[name] || (quizSfxPool[name] = []);
      var a = null;
      for (var i = 0; i < list.length; i++) {
        if (list[i].paused || list[i].ended) { a = list[i]; break; }
      }
      if (!a) {
        if (list.length >= 3) return;
        a = new Audio(QUIZ_SFX_SRC[name]);
        list.push(a);
      }
      a.volume = SFX_VOL;
      a.currentTime = 0;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  function playTinySynth(kind) {
    if (!soundWanted || pageHidden) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      var map = {
        pop: [740, 320, 0.1],
        note: [660, 990, 0.18],
        shutter: [1500, 420, 0.08],
        achoo: [320, 130, 0.22]
      };
      var f = map[kind] || [640, 420, 0.1];
      osc.type = kind === "note" ? "sine" : "triangle";
      osc.frequency.setValueAtTime(f[0], t);
      osc.frequency.exponentialRampToValueAtTime(f[1], t + f[2]);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.07, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + f[2] + 0.05);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + f[2] + 0.07);
    } catch (e) {}
  }

  function toggleSound() {
    unlocked = true;
    soundWanted = !soundWanted;
    try {
      localStorage.setItem(STORAGE_KEY, soundWanted ? "on" : "off");
    } catch (e) {}
    syncPlayback();
  }

  function startFromGesture() {
    unlocked = true;
    if (soundWanted) syncPlayback();
  }

  function setVideoHold(holding) {
    if (videoHolding === !!holding) return;
    videoHolding = !!holding;
    syncPlayback();
  }

  function setQuizHold(holding, mode) {
    quizHolding = !!holding;
    if (mode && QUIZ_BGM_SRC[mode]) quizMode = mode;
    syncPlayback();
  }

  function setQuizMode(mode) {
    if (QUIZ_BGM_SRC[mode] && quizMode !== mode) {
      quizMode = mode;
      if (quizHolding) syncPlayback();
    }
  }

  document.addEventListener("visibilitychange", function () {
    pageHidden = document.hidden;
    syncPlayback();
  });

  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-sound-toggle]");
    if (t) {
      e.preventDefault();
      toggleSound();
    }
  });

  // Unlock on first user tap if gate was skipped and soundWanted is true
  ["pointerdown", "touchend", "keydown"].forEach(function (ev) {
    document.addEventListener(ev, function onFirst() {
      if (document.documentElement.classList.contains("gate-on")) return;
      document.removeEventListener(ev, onFirst);
      unlocked = true;
      if (soundWanted) syncPlayback();
    }, { passive: true });
  });

  window.HPAudio = {
    toggle: toggleSound,
    startFromGesture: startFromGesture,
    setVideoHold: setVideoHold,
    setQuizHold: setQuizHold,
    setQuizMode: setQuizMode,
    playTransSfx: playTransSfx,
    playQuizSfx: playQuizSfx,
    playTinySynth: playTinySynth,
    isWanted: function () { return soundWanted; },
    isAudible: isAudible,
    refreshUi: updateUi
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", updateUi);
  } else {
    updateUi();
  }
})();
