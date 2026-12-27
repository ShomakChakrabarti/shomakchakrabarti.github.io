/* Course-material protection. Deterrence only. Screen readers and the
   keyboard keep working, and pausing can be switched off on any device. */
(function () {
  'use strict';
  var COURSE = 'the bridging course', BOOK = 'Mathematics as a Language';   /* change these two */
  var DYNAMIC_WATERMARK = true;
  var BLUR_ON_FOCUS_LOSS = true;
  var WM_TEXT = COURSE + ' · enrolled students only · not for AI tools';
  var COPY_LIMIT = 300;
  var COPY_NOTE = '\n\n' + BOOK + ' (' + COURSE + ') course materials. ' +
    'For students enrolled on ' + COURSE + ' only. Uploading these materials to ChatGPT ' +
    'or any other AI tool is not permitted.';
  var PRINT_MESSAGE = 'Printing is disabled for ' + COURSE + ' materials. They are read online ' +
    'and may not be printed, saved as PDF or uploaded to AI tools.';
  function editable(el) {
    return el && el.closest && el.closest('input, textarea, select, [contenteditable="true"]');
  }
  document.addEventListener('selectstart', function (e) { if (!editable(e.target)) e.preventDefault(); });
  document.addEventListener('dragstart', function (e) { if (!editable(e.target)) e.preventDefault(); });
  document.addEventListener('copy', function (e) {
    var sel = window.getSelection ? window.getSelection().toString() : '';
    if (!sel || sel.length <= COPY_LIMIT || !e.clipboardData) return;
    e.clipboardData.setData('text/plain', sel + COPY_NOTE);
    e.preventDefault();
  });
  var notice = null, lastFocus = null;
  function buildNotice() {
    notice = document.createElement('div');
    notice.className = 'ie-print-notice';
    notice.setAttribute('role', 'alertdialog');
    notice.setAttribute('aria-modal', 'false');
    notice.setAttribute('aria-labelledby', 'ie-print-msg');
    notice.hidden = true;
    var p = document.createElement('p');
    p.id = 'ie-print-msg';
    p.style.margin = '0';
    p.textContent = PRINT_MESSAGE;
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'OK';
    b.addEventListener('click', hideNotice);
    notice.appendChild(p);
    notice.appendChild(b);
    notice.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideNotice(); });
    document.body.appendChild(notice);
  }
  function showNotice() {
    if (!notice) buildNotice();
    lastFocus = document.activeElement;
    notice.hidden = false;
    notice.querySelector('button').focus();
  }
  function hideNotice() {
    if (!notice) return;
    notice.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'p' || e.key === 'P')) {
      e.preventDefault();
      showNotice();
    }
  });
  window.addEventListener('beforeprint', showNotice);
  var wm = null;
  function stamp() {
    var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes());
  }
  function svgEsc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function drawWatermark() {
    if (!wm) return;
    var line = WM_TEXT + ' · ' + stamp();
    var ang = -20 - Math.floor(Math.random() * 10);
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='560' height='240'>" +
      "<text x='10' y='140' transform='rotate(" + ang + " 280 120)' font-family='Georgia,serif' font-size='15' " +
      "fill='#5A2A4A' fill-opacity='0.03'>" + svgEsc(line) + "</text></svg>";
    wm.style.backgroundImage = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
    wm.style.backgroundPosition = Math.floor(Math.random() * 560) + 'px ' + Math.floor(Math.random() * 240) + 'px';
  }
  function placeWatermark() {
    if (!wm) return;
    var host = document.fullscreenElement || document.body;
    if (wm.parentNode !== host) host.appendChild(wm);
  }
  function startWatermark() {
    if (!DYNAMIC_WATERMARK) return;
    document.documentElement.classList.add('ie-wm-on');
    wm = document.createElement('div');
    wm.className = 'ie-wm-dyn';
    wm.setAttribute('aria-hidden', 'true');
    placeWatermark(); drawWatermark();
    setInterval(drawWatermark, 60000);
    document.addEventListener('fullscreenchange', placeWatermark);
  }
  var veil = null, PAUSE_OFF_KEY = 'ie-pause-off';
  function pauseAllowed() {
    if (!BLUR_ON_FOCUS_LOSS) return false;
    try { return localStorage.getItem(PAUSE_OFF_KEY) !== '1'; } catch (e) { return true; }
  }
  function buildVeil() {
    veil = document.createElement('div');
    veil.className = 'ie-veil';
    veil.setAttribute('role', 'status');
    veil.hidden = true;
    veil.innerHTML = '<div class="ie-veil-box"><p class="ie-veil-title">Paused</p>' +
      '<p>' + COURSE + ' materials pause while this window is not active. Click anywhere, or press any key, to continue.</p>' +
      '<button type="button" class="ie-veil-off">Using assistive software? Turn off pausing on this device</button></div>';
    veil.querySelector('.ie-veil-off').addEventListener('click', function (e) {
      e.stopPropagation();
      try { localStorage.setItem(PAUSE_OFF_KEY, '1'); } catch (x) {}
      resume();
    });
    veil.addEventListener('click', resume);
    document.body.appendChild(veil);
  }
  function pause() {
    if (!pauseAllowed()) return;
    var a = document.activeElement;
    if (a && a.tagName === 'IFRAME') return;
    if (!veil) buildVeil();
    var host = document.fullscreenElement || document.body;
    if (veil.parentNode !== host) host.appendChild(veil);
    document.documentElement.classList.add('ie-paused');
    veil.hidden = false;
  }
  function resume() {
    document.documentElement.classList.remove('ie-paused');
    if (veil) veil.hidden = true;
  }
  function startPause() {
    if (!BLUR_ON_FOCUS_LOSS) return;
    window.addEventListener('blur', function () { setTimeout(pause, 0); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
    window.addEventListener('focus', resume);
    document.addEventListener('keydown', function (e) {
      if (e.metaKey && e.shiftKey) { pause(); return; }
      if (e.key === 'Meta' || e.key === 'Shift' || e.key === 'OS') return;
      if (document.documentElement.classList.contains('ie-paused')) resume();
    }, true);
  }
  function init() {
    startWatermark();
    startPause();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
