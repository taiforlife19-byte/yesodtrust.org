/*
  Home page headline types itself in, letter by letter, with a blinking
  cursor. The blue underline under "scams" draws in once that word is typed.
  Screen readers get the whole headline at once. Without JavaScript, or for
  visitors who ask for less motion, the headline is simply there.
*/
(function () {
  "use strict";

  var h = document.querySelector("h1[data-type]");
  if (!h) return;
  // The hand photo rises in at the same moment the first letter appears
  var hand = document.querySelector(".hero-photo img");
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    h.classList.add("typed-done");
    if (hand) hand.classList.add("hand-in");
    return;
  }

  // Full text for screen readers; the typed copy is decoration
  var label = document.createElement("span");
  label.className = "visually-hidden";
  label.textContent = h.textContent;
  var shown = document.createElement("span");
  shown.setAttribute("aria-hidden", "true");
  while (h.firstChild) shown.appendChild(h.firstChild);
  h.appendChild(label);
  h.appendChild(shown);

  // Wrap every character in its own span, keeping inner markup (the underline)
  var chars = [];
  (function wrap(node) {
    [].slice.call(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split("").forEach(function (c) {
          var s = document.createElement("span");
          s.className = "tc";
          s.textContent = c;
          frag.appendChild(s);
          chars.push(s);
        });
        n.parentNode.replaceChild(frag, n);
      } else if (n.nodeType === 1) {
        wrap(n);
      }
    });
  })(shown);

  h.classList.add("is-typing");

  // The cursor is drawn on the last letter typed (spaces keep it where it was)
  var cur = null;
  function moveCursor(c) {
    if (cur) cur.classList.remove("is-cur");
    if (c.textContent === " ") { cur = null; return; } // a space can sit at a line end, so no cursor for that beat
    cur = c;
    cur.classList.add("is-cur");
  }

  var i = 0;
  function step() {
    if (i >= chars.length) {
      setTimeout(function () {
        if (cur) cur.classList.remove("is-cur");
        h.classList.add("typed-done");
      }, 1600);
      return;
    }
    var c = chars[i];
    c.classList.add("on");
    moveCursor(c);
    var u = c.closest(".u-blue");
    if (u) { var all = u.querySelectorAll(".tc"); if (c === all[all.length - 1]) u.classList.add("drawn"); }
    i += 1;
    var ch = c.textContent;
    var wait = 38 + Math.random() * 45;               // a person typing, not a machine
    if (ch === " ") wait += 40;
    if (ch === "." || ch === ",") wait += 200;
    setTimeout(step, wait);
  }
  setTimeout(function () {
    if (hand) hand.classList.add("hand-in");
    step();
  }, 450);
})();
