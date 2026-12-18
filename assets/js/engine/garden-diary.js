/* ==========================================================================
   12-Month Hibiscus Garden (Kouri Flower Field) & 3D Picture Diary ("絵日記")
   ========================================================================== */
(function () {
  "use strict";

  var BASE = window.__HP_BASE || "";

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

  function hibiscusSvg(bloomed) {
    if (bloomed) {
      return '<svg class="month-svg" viewBox="0 0 100 100" aria-hidden="true"><use href="#hib-symbol"/></svg>';
    }
    return '<svg class="month-svg" viewBox="0 0 100 100" aria-hidden="true"><use href="#bud-symbol"/></svg>';
  }

  function mountGarden(container) {
    if (!container) return;
    var blooms = window.HPSkyClock ? window.HPSkyClock.getBloomCount() : 1;

    container.innerHTML =
      '<p class="sec-kicker">まいつき 古宇利の花畑</p>' +
      '<h2 class="sec-heading">毎月1輪、咲いていく。</h2>' +
      '<p class="sec-lead">2026年12月から開催月の2027年11月まで、毎月1輪ずつハイビスカスが咲いていきます（いま <strong style="color:var(--gold-bright);">' + blooms + '輪 / 12輪</strong> 開花中）。花やつぼみを押すと、おじさんがひとこと話すよ！</p>' +
      '<div class="oji-bubble" style="max-width:520px;margin:0 0 16px;cursor:default;" data-garden-bubble>' +
        '<span class="bubble-flower-pin" aria-hidden="true">🌺</span>' +
        '<p class="bubble-text" data-garden-say>「毎月ひとつずつ水やりして、満開の花畑でみんなをお迎えするさー！」</p>' +
      '</div>' +
      '<ol class="garden-months-grid" data-months-grid></ol>' +
      '<button type="button" class="diary-open-card" data-open-diary>' +
        '<span class="diary-mini-book"><img src="' + BASE + 'assets/img/motions/m03_hibiscus.webp" alt=""></span>' +
        '<span>' +
          '<span class="diary-open-title">📖 ハイビスカスおじさんの絵日記</span>' +
          '<span class="diary-open-sub">毎月ページが増えていくよ！ タップしてめくってみてね</span>' +
        '</span>' +
        '<span class="diary-open-cta">開く ▶</span>' +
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
        '<span class="month-status">' + (isBloomed ? "咲いたよ！" : "つぼみ") + '</span>';

      function onPick(e) {
        if (window.HPAudio) window.HPAudio.playTinySynth("pop");
        if (window.HPOjisan) {
          var r = li.getBoundingClientRect();
          window.HPOjisan.burstPetalsAt(e.clientX || (r.left + r.width / 2), e.clientY || (r.top + r.height / 2), isBloomed ? 12 : 6);
        }
        sayEl.textContent = isBloomed
          ? "【" + item.label + "の花】" + item.say
          : "【" + item.label + "のつぼみ】まだつぼみさー。咲くのを楽しみに待っててね！（" + item.say + "）";
      }
      li.addEventListener("click", onPick);
      li.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(e); }
      });
      grid.appendChild(li);
    });

    var openBtn = container.querySelector("[data-open-diary]");
    if (openBtn) {
      openBtn.addEventListener("click", function () {
        openDiaryModal();
      });
    }
  }

  /* Build accumulated picture diary pages from Dec 2026 through current bloomed month */
  function buildDiaryPages() {
    var blooms = window.HPSkyClock ? window.HPSkyClock.getBloomCount() : 1;
    var album = window.__ALBUM40 || {};
    var pages = [];

    for (var i = 0; i < blooms; i++) {
      var plan = MONTHS_PLAN[i];
      var mData = album[String(plan.m)] || {};
      // Gather rich entries from garden + sea + info for that month
      var sections = ["garden", "sea", "fukugi"];
      sections.forEach(function (secKey, sIdx) {
        var sec = mData[secKey];
        if (!sec || !sec.items || !sec.items.length) return;
        var word = sec.word || plan.say;
        // Pick 2 best visual items per section so each month has crisp, varied pages
        sec.items.slice(0, sIdx === 0 ? 3 : 1).forEach(function (it) {
          var media = null;
          if (it.t === "photo") {
            media = { type: "photo", src: BASE + it.src, alt: it.alt || "", cap: it.cap || "" };
          } else if (it.t === "video") {
            media = { type: "video", src: BASE + it.src, cap: it.cap || "" };
          } else if (it.t === "oji") {
            media = { type: "art", src: OJI_ART_MAP[it.img] || (BASE + "assets/img/motions/m02_kachashi.webp"), cap: it.cap || "" };
          } else if (it.t === "emo") {
            var em = EMO_MAP[it.k] || EMO_MAP.hibiscus;
            media = { type: "art", src: em[0], cap: it.cap || em[1] };
          }
          if (media) {
            pages.push({
              monthNum: plan.m,
              monthLabel: plan.y + "年 " + plan.label,
              word: word,
              media: media
            });
          }
        });
      });
    }

    // Closing page (matches the beloved original picture diary ending!)
    pages.push({
      monthNum: 0,
      monthLabel: "おわり",
      isClosing: true,
      word: "また、絵日記も更新するさー！ 来月もたのしみにしててね〜",
      media: { type: "art", src: BASE + "assets/img/quiz/oji_q10_cheer.webp", cap: "ちばりよー！沖縄で待ってるさー！" }
    });

    return pages;
  }

  var diaryPages = [];
  var diaryIdx = 0;

  function openDiaryModal() {
    var modal = document.getElementById("diary-modal");
    if (!modal) return;
    if (window.HPAudio) window.HPAudio.playTransSfx("garden");
    diaryPages = buildDiaryPages();
    diaryIdx = 0;
    modal.hidden = false;
    renderDiaryPage(false);
  }

  function closeDiaryModal() {
    var modal = document.getElementById("diary-modal");
    if (!modal || modal.hidden) return;
    modal.querySelectorAll("video").forEach(function (v) { try { v.pause(); } catch (e) {} });
    modal.hidden = true;
  }

  function renderDiaryPage(animateFlip) {
    var modal = document.getElementById("diary-modal");
    if (!modal) return;
    var pg = diaryPages[diaryIdx] || diaryPages[0];
    if (!pg) return;

    var book = document.getElementById("diary-notebook");
    var pillsBox = document.getElementById("diary-month-pills");
    var dateEl = document.getElementById("diary-page-date");
    var countEl = document.getElementById("diary-page-count");
    var mediaEl = document.getElementById("diary-media-frame");
    var wordEl = document.getElementById("diary-caption-word");
    var subEl = document.getElementById("diary-caption-sub");
    var prevBtn = document.getElementById("diary-prev-btn");
    var nextBtn = document.getElementById("diary-next-btn");

    // Month quick pills
    if (pillsBox) {
      pillsBox.innerHTML = "";
      var seenMonths = {};
      diaryPages.forEach(function (p, idx) {
        var key = p.isClosing ? "end" : String(p.monthNum);
        if (seenMonths[key]) return;
        seenMonths[key] = true;
        var b = document.createElement("button");
        b.type = "button";
        b.className = "diary-mpill" + ((pg.isClosing ? key === "end" : pg.monthNum === p.monthNum) ? " is-active" : "");
        b.textContent = p.isClosing ? "おわり" : (p.monthNum + "月");
        b.addEventListener("click", function () {
          diaryIdx = idx;
          renderDiaryPage(true);
        });
        pillsBox.appendChild(b);
      });
    }

    if (animateFlip && book) {
      book.classList.remove("is-flipping");
      void book.offsetWidth;
      book.classList.add("is-flipping");
      if (window.HPAudio) window.HPAudio.playTinySynth("pop");
    }

    if (dateEl) dateEl.textContent = "🌺 " + pg.monthLabel;
    if (countEl) countEl.textContent = (diaryIdx + 1) + " / " + diaryPages.length + " ページ";

    if (mediaEl) {
      mediaEl.innerHTML = "";
      if (pg.media.type === "video") {
        var v = document.createElement("video");
        v.src = pg.media.src;
        v.muted = true;
        v.loop = true;
        v.autoplay = true;
        v.playsInline = true;
        mediaEl.appendChild(v);
        var vp = v.play();
        if (vp && vp.catch) vp.catch(function () {});
      } else {
        var im = document.createElement("img");
        im.className = pg.media.type === "photo" ? "is-photo" : "is-art";
        im.src = pg.media.src;
        im.alt = pg.media.alt || "";
        mediaEl.appendChild(im);
      }
    }

    if (wordEl) wordEl.textContent = pg.word || "";
    if (subEl) subEl.textContent = (pg.media && pg.media.cap) || "";
    if (prevBtn) prevBtn.disabled = diaryIdx <= 0;
    if (nextBtn) nextBtn.disabled = diaryIdx >= diaryPages.length - 1;
  }

  function initDiaryBindings() {
    var modal = document.getElementById("diary-modal");
    if (!modal) return;

    var closeBtn = document.getElementById("diary-close-btn");
    var prevBtn = document.getElementById("diary-prev-btn");
    var nextBtn = document.getElementById("diary-next-btn");
    var book = document.getElementById("diary-notebook");

    if (closeBtn) closeBtn.addEventListener("click", closeDiaryModal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeDiaryModal();
    });

    if (prevBtn) prevBtn.addEventListener("click", function () {
      if (diaryIdx > 0) { diaryIdx--; renderDiaryPage(true); }
    });
    if (nextBtn) nextBtn.addEventListener("click", function () {
      if (diaryIdx < diaryPages.length - 1) { diaryIdx++; renderDiaryPage(true); }
    });

    // Touch swipe left/right on notebook
    if (book) {
      var startX = 0;
      book.addEventListener("touchstart", function (e) {
        if (e.touches && e.touches[0]) startX = e.touches[0].clientX;
      }, { passive: true });
      book.addEventListener("touchend", function (e) {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        var dx = e.changedTouches[0].clientX - startX;
        if (dx < -42 && diaryIdx < diaryPages.length - 1) {
          diaryIdx++;
          renderDiaryPage(true);
        } else if (dx > 42 && diaryIdx > 0) {
          diaryIdx--;
          renderDiaryPage(true);
        }
      }, { passive: true });
    }

    document.addEventListener("keydown", function (e) {
      if (modal.hidden) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeDiaryModal();
      } else if (e.key === "ArrowRight" && diaryIdx < diaryPages.length - 1) {
        diaryIdx++;
        renderDiaryPage(true);
      } else if (e.key === "ArrowLeft" && diaryIdx > 0) {
        diaryIdx--;
        renderDiaryPage(true);
      }
    });
  }

  window.HPGardenDiary = {
    mount: mountGarden,
    openDiary: openDiaryModal,
    closeDiary: closeDiaryModal
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDiaryBindings);
  } else {
    initDiaryBindings();
  }
})();
