/* labkit.js: a tiny charting and controls kit shared by the interactive figures.
   A lab page calls, for example:
     var p = LK.slider({label: 'Price (£)', min: 3, max: 9, step: 0.25, value: 4});
     var ch = LK.chart('c1', {xmin: 0, xmax: 130, ymin: 2, ymax: 10, xlabel: 'quantity', ylabel: 'price'});
     LK.ready(function () { ch.frame(); ch.fn(function (q) { return (120 - q) / 10; }, {color: LK.c.blue}); ... });
   Colours come from labkit.css, the book's own palette. */
var LK = (function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var uid = 0, redraws = [];
  var c = {};
  function css(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
  function readColours() {
    ['blue', 'orange', 'aqua', 'violet', 'red', 'grey'].forEach(function (k) { c[k] = css('--c-' + k); });
    ['ink', 'muted', 'rule', 'grid', 'bg', 'surface', 'ramp0', 'ramp1', 'good', 'bad', 'accent'].forEach(function (k) { c[k] = css('--' + k); });
  }
  readColours();

  /* ---------- numbers ---------- */
  function fmt(v, dp) {
    if (dp == null) dp = Math.abs(v) >= 100 || Number.isInteger(v) ? 0 : 2;
    if (!isFinite(v)) return '–';
    var s = Math.abs(v).toLocaleString('en-GB', {minimumFractionDigits: dp, maximumFractionDigits: dp});
    return (v < 0 && s !== (0).toFixed(dp) ? '−' : '') + s;
  }
  function money(v, dp) { return (v < 0 ? '−£' : '£') + fmt(Math.abs(v), dp == null ? 2 : dp); }
  function niceStep(range, n) {
    var raw = range / n, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
  }
  function ticks(lo, hi, n) {
    var st = niceStep(hi - lo, n || 6), out = [], t = Math.ceil(lo / st - 1e-9) * st;
    for (; t <= hi + 1e-9; t += st) out.push(Math.round(t / st) * st);
    return out;
  }
  function lerpColour(a, b, t) {
    function rgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
    var A = rgb(a), B = rgb(b);
    return 'rgb(' + A.map(function (x, i) { return Math.round(x + (B[i] - x) * Math.max(0, Math.min(1, t))); }).join(',') + ')';
  }

  /* ---------- controls ---------- */
  function box() { return document.getElementById('controls'); }
  function ctl(label) {
    var d = document.createElement('div'); d.className = 'ctl';
    var l = document.createElement('label'); l.textContent = label; d.appendChild(l);
    box().appendChild(d); return d;
  }
  function slider(o) {
    var d = ctl(o.label), out = document.createElement('output'), inp = document.createElement('input');
    inp.type = 'range'; inp.min = o.min; inp.max = o.max; inp.step = o.step; inp.value = o.value;
    var id = 'lk' + (++uid); inp.id = id; d.querySelector('label').htmlFor = id;
    var show = o.fmt || function (v) { return fmt(v, (String(o.step).split('.')[1] || '').length); };
    function upd() { out.textContent = show(+inp.value); }
    upd(); d.appendChild(out); d.appendChild(inp);
    inp.addEventListener('input', function () { upd(); redraw(); });
    return {get value() { return +inp.value; }, set: function (v) { inp.value = v; upd(); }, el: inp};
  }
  function seg(o) {   // a row of toggle buttons: o.options = ['a', 'b'] or [[value, label], ...]
    var d = ctl(o.label), row = document.createElement('div'); row.className = 'seg';
    var val = o.value, btns = [];
    o.options.forEach(function (op) {
      var v = Array.isArray(op) ? op[0] : op, lab = Array.isArray(op) ? op[1] : op;
      var b = document.createElement('button'); b.type = 'button'; b.textContent = lab;
      b.setAttribute('aria-pressed', v === val ? 'true' : 'false');
      b.addEventListener('click', function () {
        val = v; btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); redraw();
      });
      btns.push(b); row.appendChild(b);
    });
    d.appendChild(row);
    return {get value() { return val; }};
  }
  function check(o) {
    var d = ctl(''); d.className = 'ctl check'; d.innerHTML = '';
    var inp = document.createElement('input'); inp.type = 'checkbox'; inp.checked = !!o.value;
    var id = 'lk' + (++uid); inp.id = id;
    var l = document.createElement('label'); l.htmlFor = id; l.textContent = o.label;
    d.appendChild(inp); d.appendChild(l);
    inp.addEventListener('change', redraw);
    return {get value() { return inp.checked; }};
  }

  /* ---------- charts ---------- */
  function svgEl(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function Chart(id, o) {
    this.host = document.getElementById(id);
    this.o = o || {};
    this.W = this.o.w || 640; this.H = this.o.h || 400;
    this.m = Object.assign({l: 62, r: 18, t: 14, b: 48}, this.o.margin || {});
    this.titleEl = document.createElement('div'); this.titleEl.className = 'ctitle';
    this.svg = svgEl('svg', {viewBox: '0 0 ' + this.W + ' ' + this.H, role: 'img'});
    this.legendEl = document.createElement('div'); this.legendEl.className = 'legend';
    this.host.appendChild(this.titleEl); this.host.appendChild(this.svg); this.host.appendChild(this.legendEl);
    this.clipId = 'clip' + (++uid);
  }
  Chart.prototype.X = function (x) {
    var o = this.o, a = this.m.l, b = this.W - this.m.r;
    if (o.logx) return a + (Math.log(x) - Math.log(o.xmin)) / (Math.log(o.xmax) - Math.log(o.xmin)) * (b - a);
    return a + (x - o.xmin) / (o.xmax - o.xmin) * (b - a);
  };
  Chart.prototype.Y = function (y) {
    var o = this.o, a = this.H - this.m.b, b = this.m.t;
    if (o.logy) return a - (Math.log(y) - Math.log(o.ymin)) / (Math.log(o.ymax) - Math.log(o.ymin)) * (a - b);
    return a - (y - o.ymin) / (o.ymax - o.ymin) * (a - b);
  };
  /* clear and draw the grid and axes; extra options override the ranges */
  Chart.prototype.frame = function (extra) {
    Object.assign(this.o, extra || {});
    var o = this.o, s = this.svg, self = this;
    while (s.firstChild) s.removeChild(s.firstChild);
    var defs = svgEl('defs', {}, s);
    var cp = svgEl('clipPath', {id: this.clipId}, defs);
    svgEl('rect', {x: this.m.l, y: this.m.t, width: this.W - this.m.l - this.m.r, height: this.H - this.m.t - this.m.b}, cp);
    this.gridG = svgEl('g', {}, s);
    this.plot = svgEl('g', {'clip-path': 'url(#' + this.clipId + ')'}, s);
    this.top = svgEl('g', {}, s);
    var x0 = this.m.l, x1 = this.W - this.m.r, y0 = this.H - this.m.b, y1 = this.m.t;
    var xt = o.xcats ? o.xcats.map(function (_, i) { return i; }) : (o.xticks || (o.logx ? logTicks(o.xmin, o.xmax) : ticks(o.xmin, o.xmax, o.nx || 7)));
    var yt = o.yticks || (o.logy ? logTicks(o.ymin, o.ymax) : ticks(o.ymin, o.ymax, o.ny || 6));
    if (!o.noGrid) {
      yt.forEach(function (t) { var y = self.Y(t); svgEl('line', {x1: x0, x2: x1, y1: y, y2: y, stroke: c.grid, 'stroke-width': 1}, self.gridG); });
      if (!o.xcats) xt.forEach(function (t) { var x = self.X(t); svgEl('line', {x1: x, x2: x, y1: y0, y2: y1, stroke: c.grid, 'stroke-width': 1}, self.gridG); });
    }
    svgEl('line', {x1: x0, x2: x1, y1: y0, y2: y0, stroke: c.muted, 'stroke-width': 1}, this.gridG);
    svgEl('line', {x1: x0, x2: x0, y1: y0, y2: y1, stroke: c.muted, 'stroke-width': 1}, this.gridG);
    var fx = o.xfmt || function (v) { return fmt(v, decimals(xt)); }, fy = o.yfmt || function (v) { return fmt(v, decimals(yt)); };
    xt.forEach(function (t) {
      var lab = o.xcats ? o.xcats[t] : fx(t);
      txt(s, self.X(t), y0 + 17, lab, {anchor: 'middle', fill: c.muted, size: 12.5});
    });
    yt.forEach(function (t) { txt(s, x0 - 7, self.Y(t) + 4, fy(t), {anchor: 'end', fill: c.muted, size: 12.5}); });
    if (o.xlabel) txt(s, (x0 + x1) / 2, this.H - 8, o.xlabel, {anchor: 'middle', fill: c.muted, size: 13});
    if (o.ylabel) {
      var t = txt(s, 0, 0, o.ylabel, {anchor: 'middle', fill: c.muted, size: 13});
      t.setAttribute('transform', 'translate(15,' + ((y0 + y1) / 2) + ') rotate(-90)');
    }
    this.legendEl.innerHTML = '';
    return this;
  };
  function decimals(arr) {
    var d = 0;
    arr.forEach(function (v) { var s = String(+v.toFixed(6)); if (s.indexOf('.') >= 0) d = Math.max(d, s.split('.')[1].length); });
    return Math.min(d, 3);
  }
  function logTicks(lo, hi) {
    var out = [];
    for (var e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++) {
      [1, 2, 5].forEach(function (m) { var v = m * Math.pow(10, e); if (v >= lo * 0.999 && v <= hi * 1.001) out.push(v); });
    }
    return out;
  }
  function txt(parent, x, y, s, o) {
    o = o || {};
    var t = svgEl('text', {x: x, y: y, 'text-anchor': o.anchor || 'start', fill: o.fill || c.ink,
      'font-size': o.size || 13, 'font-weight': o.weight || null, 'font-family': 'var(--f-ui)',
      'paint-order': o.halo ? 'stroke' : null, stroke: o.halo ? c.bg : null, 'stroke-width': o.halo ? 4 : null}, parent);
    t.textContent = s;
    return t;
  }
  Chart.prototype.line = function (pts, st) {
    st = st || {};
    var self = this, d = pts.filter(function (p) { return isFinite(p[1]) && isFinite(p[0]); })
      .map(function (p, i) { return (i ? 'L' : 'M') + self.X(p[0]).toFixed(2) + ',' + self.Y(p[1]).toFixed(2); }).join('');
    svgEl('path', {d: d, fill: 'none', stroke: st.color || c.blue, 'stroke-width': st.width || 2.4,
      'stroke-dasharray': st.dash || null, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: st.opacity || null},
      st.top ? this.top : this.plot);
    return this;
  };
  Chart.prototype.fn = function (f, st) {
    st = st || {};
    var a = st.from != null ? st.from : this.o.xmin, b = st.to != null ? st.to : this.o.xmax, n = st.n || 200, pts = [];
    for (var i = 0; i <= n; i++) { var x = a + (b - a) * i / n; pts.push([x, f(x)]); }
    return this.line(pts, st);
  };
  Chart.prototype.area = function (top, bottom, st) {
    st = st || {};
    var self = this, pts = top.concat(bottom.slice().reverse());
    svgEl('polygon', {points: pts.map(function (p) { return self.X(p[0]).toFixed(2) + ',' + self.Y(p[1]).toFixed(2); }).join(' '),
      fill: st.color || c.blue, 'fill-opacity': st.opacity == null ? 0.15 : st.opacity, stroke: 'none'}, this.plot);
    return this;
  };
  Chart.prototype.rect = function (x0, y0, x1, y1, st) {
    st = st || {};
    var X0 = this.X(x0), X1 = this.X(x1), Y0 = this.Y(y0), Y1 = this.Y(y1);
    svgEl('rect', {x: Math.min(X0, X1), y: Math.min(Y0, Y1), width: Math.abs(X1 - X0), height: Math.abs(Y1 - Y0),
      fill: st.color || c.blue, 'fill-opacity': st.opacity == null ? 1 : st.opacity, rx: st.rx || 0,
      stroke: st.stroke || 'none'}, st.top ? this.top : this.plot);
    return this;
  };
  Chart.prototype.bar = function (x, w, h, st) {   // bar centred at x with data width w from 0 to h
    return this.rect(x - w / 2, 0, x + w / 2, h, Object.assign({rx: 3}, st));
  };
  Chart.prototype.point = function (x, y, st) {
    st = st || {};
    svgEl('circle', {cx: this.X(x), cy: this.Y(y), r: st.r || 5.5, fill: st.color || c.ink,
      stroke: st.ring === false ? 'none' : c.bg, 'stroke-width': 2}, this.top);
    return this;
  };
  Chart.prototype.text = function (x, y, s, st) {
    st = st || {};
    txt(this.top, this.X(x) + (st.dx || 0), this.Y(y) + (st.dy || 0), s,
      {anchor: st.anchor, fill: st.color || c.ink, size: st.size || 13, weight: st.weight, halo: st.halo !== false});
    return this;
  };
  Chart.prototype.hline = function (y, st) { return this.line([[this.o.xmin, y], [this.o.xmax, y]], Object.assign({width: 1.2, color: c.grey, dash: '5 4'}, st)); };
  Chart.prototype.vline = function (x, st) { return this.line([[x, this.o.ymin], [x, this.o.ymax]], Object.assign({width: 1.2, color: c.grey, dash: '5 4'}, st)); };
  Chart.prototype.arrow = function (x0, y0, x1, y1, st) {
    st = st || {};
    var col = st.color || c.ink, w = st.width || 2;
    var A = [this.X(x0), this.Y(y0)], B = [this.X(x1), this.Y(y1)];
    svgEl('line', {x1: A[0], y1: A[1], x2: B[0], y2: B[1], stroke: col, 'stroke-width': w}, this.top);
    var g = this.top;
    function head(P, Q) {
      var ang = Math.atan2(Q[1] - P[1], Q[0] - P[0]), L = 10 + w * 1.5, sp = 0.45;
      var pts = [Q, [Q[0] - L * Math.cos(ang - sp), Q[1] - L * Math.sin(ang - sp)], [Q[0] - L * Math.cos(ang + sp), Q[1] - L * Math.sin(ang + sp)]];
      svgEl('polygon', {points: pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '), fill: col}, g);
    }
    head(A, B);
    if (st.both) head(B, A);
    return this;
  };
  /* clear the chart without axes (for custom drawings such as 3-D surfaces) */
  Chart.prototype.blank = function () {
    var s = this.svg; while (s.firstChild) s.removeChild(s.firstChild);
    this.plot = svgEl('g', {}, s); this.top = svgEl('g', {}, s); this.legendEl.innerHTML = '';
    return this;
  };
  Chart.prototype.raw = function (tag, attrs, top) { return svgEl(tag, attrs, top ? this.top : this.plot); };
  Chart.prototype.title = function (s) { this.titleEl.textContent = s; return this; };
  Chart.prototype.legend = function (items) {
    this.legendEl.innerHTML = items.map(function (it) {
      var kind = it.kind || 'line';
      return '<span><i class="' + kind + '" style="background:' + it.color + ';color:' + it.color + '"></i>' + it.label + '</span>';
    }).join('');
    return this;
  };
  function chart(id, o) { return new Chart(id, o); }

  /* ---------- a simple 3-D surface (painter's algorithm) ----------
     o: {f(x,y), x:[lo,hi], y:[lo,hi], z:[lo,hi], n, az, el, labels:[x,y,z], ticks:{x:[...],y:[...],z:[...]}}
     returns proj(x,y,z) -> [px, py] for drawing extra marks on top */
  function surface3d(ch, o) {
    ch.blank();
    var W = ch.W, H = ch.H, n = o.n || 34;
    var a = o.az * Math.PI / 180, e = o.el * Math.PI / 180;
    var d = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)];
    var r = [-Math.sin(a), Math.cos(a), 0];
    var u = [-Math.sin(e) * Math.cos(a), -Math.sin(e) * Math.sin(a), Math.cos(e)];
    var S = Math.min(W, H) * 0.30, cx = W / 2, cy = H / 2 + 10;
    function norm(x, y, z) {
      return [(x - o.x[0]) / (o.x[1] - o.x[0]) * 2 - 1, (y - o.y[0]) / (o.y[1] - o.y[0]) * 2 - 1, ((z - o.z[0]) / (o.z[1] - o.z[0]) * 2 - 1) * 0.8];
    }
    function proj(x, y, z) {
      var p = norm(x, y, z);
      return [cx + S * (p[0] * r[0] + p[1] * r[1] + p[2] * r[2]), cy - S * (p[0] * u[0] + p[1] * u[1] + p[2] * u[2]),
        p[0] * d[0] + p[1] * d[1] + p[2] * d[2]];
    }
    var g = ch.plot, quads = [];
    // floor box edges
    var fl = [[o.x[0], o.y[0]], [o.x[1], o.y[0]], [o.x[1], o.y[1]], [o.x[0], o.y[1]]].map(function (q) { return proj(q[0], q[1], o.z[0]); });
    svgEl('polygon', {points: fl.map(function (p) { return p[0] + ',' + p[1]; }).join(' '), fill: c.surface, stroke: c.rule}, g);
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
      var x0 = o.x[0] + (o.x[1] - o.x[0]) * i / n, x1 = o.x[0] + (o.x[1] - o.x[0]) * (i + 1) / n;
      var y0 = o.y[0] + (o.y[1] - o.y[0]) * j / n, y1 = o.y[0] + (o.y[1] - o.y[0]) * (j + 1) / n;
      var cs = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(function (q) { var z = o.f(q[0], q[1]); return proj(q[0], q[1], z).concat([z]); });
      var depth = (cs[0][2] + cs[1][2] + cs[2][2] + cs[3][2]) / 4, zm = (cs[0][3] + cs[1][3] + cs[2][3] + cs[3][3]) / 4;
      quads.push([depth, cs, zm]);
    }
    quads.sort(function (A, B) { return A[0] - B[0]; });
    quads.forEach(function (q) {
      var col = lerpColour(c.ramp0, c.ramp1, 0.15 + 0.85 * (q[2] - o.z[0]) / (o.z[1] - o.z[0]));
      svgEl('polygon', {points: q[1].map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '),
        fill: col, stroke: col, 'stroke-width': 0.6, 'fill-opacity': o.opacity || 1}, g);
    });
    // axes along the floor and up one corner
    var ax = [[[o.x[0], o.y[0], o.z[0]], [o.x[1], o.y[0], o.z[0]], o.labels[0], o.ticks.x, 'x'],
      [[o.x[0], o.y[0], o.z[0]], [o.x[0], o.y[1], o.z[0]], o.labels[1], o.ticks.y, 'y'],
      [[o.x[0], o.y[1], o.z[0]], [o.x[0], o.y[1], o.z[1]], o.labels[2], o.ticks.z, 'z']];
    ax.forEach(function (A) {
      var p0 = proj.apply(null, A[0]), p1 = proj.apply(null, A[1]);
      svgEl('line', {x1: p0[0], y1: p0[1], x2: p1[0], y2: p1[1], stroke: c.muted, 'stroke-width': 1}, ch.top);
      (A[3] || []).forEach(function (t) {
        var pt = A[4] === 'x' ? [t, o.y[0], o.z[0]] : A[4] === 'y' ? [o.x[0], t, o.z[0]] : [o.x[0], o.y[1], t];
        var p = proj.apply(null, pt), off = A[4] === 'z' ? [-8, 4] : [0, 15];
        txt(ch.top, p[0] + off[0], p[1] + off[1], fmt(t, 0), {anchor: A[4] === 'z' ? 'end' : 'middle', fill: c.muted, size: 11.5});
      });
      var m = proj((A[0][0] + A[1][0]) / 2, (A[0][1] + A[1][1]) / 2, (A[0][2] + A[1][2]) / 2);
      var lo = A[4] === 'z' ? [-52, -6] : [0, 34];
      txt(ch.top, m[0] + lo[0], m[1] + lo[1], A[2], {anchor: 'middle', fill: c.muted, size: 13});
    });
    return proj;
  }


  /* ---------- lifecycle ---------- */
  function redraw() { readColours(); redraws.forEach(function (f) { f(); }); postHeight(); }
  function postHeight() {
    var m = document.querySelector('.labpage');
    if (!m || window.parent === window) return;
    var h = Math.ceil(m.getBoundingClientRect().height) + 8;
    try { window.parent.postMessage({mfeLab: document.body.dataset.lab, height: h}, '*'); } catch (e) {}
  }
  function ready(f) {
    redraws.push(f);
    function go() { redraw(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
  window.addEventListener('load', postHeight);
  window.addEventListener('resize', postHeight);
  if (window.ResizeObserver) document.addEventListener('DOMContentLoaded', function () {
    var m = document.querySelector('.labpage'); if (m) new ResizeObserver(postHeight).observe(m);
  });
  function out(html) { var o = document.getElementById('out'); if (o) o.innerHTML = html; }

  return {slider: slider, seg: seg, check: check, chart: chart, ready: ready, redraw: redraw, out: out,
    fmt: fmt, money: money, surface3d: surface3d, txt: txt, ticks: ticks, lerpColour: lerpColour, c: c, svgEl: svgEl};
})();
