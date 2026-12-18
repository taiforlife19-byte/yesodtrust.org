/*
  Quick scroll-in animations, on every page.

  As things come onto the screen they rise into place: headings word by word
  (each word slides up from below its line), everything else as a block.
  It is fast on purpose: about half a second, with only a short stagger, so
  nobody has to wait for anything. Scrolling is never held up.

  Paragraphs inside [data-read] light up word by word, in reading order.
  Anything inside [data-no-reveal] (the game) is left alone, and an element
  marked [data-reveal-whole] moves as one piece.

  Without JavaScript, or for visitors who ask for less motion, everything is
  simply there.
*/
(function () {
  "use strict";

  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var main = document.getElementById("main");
  if (!main) return;

  var SKIP = "[data-no-reveal], [data-type], .hero-photo, [data-reveal-whole] *, [data-read], .site-nav";
  var HEADINGS = "h1, h2";
  var BLOCKS = "h3, p, li, .cta, .btn-row, .card, figure, table, dl, .note, [data-reveal-whole], .hero-photo img";

  function skipped(el) {
    return el.closest(SKIP) !== null;
  }

  // ---- Headings: wrap each word so it can slide up inside its own line ----
  function splitWords(h) {
    // Only plain-text headings; anything with links or markup moves as a block
    if (h.children.length) return false;
    var words = h.textContent.trim().split(/\s+/);
    h.textContent = "";
    words.forEach(function (word, i) {
      var outer = document.createElement("span");
      outer.className = "w";
      var inner = document.createElement("span");
      inner.textContent = word;
      outer.appendChild(inner);
      h.appendChild(outer);
      if (i < words.length - 1) h.appendChild(document.createTextNode(" "));
    });
    return true;
  }

  var targets = [];

  [].forEach.call(main.querySelectorAll(HEADINGS), function (h) {
    if (skipped(h)) return;
    if (splitWords(h)) {
      h.classList.add("rv-words");
    } else {
      h.classList.add("rv");
    }
    targets.push(h);
  });

  [].forEach.call(main.querySelectorAll(BLOCKS), function (el) {
    if (skipped(el)) return;
    // Don't animate something inside an element that already animates
    var parent = el.parentElement && el.parentElement.closest(BLOCKS + ", " + HEADINGS);
    if (parent && main.contains(parent) && !skipped(parent)) return;
    el.classList.add("rv");
    targets.push(el);
  });

  // ---- Reading-order paragraphs ----
  var reads = [].slice.call(main.querySelectorAll("[data-read]"));
  reads.forEach(function (box) {
    [].forEach.call(box.querySelectorAll("p"), function (p) {
      if (p.children.length) return;
      var words = p.textContent.trim().split(/\s+/);
      p.textContent = "";
      words.forEach(function (word, i) {
        var s = document.createElement("span");
        s.className = "rd";
        s.textContent = word;
        p.appendChild(s);
        if (i < words.length - 1) p.appendChild(document.createTextNode(" "));
      });
    });
    targets.push(box);
  });

  // ---- Reveal what comes into view, in small quick batches ----
  var io = new IntersectionObserver(function (entries) {
    var batch = entries
      .filter(function (e) { return e.isIntersecting; })
      .map(function (e) { return e.target; })
      .sort(function (a, b) {
        return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });

    batch.forEach(function (el, i) {
      io.unobserve(el);
      var delay = Math.min(i, 5) * 55; // ms; never more than about a quarter second

      if (el.hasAttribute("data-read")) {
        var words = el.querySelectorAll(".rd");
        [].forEach.call(words, function (w, j) {
          w.style.transitionDelay = (delay + j * 14) + "ms";
        });
      } else if (el.classList.contains("rv-words")) {
        [].forEach.call(el.querySelectorAll(".w > span"), function (w, j) {
          w.style.transitionDelay = (delay + Math.min(j, 10) * 35) + "ms";
        });
      } else {
        el.style.transitionDelay = delay + "ms";
        // Once in place, hand the element back to its own styles (hover etc.)
        el.addEventListener("transitionend", function done(ev) {
          if (ev.target !== el || ev.propertyName !== "transform") return;
          el.removeEventListener("transitionend", done);
          el.classList.remove("rv", "in");
          el.style.transitionDelay = "";
        });
      }
      el.classList.add("in");
    });
  }, { rootMargin: "0px 0px -2% 0px", threshold: 0 });

  document.documentElement.classList.add("reveal-ready");
  targets.forEach(function (el) { io.observe(el); });
})();
