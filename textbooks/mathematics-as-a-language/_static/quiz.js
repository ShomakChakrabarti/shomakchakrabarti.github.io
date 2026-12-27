/* quiz.js: questions that explain what went wrong.
   latex2web.py writes each question as JSON next to its text. This script adds
   the answer boxes or the choices, checks an answer, and explains mistakes:
   first the known mistakes written in the LaTeX source, then a few general ones
   (sign, per cent and decimal, upside down, rounding). The explanation appears
   after a right answer, or on request after two attempts.
   A bridging test counts first attempts. The diagnostic test is marked at the end. */
(function () {
  'use strict';
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function button(text, cls, f) { var b = el('button', 'q-btn' + (cls ? ' ' + cls : ''), text); b.type = 'button'; b.addEventListener('click', f); return b; }
  var queue = Promise.resolve();
  function typeset(node) {
    var M = window.MathJax;
    if (M && M.startup && M.startup.promise) queue = queue.then(function () { return M.startup.promise; }).then(function () { return M.typesetPromise([node]); }).catch(function () {});
  }
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function readNumber(text) {       // 12, −3.5, 3/4, 25%, £1,200, x = 4
    var s = String(text).trim();
    if (s.indexOf('=') >= 0) s = s.split('=').pop();
    s = s.replace(/[−–]/g, '-').replace(/[£$€\s]/g, '').replace(/(\d),(?=\d{3}(\D|$))/g, '$1').replace(/%$/, '').replace(/[a-zA-Z]+$/, '');
    if (/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)) return parseFloat(s);
    var f = s.match(/^([-+]?\d+(?:\.\d+)?)\/([-+]?\d+(?:\.\d+)?)$/);
    if (f && +f[2] !== 0) return f[1] / f[2];
    return null;
  }
  function near(v, a, tol) { return Math.abs(v - a) <= (tol == null ? Math.max(0.011, 0.002 * Math.abs(a)) : tol) + 1e-9; }

  /* what a wrong number may mean when the source does not name it */
  function guess(v, a, unit) {
    if (a !== 0 && near(-v, a, Math.abs(a) * 1e-3)) return 'The size is right. Look at the sign again.';
    if (a !== 0 && (near(v, 100 * a, Math.abs(a) * 0.1) || near(v, a / 100, Math.abs(a) * 1e-4)))
      return unit === '%' ? 'You may have given a decimal. The answer is asked in per cent.' : 'This is a hundred times too large or too small. Look for a percentage that should be a decimal, or for pence and pounds.';
    if (a !== 0 && Math.abs(a) !== 1 && near(v * a, 1, 0.002)) return 'This is the right fraction upside down. Which quantity belongs on top?';
    if (a !== 0 && Math.abs(v - a) < 0.02 * Math.abs(a)) return 'This is very close. Keep more decimal places until the last step, and round only once.';
    return '';
  }

  function Question(box, d) {
    var self = this;
    this.box = box; this.d = d; this.tries = 0; this.first = null; this.solved = false; this.test = !!d.test;
    var ui = this.ui = el('div', 'q-ui');
    this.fb = el('div', 'q-fb'); this.fb.setAttribute('aria-live', 'polite');
    if (d.choices) {
      var set = el('fieldset', 'q-choices'); set.appendChild(el('legend', 'q-hidden', 'Choose one answer'));
      this.radios = d.choices.map(function (c, k) {
        var lab = el('label', 'q-choice'), r = el('input'); r.type = 'radio'; r.name = d.id; r.value = k;
        lab.appendChild(r); lab.appendChild(el('span', null, '(' + 'abcdef'[k] + ')')); lab.appendChild(el('span', null, c.html)); set.appendChild(lab); return r;
      });
      ui.appendChild(set);
    }
    var row = el('div', 'q-row');
    this.inputs = (d.answers || []).map(function (a) {
      var lab = el('label', 'q-answer'), inp = el('input');
      lab.appendChild(el('span', null, a.name || 'Answer'));
      inp.type = 'text'; inp.inputMode = 'text'; inp.autocomplete = 'off';
      if (!self.test) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') self.check(); });
      if (/^£/.test(a.unit)) { lab.appendChild(el('span', 'q-unit', '£')); lab.appendChild(inp); if (a.unit.length > 1) lab.appendChild(el('span', 'q-unit', a.unit.slice(1).trim())); }
      else { lab.appendChild(inp); if (a.unit) lab.appendChild(el('span', 'q-unit', a.unit)); }
      row.appendChild(lab); return inp;
    });
    if (!this.test && (d.choices || d.answers)) row.appendChild(this.btn = button('Check', 'main', function () { self.check(); }));
    if (d.hint) row.appendChild(button('Hint', '', function () { this.remove(); var h = el('p', 'q-hint', '<i>Hint.</i> ' + d.hint); ui.insertBefore(h, row); typeset(h); }));
    if (row.childNodes.length) ui.appendChild(row);
    ui.appendChild(this.fb); box.appendChild(ui);
    typeset(ui);
  }
  Question.prototype.grade = function () {
    var d = this.d, self = this;
    if (d.choices) {
      var k = this.radios.findIndex(function (r) { return r.checked; });
      if (k < 0) return {ok: null, msg: 'Choose one of the answers first.'};
      return {ok: !!d.choices[k].ok, msg: d.choices[k].fb || ''};
    }
    var v = this.inputs.map(function (i) { return readNumber(i.value); });
    var gap = v.indexOf(null);
    if (gap >= 0) return {ok: null, msg: (this.inputs[gap].value.trim() ? 'This cannot be read as a number.' : 'Write a number in each box.') + ' For example: 12.5, −3 or 3/4.'};
    var good = d.answers.map(function (a, i) { return near(v[i], a.value, d.tol) || (d.also || []).some(function (x) { return near(v[i], x, d.tol); }); });
    if (good.every(Boolean)) return {ok: true, msg: ''};
    if (v.length > 1) {
      if (v.length === 2 && near(v[0], d.answers[1].value, d.tol) && near(v[1], d.answers[0].value, d.tol)) return {ok: false, msg: 'You have both numbers, but they are in each other’s place.'};
      var i = good.indexOf(false), g = guess(v[i], d.answers[i].value, d.answers[i].unit);
      var name = d.answers[i].name;
      return {ok: false, msg: (good.indexOf(true) >= 0 ? 'One part is right. Look again at ' + name + '. ' : '') + (g || (good.indexOf(true) >= 0 ? '' : 'Neither number is right yet. Begin with ' + d.answers[0].name + ', because the other one often depends on it.'))};
    }
    for (var j = 0; j < d.wrong.length; j++) if (near(v[0], d.wrong[j][0], Math.max(0.006, 0.0015 * Math.abs(d.wrong[j][0])))) return {ok: false, msg: d.wrong[j][1]};
    return {ok: false, msg: guess(v[0], d.answers[0].value, d.answers[0].unit)};
  };
  Question.prototype.check = function () {
    var r = this.grade(), self = this, d = this.d, fb = this.fb;
    if (r.ok === null) { fb.innerHTML = ''; fb.appendChild(el('p', null, r.msg)); return; }
    if (this.solved && r.ok) return;
    this.tries++;
    if (this.first === null) this.first = r.ok;
    fb.innerHTML = '';
    if (r.ok) {
      this.solved = true;
      fb.appendChild(el('p', null, '<span class="q-good">Correct.</span> ' + (d.explain || '')));
    } else {
      fb.appendChild(el('p', null, '<span class="q-bad">Not yet.</span> ' + (r.msg || 'Read the question once more, one phrase at a time' + (d.hint ? ', or open the hint.' : '.'))));
      if (this.tries >= 2 && d.explain) {
        fb.appendChild(button('Show the explanation', '', function () { this.replaceWith(el('p', null, d.explain)); typeset(fb); }));
      } else fb.appendChild(el('p', 'q-quiet', 'Try again. After a second attempt you can open the explanation.'));
    }
    typeset(fb);
    if (this.after) this.after();
  };
  Question.prototype.clear = function () {
    this.tries = 0; this.first = null; this.solved = false; this.fb.innerHTML = '';
    (this.radios || []).forEach(function (r) { r.checked = false; }); this.inputs.forEach(function (i) { i.value = ''; });
  };

  /* the bridging test: four of five at the first attempt */
  function bridging(host, qs) {
    var key = 'maal-' + host.dataset.chapter, pass = +host.dataset.pass, old = load(key);
    var out = el('div', 'q-score'); out.setAttribute('aria-live', 'polite'); host.appendChild(out);
    if (old) out.innerHTML = '<p>Last time you answered <b>' + old.score + ' of ' + qs.length + '</b> correctly at the first attempt.</p>';
    function update() {
      var done = qs.filter(function (q) { return q.first !== null; }).length, right = qs.filter(function (q) { return q.first; }).length;
      if (done < qs.length) { out.innerHTML = '<p>' + done + ' of ' + qs.length + ' questions attempted.</p>'; return; }
      save(key, {score: right});
      var miss = qs.map(function (q, i) { return q.first ? 0 : i + 1; }).filter(Boolean);
      out.innerHTML = '<p><b>' + right + ' of ' + qs.length + ' at the first attempt.</b> ' + (right >= pass
        ? 'The ideas are secure. Go on to the next section, <a href="' + host.dataset.next + '">If you have taken A level Mathematics</a>.'
        : 'It is worth returning to <a href="' + host.dataset.back + '">the first section</a> before you go on. The paragraph below says what to read again.') + '</p>' +
        (miss.length ? '<p>Look again at question' + (miss.length > 1 ? 's ' : ' ') + miss.join(', ').replace(/, (\d+)$/, ' and $1') + '.</p>' : '');
      out.appendChild(button('Take the test again', '', function () { qs.forEach(function (q) { q.clear(); }); out.innerHTML = ''; qs[0].box.scrollIntoView({block: 'center'}); }));
    }
    qs.forEach(function (q) { q.after = update; });
  }

  /* the diagnostic test: marked at the end, without the answers, so that it can be taken again */
  function diagnostic(host, qs, chapters) {
    var out = el('div', 'q-score'); out.setAttribute('aria-live', 'polite');
    host.appendChild(button('Mark my test', 'main', function () {
      var per = {}, total = 0;
      chapters.forEach(function (c) { per[c.n] = {F: [0, 0], B: [0, 0]}; });
      qs.forEach(function (q) {
        var ok = q.grade().ok === true, p = per[q.d.test[0]];
        total += ok; q.box.classList.toggle('q-right', ok); q.box.classList.toggle('q-wrong', !ok);
        if (p) { p[q.d.test[1]][0] += ok; p[q.d.test[1]][1]++; }
      });
      var rows = chapters.map(function (c) {
        var p = per[c.n], go;
        if (p.F[0] < p.F[1]) go = '<a href="' + c.found + '">the first section</a>';
        else if (p.B[0] < p.B[1]) go = '<a href="' + c.test + '">the bridging test</a>';
        else go = '<a href="' + c.test + '">the bridging test</a>, then <a href="' + c.bridge + '">the second section</a>';
        return '<tr><td>' + c.n + '. ' + c.title + '</td><td>' + p.F.join(' of ') + '</td><td>' + p.B.join(' of ') + '</td><td>' + go + '</td></tr>';
      }).join('');
      out.innerHTML = '<p><b>You answered ' + total + ' of ' + qs.length + ' questions correctly.</b> Write this number down. Take the test again when you finish the book, and compare.</p>' +
        '<div class="q-scroll"><table><thead><tr><th>Chapter</th><th>Basic</th><th>Harder</th><th>Begin with</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p>This is not a grade. It only tells you where to begin. Questions with a red line need another look. The answers are not shown, because you will take the same test again. Each chapter explains its own part.</p>';
    }));
    host.appendChild(out);
  }

  function init() {
    var all = [];
    document.querySelectorAll('script.q-data').forEach(function (s) {
      var d = JSON.parse(s.textContent), host = s.parentNode;
      var q = new Question(host, d); host._q = q; all.push(q);
    });

    document.querySelectorAll('.q-bridging').forEach(function (m) { bridging(m, all); });
    document.querySelectorAll('.q-diagnostic').forEach(function (m) { diagnostic(m, all, JSON.parse(m.querySelector('script').textContent)); });
    window.bookQuestions = all;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  /* interactive figures: fit each frame to its content */
  window.addEventListener('message', function (e) {
    if (!e.data || !e.data.mfeLab || !e.data.height) return;
    document.querySelectorAll('iframe.lab').forEach(function (f) { if (f.contentWindow === e.source) f.style.height = e.data.height + 'px'; });
  });
})();
