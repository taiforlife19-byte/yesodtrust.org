/*
  Phone menu: the two-line button in the top right opens the list of pages
  over the screen, and turns into an X to close it. Escape, a tap on a link,
  or widening the window back to desktop size also closes it.
*/
(function () {
  "use strict";

  var btn = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  if (!btn || !nav) return;
  var root = document.documentElement;

  function set(open) {
    root.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) {
      var first = nav.querySelector("a");
      if (first) first.focus({ preventScroll: true });
    }
  }

  btn.addEventListener("click", function () {
    set(!root.classList.contains("menu-open"));
  });

  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) set(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && root.classList.contains("menu-open")) {
      set(false);
      btn.focus();
    }
  });

  if (window.matchMedia) {
    var wide = window.matchMedia("(min-width: 52.01rem)");
    var onChange = function () { if (wide.matches) set(false); };
    if (wide.addEventListener) wide.addEventListener("change", onChange);
  }
})();
