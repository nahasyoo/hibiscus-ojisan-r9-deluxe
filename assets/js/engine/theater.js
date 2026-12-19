/* ==========================================================================
   Monthly Delivery Theater ("今月のお届け") & Past Videos Archive Drawer
   Reads directly from window.HP_EPISODES (episodes-data.js)
   ========================================================================== */
(function () {
  "use strict";

  var BASE = window.__HP_BASE || "";

  function getPublishedEpisodes() {
    var data = window.HP_EPISODES || {};
    return (data.episodes || [])
      .filter(function (e) { return e && e.published !== false && e.id !== "000"; })
      .sort(function (a, b) { return String(b.id).localeCompare(String(a.id)); });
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
        '<g class="map-region" data-map-region="hokubu" fill="#38bdf8" stroke="#fff" stroke-width="1.4">' +
          '<circle cx="198" cy="58" r="32" fill="transparent" stroke="none"/>' +
          '<path d="M172 86 L184 66 L204 42 L226 22 L236 28 L224 54 L208 76 L192 94 L176 96 Z"/>' +
          '<path d="M164 68 L178 62 L182 74 L167 78 Z"/>' +
          '<circle cx="154" cy="58" r="4.5"/><circle cx="174" cy="34" r="4"/><circle cx="166" cy="44" r="3.5"/>' +
        '</g>' +
        '<text x="208" y="34" fill="#fff" font-size="11" font-weight="800" pointer-events="none">北部</text>' +
        '<g class="map-region" data-map-region="chubu" fill="#34d399" stroke="#fff" stroke-width="1.4">' +
          '<circle cx="172" cy="112" r="22" fill="transparent" stroke="none"/>' +
          '<path d="M150 120 L162 100 L176 95 L191 95 L178 116 L168 130 L153 128 Z"/>' +
        '</g>' +
        '<text x="192" y="114" fill="#fff" font-size="11" font-weight="800" pointer-events="none">中部</text>' +
        '<g class="map-region" data-map-region="nanbu" fill="#fb7185" stroke="#fff" stroke-width="1.4">' +
          '<circle cx="152" cy="146" r="24" fill="transparent" stroke="none"/>' +
          '<path d="M136 148 L151 127 L167 130 L158 152 L144 162 Z"/>' +
          '<circle cx="104" cy="130" r="6"/><circle cx="122" cy="138" r="4"/><circle cx="252" cy="112" r="4.5"/><circle cx="252" cy="126" r="4.5"/>' +
        '</g>' +
        '<text x="168" y="156" fill="#ffe885" font-size="11" font-weight="900" pointer-events="none">南部(那覇★)</text>' +
        '<line x1="12" y1="154" x2="112" y2="118" stroke="rgba(255,255,255,0.28)" stroke-dasharray="3 3" pointer-events="none"/>' +
        '<g class="map-region" data-map-region="miyako" fill="#c084fc" stroke="#fff" stroke-width="1.4">' +
          '<circle cx="96" cy="184" r="22" fill="transparent" stroke="none"/>' +
          '<path d="M88 182 L106 172 L114 186 L94 192 Z"/>' +
          '<circle cx="75" cy="189" r="3.8"/>' +
        '</g>' +
        '<text x="84" y="208" fill="#fff" font-size="11" font-weight="800" pointer-events="none">宮古</text>' +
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
      '<div class="theater-head-bar">' +
        '<div>' +
          '<p class="sec-kicker" style="margin-bottom:2px;">毎月お届け 沖縄からの映像便り</p>' +
          '<h2 class="sec-heading" style="margin:0;">今月のお届け</h2>' +
        '</div>' +
        '<button type="button" class="past-videos-btn" data-toggle-archive aria-expanded="false">' +
          '<span>📂 過去の動画一覧</span>' +
          '<span class="past-count-badge">' + eps.length + '</span>' +
        '</button>' +
      '</div>' +
      '<div class="past-archive-drawer" data-archive-drawer hidden>' +
        '<div class="past-archive-head">' +
          '<strong>📂 お届け動画バックナンバー（全' + eps.length + '回）</strong>' +
          '<button type="button" class="icon-close-btn is-sm" data-close-archive aria-label="一覧を閉じる">×</button>' +
        '</div>' +
        '<div class="ep-selector-grid" data-ep-cards></div>' +
        '<p class="past-archive-note">🌺 毎月新しい動画が公開されると、過去の配信分もすべてこの一覧からいつでも見返せます。</p>' +
      '</div>' +
      '<div class="theater-stage" data-theater-stage></div>' +
      '<div class="upcoming-roadmap">' +
        '<img src="' + BASE + 'assets/img/emoji/emo_hibiscus.webp" alt="">' +
        '<div>' +
          '<strong style="color:var(--gold-bright);display:block;font-size:0.9rem;">' + ((window.HP_EPISODES && window.HP_EPISODES.upcomingNote) || "毎月、順次お届けします") + '</strong>' +
          '<span style="font-size:0.8rem;opacity:0.88;">' + ((window.HP_EPISODES && window.HP_EPISODES.closing && window.HP_EPISODES.closing.line) || "11月の沖縄でお会いしましょう！") + '</span>' +
        '</div>' +
      '</div>';

    var toggleArchiveBtn = container.querySelector("[data-toggle-archive]");
    var closeArchiveBtn = container.querySelector("[data-close-archive]");
    var archiveDrawer = container.querySelector("[data-archive-drawer]");
    var cardsBox = container.querySelector("[data-ep-cards]");
    var stageBox = container.querySelector("[data-theater-stage]");
    var activeVideo = null;

    function setArchiveOpen(open) {
      if (!archiveDrawer || !toggleArchiveBtn) return;
      archiveDrawer.hidden = !open;
      toggleArchiveBtn.setAttribute("aria-expanded", open ? "true" : "false");
      toggleArchiveBtn.classList.toggle("is-open", open);
      if (open && window.HPAudio) window.HPAudio.playTinySynth("pop");
    }

    if (toggleArchiveBtn) {
      toggleArchiveBtn.addEventListener("click", function () {
        setArchiveOpen(archiveDrawer.hidden);
      });
    }
    if (closeArchiveBtn) {
      closeArchiveBtn.addEventListener("click", function () {
        setArchiveOpen(false);
      });
    }

    function stopCurrentVideo() {
      if (activeVideo) {
        try { activeVideo.pause(); } catch (e) {}
      }
      if (window.HPAudio) window.HPAudio.setVideoHold(false);
    }

    function renderEpisodeCards() {
      cardsBox.innerHTML = "";
      eps.forEach(function (ep, idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ep-pick-card" + (ep.id === curEp.id ? " is-selected" : "");
        var posterSrc = BASE + (ep.poster || "assets/img/ogp.jpg");
        var statusTag = idx === 0 ? '<span class="ep-pick-badge">最新号</span>' : '<span class="ep-pick-badge is-past">過去回</span>';
        btn.innerHTML =
          '<span class="ep-pick-thumb">' +
            '<img src="' + posterSrc + '" alt="" loading="lazy">' +
            '<span class="ep-pick-play" aria-hidden="true">▶</span>' +
          '</span>' +
          '<span>' +
            statusTag +
            '<span class="ep-pick-label">' + (ep.label || "") + (ep.month ? "｜" + ep.month : "") + '</span>' +
            '<span class="ep-pick-title">' + (ep.title || "") + '</span>' +
            '<span class="ep-pick-dur">' + (ep.videoDuration || "") + (ep.hasAudio ? "・音声あり" : "") + '</span>' +
          '</span>';
        btn.addEventListener("click", function () {
          setArchiveOpen(false);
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
      var isLatest = (curEp.id === eps[0].id);
      stageBox.innerHTML =
        '<div class="theater-ep-header">' +
          '<span class="ep-pick-badge">' + (isLatest ? "今月のお届け" : "バックナンバー") + '</span>' +
          '<strong class="theater-ep-main-title">' + (curEp.label || "") + (curEp.month ? "（" + curEp.month + "）" : "") + '「' + (curEp.title || "") + '」</strong>' +
        '</div>' +
        '<div class="theater-video-wrap">' +
          '<video class="theater-video" controls playsinline preload="metadata" poster="' + BASE + (curEp.poster || "") + '" src="' + BASE + (curEp.video || curEp.preview || "") + '"></video>' +
        '</div>' +
        '<div class="theater-now-bar">' +
          '<p class="theater-now-title" data-now-playing>再生中：' + (curEp.label || "") + '「' + (curEp.title || "") + '」（' + (curEp.videoDuration || "") + '）</p>' +
          (eps.length > 1 && !isLatest ? '<button type="button" class="action-btn action-btn-outline" style="min-height:32px;padding:4px 12px;font-size:0.76rem;" data-back-latest>最新回へ戻る</button>' : '') +
        '</div>' +
        '<p class="theater-audio-tip">' + (curEp.lead || "") + '（※音声つき再生中は背景のテーマ曲が自動で一時停止します）</p>' +
        '<div data-extra-controls></div>';

      var vid = stageBox.querySelector("video");
      var nowEl = stageBox.querySelector("[data-now-playing]");
      var extraBox = stageBox.querySelector("[data-extra-controls]");
      var backLatestBtn = stageBox.querySelector("[data-back-latest]");
      activeVideo = vid;

      if (backLatestBtn) {
        backLatestBtn.addEventListener("click", function () {
          stopCurrentVideo();
          curEp = eps[0];
          renderEpisodeCards();
          renderStage(false);
        });
      }

      bindBgmDucking(vid, false);

      if (curEp.districts && curEp.districts.length) {
        var regWrap = document.createElement("div");
        regWrap.className = "region-explorer";
        regWrap.innerHTML =
          '<h3 style="margin:0 0 10px;font-size:0.98rem;color:var(--gold-bright);">🗺️ 5つの圏域と41市町村をめぐる（マップ・ボタンで切替）</h3>' +
          '<div class="region-explorer-grid">' +
            '<div data-map-box>' + buildOkinawaMapSvg() + '</div>' +
            '<div>' +
              '<div class="region-btns" data-region-btns></div>' +
              '<p style="margin:4px 0;font-size:0.84rem;font-weight:800;color:var(--gold-warm);" data-region-sub>全41市町村を通しで再生できます（テーマ曲つき）</p>' +
              '<div class="muni-tags" data-muni-tags></div>' +
            '</div>' +
          '</div>' +
          '<p style="margin:10px 0 0;font-size:0.73rem;opacity:0.76;line-height:1.5;">' + (curEp.districtNote || "") + '</p>';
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
