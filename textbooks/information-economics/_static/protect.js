/* Course-material protection for the Information Economics textbook.
   Deterrence only. Nothing here blocks text selection, right-click or
   keyboard navigation, because those are what screen readers, text-to-speech
   tools (such as Read&Write) and keyboard users rely on.

   1. Copying: a long copy (more than COPY_LIMIT characters) gets a usage
      notice added to the clipboard. Short copies (an equation, a definition)
      are left alone.
   2. Printing: Ctrl+P / Cmd+P and the browser's Print command show an
      accessible notice; the printed page itself is blanked by protect.css.
   3. Watermark name: if the book is embedded in Canvas, the parent page can
      send the student's name with postMessage and it is shown in the corner.
      The name is never put in the URL.
   4. Dynamic watermark: a faint repeated line with the date and time, redrawn
      every minute at a slightly different position, so a screenshot shows
      when it was taken and the line is hard to crop out. Hidden from
      assistive technology.
   5. Pause on focus loss: when the window stops being the active one, or as
      soon as Cmd/Win and Shift are held together (the start of every screenshot
      shortcut), the page is blurred behind a notice until the reader clicks back. Focus
      moving into an embedded lab does not count. A link in the notice turns
      pausing off on that device, for readers whose assistive software takes
      focus away from the page.
   The two switches below are set by 'Update website' from website-settings.txt. */
(function () {
  'use strict';

  var DYNAMIC_WATERMARK = true;    /* website-settings.txt: watermark */
  var BLUR_ON_FOCUS_LOSS = true;   /* website-settings.txt: blur-on-focus-loss */
  var WM_TEXT = 'ECON 20512 · enrolled students only · not for AI tools';

  var COPY_LIMIT = 300;
  var COPY_NOTE = '\n\n— Information Economics (ECON20512) course materials. ' +
    'For students enrolled on ECON20512 only. Uploading these materials to ChatGPT ' +
    'or any other AI tool is not permitted.';
  /* Origins allowed to send the student's name. Change to your Canvas address. */
  var NAME_ORIGINS = ['https://canvas.manchester.ac.uk'];
  var PRINT_MESSAGE = 'Printing is disabled for ECON20512 materials. They are read online ' +
    'and may not be printed, saved as PDF or uploaded to AI tools.';

  /* ---------- 1. Copying and selection ---------- */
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

  /* ---------- 2. Printing ---------- */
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
  /* Print from the browser menu cannot be cancelled, but the printed page is
     blank (protect.css) and the notice explains why. */
  window.addEventListener('beforeprint', showNotice);

  /* ---------- 3. Watermark name (Canvas embed) ---------- */
  function setName(name) {
    if (typeof name !== 'string') return;
    name = name.replace(/[^\p{L}\p{M}\s'.-]/gu, '').trim().slice(0, 60);
    if (!name) return;
    var el = document.querySelector('.ie-wm-name');
    if (!el) {
      el = document.createElement('div');
      el.className = 'ie-wm-name';
      el.setAttribute('aria-hidden', 'true');
      document.body.appendChild(el);
    }
    el.textContent = 'Prepared for ' + name + ' · ECON20512';
    studentName = name; if (typeof drawWatermark === 'function') drawWatermark();
    try { sessionStorage.setItem('ie-student-name', name); } catch (e) {}
  }
  window.addEventListener('message', function (e) {
    if (NAME_ORIGINS.indexOf(e.origin) === -1) return;
    if (e.data && e.data.type === 'ie-student-name') setName(e.data.name);
  });
  /* ---------- 4. Dynamic watermark ---------- */
  var wm = null, studentName = '';
  function stamp() {
    var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes());
  }
  function svgEsc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function drawWatermark() {
    if (!wm) return;
    var line = WM_TEXT + ' · ' + stamp() + (studentName ? ' · ' + studentName : '');
    var ang = -20 - Math.floor(Math.random() * 10);
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' width='560' height='240'>" +
      "<text x='10' y='140' transform='rotate(" + ang + " 280 120)' font-family='Georgia,serif' font-size='15' " +
      "fill='#5A2A4A' fill-opacity='0.085'>" + svgEsc(line) + "</text></svg>";
    wm.style.backgroundImage = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
    wm.style.backgroundPosition = Math.floor(Math.random() * 560) + 'px ' + Math.floor(Math.random() * 240) + 'px';
  }
  function placeWatermark() {
    if (!wm) return;
    var host = document.fullscreenElement || document.body;   /* full-screen slides show only their own element */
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

  /* ---------- 5. Pause (blur) when the window loses focus ---------- */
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
      '<p>ECON 20512 materials pause while this window is not active. Click anywhere, or press any key, to continue.</p>' +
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
    if (a && a.tagName === 'IFRAME') return;                 /* focus went into an embedded lab */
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
      /* Screenshot shortcuts (Cmd+Shift+3/4/5 on a Mac, Win+Shift+S on Windows) are
         taken by the system before the page sees the last key, and Cmd+Shift+5 does
         not take focus away. But Cmd/Win and Shift reach the page first, so pause as
         soon as both are held. The page comes back on the next click or key press. */
      if (e.metaKey && e.shiftKey) { pause(); return; }
      if (e.key === 'Meta' || e.key === 'Shift' || e.key === 'OS') return;
      if (document.documentElement.classList.contains('ie-paused')) resume();
    }, true);
  }

  function init() {
    try { var n = sessionStorage.getItem('ie-student-name'); if (n) setName(n); } catch (e) {}
    startWatermark();
    startPause();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
