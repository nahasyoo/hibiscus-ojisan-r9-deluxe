/* ==========================================================================
   Ojisan's Okinawa Quiz Engine ("おじさんの沖縄クイズ")
   - Mobile First-View Optimized: Question, 4 Choices, Explanation & "次の問題へ ▶"
     all fit comfortably without scrolling off-screen!
   ========================================================================== */
(function () {
  "use strict";

  var BASE = window.__HP_BASE || "";
  var SEEN_KEY = "hp-quiz-seen";
  var STAT_KEY = "hp-quiz-stat";

  var MILESTONES = {
    50:  "50問突破！ おじさん、うれしくて三線ひきたくなったさー🎸",
    100: "100問突破！ もう立派な沖縄はかせさー。研修会で自慢してね〜🌺",
    150: "150問達成！ ここまで遊んでくれて、にふぇーでーびる！"
  };

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function poseSrc(scene) {
    var map = window.QZ_IMG || {};
    var fallbacks = {
      think: "ask", explain: "ask", shy: "ng", surprise: "ok",
      clap: "ok", perfect: "clap", cheer: "ok", sad: "ng", dance: "ok"
    };
    var cur = scene, guard = 0;
    while (cur && (!map[cur] || !map[cur].length) && guard++ < 6) {
      cur = fallbacks[cur];
    }
    var list = (map[cur] && map[cur].length) ? map[cur] : ["assets/img/quiz/oji_q01_ask.webp"];
    return BASE + pick(list);
  }

  function getSeen() {
    try { return JSON.parse(localStorage.getItem(SEEN_KEY) || "[]"); } catch (e) { return []; }
  }

  function rememberIds(ids, totalLen) {
    var seen = getSeen();
    ids.forEach(function (id) { if (seen.indexOf(id) < 0) seen.push(id); });
    if (seen.length >= totalLen) seen = ids.slice();
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(seen)); } catch (e) {}
  }

  function getStat() {
    try { return JSON.parse(localStorage.getItem(STAT_KEY) || "{}") || {}; } catch (e) { return {}; }
  }

  function saveStat(st) {
    try { localStorage.setItem(STAT_KEY, JSON.stringify(st)); } catch (e) {}
  }

  function drawFiveQuestions(Q) {
    var N = Q.per_play || 5;
    var all = Q.questions || [];
    var seen = getSeen();

    function clashes(a, b) {
      return (a.exclude_with || []).indexOf(b.id) >= 0 || (b.exclude_with || []).indexOf(a.id) >= 0;
    }

    function selectFrom(pool) {
      var out = [], used = {}, genres = {};
      var shuffled = pool.slice().sort(function () { return Math.random() - 0.5; });
      shuffled.forEach(function (q) {
        if (out.length < N && !used[q.id] && !genres[q.genre] && !out.some(function (o) { return clashes(o, q); })) {
          out.push(q); used[q.id] = 1; genres[q.genre] = 1;
        }
      });
      shuffled.forEach(function (q) {
        if (out.length < N && !used[q.id] && !out.some(function (o) { return clashes(o, q); })) {
          out.push(q); used[q.id] = 1;
        }
      });
      return out;
    }

    var unseen = all.filter(function (q) { return seen.indexOf(q.id) < 0; });
    var chosen = selectFrom(unseen);
    if (chosen.length < N) {
      var rest = selectFrom(all.filter(function (q) {
        return chosen.indexOf(q) < 0 && !chosen.some(function (o) { return clashes(o, q); });
      }));
      chosen = chosen.concat(rest).slice(0, N);
    }
    return chosen;
  }

  function mountQuiz(container, opts) {
    var Q = window.__QUIZ;
    if (!container || !Q) return null;
    var isModalInstance = !(opts && opts.passive);
    var N = Q.per_play || 5;

    container.innerHTML =
      '<div class="quiz-compact-header">' +
        '<h2 class="sec-heading quiz-compact-title">' + (Q.title || "おじさんの沖縄クイズ") + '</h2>' +
        '<span class="quiz-medal-pill" data-quiz-medal>🏅 通算 0 問正解</span>' +
      '</div>' +
      '<div class="quiz-progress-bar">' +
        '<ol class="quiz-buds" data-quiz-buds aria-label="クイズの進み具合"></ol>' +
        '<span class="quiz-rule-note">4択・全5問</span>' +
      '</div>' +
      '<div class="quiz-stage">' +
        '<img class="quiz-oji-img" data-quiz-oji src="' + poseSrc("ask") + '" alt="クイズを出すハイビスカスおじさん">' +
        '<div class="quiz-bubble" data-quiz-bubble aria-live="polite">' +
          '<div class="quiz-q-meta">' +
            '<span class="quiz-q-no" data-quiz-no>第1問</span>' +
            '<span class="quiz-q-genre" data-quiz-genre></span>' +
          '</div>' +
          '<p class="quiz-q-text" data-quiz-text></p>' +
          /* Put Next button directly inside the explanation bubble AND keep sticky bar below so nobody can EVER miss it! */
          '<div class="quiz-inline-next" data-quiz-inline-next hidden>' +
            '<button type="button" class="quiz-next-btn is-inline" data-quiz-next-top>次の問題へ ▶</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="quiz-choices" data-quiz-choices role="group" aria-label="4択の選択肢"></div>' +
      '<div class="quiz-next-wrap" data-quiz-next-wrap hidden>' +
        '<button type="button" class="quiz-next-btn" data-quiz-next>次の問題へ ▶</button>' +
      '</div>' +
      '<div class="quiz-result-box" data-quiz-result hidden></div>';

    var medalEl = container.querySelector("[data-quiz-medal]");
    var budsBox = container.querySelector("[data-quiz-buds]");
    var ojiImg = container.querySelector("[data-quiz-oji]");
    var bubbleEl = container.querySelector("[data-quiz-bubble]");
    var noEl = container.querySelector("[data-quiz-no]");
    var genreEl = container.querySelector("[data-quiz-genre]");
    var textEl = container.querySelector("[data-quiz-text]");
    var choicesBox = container.querySelector("[data-quiz-choices]");
    var inlineNextWrap = container.querySelector("[data-quiz-inline-next]");
    var inlineNextBtn = container.querySelector("[data-quiz-next-top]");
    var nextWrap = container.querySelector("[data-quiz-next-wrap]");
    var nextBtn = container.querySelector("[data-quiz-next]");
    var resultBox = container.querySelector("[data-quiz-result]");

    var buds = [];
    for (var i = 0; i < N; i++) {
      var li = document.createElement("li");
      li.className = "quiz-bud";
      li.textContent = String(i + 1);
      budsBox.appendChild(li);
      buds.push(li);
    }

    var questions = [];
    var curIdx = 0;
    var score = 0;
    var streak = 0;
    var answered = false;
    var explainTimer = null;

    function updateMedal() {
      var st = getStat();
      medalEl.textContent = "🏅 通算 " + (st.ok || 0) + " 問正解";
    }

    function setPose(scene) {
      ojiImg.src = poseSrc(scene);
      ojiImg.classList.remove("is-bounce");
      void ojiImg.offsetWidth;
      ojiImg.classList.add("is-bounce");
    }

    function renderQuestion(isContinuation) {
      answered = false;
      clearTimeout(explainTimer);
      var q = questions[curIdx];
      if (!q) return;

      var scroller = container.closest && container.closest(".pane-scroll");
      if (scroller) scroller.scrollTop = 0;

      updateMedal();
      buds.forEach(function (b, idx) { b.classList.toggle("is-now", idx === curIdx); });
      setPose(curIdx === 0 && isContinuation ? "cheer" : (curIdx % 2 === 1 ? "think" : "ask"));

      if (isModalInstance && window.HPAudio) {
        window.HPAudio.setQuizMode("play");
        window.HPAudio.playQuizSfx(curIdx === 0 && isContinuation ? "cont" : "don");
      }

      var furi = (Q.furi && Q.furi[String(curIdx + 1)]) ? pick(Q.furi[String(curIdx + 1)]) : "";
      noEl.textContent = "第" + (curIdx + 1) + "問";
      genreEl.textContent = (q.genre || "") + (q.level ? "（" + q.level + "）" : "") + (furi ? "｜" + furi : "");
      bubbleEl.classList.remove("is-ok", "is-ng");
      if (window.HPOjisan) window.HPOjisan.formatJapaneseChunks(textEl, q.q);
      else textEl.textContent = q.q;

      choicesBox.innerHTML = "";
      choicesBox.hidden = false;
      if (inlineNextWrap) inlineNextWrap.hidden = true;
      nextWrap.hidden = true;
      resultBox.hidden = true;

      q.choices.forEach(function (choiceText, idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quiz-choice-btn";
        btn.innerHTML =
          '<span class="quiz-choice-key">' + "ABCD"[idx] + '</span>' +
          '<span class="quiz-choice-label"></span>';
        btn.querySelector(".quiz-choice-label").textContent = choiceText;
        btn.addEventListener("click", function () { handleAnswer(idx, btn); });
        choicesBox.appendChild(btn);
      });
    }

    function handleAnswer(choiceIdx, clickedBtn) {
      if (answered) return;
      answered = true;
      var q = questions[curIdx];
      var isCorrect = choiceIdx === q.answer;

      if (isCorrect) { score++; streak++; } else { streak = 0; }

      var st = getStat();
      var prevTotal = st.a || 0;
      st.a = prevTotal + 1;
      if (isCorrect) st.ok = (st.ok || 0) + 1;
      saveStat(st);
      updateMedal();

      if (window.HPAudio) {
        window.HPAudio.playQuizSfx("tap");
        setTimeout(function () { window.HPAudio.playQuizSfx(isCorrect ? "ok" : "ng"); }, 100);
      }

      Array.prototype.forEach.call(choicesBox.children, function (btn, idx) {
        btn.disabled = true;
        if (idx === q.answer) btn.classList.add("is-right");
        else if (idx === choiceIdx) btn.classList.add("is-wrong");
        else btn.classList.add("is-dim");
      });

      buds[curIdx].classList.remove("is-now");
      buds[curIdx].classList.add(isCorrect ? "is-ok" : "is-ng");
      buds[curIdx].textContent = isCorrect ? "🌺" : "・";

      setPose(isCorrect ? ((q.level === "むずかしい" || streak >= 3) ? "surprise" : "ok") : "ng");
      explainTimer = setTimeout(function () {
        if (answered && resultBox.hidden) {
          setPose("explain");
          if (window.HPAudio) window.HPAudio.playQuizSfx("explain");
        }
      }, 1500);

      bubbleEl.classList.add(isCorrect ? "is-ok" : "is-ng");
      noEl.textContent = isCorrect ? pick(Q.call_ok || ["せいかい！"]) : pick(Q.call_ng || ["おしい！"]);
      genreEl.textContent = "おじさんの解説";
      var expText = isCorrect ? q.explain_ok : q.explain_ng;
      if (window.HPOjisan) window.HPOjisan.formatJapaneseChunks(textEl, expText);
      else textEl.textContent = expText;

      if (isCorrect && window.HPOjisan) {
        var r = clickedBtn.getBoundingClientRect();
        window.HPOjisan.burstPetalsAt(r.left + r.width / 2, r.top + r.height / 2, 16);
      }

      var labelStr = curIdx < N - 1 ? "次の問題へ ▶" : "結果発表を見る ▶";
      nextBtn.textContent = labelStr;
      if (inlineNextBtn) inlineNextBtn.textContent = labelStr;
      if (inlineNextWrap) inlineNextWrap.hidden = false;
      nextWrap.hidden = false;
    }

    function showResult() {
      clearTimeout(explainTimer);
      rememberIds(questions.map(function (q) { return q.id; }), (Q.questions || []).length);
      choicesBox.hidden = true;
      if (inlineNextWrap) inlineNextWrap.hidden = true;
      nextWrap.hidden = true;

      var scroller = container.closest && container.closest(".pane-scroll");
      if (scroller) scroller.scrollTop = 0;

      var isPerfect = score === N;
      if (isModalInstance && window.HPAudio) {
        window.HPAudio.setQuizMode("result");
        window.HPAudio.playQuizSfx("drumroll");
        setTimeout(function () {
          window.HPAudio.playQuizSfx(isPerfect ? "perfect" : (score === 0 ? "sad" : (score <= 2 ? "fan1" : "fan3")));
          if (score > 0) setTimeout(function () { window.HPAudio.playQuizSfx("shine"); }, 450);
        }, 1200);
      }

      setPose(isPerfect ? "perfect" : (score === 0 ? "sad" : (score <= 2 ? "shy" : "clap")));
      if (isPerfect) {
        explainTimer = setTimeout(function () { if (!resultBox.hidden) setPose("dance"); }, 2600);
      }

      bubbleEl.classList.remove("is-ok", "is-ng");
      noEl.textContent = isPerfect ? "パーフェクト！" : "けっか発表〜！";
      genreEl.textContent = N + "問中 " + score + "問正解";
      var resComment = pick((Q.result && Q.result[String(score)]) || ["またおじさんと遊ぼうね〜！"]);
      var st = getStat();
      if (MILESTONES[st.a]) resComment += " " + MILESTONES[st.a];
      if (window.HPOjisan) window.HPOjisan.formatJapaneseChunks(textEl, resComment);
      else textEl.textContent = resComment;

      var flowersHtml = "";
      for (var f = 0; f < N; f++) {
        flowersHtml += '<span>' + (f < score ? "🌺" : "🌱") + '</span>';
      }

      var shareUrl = location.href.split("?")[0].split("#")[0];
      var lineText = encodeURIComponent("ハイビスカスおじさんの沖縄クイズで【" + N + "問中 " + score + "問正解】したよ🌺 かき回せ、悩みなんて。｜令和9年度 九州・沖縄ブロック農業委員会女性委員研修会\n" + shareUrl);

      resultBox.hidden = false;
      resultBox.innerHTML =
        '<p class="quiz-score-big">' + N + '問中<b>' + score + '</b>問 正解！</p>' +
        '<div class="quiz-flower-row" aria-hidden="true">' + flowersHtml + '</div>' +
        (isPerfect ? '<p style="margin:0 0 12px;color:var(--gold-bright);font-weight:900;">🌺 満点のハイビスカスをプレゼントさー！ 🌺</p>' : '') +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;">' +
          '<button type="button" class="action-btn action-btn-gold" data-quiz-again>つづけて5問あそぶ ▶</button>' +
          '<a class="line-share-btn" href="https://line.me/R/share?text=' + lineText + '" target="_blank" rel="noopener"><span class="line-badge">LINE</span>結果をシェア</a>' +
        '</div>';

      if (isPerfect && window.HPOjisan) {
        var rr = resultBox.getBoundingClientRect();
        window.HPOjisan.burstPetalsAt(rr.left + rr.width / 2, rr.top + 40, 26);
      }

      var againBtn = resultBox.querySelector("[data-quiz-again]");
      if (againBtn) {
        againBtn.addEventListener("click", function () {
          startRound(true);
        });
      }
    }

    function advanceNext() {
      curIdx++;
      if (curIdx < N) renderQuestion(false);
      else showResult();
    }

    nextBtn.addEventListener("click", advanceNext);
    if (inlineNextBtn) inlineNextBtn.addEventListener("click", advanceNext);

    function startRound(isContinuation) {
      questions = drawFiveQuestions(Q);
      curIdx = 0;
      score = 0;
      streak = 0;
      buds.forEach(function (b, idx) {
        b.className = "quiz-bud";
        b.textContent = String(idx + 1);
      });
      renderQuestion(!!isContinuation);
    }

    startRound(false);

    return {
      restart: function () { startRound(false); }
    };
  }

  window.HPQuiz = {
    mount: mountQuiz
  };
})();
