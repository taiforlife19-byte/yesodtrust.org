/*
  "Scam or Safe?" game logic.
  Everything runs in the visitor's browser. Nothing is stored or sent anywhere.
  Scenario text lives in js/scenarios.js.
*/
(function () {
  "use strict";

  var scenarios = window.YESOD_SCENARIOS || [];
  var total = scenarios.length;
  var index = 0;
  var score = 0;
  var results = []; // true/false per answered example, kept in memory only

  function $(id) {
    return document.getElementById(id);
  }

  var startPanel = $("game-start");
  var playPanel = $("game-play");
  var resultsPanel = $("game-results");

  var progressText = $("progress-text");
  var scoreText = $("score-text");
  var progressSteps = $("progress-steps");
  var channelIcon = $("scenario-channel-icon");
  var messageBox = $("scenario-message-box");
  var stampEl = $("scenario-stamp");
  var notesEl = $("sign-notes");
  var notesWrap = $("sign-notes-wrap");

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Put the message text in, wrapping each "mark" phrase so it can be
  // highlighted after the visitor answers.
  function renderMessage(el, text, marks) {
    el.innerHTML = "";
    var found = [];
    (marks || []).forEach(function (m, i) {
      var at = text.indexOf(m.text);
      if (at > -1) found.push({ at: at, end: at + m.text.length, n: i + 1 });
    });
    found.sort(function (a, b) { return a.at - b.at; });
    var pos = 0;
    found.forEach(function (f) {
      if (f.at < pos) return; // overlapping phrase: skip
      el.appendChild(document.createTextNode(text.slice(pos, f.at)));
      var span = document.createElement("span");
      span.className = "sign";
      span.setAttribute("data-n", String(f.n));
      span.style.setProperty("--i", String(f.n - 1));
      span.textContent = text.slice(f.at, f.end);
      el.appendChild(span);
      pos = f.end;
    });
    el.appendChild(document.createTextNode(text.slice(pos)));
  }

  // Restart the gentle "message arrives" animation
  function arrive(box) {
    box.classList.remove("arrive");
    void box.offsetWidth;
    box.classList.add("arrive");
  }

  // Simple line icons for each way a message can arrive
  var ICON_PATHS = {
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    voice: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3"/>',
    popup: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>'
  };

  function kindOf(channel) {
    var c = (channel || "").toLowerCase();
    if (c.indexOf("email") > -1) return "email";
    if (c.indexOf("pop-up") > -1) return "popup";
    if (c.indexOf("video") > -1) return "video";
    if (c.indexOf("phone") > -1 || c.indexOf("voicemail") > -1) return "voice";
    return "chat";
  }

  var channelEl = $("scenario-channel");
  var titleEl = $("scenario-title");
  var setupEl = $("scenario-setup");
  var fromEl = $("scenario-from");
  var bodyEl = $("scenario-message");

  var btnScam = $("choice-scam");
  var btnSafe = $("choice-safe");

  var feedback = $("feedback");
  var feedbackTitle = $("feedback-title");
  var feedbackIcon = $("feedback-icon");
  var feedbackHeading = $("feedback-heading-text");
  var verdictEl = $("feedback-verdict");
  var explanationEl = $("feedback-explanation");
  var signsHeading = $("signs-heading");
  var signsList = $("signs-list");
  var tipEl = $("feedback-tip");
  var nextBtn = $("next-btn");

  function show(el) { el.hidden = false; }
  function hide(el) { el.hidden = true; }

  function setText(el, text) {
    el.textContent = text || "";
    el.hidden = !text;
  }

  function updateProgress(answeredCount) {
    progressText.textContent = "Example " + (index + 1) + " of " + total;
    scoreText.textContent = "Correct so far: " + score;
    var steps = progressSteps.children;
    for (var i = 0; i < steps.length; i++) {
      if (i < answeredCount) {
        steps[i].className = "done " + (results[i] ? "ok" : "miss");
      } else {
        steps[i].className = i === index ? "current" : "";
      }
    }
  }

  function renderScenario() {
    var s = scenarios[index];

    setText(channelEl, s.channel);
    var kind = kindOf(s.channel);
    channelIcon.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      ICON_PATHS[kind] + "</svg>";
    messageBox.setAttribute("data-kind", kind === "video" ? "voice" : kind);
    titleEl.textContent = s.title;
    setupEl.innerHTML = "";
    if (s.setup) {
      var label = document.createElement("span");
      label.className = "setup-label";
      label.textContent = "The situation: ";
      setupEl.appendChild(label);
      setupEl.appendChild(document.createTextNode(s.setup));
    }
    setupEl.hidden = !s.setup;
    setText(fromEl, s.from);
    renderMessage(bodyEl, s.message, s.marks);
    messageBox.classList.remove("show-signs", "is-scam", "is-safe");
    stampEl.textContent = "";
    notesEl.innerHTML = "";
    notesWrap.classList.remove("is-open");
    arrive(messageBox);

    [btnScam, btnSafe].forEach(function (b) {
      b.disabled = false;
      b.setAttribute("aria-pressed", "false");
      b.className = "btn choice";
      b.textContent = b === btnScam ? "Scam" : "Safe";
    });

    hide(feedback);
    feedback.className = "feedback";
    updateProgress(index);
  }

  function answer(choice) {
    var s = scenarios[index];
    var correct = choice === s.answer;
    if (correct) score += 1;
    results[index] = correct;

    var picked = choice === "scam" ? btnScam : btnSafe;
    var rightBtn = s.answer === "scam" ? btnScam : btnSafe;
    picked.setAttribute("aria-pressed", "true");
    btnScam.disabled = true;
    btnSafe.disabled = true;
    // Show the right answer clearly, and mark a wrong pick, with words as well as color
    rightBtn.classList.add("is-answer");
    rightBtn.textContent = "✓ " + rightBtn.textContent + " (right answer)";
    if (!correct) {
      picked.classList.add("is-wrong-pick");
      picked.textContent = "✗ " + picked.textContent + " (your answer)";
    }

    feedback.className = "feedback " + (correct ? "is-correct" : "is-incorrect");
    feedbackIcon.textContent = correct ? "✓" : "✗";
    feedbackHeading.textContent = correct ? "Correct" : "Not quite";
    verdictEl.textContent =
      s.answer === "scam" ? "This was a SCAM." : "This one was SAFE.";
    explanationEl.textContent = s.explanation;

    signsHeading.textContent =
      s.answer === "scam" ? "Warning signs" : "Why it looks safe";
    signsList.innerHTML = "";
    s.signs.forEach(function (sign) {
      var li = document.createElement("li");
      li.textContent = sign;
      signsList.appendChild(li);
    });

    tipEl.textContent = s.tip;

    // Stamp the message and highlight the signs right in the text
    stampEl.textContent = s.answer === "scam" ? "Scam" : "Safe";
    messageBox.classList.add("show-signs", s.answer === "scam" ? "is-scam" : "is-safe");
    notesEl.className = "sign-notes " + (s.answer === "scam" ? "is-scam" : "is-safe");
    (s.marks || []).forEach(function (m, i) {
      var li = document.createElement("li");
      li.style.setProperty("--i", String(i));
      var q = document.createElement("span");
      q.className = "sign-quote";
      q.textContent = "“" + m.text + "”:";
      li.appendChild(q);
      li.appendChild(document.createTextNode(" " + m.note));
      notesEl.appendChild(li);
    });
    if (s.marks && s.marks.length) notesWrap.classList.add("is-open");

    var isLast = index === total - 1;
    nextBtn.textContent = isLast ? "See your results" : "Next example";

    updateProgress(index + 1);
    show(feedback);
    feedbackTitle.focus({ preventScroll: true });
    scrollToEl(messageBox);
  }

  function scrollToEl(el) {
    var top = el.getBoundingClientRect().top + window.pageYOffset - 80;
    window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" });
  }

  // Draw the score ring and count up to the score
  function drawScore() {
    var ring = $("ring-fill");
    var num = $("results-num");
    var pct = total ? (score / total) * 100 : 0;
    ring.style.setProperty("--pct", "0");
    if (reduceMotion) {
      ring.style.setProperty("--pct", String(pct));
      num.textContent = String(score);
      return;
    }
    num.textContent = "0";
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { ring.style.setProperty("--pct", String(pct)); });
    });
    var startT = null, dur = 900;
    function step(t) {
      if (startT === null) startT = t;
      var k = Math.min(1, (t - startT) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      num.textContent = String(Math.round(eased * score));
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function renderReview() {
    var list = $("review-list");
    list.innerHTML = "";
    var missed = 0;
    scenarios.forEach(function (s, i) {
      if (results[i]) return;
      missed += 1;
      var li = document.createElement("li");
      var t = document.createElement("span");
      t.className = "review-title";
      t.textContent = s.title;
      var a = document.createElement("span");
      a.textContent = s.answer === "scam" ? "This was a scam." : "This one was safe.";
      var d = document.createElement("details");
      var sum = document.createElement("summary");
      sum.textContent = "Why";
      var p = document.createElement("p");
      p.textContent = s.explanation;
      var tip = document.createElement("p");
      tip.textContent = "Tip: " + s.tip;
      d.appendChild(sum);
      d.appendChild(p);
      d.appendChild(tip);
      li.appendChild(t);
      li.appendChild(a);
      li.appendChild(d);
      list.appendChild(li);
    });
    $("results-review").hidden = missed === 0;
  }

  function showResults() {
    hide(playPanel);
    $("results-score").textContent = score + " of " + total + " correct";
    $("results-num").textContent = String(score);
    resultsPanel.classList.toggle("is-perfect", score === total);
    $("results-of").textContent = "of " + total + " correct";

    var msg;
    if (score === total) {
      msg = "Excellent work. You spotted every one. Keep using these habits, and consider sharing this game with friends and family.";
    } else if (score >= Math.ceil(total * 0.7)) {
      msg = "Well done. You recognized most of the warning signs. The ones you missed are below. They’re exactly the kind scammers rely on.";
    } else {
      msg = "Thank you for practicing. These scams are designed to be convincing, and that’s why practice helps. Try again anytime. Each round makes the warning signs easier to spot.";
    }
    $("results-message").textContent = msg;
    renderReview();

    show(resultsPanel);
    $("results-heading").focus({ preventScroll: true });
    scrollToEl(resultsPanel);
    drawScore();
  }

  function start() {
    index = 0;
    score = 0;
    results = [];
    hide(startPanel);
    hide(resultsPanel);
    show(playPanel);
    renderScenario();
    titleEl.focus({ preventScroll: true });
    scrollToEl(playPanel);
  }

  if (!total) return;

  $("total-count").textContent = String(total);
  for (var n = 0; n < total; n++) {
    progressSteps.appendChild(document.createElement("span"));
  }
  show(startPanel);

  $("start-btn").addEventListener("click", start);
  $("restart-btn").addEventListener("click", start);
  btnScam.addEventListener("click", function () { answer("scam"); });
  btnSafe.addEventListener("click", function () { answer("safe"); });
  nextBtn.addEventListener("click", function () {
    if (index === total - 1) {
      showResults();
    } else {
      index += 1;
      renderScenario();
      titleEl.focus({ preventScroll: true });
      scrollToEl(playPanel);
    }
  });
})();
