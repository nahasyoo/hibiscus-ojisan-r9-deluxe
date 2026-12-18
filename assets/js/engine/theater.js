/* ==========================================================================
   Video Theater & Interactive 5-Region Okinawa Map Explorer
   Reads directly from window.HP_EPISODES (episodes-data.js)
   ========================================================================== */
(function () {
  "use strict";

  var BASE = window.__HP_BASE || "";

  function getPublishedEpisodes() {
    var data = window.HP_EPISODES || {};
    var list = (data.episodes || []).filter(function (e) { return e && e.published !== false; });
    // Put latest delivery first (e.g. 001, 002...), followed by 000 Origin Special so both stand out!
    var regular = list.filter(function (e) { return e.id !== "000"; }).sort(function (a, b) {
      return String(b.id).localeCompare(String(a.id));
    });
    var special = list.filter(function (e) { return e.id === "000"; });
    return regular.concat(special);
  }

  function buildOkinawaMapSvg() {
    return (
      '<svg class="okinawa-svg-map" viewBox="0 0 280 230" role="img" aria-label="沖縄県5圏域マップ">' +
        '<defs>' +
          '<linearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#0ea5b7" stop-opacity="0.22"/>' +
            '<stop offset="100%" stop-color="#062c49" stop-opacity="0.35"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<rect x="2" y="2" width="276" height="226" rx="14" fill="url(#seaGrad)" stroke="rgba(155,244,255,0.25)" pointer-events="none"/>' +
        /* 北部 (Yanbaru + Motobu + Ie/Iheya/Izena) */
        '<g class="map-region" data-map-region="hokubu" fill="#38bdf8" stroke="#fff" stroke-width="1.4">' +
          '<circle cx="198" cy="58" r="32" fill="transparent" stroke="none"/>' +
          '<path d="M172 86 L184 66 L204 42 L226 22 L236 28 L224 54 L208 76 L192 94 L176 96 Z"/>' +
          '<path d="M164 68 L178 62 L182 74 L167 78 Z"/>' +
          '<circle cx="154" cy="58" r="4.5"/><circle cx="174" cy="34" r="4"/><circle cx="166" cy="44" r="3.5"/>' +
        '</g>' +
        '<text x="208" y="34" fill="#fff" font-size="11" font-weight="800" pointer-events="none">北部</text>' +
        /* 中部 */
        '<g class="map-region" data-map-region="chubu" fill="#34d399" stroke="#fff" stroke-width="1.4">' +
          '<circle cx="172" cy="112" r="22" fill="transparent" stroke="none"/>' +
          '<path d="M150 120 L162 100 L176 95 L191 95 L178 116 L168 130 L153 128 Z"/>' +
        '</g>' +
        '<text x="192" y="114" fill="#fff" font-size="11" font-weight="800" pointer-events="none">中部</text>' +
        /* 南部 (Naha Venue + Kerama/Kume/Daito) */
        '<g class="map-region" data-map-region="nanbu" fill="#fb7185" stroke="#fff" stroke-width="1.4">' +
          '<circle cx="152" cy="146" r="24" fill="transparent" stroke="none"/>' +
          '<path d="M136 148 L151 127 L167 130 L158 152 L144 162 Z"/>' +
          '<circle cx="104" cy="130" r="6"/><circle cx="122" cy="138" r="4"/><circle cx="252" cy="112" r="4.5"/><circle cx="252" cy="126" r="4.5"/>' +
        '</g>' +
        '<text x="168" y="156" fill="#ffe885" font-size="11" font-weight="900" pointer-events="none">南部(那覇★)</text>' +
        /* Inset divider for Miyako & Yaeyama */
        '<line x1="12" y1="154" x2="112" y2="118" stroke="rgba(255,255,255,0.28)" stroke-dasharray="3 3" pointer-events="none"/>' +
        /* 宮古 */
        '<g class="map-region" data-map-region="miyako" fill="#c084fc" stroke="#fff" stroke-width="1.4">' +
          '<circle cx="96" cy="184" r="22" fill="transparent" stroke="none"/>' +
          '<path d="M88 182 L106 172 L114 186 L94 192 Z"/>' +
          '<circle cx="75" cy="189" r="3.8"/>' +
        '</g>' +
        '<text x="84" y="208" fill="#fff" font-size="11" font-weight="800" pointer-events="none">宮古</text>' +
        /* 八重山 */
        '<g class="map-region" data-map-region="yaeyama" fill="#fbbf24" stroke="#fff" stroke-width="1.4">' +
          '<circle cx="42" cy="194" r="26" fill="transparent" stroke="none"/>' +
          '<path d="M44 190 L58 178 L65 190 L52 198 Z"/>' +
          '<path d="M26 196 L38 190 L40 202 L27 204 Z"/>' +
          '<circle cx="14" cy="196" r="3.5"/>' +
        '</g>' +
        '<text x="22" y="218" fill="#fff" font-size="11" font-weight="800" pointer-events="none">八重山</text>' +
      '</svg>'
    );
  }

  function mountTheater(container, initialEpId) {
    if (!container) return null;
    var eps = getPublishedEpisodes();
    if (!eps.length) return null;

    var curEp = eps[0];
    if (initialEpId) {
      var found = eps.filter(function (e) { return String(e.id) === String(initialEpId); })[0];
      if (found) curEp = found;
    }

    container.innerHTML =
      '<p class="sec-kicker">おとどけ ＆ 原点ムービー</p>' +
      '<h2 class="sec-heading">ハイビスカスおじさん 動画シアター</h2>' +
      '<p class="sec-lead">沖縄の女性委員から九州・沖縄の仲間へ届ける毎月の映像と、大分大会で大反響を呼んだ『ハイビスカスおじさん』誕生ムービーをご覧いただけます。</p>' +
      '<div class="ep-selector-grid" data-ep-cards></div>' +
      '<div class="theater-stage" data-theater-stage></div>' +
      '<div class="upcoming-roadmap">' +
        '<img src="' + BASE + 'assets/img/emoji/emo_hibiscus.webp" alt="">' +
        '<div>' +
          '<strong style="color:var(--gold-bright);display:block;font-size:0.92rem;">' + ((window.HP_EPISODES && window.HP_EPISODES.upcomingNote) || "毎月、順次お届けします") + '</strong>' +
          '<span style="font-size:0.82rem;opacity:0.88;">' + ((window.HP_EPISODES && window.HP_EPISODES.closing && window.HP_EPISODES.closing.line) || "11月の沖縄でお会いしましょう！") + '</span>' +
        '</div>' +
      '</div>';

    var cardsBox = container.querySelector("[data-ep-cards]");
    var stageBox = container.querySelector("[data-theater-stage]");
    var activeVideo = null;

    function stopCurrentVideo() {
      if (activeVideo) {
        try { activeVideo.pause(); } catch (e) {}
      }
      if (window.HPAudio) window.HPAudio.setVideoHold(false);
    }

    function renderEpisodeCards() {
      cardsBox.innerHTML = "";
      eps.forEach(function (ep) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ep-pick-card" + (ep.id === curEp.id ? " is-selected" : "");
        var posterSrc = BASE + (ep.poster || "assets/img/ogp.jpg");
        btn.innerHTML =
          '<span class="ep-pick-thumb">' +
            '<img src="' + posterSrc + '" alt="" loading="lazy">' +
            '<span class="ep-pick-play" aria-hidden="true">▶</span>' +
          '</span>' +
          '<span>' +
            (ep.badge ? '<span class="ep-pick-badge">' + ep.badge + '</span>' : '') +
            '<span class="ep-pick-label">' + (ep.label || "") + (ep.month ? "｜" + ep.month : "") + '</span>' +
            '<span class="ep-pick-title">' + (ep.title || "") + '</span>' +
            '<span class="ep-pick-dur">' + (ep.videoDuration || "") + (ep.hasAudio ? "・音声あり" : "") + '</span>' +
          '</span>';
        btn.addEventListener("click", function () {
          if (curEp.id === ep.id) return;
          stopCurrentVideo();
          curEp = ep;
          renderEpisodeCards();
          renderStage(true);
        });
        cardsBox.appendChild(btn);
      });
    }

    function bindBgmDucking(vid, isMutedClip) {
      function checkHold() {
        if (!window.HPAudio) return;
        var audible = !isMutedClip && !vid.paused && !vid.ended && !vid.muted && vid.volume > 0;
        window.HPAudio.setVideoHold(audible);
      }
      ["play", "playing", "volumechange", "pause", "ended"].forEach(function (ev) {
        vid.addEventListener(ev, checkHold);
      });
    }

    function renderStage(autoPlay) {
      var isMutedDistrict = false;
      stageBox.innerHTML =
        '<div class="theater-video-wrap">' +
          '<video class="theater-video" controls playsinline preload="metadata" poster="' + BASE + (curEp.poster || "") + '" src="' + BASE + (curEp.video || curEp.preview || "") + '"></video>' +
        '</div>' +
        '<div class="theater-now-bar">' +
          '<p class="theater-now-title" data-now-playing>再生中：' + (curEp.label || "") + '「' + (curEp.title || "") + '」（' + (curEp.videoDuration || "") + '）</p>' +
        '</div>' +
        '<p class="theater-audio-tip">' + (curEp.storyNote || curEp.lead || "") + '</p>' +
        '<p class="theater-audio-tip" style="opacity:0.72;">※動画を音声つきで再生すると背景のテーマ曲は自動で一時停止し、動画を止めると元に戻ります。</p>' +
        '<div data-extra-controls></div>';

      var vid = stageBox.querySelector("video");
      var nowEl = stageBox.querySelector("[data-now-playing]");
      var extraBox = stageBox.querySelector("[data-extra-controls]");
      activeVideo = vid;

      bindBgmDucking(vid, false);

      // Chapter jump buttons (e.g., for Origin Movie 000)
      if (curEp.chapters && curEp.chapters.length) {
        var chWrap = document.createElement("div");
        chWrap.className = "chapter-chips";
        curEp.chapters.forEach(function (ch) {
          var cb = document.createElement("button");
          cb.type = "button";
          cb.className = "chapter-chip";
          cb.textContent = "▶ " + ch.label;
          cb.addEventListener("click", function () {
            vid.muted = false;
            vid.currentTime = ch.time;
            var p = vid.play();
            if (p && p.catch) p.catch(function () {});
          });
          chWrap.appendChild(cb);
        });
        extraBox.appendChild(chWrap);
      }

      // 5-Region Interactive Okinawa Map & Municipality Explorer (for Episode 001+)
      if (curEp.districts && curEp.districts.length) {
        var regWrap = document.createElement("div");
        regWrap.className = "region-explorer";
        regWrap.innerHTML =
          '<h3 style="margin:0 0 10px;font-size:1.02rem;color:var(--gold-bright);">🗺️ 5つの圏域と41市町村をめぐる（マップ・ボタンで切替）</h3>' +
          '<div class="region-explorer-grid">' +
            '<div data-map-box>' + buildOkinawaMapSvg() + '</div>' +
            '<div>' +
              '<div class="region-btns" data-region-btns></div>' +
              '<p style="margin:4px 0;font-size:0.86rem;font-weight:800;color:var(--gold-warm);" data-region-sub>全41市町村を通しで再生できます（テーマ曲つき）</p>' +
              '<div class="muni-tags" data-muni-tags></div>' +
            '</div>' +
          '</div>' +
          '<p style="margin:12px 0 0;font-size:0.74rem;opacity:0.76;line-height:1.55;">' + (curEp.districtNote || "") + '</p>';
        extraBox.appendChild(regWrap);

        var btnsRow = regWrap.querySelector("[data-region-btns]");
        var subText = regWrap.querySelector("[data-region-sub]");
        var muniBox = regWrap.querySelector("[data-muni-tags]");
        var mapRegions = regWrap.querySelectorAll("[data-map-region]");

        function selectDistrict(dist) {
          btnsRow.querySelectorAll("button").forEach(function (b) {
            b.classList.toggle("is-active", b.getAttribute("data-dist-id") === (dist ? dist.id : "all"));
          });
          mapRegions.forEach(function (g) {
            g.classList.toggle("is-active", !!(dist && g.getAttribute("data-map-region") === dist.id));
          });

          muniBox.innerHTML = "";
          if (!dist) {
            isMutedDistrict = false;
            vid.pause();
            vid.src = BASE + curEp.video;
            vid.muted = false;
            vid.load();
            nowEl.textContent = "再生中：" + curEp.label + " 全編「" + curEp.title + "」（" + (curEp.videoDuration || "") + "）";
            subText.textContent = "沖縄県 全41市町村（11市・11町・19村）の風景とテーマ曲";
            curEp.districts.forEach(function (d) {
              d.munis.forEach(function (m) {
                var sp = document.createElement("span");
                sp.className = "muni-tag" + (m === "那覇市" ? " is-venue-city" : "");
                sp.textContent = m === "那覇市" ? "★那覇市(開催地)" : m;
                muniBox.appendChild(sp);
              });
            });
          } else {
            isMutedDistrict = true;
            if (window.HPAudio) window.HPAudio.setVideoHold(false);
            vid.pause();
            vid.src = BASE + dist.src;
            vid.muted = true;
            vid.load();
            var pr = vid.play();
            if (pr && pr.catch) pr.catch(function () {});
            nowEl.textContent = "圏域プレビュー：" + dist.name + "圏域（" + dist.duration + "・音なし）";
            subText.textContent = dist.name + "：" + (dist.sub || "");
            dist.munis.forEach(function (m) {
              var sp = document.createElement("span");
              sp.className = "muni-tag" + (m === "那覇市" ? " is-venue-city" : "");
              sp.textContent = m === "那覇市" ? "★那覇市(開催地)" : m;
              muniBox.appendChild(sp);
            });
          }
        }

        var allBtn = document.createElement("button");
        allBtn.type = "button";
        allBtn.className = "region-btn is-active";
        allBtn.setAttribute("data-dist-id", "all");
        allBtn.textContent = "🎬 全編（音楽あり）";
        allBtn.addEventListener("click", function () { selectDistrict(null); });
        btnsRow.appendChild(allBtn);

        curEp.districts.forEach(function (d) {
          var rb = document.createElement("button");
          rb.type = "button";
          rb.className = "region-btn";
          rb.setAttribute("data-dist-id", d.id);
          rb.textContent = d.name + "（" + d.munis.length + "）";
          rb.addEventListener("click", function () { selectDistrict(d); });
          btnsRow.appendChild(rb);
        });

        mapRegions.forEach(function (g) {
          g.addEventListener("click", function () {
            var id = g.getAttribute("data-map-region");
            var target = curEp.districts.filter(function (d) { return d.id === id; })[0];
            if (target) selectDistrict(target);
          });
        });

        // Initialize municipality chips list without starting video
        curEp.districts.forEach(function (d) {
          d.munis.forEach(function (m) {
            var sp = document.createElement("span");
            sp.className = "muni-tag" + (m === "那覇市" ? " is-venue-city" : "");
            sp.textContent = m === "那覇市" ? "★那覇市(開催地)" : m;
            muniBox.appendChild(sp);
          });
        });
      }

      if (autoPlay) {
        vid.muted = false;
        var p2 = vid.play();
        if (p2 && p2.catch) p2.catch(function () {});
      }
    }

    renderEpisodeCards();
    renderStage(false);

    return {
      stop: stopCurrentVideo,
      selectEpisode: function (epId, playNow) {
        var match = eps.filter(function (e) { return String(e.id) === String(epId); })[0];
        if (match) {
          stopCurrentVideo();
          curEp = match;
          renderEpisodeCards();
          renderStage(!!playNow);
        }
      }
    };
  }

  window.HPTheater = {
    mount: mountTheater,
    getPublishedEpisodes: getPublishedEpisodes
  };
})();
