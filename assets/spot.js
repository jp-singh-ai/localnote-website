/* Spot the mistake (JP, 2026-12-16): a short call and recap email with two
   planted mistakes ($4,200 vs $4,800, March 6 vs March 9). The button copies
   both texts into the free checker on this page and runs the same check a
   visitor would run on their own text. Both mistakes are High-confidence
   catches in assets/checker.js; test/spot-the-mistake.test.cjs pins that. */
(function () {
  'use strict';
  var btn = document.getElementById('spotBtn');
  var call = document.getElementById('spotCall');
  var email = document.getElementById('spotEmail');
  var t = document.getElementById('transcript');
  var d = document.getElementById('draft');
  var check = document.getElementById('checkBtn');
  if (!btn || !call || !email || !t || !d || !check) return;
  btn.addEventListener('click', function () {
    t.value = call.textContent.trim();
    d.value = email.textContent.trim();
    t.dispatchEvent(new Event('input', { bubbles: true }));
    d.dispatchEvent(new Event('input', { bubbles: true }));
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'events/spot_the_mistake', title: 'spot_the_mistake', event: true }); } catch (e) {}
    check.click();
  });
})();
