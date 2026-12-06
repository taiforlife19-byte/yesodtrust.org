/*
  Home page "Try one now" demo.
  One made-up text message: the visitor picks Scam or Safe, then the
  warning signs are highlighted in the message. Nothing is saved or sent.
*/
(function () {
  "use strict";

  var demo = document.querySelector(".demo");
  if (!demo) return;

  var box = document.getElementById("demo-message");
  var result = document.getElementById("demo-result");
  var buttons = demo.querySelectorAll(".choice");
  var ANSWER = "scam";

  // Play the "message arrives" animation when the demo scrolls into view
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        box.classList.add("arrive");
        io.disconnect();
      }
    }, { threshold: 0.5 });
    io.observe(box);
  }

  function choose(btn) {
    var choice = btn.getAttribute("data-choice");
    var correct = choice === ANSWER;

    for (var i = 0; i < buttons.length; i++) {
      var b = buttons[i];
      b.disabled = true;
      if (b.getAttribute("data-choice") === ANSWER) {
        b.classList.add("is-answer");
        b.innerHTML = '<span aria-hidden="true">✓ </span>' + b.textContent + '<span class="visually-hidden"> (right answer)</span>';
      }
    }
    btn.setAttribute("aria-pressed", "true");
    if (!correct) {
      btn.classList.add("is-wrong-pick");
      btn.innerHTML = '<span aria-hidden="true">✗ </span>' + btn.textContent + '<span class="visually-hidden"> (your answer)</span>';
    }

    box.classList.add("show-signs", "is-scam");
    demo.classList.add("is-answered");
    demo.querySelector(".sign-notes-wrap").classList.add("is-open");

    result.innerHTML =
      '<p class="demo-verdict">' +
      (correct ? "Right. This is a scam." : "Not quite. This one is a scam.") +
      "</p>" +
      "<p>It rushes you and sends you to a web address that isn’t your bank’s. " +
      "A real bank can wait while you call the number on your card.</p>" +
      '<p><a class="demo-next" href="game.html">Practice with all 12 examples <span aria-hidden="true">→</span></a></p>';
  }

  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function (e) {
      choose(e.currentTarget);
    });
  }
})();
