/* ============================================================
   app.js — course shell: navigation, rendering, quizzes, progress
   Session content files push into COURSE.sessions.
   ============================================================ */
window.COURSE = { sessions: [] };

(function () {
  "use strict";

  var STORAGE_KEY = "options-cro-course-v1";

  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function saveProgress(p) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) { /* private mode */ }
  }

  var progress = null;

  /* ---------------- Navigation ---------------- */
  function renderNav(activeId) {
    var nav = document.getElementById("session-nav");
    nav.innerHTML = "";

    var home = document.createElement("div");
    home.className = "nav-item home" + (activeId === "home" ? " active" : "");
    home.innerHTML = "<span>⌂&nbsp; Course overview</span>";
    home.addEventListener("click", function () { show("home"); });
    nav.appendChild(home);

    COURSE.sessions.forEach(function (s) {
      var item = document.createElement("div");
      var done = !!progress[s.id];
      item.className = "nav-item" + (activeId === s.id ? " active" : "") + (done ? " done" : "");
      item.innerHTML =
        '<span class="nav-num">' + (done ? "✓" : s.num) + '</span>' +
        '<span class="nav-title-txt">' + s.title +
        '<span class="nav-mins">~' + s.minutes + ' min</span></span>';
      item.addEventListener("click", function () { show(s.id); });
      nav.appendChild(item);
    });

    var doneCount = COURSE.sessions.filter(function (s) { return progress[s.id]; }).length;
    var pctDone = COURSE.sessions.length ? Math.round(100 * doneCount / COURSE.sessions.length) : 0;
    document.getElementById("overall-progress").innerHTML =
      doneCount + " of " + COURSE.sessions.length + " sessions complete" +
      '<div class="progress-bar-outer"><div class="progress-bar-inner" style="width:' + pctDone + '%"></div></div>';
  }

  /* ---------------- Block renderers ---------------- */
  function renderBlocks(main, session) {
    var quizCounter = 0;
    session.blocks.forEach(function (b) {
      if (b.h2) {
        var h = document.createElement("h2");
        h.textContent = b.h2;
        main.appendChild(h);
      } else if (b.h3) {
        var h3 = document.createElement("h3");
        h3.textContent = b.h3;
        main.appendChild(h3);
      } else if (b.html) {
        var d = document.createElement("div");
        d.innerHTML = b.html;
        main.appendChild(d);
      } else if (b.objectives) {
        var o = document.createElement("div");
        o.className = "objectives";
        o.innerHTML = '<div class="obj-title">In this session you will learn to…</div><ul>' +
          b.objectives.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
        main.appendChild(o);
      } else if (b.callout) {
        var c = document.createElement("div");
        c.className = "callout " + b.callout.kind;
        var labels = { cro: "CRO lens", key: "Key idea", example: "Worked example" };
        c.innerHTML = '<div class="callout-label">' + (b.callout.label || labels[b.callout.kind] || "Note") + '</div>' + b.callout.html;
        main.appendChild(c);
      } else if (b.formula) {
        var f = document.createElement("div");
        f.className = "formula";
        f.innerHTML = b.formula;
        main.appendChild(f);
      } else if (b.widget) {
        if (window.WIDGETS && WIDGETS[b.widget]) {
          WIDGETS[b.widget](main, b.config || {});
        }
      } else if (b.quiz) {
        quizCounter++;
        renderQuiz(main, b.quiz, quizCounter);
      } else if (b.takeaways) {
        var t = document.createElement("div");
        t.className = "takeaways";
        t.innerHTML = "<h2>Key takeaways</h2><ul>" +
          b.takeaways.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
        main.appendChild(t);
      }
    });
  }

  /* ---------------- Quiz ---------------- */
  function renderQuiz(main, quiz, n) {
    var q = document.createElement("div");
    q.className = "quiz";
    q.innerHTML =
      '<div class="quiz-header"><span class="quiz-badge">Check yourself · Q' + n + '</span></div>' +
      '<div class="quiz-q">' + quiz.q + '</div>';

    var opts = document.createElement("div");
    opts.className = "quiz-options";
    var explain = document.createElement("div");
    explain.className = "quiz-explain";

    var letters = ["A", "B", "C", "D", "E"];
    var buttons = quiz.options.map(function (optText, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-option";
      btn.innerHTML = "<strong>" + letters[i] + ".</strong> " + optText;
      btn.addEventListener("click", function () {
        buttons.forEach(function (x) { x.disabled = true; });
        buttons[quiz.answer].classList.add("correct");
        var ok = i === quiz.answer;
        if (!ok) btn.classList.add("wrong");
        explain.innerHTML =
          '<div class="verdict ' + (ok ? "ok" : "no") + '">' +
          (ok ? "✓ Correct." : "✗ Not quite — the answer is " + letters[quiz.answer] + ".") + "</div>" + quiz.explain;
        explain.classList.add("show");
      });
      opts.appendChild(btn);
      return btn;
    });

    q.appendChild(opts);
    q.appendChild(explain);
    main.appendChild(q);
  }

  /* ---------------- Session + home views ---------------- */
  function show(id) {
    document.body.classList.remove("nav-open");
    var main = document.getElementById("main");
    main.innerHTML = "";
    window.scrollTo(0, 0);
    renderNav(id);
    if (id === "home") { renderHome(main); return; }

    var idx = COURSE.sessions.findIndex(function (s) { return s.id === id; });
    var session = COURSE.sessions[idx];
    if (!session) { renderHome(main); return; }

    var h1 = document.createElement("h1");
    h1.textContent = "Session " + session.num + " — " + session.title;
    main.appendChild(h1);

    var meta = document.createElement("div");
    meta.className = "session-meta";
    meta.innerHTML = '<span class="pill">~' + session.minutes + ' minutes</span><span class="pill">' + session.tag + "</span>";
    main.appendChild(meta);

    renderBlocks(main, session);

    var footer = document.createElement("div");
    footer.className = "session-footer";

    var doneBtn = document.createElement("button");
    var isDone = !!progress[id];
    doneBtn.className = "btn" + (isDone ? " btn-done" : "");
    doneBtn.textContent = isDone ? "✓ Completed — mark as not done" : "Mark session complete";
    doneBtn.addEventListener("click", function () {
      if (progress[id]) delete progress[id];
      else progress[id] = { completedAt: new Date().toISOString() };
      saveProgress(progress);
      show(id);
    });

    var nextBtn = document.createElement("button");
    nextBtn.className = "btn btn-ghost";
    if (idx < COURSE.sessions.length - 1) {
      nextBtn.textContent = "Next: " + COURSE.sessions[idx + 1].title + " →";
      nextBtn.addEventListener("click", function () { show(COURSE.sessions[idx + 1].id); });
    } else {
      nextBtn.textContent = "Back to course overview";
      nextBtn.addEventListener("click", function () { show("home"); });
    }

    footer.appendChild(doneBtn);
    footer.appendChild(nextBtn);
    main.appendChild(footer);
  }

  function renderHome(main) {
    var hero = document.createElement("div");
    hero.className = "home-hero";
    hero.innerHTML =
      "<h1>Options Derivatives for the Clearing House CRO</h1>" +
      '<p class="lede">Eight interactive micro-learning sessions (~20 minutes each) that build from option payoffs, ' +
      "through the Greeks and portfolio valuation, to the risks that matter when you sit at the top of a CCP's risk function: " +
      "margin model design, wrong-way and concentration risk, default management and the default waterfall. " +
      "Every session mixes short explanations with live, hands-on models and self-check questions.</p>" +
      "<p class='lede'>Work through the sessions in order — each one builds on the last. Your progress is saved in this browser.</p>";
    main.appendChild(hero);

    var cards = document.createElement("div");
    cards.className = "session-cards";
    COURSE.sessions.forEach(function (s) {
      var card = document.createElement("div");
      card.className = "session-card";
      var done = !!progress[s.id];
      card.innerHTML =
        '<div class="sc-status ' + (done ? "done" : "") + '">' + (done ? "✓ Done" : "~" + s.minutes + " min") + "</div>" +
        '<div class="sc-num">Session ' + s.num + " · " + s.tag + "</div>" +
        '<div class="sc-title">' + s.title + "</div>" +
        '<div class="sc-desc">' + s.desc + "</div>";
      card.addEventListener("click", function () { show(s.id); });
      cards.appendChild(card);
    });
    main.appendChild(cards);
  }

  /* ---------------- Boot ---------------- */
  document.addEventListener("DOMContentLoaded", function () {
    progress = loadProgress();
    COURSE.sessions.sort(function (a, b) { return a.num - b.num; });
    var toggle = document.getElementById("nav-toggle");
    var backdrop = document.getElementById("nav-backdrop");
    if (toggle) toggle.addEventListener("click", function () {
      document.body.classList.toggle("nav-open");
    });
    if (backdrop) backdrop.addEventListener("click", function () {
      document.body.classList.remove("nav-open");
    });
    document.getElementById("reset-progress").addEventListener("click", function () {
      if (confirm("Reset all course progress?")) {
        progress = {};
        saveProgress(progress);
        show("home");
      }
    });
    show("home");
  });
})();
