/* translate.js: practice in both directions between words and mathematics.
   A student types mathematics, or chooses a sentence. A wrong answer is tested
   with easy numbers, or matched with a known mistake, and then explained.
   The answers are read by a small parser. Nothing that is typed is ever run as code. */
var TR = (function () {
  'use strict';
  /* ---------- reading what was typed ---------- */
  var FN = {ln: 1, log: 1, sqrt: 1};
  function lex(s) {
    s = s.replace(/[£$]/g, '').replace(/[−–]/g, '-').replace(/[×·∙]/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3')
      .replace(/ᵗ/g, '^t').replace(/√/g, 'sqrt').replace(/≥|=>/g, '>=').replace(/≤|=</g, '<=').replace(/\*\*/g, '^').replace(/(\d),(\d{3})(?!\d)/g, '$1$2');
    var out = [], i = 0, m;
    while (i < s.length) {
      var r = s.slice(i);
      if ((m = r.match(/^\s+/))) { i += m[0].length; continue; }
      if ((m = r.match(/^(\d+\.?\d*|\.\d+)(\s*%)?/))) { out.push({k: 'n', v: parseFloat(m[1]) / (m[2] ? 100 : 1), pct: !!m[2]}); i += m[0].length; continue; }
      if ((m = r.match(/^(sqrt|ln|log)(?![a-z])/i))) { out.push({k: 'f', v: m[1].toLowerCase()}); i += m[0].length; continue; }
      if ((m = r.match(/^(>=|<=|[=<>])/))) { out.push({k: 'r', v: m[1]}); i += m[0].length; continue; }
      if ((m = r.match(/^[a-zA-Z]/))) { out.push({k: 'v', v: m[0]}); i++; continue; }
      if ((m = r.match(/^[-+*\/^()]/))) { out.push({k: m[0]}); i++; continue; }
      throw 'The sign “' + r[0].replace(/[<&>]/g, '') + '” cannot be read here. Use numbers, letters and the signs + − × ÷ ^ = ( ).';
    }
    return out;
  }
  function parse(s) {
    var t = lex(s), p = 0;
    if (!t.length) throw 'Write your translation in the box first.';
    function peek(k) { return t[p] && t[p].k === k; }
    function sum() {
      var a;
      if (peek('-')) { p++; a = {o: 'neg', a: prod()}; } else { if (peek('+')) p++; a = prod(); }
      while (peek('+') || peek('-')) { var o = t[p++].k; a = {o: o, a: a, b: prod()}; }
      return a;
    }
    function prod() {
      var a = pow();
      for (;;) {
        if (peek('*') || peek('/')) { var o = t[p++].k; a = {o: o, a: a, b: peek('-') ? (p++, {o: 'neg', a: pow()}) : pow()}; }
        else if (peek('n') || peek('v') || peek('f') || peek('(')) a = {o: '*', a: a, b: pow(), side: true};
        else return a;
      }
    }
    function pow() {
      var a = atom();
      if (peek('^')) { p++; var neg = peek('-'); if (neg) p++; var b = pow(); return {o: '^', a: a, b: neg ? {o: 'neg', a: b} : b}; }
      return a;
    }
    function atom() {
      var q = t[p++];
      if (!q) throw 'Something is missing at the end.';
      if (q.k === 'n' || q.k === 'v') return {o: q.k, v: q.v, pct: q.pct};
      if (q.k === 'f') { if (peek('(')) return {o: 'f', f: q.v, a: atom()}; return {o: 'f', f: q.v, a: pow()}; }
      if (q.k === '(') { var a = sum(); if (!peek(')')) throw 'A bracket is opened but not closed.'; p++; return {o: '()', a: a}; }
      if (q.k === ')') throw 'A bracket is closed but not opened.';
      throw 'Two signs stand next to each other, or a number is missing.';
    }
    var a = sum(), rel = null, b = null;
    if (peek('r')) { rel = t[p++].v; b = sum(); }
    if (p < t.length) throw t[p].k === ')' ? 'A bracket is closed but not opened.' : t[p].k === 'r' ? 'Write one sentence with one verb. There are two here.' : 'This cannot be read. Look for a missing sign.';
    return {l: a, rel: rel, r: b};
  }
  function ev(a, v) {
    switch (a.o) {
      case 'n': return a.v;
      case 'v': return v[a.v];
      case '()': return ev(a.a, v);
      case 'neg': return -ev(a.a, v);
      case 'f': var z = ev(a.a, v); return a.f === 'sqrt' ? Math.sqrt(z) : Math.log(z);
      case '+': return ev(a.a, v) + ev(a.b, v);
      case '-': return ev(a.a, v) - ev(a.b, v);
      case '*': return ev(a.a, v) * ev(a.b, v);
      case '/': return ev(a.a, v) / ev(a.b, v);
      case '^': return Math.pow(ev(a.a, v), ev(a.b, v));
    }
  }
  function letters(a, s) { s = s || {}; if (!a) return s; if (a.o === 'v') s[a.v] = 1; letters(a.a, s); letters(a.b, s); return s; }

  /* ---------- reading it aloud ---------- */
  function say(a) {
    if (!a) return '';
    function b(x) { return x.o === '()' ? 'open bracket, ' + say(x.a) + ', close bracket' : say(x); }
    switch (a.o) {
      case 'n': return a.pct ? +(a.v * 100).toFixed(6) + ' per cent' : String(a.v);
      case 'v': return a.v;
      case '()': return b(a);
      case 'neg': return 'minus ' + say(a.a);
      case 'f': return a.f === 'sqrt' ? 'the square root of ' + say(a.a.o === '()' ? a.a.a : a.a) : 'log ' + say(a.a.o === '()' ? a.a.a : a.a);
      case '+': return say(a.a) + ' plus ' + say(a.b);
      case '-': return say(a.a) + ' minus ' + say(a.b);
      case '*': return say(a.a) + (a.side && a.a.o !== '()' && a.b.o !== 'n' && a.b.o !== '()' ? ' ' : ' times ') + say(a.b);
      case '/': return say(a.a) + ' over ' + say(a.b);
      case '^': return say(a.a) + (a.b.o === 'n' && a.b.v === 2 ? ' squared' : a.b.o === 'n' && a.b.v === 3 ? ' cubed' : ' to the power ' + say(a.b));
    }
  }
  var VERB = {'=': ' equals ', '<': ' is less than ', '>': ' is greater than ', '<=': ' is at most ', '>=': ' is at least '};
  function aloud(p) { return p.rel ? say(p.l) + VERB[p.rel] + say(p.r) : say(p.l); }

  /* ---------- comparing two translations ---------- */
  function sample(names, i) {   // fixed test points, so that the feedback is the same each time
    var v = {}, base = [2.3, 3.7, 1.9, 5.3, 4.1, 2.9, 6.7];
    names.forEach(function (n, k) { v[n] = base[(k * 2 + i) % 7] + 0.37 * i + 0.11 * k * i; });
    return v;
  }
  function gap(p, v) { return ev(p.l, v) - ev(p.r, v); }
  function samePoints(p, q, names) {   // equations in two or more letters: do they hold at the same points?
    var n = names[0];
    for (var i = 0; i < 6; i++) {
      var v = sample(names, i), off = gap(p, v);
      if (Math.abs(gap(q, v)) > 1e-6 && Math.abs(off) < 1e-9) return false;
      v[n] = 0; var g0 = gap(q, v); v[n] = 1; var g1 = gap(q, v);
      if (Math.abs(g1 - g0) < 1e-12) return false;
      v[n] = -g0 / (g1 - g0);
      if (Math.abs(v[n]) < 1e-9) continue;
      off = gap(p, v);
      if (!(Math.abs(off) <= 1e-7 * (1 + Math.abs(ev(p.l, v))))) return false;
    }
    return true;
  }
  function same(p, q, names) {
    if (!!p.rel !== !!q.rel) return false;
    if (p.rel === '=' && q.rel === '=' && names.length > 1) return samePoints(p, q, names);
    var k = null;
    if (p.rel) {
      var weak = {'=': 0, '<': 1, '>': 1, '<=': 2, '>=': 2};
      if (weak[p.rel] !== weak[q.rel]) return false;
    }
    for (var i = 0; i < 6; i++) {
      var v = sample(names, i), a, b;
      if (!p.rel) { a = ev(p.l, v); b = ev(q.l, v); if (!(Math.abs(a - b) <= 1e-7 * (1 + Math.abs(b)))) return false; continue; }
      a = ev(p.l, v) - ev(p.r, v); b = ev(q.l, v) - ev(q.r, v);
      if (Math.abs(b) < 1e-9) continue;
      var r = a / b;
      if (!isFinite(r) || Math.abs(r) < 1e-9) return false;
      if (k === null) k = r; else if (Math.abs(r - k) > 1e-6 * Math.abs(k)) return false;
    }
    if (p.rel && p.rel !== '=' && k !== null) { var flip = p.rel[0] !== q.rel[0]; if (flip !== (k < 0)) return false; }
    return true;
  }
  function one(k, x) { var v = {}; v[k] = x; return v; }
  function num(x) { return String(+x.toFixed(4)).replace('-', '−'); }

  function judge(text, it) {      // returns {ok, msg, read}
    var p, names = Object.keys(it.names);
    try { p = parse(text); } catch (e) { return {ok: null, msg: typeof e === 'string' ? e : 'This cannot be read. Look for a missing sign.'}; }
    var res = {read: aloud(p)}, ans = parse(it.answer), used = Object.keys(letters(p.l, letters(p.r)));
    if (p.rel === '=' && !ans.rel) {       // "C = 3d + 2" is welcome where "3d + 2" is asked
      if (p.l.o === 'v' && names.indexOf(p.l.v) < 0) { p = {l: p.r, rel: null, r: null}; used = Object.keys(letters(p.l)); }
    }
    var strange = used.filter(function (n) { return names.indexOf(n) < 0; });
    if (strange.length) {
      var low = names.map(function (n) { return n.toLowerCase(); });
      res.ok = null;
      res.msg = low.indexOf(strange[0].toLowerCase()) >= 0 ? 'Capital and small letters are different names. Use ' + names.join(', ') + ' exactly as they are given.'
        : 'The letter ' + strange[0] + ' has not been named. Use ' + names.join(', ') + '.';
      return res;
    }
    if (same(p, ans, names)) { res.ok = true; return res; }
    res.ok = false;
    for (var i = 0; i < (it.wrong || []).length; i++) if (same(p, parse(it.wrong[i][0]), names)) { res.msg = it.wrong[i][1]; return res; }
    if (ans.rel === '=' && p.rel === '=' && names.length === 1 && p.l.o === 'v' && p.r.o === 'n' && Math.abs(gap(ans, one(p.l.v, p.r.v))) < 1e-9) {
      res.msg = 'This is the solution, and it is right. Now write the sentence that leads to it.'; return res; }
    if (ans.rel && !p.rel) { res.msg = 'This is a phrase and not yet a sentence. It has no verb. Which two things does the sentence compare?'; return res; }
    if (!ans.rel && p.rel) { res.msg = 'Only a phrase is needed here, without the sign “' + p.rel + '”.'; return res; }
    if (ans.rel && p.rel !== ans.rel && (ans.rel === '=') !== (p.rel === '=')) { res.msg = ans.rel === '=' ? 'The sentence says that two things are equal, so the verb is =.' : 'The sentence does not say that the two are equal. It sets a limit. Which sign says this?'; return res; }
    var tries = it.test || [];
    for (var j = 0; j < tries.length; j++) {
      var v = tries[j], given = names.map(function (n) { return n + ' = ' + num(v[n]); }).join(' and ');
      if (!p.rel) {
        var a = ev(p.l, v), b = ev(ans.l, v);
        if (Math.abs(a - b) > 1e-9) { res.msg = 'Test it with easy numbers. Take ' + given + '. Your phrase gives ' + num(a) + '. The words give ' + num(b) + '.'; return res; }
      } else {
        var L = ev(p.l, v), R = ev(p.r, v);
        var holds = p.rel === '=' ? Math.abs(L - R) < 1e-9 : p.rel === '<' ? L < R : p.rel === '>' ? L > R : p.rel === '<=' ? L <= R + 1e-9 : L >= R - 1e-9;
        if (!holds) { res.msg = 'Test it with easy numbers. The numbers ' + given + ' fit the words. Your sentence then says that ' + num(L) + VERB[p.rel] + num(R) + ', which is false.'; return res; }
      }
    }
    res.msg = 'This does not say the same thing as the words. Translate one phrase at a time, and then test it with easy numbers.';
    return res;
  }

  /* ---------- the page ---------- */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function show(title, lead, items) {
    var page = document.querySelector('.labpage'), at = 0, first = [], solved = [];
    page.appendChild(el('h1', null, title));
    page.appendChild(el('p', 'lead', lead));
    var top = el('div', 'tr-top'), card = el('div', 'tr-card'), nav = el('div', 'tr-nav');
    page.appendChild(top); page.appendChild(card); page.appendChild(nav);
    function score() {
      var f = first.filter(function (x) { return x === true; }).length;
      top.innerHTML = '<span>Sentence ' + (at + 1) + ' of ' + items.length + '</span><span>Right at the first attempt: ' + f + '</span>';
    }
    function draw() {
      var it = items[at], tries = 0;
      score(); card.innerHTML = ''; nav.innerHTML = '';
      var fb = el('div', 'tr-fb'); fb.setAttribute('aria-live', 'polite');
      function done(ok) { if (first[at] === undefined) first[at] = ok; if (ok) solved[at] = true; score(); }
      if (it.answer) {
        card.appendChild(el('p', 'tr-kind', 'Words to maths · ' + it.field));
        card.appendChild(el('p', 'tr-words', '“' + it.words + '”'));
        card.appendChild(el('p', 'tr-names', Object.keys(it.names).map(function (n) { return '<b>' + n + '</b> is ' + it.names[n]; }).join('. ') + '.' + (it.ask ? ' ' + it.ask : '')));
        var row = el('div', 'tr-row'), inp = el('input'), b = el('button', 'btn main', 'Check');
        inp.type = 'text'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('aria-label', 'Your translation into mathematics');
        inp.placeholder = parse(it.answer).rel ? 'write a sentence in symbols' : 'write a phrase in symbols'; b.type = 'button';
        row.appendChild(inp); row.appendChild(b); card.appendChild(row);
        var read = el('p', 'tr-say', 'Powers are written with ^, as in 2^t.'); card.appendChild(read);
        inp.addEventListener('input', function () { try { read.textContent = 'You are saying: “' + aloud(parse(inp.value)) + '”'; } catch (e) { read.textContent = inp.value ? '…' : 'Powers are written with ^, as in 2^t.'; } });
        var check = function () {
          var r = judge(inp.value, it);
          if (r.ok === null) { fb.innerHTML = '<p>' + r.msg + '</p>'; return; }
          tries++; done(r.ok);
          fb.innerHTML = r.ok ? '<p><span class="good">Yes.</span> ' + it.note + '</p>' : '<p><span class="bad">Not yet.</span> ' + r.msg + '</p>';
          if (!r.ok && tries >= 2) {
            var s = el('button', 'btn', 'Show a translation'); s.type = 'button';
            s.addEventListener('click', function () { fb.innerHTML = '<p class="tr-math">' + pretty(it.answer) + '</p><p>' + it.note + '</p>'; });
            fb.appendChild(s);
          }
        };
        b.addEventListener('click', check);
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
      } else {
        card.appendChild(el('p', 'tr-kind', 'Maths to words · ' + it.field));
        card.appendChild(el('p', 'tr-math', it.maths));
        card.appendChild(el('p', 'tr-names', it.ask));
        var box = el('div', 'tr-choices');
        it.choices.forEach(function (c) {
          var o = el('button', null, c[0]); o.type = 'button';
          o.addEventListener('click', function () {
            var ok = c[1] === true; done(ok); o.classList.add(ok ? 'right' : 'wrong');
            fb.innerHTML = ok ? '<p><span class="good">Yes.</span> ' + it.note + '</p>' : '<p><span class="bad">Not this one.</span> ' + c[1] + '</p>';
          });
          box.appendChild(o);
        });
        card.appendChild(box);
      }
      card.appendChild(fb);
      if (at > 0) { var pb = el('button', 'btn', 'Previous'); pb.type = 'button'; pb.onclick = function () { at--; draw(); }; nav.appendChild(pb); }
      if (at < items.length - 1) { var nb = el('button', 'btn', 'Next sentence'); nb.type = 'button'; nb.onclick = function () { at++; draw(); }; nav.appendChild(nb); }
      else { var ab = el('button', 'btn', 'Begin again'); ab.type = 'button'; ab.onclick = function () { at = 0; first = []; draw(); }; nav.appendChild(ab); }
    }
    draw();
    TR.items = items;
  }
  function pretty(s) {
    return s.replace(/\^\(([^)]*)\)/g, '<sup>$1</sup>').replace(/\^(\w+)/g, '<sup>$1</sup>').replace(/>=/g, '≥').replace(/<=/g, '≤').replace(/\*/g, ' × ').replace(/-/g, ' − ').replace(/\+/g, ' + ').replace(/=/g, ' = ')
      .replace(/\/(?!s)/g, ' / ').replace(/([A-Za-z])(?![^<]*>)/g, '<i>$1</i>').replace(/<<i>/g, '<').replace(/\s+/g, ' ');
  }
  return {show: show, judge: judge, parse: parse, aloud: aloud, same: same, pretty: pretty};
})();
