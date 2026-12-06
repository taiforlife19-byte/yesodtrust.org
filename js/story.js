/*
  Home page scroll story.
  The story section is tall; inside it, a "stage" sticks to the screen.
  Scrolling does not move the stage: it plays the scene (a made-up scam text,
  its warning signs, the stamp, then calling the bank back) step by step, while
  three text panels cross-fade over it.

  Everything is driven from one requestAnimationFrame loop. The scene follows
  the scroll position with a little easing, so fast scrolling still feels smooth.
  Nothing is downloaded and nothing is saved or sent.
*/
(function () {
  "use strict";

  var story = document.getElementById("story");
  if (!story) return;

  var meter = document.getElementById("meter");
  var panels = [].slice.call(story.querySelectorAll("[data-panel]"));
  var q = function (sel) { return story.querySelector(sel); };

  var phone = q(".scene-phone");
  var typing = q(".scene-typing");
  var bubble = q(".scene-bubble");
  var signs = [].slice.call(story.querySelectorAll(".scene-sign"));
  var notes = [].slice.call(story.querySelectorAll(".scene-notes li"));
  var stamp = q(".scene-stamp");
  var msg = q(".scene-msg");
  var call = q(".scene-call");
  var card = q(".scene-card");
  var hint = q(".story-hint");

  // Each panel owns a slice of the story as [fadeInStart, fadeInEnd, fadeOutStart, fadeOutEnd].
  // The gaps between one panel leaving and the next arriving are deliberate:
  // the scene plays on its own there, so two panels are never readable at once.
  var CUES = [
    [0.00, 0.00, 0.16, 0.24],
    [0.33, 0.41, 0.56, 0.63],
    [0.72, 0.80, 1.10, 1.20]
  ];
  var DRIFT = 22; // px of counter-scroll travel per panel

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function ramp(p, a, b) {
    if (b <= a) return p >= b ? 1 : 0;
    return smooth(clamp((p - a) / (b - a), 0, 1));
  }

  var last = -1;
  var target = 0;   // where the scroll says the story is (0..1)
  var shown = 0;    // where the story is drawn, easing toward target
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // How far the phone must sit lower so it clears the first panel (phones only)
  var lift = 0;
  var narrow = window.matchMedia("(max-width: 52rem)");
  function measure() {
    lift = 0;
    if (!narrow.matches) return;
    phone.style.transform = "none";
    var first = panels[0];
    var lastChild = first.lastElementChild;
    var bottom = lastChild ? lastChild.getBoundingClientRect().bottom : 0;
    var r = phone.getBoundingClientRect();
    var stageTop = q(".story-stage").getBoundingClientRect().top;
    // compare in stage coordinates; the first panel is drawn without drift at p=0
    lift = Math.max(0, (bottom - stageTop) + 20 - (r.top - stageTop));
    lift = Math.min(lift, window.innerHeight - (r.top - stageTop) - 48);
    lift = Math.max(0, lift);
    last = -1;
  }

  function readScroll() {
    var rect = story.getBoundingClientRect();
    var span = story.offsetHeight - window.innerHeight;
    target = span > 0 ? clamp(-rect.top / span, 0, 1) : 0;
  }

  function paintPanels(p) {
    panels.forEach(function (el, i) {
      var c = CUES[i];
      var enter = ramp(p, c[0], c[1]);
      var leave = ramp(p, c[2], c[3]);
      var o = enter * (1 - leave);
      var y = reduce ? 0 : (1 - enter) * DRIFT - leave * DRIFT;
      el.style.opacity = o.toFixed(3);
      el.style.transform = "translate3d(0," + y.toFixed(1) + "px,0)";
      // Hidden panels leave the tab order and the screen reader's view
      el.style.visibility = o < 0.04 ? "hidden" : "visible";
      el.style.pointerEvents = o > 0.6 ? "auto" : "none";
    });
  }

  function paintScene(p) {
    // 1. Someone is typing, then the text arrives
    var dots = 1 - ramp(p, 0.07, 0.11);
    typing.style.opacity = dots.toFixed(3);
    var arrive = ramp(p, 0.08, 0.16);
    bubble.style.opacity = arrive.toFixed(3);
    bubble.style.transform = "translate3d(0," + ((1 - arrive) * 14).toFixed(1) + "px,0)";

    // 2. The warning signs light up, one after the other
    signs.forEach(function (el, i) {
      var k = ramp(p, 0.30 + i * 0.08, 0.40 + i * 0.08);
      el.style.backgroundSize = (k * 100).toFixed(1) + "% 100%";
    });
    notes.forEach(function (el, i) {
      var k = ramp(p, 0.38 + i * 0.08, 0.46 + i * 0.08);
      el.style.opacity = k.toFixed(3);
      el.style.transform = "translate3d(0," + ((1 - k) * 10).toFixed(1) + "px,0)";
    });

    // 3. The verdict lands
    var s = ramp(p, 0.55, 0.61);
    stamp.style.opacity = s.toFixed(3);
    stamp.style.transform = "rotate(-7deg) scale(" + (1.2 - 0.2 * s).toFixed(3) + ")";

    // 4. Put the phone down, call the bank on the number you trust
    var swap = ramp(p, 0.66, 0.74);
    msg.style.opacity = (1 - swap).toFixed(3);
    call.style.opacity = swap.toFixed(3);
    var cardIn = ramp(p, 0.70, 0.82);
    card.style.transform = "translate3d(0," + ((1 - cardIn) * 24).toFixed(1) + "px,0) rotate(" + (-4 * (1 - cardIn)).toFixed(2) + "deg)";

    // The phone drifts gently against the scroll. On narrow screens it also
    // starts low, below the opening words, and rises as they fade.
    var y = reduce ? 0 : (0.5 - p) * 28;
    y += lift * (1 - ramp(p, 0.06, 0.22));
    phone.style.transform = "translate3d(0," + y.toFixed(1) + "px,0)";

    if (hint) hint.style.opacity = (1 - ramp(p, 0.02, 0.08)).toFixed(3);
    if (meter) {
      meter.style.transform = "scaleX(" + p.toFixed(4) + ")";
      meter.style.opacity = p > 0 && p < 1 ? "0.6" : "0";
    }
  }

  function frame() {
    var gap = target - shown;
    if (Math.abs(gap) > 0.0005) {
      shown += reduce ? gap : gap * 0.115; // easing toward the scroll position
    } else {
      shown = target;
    }
    if (shown !== last) {
      paintPanels(shown);
      paintScene(shown);
      last = shown;
    }
    requestAnimationFrame(frame);
  }

  story.classList.add("is-live");
  window.addEventListener("scroll", readScroll, { passive: true });
  window.addEventListener("resize", function () { measure(); readScroll(); });
  measure();
  readScroll();
  shown = target;
  paintPanels(shown);
  paintScene(shown);
  requestAnimationFrame(frame);
})();
