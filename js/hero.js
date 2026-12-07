/*
  Home page opening: the photo of the hand turns gently toward the mouse.
  It tilts in 3D around the wrist and drifts a little with the pointer.
  When the mouse stops for a few seconds, or leaves the page, it sways slowly
  on its own. Only on computers with a mouse, only while the opening is on
  screen, and never when the visitor has asked for less motion.
*/
(function () {
  "use strict";

  var wrap = document.querySelector(".hero-photo");
  var turn = wrap && wrap.querySelector(".hero-photo-turn");
  if (!turn || !window.matchMedia) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  var target = { x: 0, y: 0 };   // where the pointer is, -0.5 .. 0.5
  var shown = { x: 0, y: 0 };    // where the hand is pointed, easing toward target
  var lastMove = -1e9;
  var onScreen = true;
  var running = false;
  var prev = 0;

  window.addEventListener("pointermove", function (e) {
    target.x = e.clientX / window.innerWidth - 0.5;
    target.y = e.clientY / window.innerHeight - 0.5;
    lastMove = performance.now();
    start();
  }, { passive: true });

  document.documentElement.addEventListener("pointerleave", function () {
    lastMove = -1e9;
  });

  function frame(now) {
    var dt = Math.min(0.05, (now - (prev || now)) / 1000);
    prev = now;

    var idle = now - lastMove > 4000;
    if (idle) {
      var t = now / 1000;
      target.x = Math.sin(t * 0.7) * 0.3;
      target.y = Math.sin(t * 0.45) * 0.18;
    }
    // exponential follow: quick when the mouse moves, lazy when idle
    var k = 1 - Math.exp(-(idle ? 2.2 : 7) * dt);
    shown.x += (target.x - shown.x) * k;
    shown.y += (target.y - shown.y) * k;

    var x = shown.x, y = shown.y;
    turn.style.transform =
      "translate3d(" + (x * 18).toFixed(2) + "px," + (y * 10).toFixed(2) + "px,0)" +
      " rotateY(" + (x * 16).toFixed(2) + "deg)" +
      " rotateX(" + (-y * 8).toFixed(2) + "deg)" +
      " rotateZ(" + (x * 2.5).toFixed(2) + "deg)";

    if (onScreen) {
      requestAnimationFrame(frame);
    } else {
      running = false;
    }
  }

  function start() {
    if (running || !onScreen) return;
    running = true;
    prev = 0;
    requestAnimationFrame(frame);
  }

  // Rest while the opening is scrolled out of view
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      if (onScreen) start();
    }).observe(wrap);
  }
  start();
})();
