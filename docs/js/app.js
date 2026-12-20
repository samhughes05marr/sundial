/* Sundial: the House shows the day.
 * Plain JavaScript, no frameworks, no network. Everything is stored on this device.
 */
(function () {
  'use strict';

  var KEY = 'sundial.v1';
  var VERSION = '1.0.0';
  var app = document.getElementById('app');
  var toastEl = document.getElementById('toast');

  /* ---------- small helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function uid() { return Math.random().toString(36).slice(2, 9); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function hash(str) {
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  var ACTS = window.SD_ACTIVITIES || [];

  /* ---------- state ---------- */
  var S = null;
  var storageOK = true;
  var ui = { view: 'home', p: {}, last: Date.now(), parentUntil: 0, turn: null, pin: '', lastKey: '', goTimer: 0 };

  function kidDefaults(age) {
    var big = age >= 7, size = big ? 'big' : 'small', lists = {};
    Object.keys(SD.LIST_DEFAULTS).forEach(function (k) { lists[k] = SD.LIST_DEFAULTS[k][size].slice(); });
    return {
      lists: lists,
      collections: SD.COLLECTION_DEFAULTS[size].slice(),
      helperJobs: SD.HELPER_DEFAULTS[size].filter(function (j) { var hj = SD.HELPER_JOBS.find(function (x) { return x.id === j; }); return !hj || !hj.minAge || age >= hj.minAge; })
    };
  }
  function newKid(i, age) {
    var d = kidDefaults(age);
    return {
      id: 'k' + uid(), name: '', age: age, avatar: SD.AVATARS[(i * 5 + 1) % SD.AVATARS.length], colour: SD.KID_COLOURS[i % SD.KID_COLOURS.length],
      reads: age >= 7, bedtime: age >= 7 ? 1200 : 1170, lists: d.lists, collections: d.collections, helperJobs: d.helperJobs,
      skill: null, chose: false, entries: { books: [], tastes: [], helper: [], moving: [] }
    };
  }
  function defaults() {
    return {
      v: 1, setupDone: false, pin: null,
      family: {
        parents: [{ id: 'p1', name: '' }, { id: 'p2', name: '' }],
        kids: [], baby: { name: 'Bub', naps: 1 },
        times: { wake: 390, lunch: 720, nap: 750, napLen: 120, dinner: 1050 }
      },
      answers: clone(SD.ANSWER_DEFAULTS),
      rules: clone(SD.RULE_DEFAULTS),
      bucket: SD.BUCKET_DEFAULTS.map(function (b, i) { return { id: 'b' + i, e: b[0], t: b[1], done: null }; }),
      ideas: [], custom: [], hidden: [], picks: {}, recent: [], screenShort: 0,
      today: null, lastBackup: null,
      prefs: { chime: true, keepAwake: false, showTimes: true }
    };
  }
  function upgrade(d) {
    var base = defaults();
    if (!d || typeof d !== 'object') return base;
    var out = Object.assign(base, d);
    out.family = Object.assign(defaults().family, d.family || {});
    out.family.times = Object.assign(defaults().family.times, (d.family || {}).times || {});
    out.family.baby = Object.assign(defaults().family.baby, (d.family || {}).baby || {});
    out.answers = Object.assign(clone(SD.ANSWER_DEFAULTS), d.answers || {});
    out.prefs = Object.assign(defaults().prefs, d.prefs || {});
    (out.family.kids || []).forEach(function (k) {
      k.entries = Object.assign({ books: [], tastes: [], helper: [], moving: [] }, k.entries || {});
      k.lists = Object.assign(kidDefaults(k.age).lists, k.lists || {});
    });
    return out;
  }
  function load() {
    var data = null;
    try { var raw = localStorage.getItem(KEY); if (raw) data = JSON.parse(raw); } catch (e) { storageOK = false; }
    S = upgrade(data);
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); storageOK = true; } catch (e) { storageOK = false; }
  }

  /* ---------- time ---------- */
  function dateKey(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function nowMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; }
  function fmt(min) { min = Math.round(min); var h = Math.floor(min / 60) % 24, m = ((min % 60) + 60) % 60, ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (m ? ':' + String(m).padStart(2, '0') : '') + ap; }
  function toHHMM(min) { min = Math.round(min); return String(Math.floor(min / 60) % 24).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0'); }
  function fromHHMM(s) { var p = String(s).split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
  function dayNumber() { var d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  function longDate() { return new Date().toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' }); }
  function shortDay() { return new Date().toLocaleDateString('en-AU', { weekday: 'long' }); }

  /* ---------- family helpers ---------- */
  function kids() { return S.family.kids; }
  function kidById(id) { return kids().find(function (k) { return k.id === id; }); }
  function baby() { return (S.family.baby.name || '').trim(); }
  function babyName() { return baby() || 'the baby'; }
  function parents() { return S.family.parents.filter(function (p) { return (p.name || '').trim(); }); }
  function parentOn() {
    var t = T(), p = parents().find(function (x) { return x.id === t.on; }) || parents()[0];
    return p ? p.name : 'your grown-up';
  }
  function bigKid() { return kids().slice().sort(function (a, b) { return b.age - a.age; })[0]; }
  function smallKid() { return kids().slice().sort(function (a, b) { return a.age - b.age; })[0]; }
  function fill(s, html) {
    var e = html ? esc : function (x) { return x; };
    var b = bigKid(), sm = smallKid();
    return String(s)
      .replace(/\{baby\}/g, e(babyName()))
      .replace(/\{p\}/g, e(parentOn()))
      .replace(/\{big\}/g, e(b ? b.name : 'the big kid'))
      .replace(/\{small\}/g, e(sm ? sm.name : 'the little kid'))
      .replace(/\{bigAge\}/g, b ? b.age : 8);
  }
  function picker() {
    var ks = kids().slice().sort(function (a, b) { return b.age - a.age; });
    if (!ks.length) return null;
    return ks[dayNumber() % ks.length];
  }
  function pickerTomorrow() {
    var ks = kids().slice().sort(function (a, b) { return b.age - a.age; });
    if (!ks.length) return null;
    return ks[(dayNumber() + 1) % ks.length];
  }

  /* ---------- today ---------- */
  function freshToday(prev) {
    return {
      date: dateKey(), day: 'home', weather: prev ? prev.weather : 'nice', carried: !!prev && prev.weather !== 'nice',
      on: prev ? prev.on : 'p1', working: false, workUntil: 'lunch', noMess: false,
      bub: false, bubAt: 0, bubUpAt: 0, adj: {}, skip: [], trip: null, checks: {},
      screen: { used: 0, start: 0 }, deals: {}
    };
  }
  function T() {
    if (!S.today || S.today.date !== dateKey()) {
      S.today = freshToday(S.today);
      if (S.screenShort) { S.today.screen.used = S.screenShort; S.screenShort = 0; }
      save();
    }
    return S.today;
  }

  /* ---------- the day engine ---------- */
  function tplKey(t) {
    if (t.day === 'cosy') return 'cosy';
    if (t.weather === 'hot') return 'hot';
    if (t.weather === 'rain' || t.weather === 'storm') return 'wet';
    return 'home';
  }
  function anchors() {
    var f = S.family.times;
    return { W: f.wake, L: f.lunch, N: f.nap, NE: f.nap + f.napLen, D: f.dinner };
  }
  function blocks() {
    var t = T(), A = anchors();
    var list = SD.TEMPLATES[tplKey(t)].blocks
      .filter(function (b) { return t.skip.indexOf(b.id) < 0; })
      .map(function (b) { var o = Object.assign({}, b); o.start = A[b.at[0]] + b.at[1] + (t.adj[b.id] || 0); return o; });
    for (var k = 1; k < list.length; k++) if (list[k].start <= list[k - 1].start) list[k].start = list[k - 1].start + 1;
    return list;
  }
  function latestBedtime() {
    var bt = kids().map(function (k) { return k.bedtime || 1200; });
    return bt.length ? Math.max.apply(null, bt) : 1230;
  }
  function cur() {
    var t = T(), bl = blocks(), m = nowMin(), i = 0;
    for (var k = 0; k < bl.length; k++) if (bl[k].start <= m) i = k;
    // Quiet Time lasts as long as the baby sleeps (up to 90 extra minutes)
    if (t.bub && i > 0 && bl[i - 1].nap && t.bubAt && t.bubAt < Date.now() - 1000) {
      var after = bl[i];
      var asleepBeforeEnd = new Date(t.bubAt);
      var sleptAtMin = asleepBeforeEnd.getHours() * 60 + asleepBeforeEnd.getMinutes();
      if (sleptAtMin < after.start && m - after.start < 90) i = i - 1;
    }
    var sched = bl[i];
    var b = sched;
    if (t.trip && SD.TRIPS[t.trip.type]) b = Object.assign({}, SD.TRIPS[t.trip.type], { start: t.trip.at });
    var night = m >= latestBedtime() + 30 || m < S.family.times.wake - 45;
    return { bl: bl, i: i, b: b, sched: sched, next: bl[i + 1] || null, night: night, m: m };
  }
  function blockKey() {
    var t = T(), c = cur();
    return [t.date, c.b.id, c.night, t.bub, t.weather, t.day, t.working, !!t.trip, t.noMess, Math.floor(c.m / 10)].join('|');
  }
  function skyFor(c) {
    var t = T();
    if (c.night) return 'night';
    var sky = c.b.sky;
    if (sky === 'quiet' || sky === 'dusk') return sky;
    if (t.weather === 'storm' && !t.trip) return 'storm';
    if (t.weather === 'rain' && !t.trip) return 'rain';
    return sky;
  }

  /* day actions */
  function adjustTo(id, startMin) {
    var t = T(), b = blocks().find(function (x) { return x.id === id; });
    if (!b) return;
    t.adj[id] = (t.adj[id] || 0) + (startMin - b.start);
  }
  function runLate() {
    var t = T(), m = nowMin();
    blocks().forEach(function (b) { if (b.start > m) t.adj[b.id] = (t.adj[b.id] || 0) + 30; });
    save();
  }
  function nextNow() {
    var c = cur(); if (!c.next) return;
    adjustTo(c.next.id, Math.floor(c.m)); save();
  }
  function jumpTo(id) {
    var t = T(), c = cur(), j = c.bl.findIndex(function (b) { return b.id === id; });
    if (j <= c.i) return;
    for (var k = c.i + 1; k < j; k++) t.skip.push(c.bl[k].id);
    adjustTo(id, Math.floor(c.m)); save();
  }
  function backOnSchedule() { var t = T(); t.adj = {}; t.skip = []; save(); }
  function bubAsleep() {
    var t = T(); t.bub = true; t.bubAt = Date.now(); t.bubUpAt = 0;
    var c = cur(), q = c.bl.findIndex(function (b) { return b.nap; });
    if (q > c.i && !t.trip && c.m >= S.family.times.nap - 90) jumpTo(c.bl[q].id);
    save();
  }
  function bubAwake() {
    var t = T(), c = cur();
    var wasNap = c.b.nap && !t.trip;
    t.bub = false; t.bubUpAt = Date.now();
    if (wasNap && c.next) adjustTo(c.next.id, Math.floor(c.m));
    save();
  }

  /* ---------- screen time ---------- */
  function screenLimit() { return T().day === 'cosy' ? S.answers.cosyScreenMinutes : S.answers.screenMinutes; }
  function screenRunning() { return !!T().screen.start; }
  function screenLeftMs() {
    var s = T().screen;
    return screenLimit() * 60000 - s.used * 60000 - (s.start ? Date.now() - s.start : 0);
  }
  function screenLeftText() {
    var ms = Math.max(0, screenLeftMs()), m = Math.ceil(ms / 60000);
    return m >= 60 ? (Math.floor(m / 60) + ' hr ' + (m % 60 ? (m % 60) + ' min' : '')).trim() : m + ' min';
  }
  function screenAllowedNow() { var t = T(), c = cur(); return !t.trip && !c.night && !!c.b.screens; }
  function screenStart() { var s = T().screen; if (!s.start && screenLeftMs() > 0) { s.start = Date.now(); save(); keepAwake(true); } }
  function screenStop() { var s = T().screen; if (s.start) { s.used += (Date.now() - s.start) / 60000; s.start = 0; save(); } }

  /* ---------- activities & the deck ---------- */
  function allActs() { return ACTS.concat(S.custom || []); }
  function actById(id) { return allActs().find(function (a) { return a.id === id; }); }
  function eligible(ctx) {
    var t = T(), w = t.weather, b = ctx.b, ages = ctx.kids.map(function (k) { return k.age; });
    return allActs().filter(function (a) {
      var fl = a.flags || [];
      if (S.hidden.indexOf(a.id) >= 0) return false;
      // the youngest age is a safety line; older kids can stretch 2 years past the top (most cards have a "make it harder")
      if (ages.some(function (x) { return x < a.age[0] || x > a.age[1] + 2; })) return false;
      if (ctx.both) { if (a.who === 'solo') return false; } else if (a.who === 'together') return false;
      if (a.bubUp && (t.bub || !baby())) return false;
      if (a.onlyStorm && w !== 'storm') return false;
      if (a.onlyWet && !(w === 'rain' || w === 'storm')) return false;
      if (w === 'storm' && (a.place === 'out' || a.place === 'beach' || fl.indexOf('water') >= 0)) return false;
      if (w === 'rain' && a.place === 'out' && !a.wet) return false;
      if (b.place === 'beach') { if (!(a.place === 'beach' || a.travel)) return false; }
      else if (b.place === 'trip') { if (!(a.travel || a.trip)) return false; }
      else {
        if (a.place === 'beach' || a.trip) return false;
        if (b.strict && b.place === 'in' && a.place === 'out' && !(a.onlyWet && w === 'rain')) return false;
      }
      if (b.quietOnly || t.bub) { if (!a.quiet || a.energy === 'active') return false; }
      if (b.calm && a.energy === 'active') return false;
      if (b.easy && (a.help > 0 || a.mess > 1)) return false;
      if (t.working && !t.trip && (a.help > 0 || fl.indexOf('water') >= 0 || fl.indexOf('cook') >= 0)) return false;
      if (t.noMess && a.mess > 1) return false;
      return true;
    });
  }
  function score(a, ctx) {
    var t = T(), b = ctx.b, s = Math.random() * 2;
    if (b.energy && a.energy === b.energy) s += 1.5;
    if (b.place === 'out') { if (a.place === 'out') s += 1.6; else if (a.place === 'either') s += 0.6; else s -= 0.6; }
    if (b.place === 'in' && a.place !== 'out') s += 0.6;
    if (b.splash && a.hot && a.place !== 'in') s += 2.5;
    if (t.weather === 'hot' && a.hot) s += 0.4;
    if (a.onlyWet && (t.weather === 'rain' || t.weather === 'storm')) s += 1.4;
    if (a.onlyStorm && t.weather === 'storm') s += 1.4;
    if (ctx.both && a.who === 'together') s += 1;
    if (a.custom) s += 0.8;
    var r = S.recent.indexOf(a.id);
    if (r >= 0) s -= 2.5 - r * 0.08;
    return s;
  }
  function dealCards(ctx, exclude) {
    exclude = exclude || [];
    var pool = eligible(ctx).filter(function (a) { return exclude.indexOf(a.id) < 0; });
    if (pool.length < 3) pool = eligible(ctx);
    var ranked = pool.map(function (a) { return { a: a, s: score(a, ctx) }; }).sort(function (x, y) { return y.s - x.s; });
    var out = [], kinds = {};
    ranked.forEach(function (r) { if (out.length < 3 && !kinds[r.a.kind]) { out.push(r.a); kinds[r.a.kind] = 1; } });
    ranked.forEach(function (r) { if (out.length < 3 && out.indexOf(r.a) < 0) out.push(r.a); });
    out.forEach(function (a) { S.recent = [a.id].concat(S.recent.filter(function (x) { return x !== a.id; })).slice(0, 18); });
    return out;
  }
  function deckCtx(whoIds) {
    var ks = whoIds.map(kidById).filter(Boolean);
    return { kids: ks, both: ks.length > 1, b: cur().b, key: whoIds.join('+') };
  }
  function ctxSig(ctx) { var t = T(); return [ctx.b.id, t.weather, t.bub, t.working, t.noMess, t.day].join('|'); }
  function getDeal(ctx) {
    var t = T(), d = t.deals[ctx.key], sig = ctxSig(ctx);
    if (d && d.sig === sig && d.ids.every(actById)) return d;
    d = { sig: sig, ids: dealCards(ctx).map(function (a) { return a.id; }), shuffled: false };
    t.deals[ctx.key] = d; save();
    return d;
  }

  /* ---------- sound, speech, wake ---------- */
  var actx = null, voice = null;
  function audio() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { actx = null; } return actx; }
  function chime() {
    if (!S.prefs.chime) return;
    var c = audio(); if (!c) return;
    var t0 = c.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
      var o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + i * 0.16);
      g.gain.exponentialRampToValueAtTime(0.22, t0 + i * 0.16 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.16 + 1.1);
      o.connect(g); g.connect(c.destination); o.start(t0 + i * 0.16); o.stop(t0 + i * 0.16 + 1.2);
    });
  }
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    var vs = speechSynthesis.getVoices();
    voice = vs.find(function (v) { return /en[-_]AU/i.test(v.lang); }) || vs.find(function (v) { return /en[-_]GB/i.test(v.lang); }) || vs.find(function (v) { return /^en/i.test(v.lang); }) || null;
  }
  function speak(text) {
    if (!('speechSynthesis' in window)) { toast('This device can\'t read aloud, sorry.'); return; }
    var clean = String(text).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu, '').replace(/\s+/g, ' ').trim();
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(clean);
    if (!voice) pickVoice();
    if (voice) u.voice = voice;
    u.lang = voice ? voice.lang : 'en-AU'; u.rate = 0.92; u.pitch = 1.05;
    speechSynthesis.speak(u);
  }
  var wakeLock = null;
  function keepAwake(on) {
    try {
      if (on && 'wakeLock' in navigator && !wakeLock) navigator.wakeLock.request('screen').then(function (l) { wakeLock = l; l.addEventListener('release', function () { wakeLock = null; }); }).catch(function () {});
      if (!on && wakeLock) { wakeLock.release(); wakeLock = null; }
    } catch (e) {}
  }
  function wantAwake() { return S.prefs.keepAwake || screenRunning() || (ui.turn && ui.turn.end); }

  /* ---------- toast ---------- */
  var toastTimer = 0;
  function toast(msg, undoAction) {
    toastEl.innerHTML = '<span>' + esc(msg) + '</span>' + (undoAction ? '<button data-a="undo">Undo</button>' : '');
    toastEl.classList.add('show');
    ui.undo = undoAction || null;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); ui.undo = null; }, undoAction ? 6000 : 3200);
  }

  /* ---------- navigation ---------- */
  function go(view, p) { ui.view = view; ui.p = p || {}; render(); window.scrollTo(0, 0); }
  function isParentView(v) { return v.indexOf('p-') === 0; }
  function isKidView(v) { return !isParentView(v) && v.indexOf('setup') !== 0 && v !== 'pin' && v !== 'pinreset'; }

  /* ---------- UI pieces ---------- */
  function sayBtn(text, cls, label) {
    return '<button class="say ' + (cls || '') + '" data-a="say" data-say="' + esc(text) + '" aria-label="' + esc(label || 'Read it to me') + '">🔊' + (label ? '<span>' + esc(label) + '</span>' : '') + '</button>';
  }
  function avatar(k, cls) { return '<span class="av ' + (cls || '') + '" style="--kc:' + esc(k.colour) + '">' + esc(k.avatar) + '</span>'; }
  function backBtn(view, label, data) {
    var extra = '';
    if (data) Object.keys(data).forEach(function (k) { extra += ' data-' + k + '="' + esc(data[k]) + '"'; });
    return '<button class="back" data-a="go" data-v="' + view + '"' + extra + '>‹ ' + esc(label || 'Back') + '</button>';
  }
  function homeBtn() { return '<button class="homebtn" data-a="go" data-v="home" aria-label="Home">☀️ Home</button>'; }
  function kidTop(title, back) {
    return '<header class="ktop">' + (back || homeBtn()) + '<h2>' + title + '</h2><span class="ktop-sp"></span></header>';
  }

  function sunPath(c, opts) {
    opts = opts || {};
    var bl = c.bl, n = bl.length, t = T();
    var P0 = [60, 255], P1 = [500, -75], P2 = [940, 255];
    function pt(x) { var u = 1 - x; return [u * u * P0[0] + 2 * u * x * P1[0] + x * x * P2[0], u * u * P0[1] + 2 * u * x * P1[1] + x * x * P2[1]]; }
    var ts = bl.map(function (_, k) { return 0.03 + 0.94 * (n === 1 ? 0.5 : k / (n - 1)); });
    var frac = 0, i = c.i;
    if (!t.trip && bl[i + 1]) frac = clamp((c.m - bl[i].start) / (bl[i + 1].start - bl[i].start), 0, 1);
    var tSun = ts[i] + (ts[i + 1] !== undefined ? (ts[i + 1] - ts[i]) * frac * 0.85 : 0);
    var prog = '';
    for (var s = 0; s <= 40; s++) { var p = pt(ts[0] + (tSun - ts[0]) * s / 40); prog += (s ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    var full = 'M' + P0.join(' ') + ' Q' + P1.join(' ') + ' ' + P2.join(' ');
    var sky = skyFor(c), moon = sky === 'quiet' || sky === 'dusk' || sky === 'night';
    var svg = '<svg class="sunpath" viewBox="0 0 1000 330" role="img" aria-label="Today: ' + esc(bl.map(function (b) { return b.label; }).join(', then ')) + '">';
    svg += '<path d="' + full + '" class="sp-track"/>';
    if (!opts.mark) svg += '<path d="' + prog + '" class="sp-prog"/>';
    bl.forEach(function (b, k) {
      var p = pt(ts[k]), isCur = !opts.mark && k === i, isMark = opts.mark === b.id, past = !opts.mark && k < i;
      var cls = 'sp-b' + (isCur ? ' cur' : '') + (past ? ' past' : '') + (isMark ? ' mark' : '');
      svg += '<g class="' + cls + '" transform="translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')">';
      if (isCur || isMark) {
        svg += '<g class="sp-sun' + (moon && isCur ? ' moon' : '') + '">';
        if (!(moon && isCur)) for (var r = 0; r < 12; r++) svg += '<rect class="ray" x="-4" y="-78" width="8" height="20" rx="4" transform="rotate(' + (r * 30) + ')"/>';
        svg += '<circle r="54" class="disc"/></g>';
        svg += '<text class="sp-e big" text-anchor="middle" dominant-baseline="central" y="2">' + esc(isCur && t.trip ? c.b.e : b.e) + '</text>';
      } else {
        svg += '<circle r="34" class="dot"/><text class="sp-e" text-anchor="middle" dominant-baseline="central" y="2">' + esc(b.e) + '</text>';
      }
      var anc = p[0] < 260 ? 'start' : (p[0] > 740 ? 'end' : 'middle'), lx = anc === 'start' ? -40 : (anc === 'end' ? 40 : 0);
      var ref = opts.mark ? bl.findIndex(function (x) { return x.id === opts.mark; }) : i;
      var above = !isCur && !isMark && (k - ref) % 2 === 0 && p[1] < 150;
      svg += '<text class="sp-l' + (above ? ' up' : '') + '" text-anchor="' + anc + '" x="' + lx + '" y="' + (isCur || isMark ? 86 : (above ? -48 : 64)) + '">' + esc(isCur && t.trip ? c.b.label : b.label) + '</text>';
      svg += '</g>';
    });
    svg += '</svg>';
    return svg;
  }

  function cardMeta(a, reads) {
    var place = { in: ['🏡', 'Inside'], out: ['🌳', 'Outside'], either: ['🔁', 'In or out'], beach: ['🏖️', 'Beach'] }[a.place] || ['🔁', 'Anywhere'];
    var chips = [['⏱️', a.min + ' min', a.min], place];
    if (a.mess === 2) chips.push(['🧽', 'Messy']); else if (a.mess === 1) chips.push(['🧽', 'Bit messy']);
    if (a.help === 2) chips.push(['🙋', 'Grown-up stays']); else if (a.help === 1) chips.push(['🙋', 'Grown-up helps start']);
    if (a.who === 'together') chips.push(['👫', 'Together']);
    return '<span class="chips">' + chips.map(function (c) { return '<span class="chip">' + c[0] + (reads ? ' ' + esc(c[1]) : (c[2] ? ' ' + c[2] : '')) + '</span>'; }).join('') + '</span>';
  }
  function flagIcons(a) { return (a.flags || []).map(function (f) { return SD.FLAGS[f] ? '<span class="fi" title="' + esc(fill(SD.FLAGS[f].t)) + '">' + SD.FLAGS[f].e + '</span>' : ''; }).join(''); }
  function actSay(a, full) {
    var s = a.t + '. ';
    if (full) {
      if (a.need && a.need.length) s += 'You need: ' + a.need.join(', ') + '. ';
      (a.steps || []).forEach(function (st, i) { s += 'Step ' + (i + 1) + '. ' + st[1] + ' '; });
      (a.flags || []).forEach(function (f) { if (SD.FLAGS[f]) s += 'Remember: ' + fill(SD.FLAGS[f].t) + ' '; });
    } else {
      s += a.min + ' minutes. ' + ({ in: 'Inside.', out: 'Outside.', either: 'Inside or outside.', beach: 'At the beach.' }[a.place] || '');
    }
    return s;
  }

  /* ---------- views ---------- */
  var V = {};

  V.home = function () {
    var t = T(), c = cur();
    if (c.night) return vNight();
    var b = c.b, next = c.next, banners = [];
    if (t.bub && baby()) banners.push('<div class="banner b-shh">🌙 <b>Shh, ' + esc(baby()) + ' is sleeping.</b> Quiet voices.</div>');
    if (t.bubUpAt && Date.now() - t.bubUpAt < 180000 && baby()) banners.push('<div class="banner b-bub">👶 <b>' + esc(baby()) + ' is awake!</b> Small things away, up high. 🧺</div>');
    if (t.working) {
      var ub = c.bl.find(function (x) { return x.id === t.workUntil; });
      banners.push('<div class="banner b-work">💻 <b>' + esc(parentOn()) + ' is working' + (ub ? ' until ' + esc(ub.label) : '') + '.</b> Hurt or scared? Go straight away. Anything else? Ask the House first.</div>');
    }
    if (screenRunning()) banners.push('<button class="banner b-screen" data-a="answer" data-q="screens">📺 Screen time: <b data-live="screenLeft">' + screenLeftText() + '</b> left</button>');

    var sayNow = 'Now it\'s ' + b.label + '. ' + fill(b.desc) + (t.trip ? '' : (next ? ' Next is ' + next.label + '.' : ''));
    var listKey = b.list, lists = '';
    if (listKey) lists = checklists(listKey);
    var nextHTML = '';
    if (t.trip) {
      nextHTML = '<div class="next"><span class="eyebrow">At home now</span><span class="next-e">' + c.sched.e + '</span><b>' + esc(c.sched.label) + '</b></div>';
    } else if (next) {
      var soon = next.start - c.m <= 15;
      nextHTML = '<div class="next"><span class="eyebrow">Next</span><span class="next-e">' + next.e + '</span><b>' + esc(next.label) + '</b>' +
        (soon ? '<span class="soon">⏳ Soon</span>' : (S.prefs.showTimes ? '<span class="at">about ' + fmt(next.start) + '</span>' : '')) + '</div>';
    }
    var dayTag = t.day === 'cosy' ? '<span class="daytag">🛋️ Cosy day</span>' : (t.weather !== 'nice' ? '<span class="daytag">' + { hot: '🔥 Hot day', rain: '🌧️ Rainy day', storm: '⛈️ Stormy day' }[t.weather] + '</span>' : '');

    return '<div class="kid home">' +
      '<header class="htop"><div class="brand"><span class="brand-sun"></span>' + esc(shortDay()) + dayTag + '</div>' +
      '<button class="grownups" data-a="unlock">🔒 Grown-ups</button></header>' +
      '<section class="skyband">' + sunPath(c) + '</section>' +
      (banners.length ? '<div class="banners">' + banners.join('') + '</div>' : '') +
      '<div class="homegrid"><div class="col-now">' +
      '<section class="now' + (b.nap ? ' is-quiet' : '') + '"><div class="now-main"><div class="now-e">' + b.e + '</div>' +
      '<div class="now-txt"><div class="eyebrow">Now</div><h1>' + esc(b.label) + '</h1><p>' + esc(fill(b.desc)) + '</p></div>' +
      sayBtn(sayNow, 'big', '') + '</div>' + lists + '</section>' + nextHTML + '</div>' +
      '<nav class="acts">' +
      '<button class="act act-bored" data-a="bored"><span class="act-e">🎲</span><span class="act-l">I\'m bored</span></button>' +
      '<button class="act act-ask" data-a="go" data-v="ask"><span class="act-e">🏠</span><span class="act-l">Ask the House</span></button>' +
      '<button class="act act-sort" data-a="go" data-v="sort"><span class="act-e">🤝</span><span class="act-l">Sort it out</span></button>' +
      '<button class="act act-summer" data-a="summer"><span class="act-e">⭐</span><span class="act-l">My Summer</span></button>' +
      '</nav></div>' +
      '<footer class="kfoot"><button data-a="go" data-v="rules">📜 Our rules</button>' +
      '<button data-a="sayButtons">🔊 What do the buttons do?</button></footer>' +
      '</div>';
  };

  function checklists(listKey) {
    var t = T();
    return '<div class="clists">' + kids().map(function (k) {
      var items = (k.lists[listKey] || []).filter(function (id) { return SD.ITEMS[id]; });
      if (!items.length) return '';
      var done = (t.checks[k.id] || {})[listKey] || [];
      var all = items.every(function (i) { return done.indexOf(i) >= 0; });
      return '<div class="clist' + (all ? ' all' : '') + '" style="--kc:' + esc(k.colour) + '">' +
        '<div class="clist-who">' + avatar(k, 'sm') + '<span>' + esc(k.name) + '</span>' + (all ? '<span class="clist-done">✨ All done!</span>' : '') + '</div>' +
        '<div class="clist-items">' + items.map(function (id) {
          var it = SD.ITEMS[id], d = done.indexOf(id) >= 0;
          return '<button class="ci' + (d ? ' done' : '') + '" data-a="check" data-k="' + k.id + '" data-l="' + listKey + '" data-i="' + id + '" aria-pressed="' + d + '">' +
            '<span class="ci-e">' + it.e + '</span><span class="ci-t">' + esc(it.t) + '</span></button>';
        }).join('') + '</div></div>';
    }).join('') + '</div>';
  }

  function vNight() {
    return '<div class="kid night"><header class="htop"><div class="brand"><span class="brand-sun moon"></span>' + esc(shortDay()) + '</div>' +
      '<button class="grownups" data-a="unlock">🔒 Grown-ups</button></header>' +
      '<section class="nightcard"><div class="moonbig">🌙</div><h1>Sleep time</h1><p>The House is sleeping too. See you in the morning!</p>' +
      sayBtn('Sleep time. The House is sleeping too. See you in the morning!', 'big', '') + '</section></div>';
  }

  /* I'm bored */
  V['bored-who'] = function () {
    var ks = kids();
    return '<div class="kid">' + kidTop('Who\'s bored?') +
      '<div class="who">' + ks.map(function (k) {
        return '<button class="whobtn" data-a="boredFor" data-ids="' + k.id + '" style="--kc:' + esc(k.colour) + '">' + avatar(k, 'xl') + '<span>' + esc(k.name) + '</span></button>';
      }).join('') +
      (ks.length > 1 ? '<button class="whobtn both" data-a="boredFor" data-ids="' + ks.map(function (k) { return k.id; }).join(',') + '"><span class="av xl duo">' + ks.slice(0, 2).map(function (k) { return esc(k.avatar); }).join('') + '</span><span>' + (ks.length === 2 ? 'Both of us' : 'All of us') + '</span></button>' : '') +
      '</div></div>';
  };

  V.bored = function (p) {
    var ids = String(p.ids).split(',');
    var ctx = deckCtx(ids), d = getDeal(ctx), t = T();
    var reads = ctx.kids.some(function (k) { return k.reads; });
    var names = ctx.kids.map(function (k) { return k.name; }).join(' & ');
    var cards = d.ids.map(actById).filter(Boolean);
    var why = [];
    if (t.bub) why.push('🌙 quiet ones: ' + esc(baby()) + '\'s asleep');
    if (t.working) why.push('💻 ones you can do on your own');
    if (t.weather === 'hot' && ctx.b.place === 'in') why.push('🧊 inside: too hot');
    if (t.weather === 'storm') why.push('⛈️ inside: storm');
    var title = (cards.length ? 'Pick one, ' : 'Hmm, ') + esc(names) + '!';
    var html = '<div class="kid bored">' + kidTop(title, backBtn(kids().length > 1 ? 'bored-who' : 'home', kids().length > 1 ? 'Who' : 'Home')) +
      (why.length ? '<p class="why">' + why.join(' · ') + '</p>' : '') +
      '<div class="cards">' + cards.map(function (a, n) {
        return '<div class="card" style="--n:' + n + '"><button class="card-main" data-a="card" data-id="' + esc(a.id) + '" data-ids="' + esc(ids.join(',')) + '">' +
          '<span class="card-e">' + esc(a.e) + '</span><span class="card-t">' + esc(a.t) + '</span>' + cardMeta(a, reads) +
          (reads && a.steps && a.steps[0] ? '<span class="card-s">' + esc(a.steps[0][1]) + '</span>' : '') +
          '<span class="card-pics" aria-hidden="true">' + (a.steps || []).slice(0, 5).map(function (st) { return '<i>' + esc(st[0]) + '</i>'; }).join('') + '</span>' +
          '<span class="card-flags">' + flagIcons(a) + '</span></button>' + sayBtn(actSay(a), 'card-say', '') + '</div>';
      }).join('') + '</div>';
    if (!cards.length) html += '<p class="empty">No cards fit right now. Ask a grown-up, or try Sort it out.</p>';
    html += '<div class="deckbar">' + (d.shuffled
      ? '<span class="deck-note">That\'s your shuffle used. Pick one of these, or be a <button class="linkbtn" data-a="summerHelper" data-ids="' + esc(ids.join(',')) + '">Helper 🤝</button></span>'
      : '<button class="pill" data-a="shuffle" data-ids="' + esc(ids.join(',')) + '">🔀 Shuffle <small>(1 left)</small></button>') +
      '<button class="pill ghost" data-a="go" data-v="idea" data-ids="' + esc(ids.join(',')) + '">💡 I have an idea</button></div></div>';
    return html;
  };

  V.card = function (p) {
    var a = actById(p.id); if (!a) return V.home();
    var ids = String(p.ids || '').split(',').filter(Boolean);
    var ks = ids.map(kidById).filter(Boolean);
    var reads = ks.length ? ks.some(function (k) { return k.reads; }) : true;
    var showHarder = a.harder && ks.some(function (k) { return k.age >= 7; });
    var showRoles = a.roles && (ks.length > 1 || a.who === 'together');
    return '<div class="kid carddetail">' + kidTop('', backBtn('bored', '3 cards', { ids: ids.join(',') })) +
      '<article class="detail"><div class="d-hero"><span class="d-e">' + esc(a.e) + '</span><div><h1>' + esc(a.t) + '</h1>' + cardMeta(a, true) + '</div></div>' +
      sayBtn(actSay(a, true), 'wide', 'Read it to me') +
      ((a.flags || []).length ? '<ul class="flags">' + a.flags.map(function (f) { var F = SD.FLAGS[f]; return F ? '<li><span>' + F.e + '</span>' + esc(fill(F.t)) + '</li>' : ''; }).join('') + '</ul>' : '') +
      (a.need && a.need.length ? '<h3>You need</h3><ul class="need">' + a.need.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<h3>You need</h3><p class="need-none">Nothing! Just you.</p>') +
      '<h3>How</h3><ol class="steps">' + (a.steps || []).map(function (s) { return '<li><span class="st-e">' + esc(s[0]) + '</span><span>' + esc(s[1]) + '</span></li>'; }).join('') + '</ol>' +
      (showRoles ? '<div class="tip roles"><b>👫 Together:</b> ' + esc(a.roles) + '</div>' : '') +
      (showHarder ? '<div class="tip harder"><b>⭐ Make it harder:</b> ' + esc(a.harder) + '</div>' : '') +
      (a.by ? '<div class="tip idea">💡 Idea from ' + esc(a.by) + '</div>' : '') +
      '<button class="gobtn" data-a="letsgo" data-id="' + esc(a.id) + '">Go! ▶</button></article></div>';
  };

  V.go = function (p) {
    var a = actById(p.id) || { e: '☀️', t: '' };
    return '<div class="kid gonow"><div class="go-sun"><span>' + esc(a.e) + '</span></div><h1>Off you go!</h1><p class="go-t">' + esc(a.t) + '</p>' +
      '<p class="go-sub">The House will be here when you\'re done.</p><button class="pill big" data-a="go" data-v="home">☀️ Back to the House</button></div>';
  };

  V.idea = function (p) {
    var ks = String(p.ids || '').split(',').map(kidById).filter(Boolean);
    return '<div class="kid idea">' + kidTop('💡 Your idea', backBtn('bored', 'Cards', { ids: p.ids || '' })) +
      '<form class="form kidform" data-form="idea" data-ids="' + esc(p.ids || '') + '">' +
      '<label>What\'s it called?<input name="t" maxlength="50" required placeholder="e.g. Sock monster hunt"></label>' +
      '<label>How do you play? <small>(optional)</small><textarea name="how" maxlength="300" rows="3" placeholder="First you..."></textarea></label>' +
      '<fieldset><legend>Where?</legend><div class="seg">' +
      '<label><input type="radio" name="place" value="in" checked><span>🏡 Inside</span></label>' +
      '<label><input type="radio" name="place" value="out"><span>🌳 Outside</span></label>' +
      '<label><input type="radio" name="place" value="either"><span>🔁 Both</span></label></div></fieldset>' +
      '<fieldset><legend>Whose idea?</legend><div class="seg">' + kids().map(function (k, i) {
        return '<label><input type="radio" name="by" value="' + k.id + '"' + ((ks[0] ? ks[0].id === k.id : i === 0) ? ' checked' : '') + '><span>' + esc(k.avatar) + ' ' + esc(k.name) + '</span></label>';
      }).join('') + '</div></fieldset>' +
      '<p class="hint">A grown-up says OK, then it goes in the deck.</p>' +
      '<button class="gobtn" type="submit">Send to the grown-ups 💌</button></form></div>';
  };

  /* Ask the House */
  V.ask = function () {
    return '<div class="kid ask">' + kidTop('Ask the House') +
      '<div class="qgrid">' + SD.ASK.map(function (q) {
        var txt = fill(q.q);
        return '<div class="qtile' + (q.id === 'hurt' ? ' hurt' : '') + '"><button class="q-main" data-a="answer" data-q="' + q.id + '"><span class="q-e">' + q.e + '</span><span class="q-t">' + esc(txt) + '</span></button>' + sayBtn(txt, 'mini', '') + '</div>';
      }).join('') + '</div>' +
      '<div class="askfoot"><button class="pill ghost" data-a="go" data-v="rules">📜 Our house rules</button></div></div>';
  };

  function answer(q) {
    var t = T(), c = cur(), A = S.answers, p = parentOn();
    function nextWith(pred) { for (var k = c.i + 1; k < c.bl.length; k++) if (pred(c.bl[k])) return c.bl[k]; return null; }
    switch (q) {
      case 'screens': {
        var left = screenLeftMs(), lim = screenLimit();
        if (screenRunning()) return { v: 'yes', text: 'Screen time is on. ' + screenLeftText() + ' left. When the timer ends, it goes off the first time.', act: '<button class="pill" data-a="screenStop">⏹ We\'re finished early</button>' };
        if (left <= 1000) return { v: 'notyet', text: 'Screens are finished for today. Next screen time is tomorrow.', when: null };
        if (screenAllowedNow()) {
          var mins = Math.ceil(left / 60000);
          return { v: 'yes', text: 'Yes! It\'s screen time. You have ' + mins + ' minutes. Start the timer when the show goes on.',
            act: A.screenStarter === 'kids' ? '<button class="pill big" data-a="screenStart">▶ Start screen time (' + mins + ' min)</button>' : '<p class="hint">Ask a grown-up to start the timer.</p>' };
        }
        var nb = nextWith(function (b) { return b.screens; });
        if (nb) return { v: 'notyet', text: 'Not yet. Screens are at ' + nb.label + '.' + (t.day === 'cosy' ? '' : ' Up to ' + lim + ' minutes.'), when: nb };
        return { v: 'notyet', text: 'Not today. Screens are at Quiet Time tomorrow.', when: null };
      }
      case 'snack': {
        var extra = A.fruitAnytime ? ' Fruit and water are always OK.' : ' Water is always OK.';
        if (c.b.snack) return { v: 'yes', text: 'Yes, it\'s snack time! ' + A.snackText };
        var ns = nextWith(function (b) { return b.snack; });
        if (ns) return { v: 'notyet', text: 'Not yet. Next snack is at ' + ns.label + '.' + extra, when: ns };
        return { v: 'notyet', text: A.snackText + extra };
      }
      case 'outside': {
        if (t.trip) return { v: 'yes', text: 'You\'re out already! Stay where ' + p + ' can see you.' };
        if (t.weather === 'storm') return { v: 'no', text: 'Not in a storm. When thunder roars, go indoors.' };
        if (c.night) return { v: 'no', text: 'It\'s night time. Outside again tomorrow.' };
        if (t.weather === 'rain') return { v: 'ask', text: 'It\'s raining. Ask a grown-up. Puddles are fine when there\'s no thunder.' };
        if (t.weather === 'hot' && (c.b.hotMid || (c.b.strict && c.b.place === 'in'))) {
          var no = nextWith(function (b) { return b.place === 'out'; });
          return { v: 'notyet', text: 'Too hot right now.' + (no ? ' Outside again at ' + no.label + '.' : ''), when: no };
        }
        if (c.b.list === 'wind') return { v: 'notyet', text: 'Not now. It\'s wind-down time. Outside again tomorrow.' };
        return { v: 'yes', text: 'Yes! ' + A.outsideText + ' 🧴 Sunscreen, 🧢 hat, 💧 water.' + (t.bub && baby() ? ' Quiet games: ' + baby() + ' is asleep.' : '') };
      }
      case 'water': {
        if (t.weather === 'storm') return { v: 'no', text: 'Not in a storm. When thunder roars, go indoors.' };
        if (t.working) return { v: 'notyet', text: 'Not now. ' + A.waterText + ' ' + p + ' is working.', when: c.bl.find(function (b) { return b.id === t.workUntil; }) };
        if (c.b.splash) return { v: 'ask', text: 'It\'s Splash & Play! Get a grown-up to come and watch first.' };
        return { v: 'ask', text: A.waterText + ' Ask a grown-up.' };
      }
      case 'treat': return { v: 'info', text: A.treatText };
      case 'friend': return { v: 'ask', text: A.friendText };
      case 'first': {
        var pk = picker(), tm = pickerTomorrow();
        if (!pk) return { v: 'info', text: 'Take turns!' };
        return { v: 'info', text: 'Today\'s Picker is ' + pk.name + '. ' + pk.name + ' chooses first: the first turn, which game, which book.' + (tm && tm.id !== pk.id ? ' Tomorrow it\'s ' + tm.name + '.' : ''), who: pk };
      }
      case 'interrupt': {
        if (t.working) {
          var ub = c.bl.find(function (b) { return b.id === t.workUntil; });
          return { v: 'notyet', text: p + ' is working' + (ub ? ' until ' + ub.label : '') + '. Hurt or scared? Go straight away. Anything else? Ask the House first, then knock gently.', when: ub };
        }
        return { v: 'yes', text: 'Yes. Say "excuse me" and wait for a gap.' };
      }
      case 'bedtime': return { v: 'info', text: kids().map(function (k) { return k.name + ': ' + fmt(k.bedtime) + ', because you\'re ' + k.age + '.'; }).join(' ') + ' Fair isn\'t the same: when you\'re older, bedtime is later.' };
      case 'hurt': return { v: 'hurt', text: 'Go to a grown-up straight away. Always. Even if they\'re working or on the phone.' };
    }
    return { v: 'info', text: '' };
  }
  var VERDICT = { yes: ['✅', 'Yes!'], notyet: ['⏳', 'Not yet'], no: ['✋', 'No'], ask: ['🙋', 'Ask a grown-up'], info: ['📜', 'The House says'], hurt: ['🩹', 'Get a grown-up now'] };

  V.answer = function (p) {
    var q = SD.ASK.find(function (x) { return x.id === p.q; }) || SD.ASK[0];
    var a = answer(q.id), vd = VERDICT[a.v], c = cur();
    var qtxt = fill(q.q);
    return '<div class="kid answer v-' + a.v + '">' + kidTop('', backBtn('ask', 'Questions')) +
      '<article class="ans"><p class="ans-q"><span>' + q.e + '</span>' + esc(qtxt) + '</p>' +
      '<div class="verdict"><span class="vd-e">' + vd[0] + '</span><span class="vd-t">' + vd[1] + '</span></div>' +
      (a.who ? '<div class="pickerbig">' + avatar(a.who, 'xl') + '<b>' + esc(a.who.name) + '</b></div>' : '') +
      '<p class="ans-text">' + esc(a.text) + '</p>' +
      sayBtn((a.text.toLowerCase().indexOf(vd[1].toLowerCase().replace(/[!.]/g, '')) === 0 ? '' : vd[1].replace(/[!.]$/, '') + '. ') + a.text, 'wide', 'Read it to me') +
      (a.when ? '<div class="whenpath"><span class="eyebrow">When</span>' + sunPath(c, { mark: a.when.id }) + '</div>' : '') +
      (a.act || '') +
      (a.v === 'notyet' || a.v === 'no' ? '<button class="pill ghost" data-a="bored">🎲 Something to do now</button>' : '') +
      '</article></div>';
  };

  V.screendone = function () {
    return '<div class="kid screendone"><div class="go-sun tv"><span>📺</span></div><h1>Screen time\'s finished!</h1>' +
      '<p class="go-sub">Switch it off the first time. 💪</p>' + sayBtn('Screen time is finished! Switch it off the first time.', 'wide', 'Read it to me') +
      '<div class="row"><button class="pill big" data-a="bored">🎲 What now? 3 ideas</button><button class="pill ghost" data-a="go" data-v="home">☀️ Back to the House</button></div></div>';
  };

  V.rules = function () {
    return '<div class="kid rules">' + kidTop('Our house rules') + '<ol class="rulelist">' + S.rules.map(function (r) {
      var txt = fill(r.t);
      return '<li><span class="r-e">' + esc(r.e) + '</span><div><b>' + esc(txt) + '</b>' + (r.f ? '<small>If we forget: ' + esc(fill(r.f)) + '</small>' : '') + '</div>' + sayBtn(txt + (r.f ? ' If we forget: ' + fill(r.f) : ''), 'mini', '') + '</li>';
    }).join('') + '</ol><p class="hint center">We agreed these together. The House remembers them for us.</p></div>';
  };

  /* Sort it out */
  V.sort = function (p) {
    var step = +(p.step || 0), ks = kids(), pk = picker();
    var hurt = '<button class="hurtbar" data-a="answer" data-q="hurt">🩹 Someone hurt? Get a grown-up now.</button>';
    var steps = ['Stop & breathe', 'Say what you want', 'Pick a fix'];
    var dots = '<div class="stepdots">' + steps.map(function (s, i) { return '<span class="' + (i === step ? 'on' : (i < step ? 'done' : '')) + '">' + (i + 1) + '</span>'; }).join('') + '</div>';
    var body = '';
    if (step === 0) {
      body = '<h1>First: stop and breathe</h1><div class="breathe"><div class="b-ring"></div><span class="b-in">Breathe in…</span><span class="b-out">…and out</span></div>' +
        '<p class="center">Three big slow breaths, together.</p>' + sayBtn('Stop. Let\'s take three big, slow breaths together. Breathe in. And out.', 'wide', 'Read it to me') +
        '<button class="gobtn" data-a="go" data-v="sort" data-step="1">Next ▶</button>';
    } else if (step === 1) {
      body = '<h1>Each say what you want</h1><p class="center">Tap your animal when it\'s your turn to talk. Everyone else listens.' + (pk ? ' <b>' + esc(pk.name) + '</b> is today\'s Picker, so they go first.' : '') + '</p>' +
        '<div class="who talk">' + ks.map(function (k) { return '<button class="whobtn' + (ui.p.talk === k.id ? ' talking' : '') + '" data-a="talk" data-k="' + k.id + '" style="--kc:' + esc(k.colour) + '">' + avatar(k, 'xl') + '<span>' + esc(k.name) + '</span>' + (ui.p.talk === k.id ? '<em>🎤 Talking</em>' : '') + '</button>'; }).join('') + '</div>' +
        sayBtn('Each say what you want. One person talks, everyone else listens.' + (pk ? ' ' + pk.name + ' goes first today.' : ''), 'wide', 'Read it to me') +
        '<button class="gobtn" data-a="go" data-v="sort" data-step="2">Next ▶</button>';
    } else {
      var fixes = [['turn', '⏳', 'Take turns'], ['swap', '🔄', 'Swap or trade'], ['together', '🤝', 'Do it together'], ['else', '🎲', 'Do something else'], ['grownup', '🙋', 'Get a grown-up']];
      body = '<h1>Pick a fix</h1><div class="fixes">' + fixes.map(function (f) {
        return '<div class="qtile"><button class="q-main" data-a="fix" data-f="' + f[0] + '"><span class="q-e">' + f[1] + '</span><span class="q-t">' + f[2] + '</span></button>' + sayBtn(f[2], 'mini', '') + '</div>';
      }).join('') + '</div>';
    }
    return '<div class="kid sort">' + kidTop('Sort it out', step ? backBtn('sort', 'Back', { step: step - 1 }) : null) + hurt + dots + '<section class="sortbody">' + body + '</section></div>';
  };

  V.fixed = function (p) {
    var msg = p.f === 'grownup' ? 'Go and get ' + parentOn() + '. Say: "We tried. We need help."' : 'Nice fixing! You sorted it out yourselves.';
    return '<div class="kid gonow"><div class="go-sun"><span>' + (p.f === 'grownup' ? '🙋' : '🙌') + '</span></div><h1>' + esc(msg) + '</h1>' +
      sayBtn(msg, 'wide', 'Read it to me') + '<button class="pill big" data-a="go" data-v="home">☀️ Back to the House</button></div>';
  };

  V.turn = function () {
    var tu = ui.turn, ks = kids(), pk = picker();
    if (!tu || (!tu.end && !tu.over && !tu.paused)) {
      var first = (tu && tu.first) || (pk ? pk.id : (ks[0] && ks[0].id));
      var mins = (tu && tu.mins) || 5;
      ui.turn = { first: first, mins: mins };
      return '<div class="kid turn">' + kidTop('Turn timer', backBtn('sort', 'Back', { step: 2 })) +
        '<section class="sortbody"><h2>Who goes first?</h2><div class="who sm">' + ks.map(function (k) {
          return '<button class="whobtn' + (k.id === first ? ' sel' : '') + '" data-a="turnFirst" data-k="' + k.id + '" style="--kc:' + esc(k.colour) + '">' + avatar(k, 'lg') + '<span>' + esc(k.name) + '</span>' + (pk && pk.id === k.id ? '<em>Today\'s Picker</em>' : '') + '</button>';
        }).join('') + '</div><h2>How long is a turn?</h2><div class="seg big">' + [3, 5, 10, 15].map(function (m) {
          return '<button class="segb' + (m === mins ? ' sel' : '') + '" data-a="turnMins" data-m="' + m + '">' + m + ' min</button>';
        }).join('') + '</div><button class="gobtn" data-a="turnStart">Start ▶</button></section></div>';
    }
    var who = kidById(tu.order[tu.idx]) || ks[0], nextKid = kidById(tu.order[(tu.idx + 1) % tu.order.length]);
    if (tu.over) {
      return '<div class="kid turn">' + kidTop('Turn timer') + '<section class="sortbody center"><div class="go-sun"><span>🔄</span></div>' +
        '<h1>Swap! ' + esc(nextKid ? nextKid.name + '\'s turn' : 'Next turn') + '</h1>' + sayBtn('Swap! It\'s ' + (nextKid ? nextKid.name : 'the next person') + '\'s turn.', 'wide', 'Read it to me') +
        '<div class="row"><button class="pill big" data-a="turnNext">▶ Start ' + esc(nextKid ? nextKid.name : 'next') + '\'s turn</button><button class="pill ghost" data-a="turnDone">✅ We\'re done</button></div></section></div>';
    }
    var left = tu.paused ? tu.pausedLeft : Math.max(0, tu.end - Date.now());
    return '<div class="kid turn">' + kidTop('Turn timer') + '<section class="sortbody center">' +
      '<div class="ring" style="--kc:' + esc(who.colour) + '">' + ringSVG(left / (tu.mins * 60000)) + '<div class="ring-in">' + avatar(who, 'xl') + '<b data-live="turnLeft">' + mmss(left) + '</b></div></div>' +
      '<h1>' + esc(who.name) + '\'s turn</h1><div class="row"><button class="pill" data-a="turnPause">' + (tu.paused ? '▶ Keep going' : '⏸ Pause') + '</button><button class="pill ghost" data-a="turnDone">⏹ Stop</button></div></section></div>';
  };
  function ringSVG(f) {
    f = clamp(f, 0, 1); var C = 2 * Math.PI * 90;
    return '<svg viewBox="0 0 200 200" class="ringsvg"><circle cx="100" cy="100" r="90" class="r-bg"/><circle cx="100" cy="100" r="90" class="r-fg" data-live="turnRing" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - f)).toFixed(1) + '" transform="rotate(-90 100 100)"/></svg>';
  }
  function mmss(ms) { var s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); }

  /* My Summer */
  V['summer-who'] = function () {
    return '<div class="kid">' + kidTop('My Summer') + '<div class="who">' + kids().map(function (k) {
      return '<button class="whobtn" data-a="go" data-v="summer" data-k="' + k.id + '" style="--kc:' + esc(k.colour) + '">' + avatar(k, 'xl') + '<span>' + esc(k.name) + '</span></button>';
    }).join('') + '<button class="whobtn bucketbtn" data-a="go" data-v="bucket"><span class="av xl">🧺</span><span>Family bucket list</span></button></div></div>';
  };

  V.summer = function (p) {
    var k = kidById(p.k); if (!k) return V['summer-who']();
    if (!k.chose) return V['summer-choose'](p);
    var back = backBtn(kids().length > 1 ? 'summer-who' : 'home', kids().length > 1 ? 'Who' : 'Home');
    return '<div class="kid summer" style="--kc:' + esc(k.colour) + '">' + kidTop(avatar(k, 'sm') + ' ' + esc(k.name) + '\'s summer', back) +
      '<div class="colgrid">' + k.collections.map(function (cid) { return colTile(k, cid); }).join('') +
      '<button class="coltile bucket" data-a="go" data-v="bucket"><span class="ct-e">🧺</span><span class="ct-n">Family bucket list</span><span class="ct-prev">' + S.bucket.filter(function (b) { return b.done; }).map(function (b) { return esc(b.e); }).join('') + '</span></button>' +
      '</div><div class="center"><button class="linkbtn" data-a="go" data-v="animal" data-k="' + k.id + '">🐾 Change my animal</button> <button class="linkbtn" data-a="go" data-v="summer-choose" data-k="' + k.id + '">✏️ Change my collections</button></div></div>';
  };
  function colTile(k, cid) {
    var C = SD.COLLECTIONS[cid]; if (!C) return '';
    var prev = '';
    if (cid === 'books') prev = k.entries.books.slice(-14).map(function (b) { return '<i class="spine" style="--sc:' + esc(b.c) + '"></i>'; }).join('');
    if (cid === 'tastes') prev = k.entries.tastes.slice(-12).map(function (x) { return esc(x.e); }).join('');
    if (cid === 'helper') prev = k.entries.helper.slice(-12).map(function () { return '🖐️'; }).join('');
    if (cid === 'moving') prev = k.entries.moving.slice(-12).map(function (x) { return esc(x.e); }).join('');
    if (cid === 'skill') prev = k.skill ? esc(k.skill.name) + ' · ' + SD.SKILL_STEPS[k.skill.step][0] : 'Pick a skill';
    return '<button class="coltile c-' + cid + '" data-a="go" data-v="col" data-k="' + k.id + '" data-c="' + cid + '"><span class="ct-e">' + C.e + '</span><span class="ct-n">' + C.name + '</span><span class="ct-prev">' + (prev || '<em>Empty for now</em>') + '</span></button>';
  }

  V.animal = function (p) {
    var k = kidById(p.k); if (!k) return V.home();
    var taken = kids().filter(function (x) { return x.id !== k.id; }).map(function (x) { return x.avatar; });
    return '<div class="kid choose" style="--kc:' + esc(k.colour) + '">' + kidTop('Pick your animal', backBtn('summer', 'Back', { k: k.id })) +
      '<div class="avgrid big">' + SD.AVATARS.map(function (a) {
        var t = taken.indexOf(a) >= 0;
        return '<button class="avpick' + (k.avatar === a ? ' sel' : '') + '" data-a="kidAnimal" data-k="' + k.id + '" data-av="' + a + '"' + (t ? ' disabled aria-label="Taken"' : '') + '>' + a + '</button>';
      }).join('') + '</div></div>';
  };
  V['summer-choose'] = function (p) {
    var k = kidById(p.k); if (!k) return V.home();
    var sel = ui.p.sel || k.collections.slice();
    ui.p.sel = sel;
    return '<div class="kid choose">' + kidTop('Pick 2 or 3 collections', backBtn(kids().length > 1 ? 'summer-who' : 'home', 'Back')) +
      '<p class="center">' + avatar(k, 'sm') + ' What do you want to collect this summer, ' + esc(k.name) + '?</p>' +
      '<div class="colgrid">' + Object.keys(SD.COLLECTIONS).map(function (cid) {
        var C = SD.COLLECTIONS[cid], on = sel.indexOf(cid) >= 0;
        return '<div class="qtile"><button class="coltile pick' + (on ? ' sel' : '') + '" data-a="colToggle" data-c="' + cid + '" data-k="' + k.id + '" aria-pressed="' + on + '"><span class="ct-e">' + C.e + '</span><span class="ct-n">' + C.name + '</span><span class="ct-prev">' + esc(C.blurb) + '</span>' + (on ? '<span class="tick">✔</span>' : '') + '</button>' + sayBtn(C.name + '. ' + C.blurb, 'mini', '') + '</div>';
      }).join('') + '</div><button class="gobtn" data-a="colSave" data-k="' + k.id + '"' + (sel.length < 1 ? ' disabled' : '') + '>That\'s my summer ✔</button></div>';
  };

  var SPINES = ['#E2714A', '#1F8A8A', '#F6B93B', '#8C6BC8', '#7FA88B', '#D2483F', '#3B7DD8', '#F49B7A'];
  V.col = function (p) {
    var k = kidById(p.k), C = SD.COLLECTIONS[p.c]; if (!k || !C) return V.home();
    var back = backBtn('summer', k.name + '\'s summer', { k: k.id });
    var top = kidTop(C.e + ' ' + C.name, back);
    var body = '<p class="blurb">' + esc(C.blurb) + sayBtn(C.blurb, 'mini', '') + '</p>';
    if (p.c === 'books') {
      var bs = k.entries.books;
      body += '<div class="shelf">' + (bs.length ? chunk(bs, 12).map(function (row) {
        return '<div class="shelf-row">' + row.map(function (b) { return '<span class="book" style="--sc:' + esc(b.c) + '"><span>' + esc(b.t || '') + '</span></span>'; }).join('') + '</div>';
      }).join('') : '<div class="shelf-row empty"><em>Your shelf is waiting for its first book.</em></div>') + '</div>' +
        '<form class="form addbook" data-form="book" data-k="' + k.id + '">' +
        (k.reads ? '<label>Book title <small>(optional)</small><input name="t" maxlength="60" placeholder="e.g. The 13-Storey Treehouse"></label>' : '') +
        '<div class="swatches">' + SPINES.map(function (c, i) { return '<label><input type="radio" name="c" value="' + c + '"' + (i === bs.length % SPINES.length ? ' checked' : '') + '><span style="background:' + c + '"></span></label>'; }).join('') + '</div>' +
        '<button class="gobtn" type="submit">📚 I finished a book!</button><p class="hint center">Reading together counts too.</p></form>';
    } else if (p.c === 'tastes') {
      var counts = {};
      k.entries.tastes.forEach(function (x) { counts[x.f] = counts[x.f] || { e: x.e, n: 0 }; counts[x.f].n++; });
      body += '<div class="plate">' + (Object.keys(counts).length ? Object.keys(counts).map(function (f) {
        return '<span class="stamp" title="' + esc(f) + '"><span>' + esc(counts[f].e) + '</span><small>' + esc(f) + '</small><i>' + new Array(Math.min(counts[f].n, 10) + 1).join('•') + '</i></span>';
      }).join('') : '<em>Your plate is empty. What will you be brave with?</em>') + '</div>' +
        '<h3 class="center">I tasted…</h3><div class="foodgrid">' + SD.FOODS.map(function (f) {
          return '<button class="food" data-a="taste" data-k="' + k.id + '" data-e="' + f[0] + '" data-f="' + esc(f[1]) + '"><span>' + f[0] + '</span><small>' + esc(f[1]) + '</small></button>';
        }).join('') + '</div>' +
        (k.reads ? '<form class="form inline" data-form="taste" data-k="' + k.id + '"><input name="f" maxlength="30" placeholder="Something else…"><button class="pill" type="submit">Add</button></form>' : '') +
        '<p class="hint center">One tiny taste counts. Spitting it out politely is OK. It can take lots of tries to like something.</p>';
    } else if (p.c === 'helper') {
      var jobs = k.helperJobs.map(function (j) { return SD.HELPER_JOBS.find(function (x) { return x.id === j; }); }).filter(Boolean);
      body += '<h3 class="center">I helped by…</h3><div class="foodgrid jobs">' + jobs.map(function (j) {
        return '<button class="food" data-a="helped" data-k="' + k.id + '" data-j="' + j.id + '"><span>' + j.e + '</span><small>' + esc(fill(j.t)) + '</small></button>';
      }).join('') + '<button class="food other" data-a="helped" data-k="' + k.id + '" data-j="other"><span>✨</span><small>Something else</small></button></div>' +
        '<div class="hands" style="--kc:' + esc(k.colour) + '">' + (k.entries.helper.length ? k.entries.helper.map(function (h, i) { return '<span class="hand" style="--r:' + ((i * 37) % 30 - 15) + 'deg">🖐️</span>'; }).join('') : '<em>Your Helper wall is ready for its first hand.</em>') + '</div>' +
        '<div class="center"><button class="linkbtn" data-a="go" data-v="jobs" data-k="' + k.id + '">✏️ Change my Helper jobs</button></div>';
    } else if (p.c === 'moving') {
      body += '<div class="foodgrid">' + SD.MOVES.map(function (m) {
        return '<button class="food" data-a="moved" data-k="' + k.id + '" data-e="' + m[0] + '" data-m="' + esc(m[1]) + '"><span>' + m[0] + '</span><small>' + esc(m[1]) + '</small></button>';
      }).join('') + '</div><div class="ribbon">' + (k.entries.moving.length ? k.entries.moving.map(function (x) { return '<span>' + esc(x.e) + '</span>'; }).join('') : '<em>Stamp something you did today!</em>') + '</div>';
    } else if (p.c === 'skill') {
      if (!k.skill) {
        var list = SD.SKILLS[k.age >= 7 ? 'big' : 'small'];
        body += '<h3 class="center">What do you want to learn?</h3><div class="skilllist">' + list.map(function (s) {
          return '<div class="qtile"><button class="q-main" data-a="skillPick" data-k="' + k.id + '" data-s="' + esc(s) + '"><span class="q-t">' + esc(s) + '</span></button>' + sayBtn(s, 'mini', '') + '</div>';
        }).join('') + '</div>' +
          (k.reads ? '<form class="form inline" data-form="skill" data-k="' + k.id + '"><input name="s" maxlength="50" placeholder="Something else…"><button class="pill" type="submit">Pick</button></form>' : '');
      } else {
        body += '<h2 class="center skillname">' + esc(k.skill.name) + '</h2><ol class="climb">' + SD.SKILL_STEPS.map(function (s, i) {
          var st = i < k.skill.step ? 'done' : (i === k.skill.step ? 'here' : '');
          return '<li class="' + st + '"><button data-a="skillStep" data-k="' + k.id + '" data-i="' + i + '"><span>' + s[0] + '</span>' + esc(s[1]) + '</button></li>';
        }).reverse().join('') + '</ol><p class="hint center">Tap the step you\'ve reached. Going back down is fine too.</p>' +
          '<div class="center"><button class="linkbtn" data-a="skillClear" data-k="' + k.id + '">✏️ Learn something else</button></div>';
      }
    }
    return '<div class="kid col c-' + p.c + '" style="--kc:' + esc(k.colour) + '">' + top + '<section class="colbody">' + body + '</section></div>';
  };
  function chunk(a, n) { var out = []; for (var i = 0; i < a.length; i += n) out.push(a.slice(i, i + n)); return out; }

  V.jobs = function (p) {
    var k = kidById(p.k); if (!k) return V.home();
    return '<div class="kid choose">' + kidTop('My Helper jobs', backBtn('col', 'Helper', { k: k.id, c: 'helper' })) +
      '<p class="center">Pick 2 or 3 jobs that are yours.</p><div class="foodgrid jobs">' + SD.HELPER_JOBS.filter(function (j) { return !j.minAge || k.age >= j.minAge; }).map(function (j) {
        var on = k.helperJobs.indexOf(j.id) >= 0;
        return '<button class="food' + (on ? ' sel' : '') + '" data-a="jobToggle" data-k="' + k.id + '" data-j="' + j.id + '" aria-pressed="' + on + '"><span>' + j.e + '</span><small>' + esc(fill(j.t)) + '</small></button>';
      }).join('') + '</div><button class="gobtn" data-a="go" data-v="col" data-k="' + k.id + '" data-c="helper">Done ✔</button></div>';
  };

  V.bucket = function () {
    return '<div class="kid bucket">' + kidTop('🧺 Family bucket list') + '<p class="center">Things to do together this summer. Tick them off as a family.</p>' +
      '<div class="bgrid">' + S.bucket.map(function (b) {
        return '<div class="qtile"><button class="btile' + (b.done ? ' done' : '') + '" data-a="bucketToggle" data-id="' + b.id + '" aria-pressed="' + !!b.done + '"><span class="q-e">' + esc(b.e) + '</span><span class="q-t">' + esc(b.t) + '</span>' +
          (b.done ? '<span class="bstamp">✔ ' + esc(new Date(b.done).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })) + '</span>' : '') + '</button>' + sayBtn(b.t, 'mini', '') + '</div>';
      }).join('') + '</div></div>';
  };

  /* ---------- PIN ---------- */
  V.pin = function (p) {
    var mode = p.mode || 'unlock';
    var title = { unlock: 'Grown-ups only', set: 'Choose a 4-digit PIN', confirm: 'Type it again' }[mode];
    var top = mode === 'unlock' ? '<button class="back" data-a="go" data-v="home">‹ Back to kids</button>' : (p.setup ? '<button class="back" data-a="setupGo" data-step="5">‹ Back</button>' : '<button class="back" data-a="go" data-v="p-family">‹ Cancel</button>');
    return '<div class="pinview">' + top +
      '<div class="pinbox"><div class="pin-lock">🔒</div><h1>' + title + '</h1>' +
      (mode !== 'unlock' ? '<p class="hint">Something the kids won\'t guess. Not 1234!</p>' : '') +
      '<div class="pindots' + (p.bad ? ' shake' : '') + '">' + [0, 1, 2, 3].map(function (i) { return '<span class="' + (i < ui.pin.length ? 'on' : '') + '"></span>'; }).join('') + '</div>' +
      '<div class="keypad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(function (d) {
        if (d === '') return '<span></span>';
        return '<button data-a="key" data-d="' + d + '">' + d + '</button>';
      }).join('') + '</div>' +
      (mode === 'unlock' ? '<button class="linkbtn" data-a="go" data-v="pinreset">Forgot the PIN?</button>' : '') + '</div></div>';
  };
  V.pinreset = function () {
    var a = 12 + Math.floor(Math.random() * 7), b = 13 + Math.floor(Math.random() * 7);
    ui.resetAns = a * b;
    return '<div class="pinview"><button class="back" data-a="go" data-v="pin">‹ Back</button><div class="pinbox"><div class="pin-lock">🧮</div>' +
      '<h1>Grown-up check</h1><p>What is ' + a + ' × ' + b + '?</p><form class="form inline" data-form="pinreset"><input name="ans" inputmode="numeric" autocomplete="off" required><button class="pill" type="submit">Check</button></form>' +
      '<p class="hint">Then you can choose a new PIN. Your family\'s settings stay as they are.</p></div></div>';
  };

  /* ---------- Parent area ---------- */
  var PTABS = [['p-today', '☀️ Today'], ['p-house', '🏠 House'], ['p-kids', '🧒 Kids'], ['p-acts', '🎲 Activities'], ['p-family', '⚙️ Family'], ['p-guide', '📖 Guide']];
  function pframe(active, inner) {
    var pending = S.ideas.length;
    return '<div class="parent"><header class="ptop"><div class="ptitle"><span class="brand-sun"></span>Sundial <small>Grown-ups</small></div>' +
      '<button class="pill kidsbtn" data-a="lock">Back to kids ▶</button></header>' +
      '<nav class="ptabs">' + PTABS.map(function (t) { return '<button class="' + (t[0] === active ? 'on' : '') + '" data-a="go" data-v="' + t[0] + '">' + t[1] + (t[0] === 'p-acts' && pending ? ' <b class="badge">' + pending + '</b>' : '') + '</button>'; }).join('') + '</nav>' +
      '<main class="pmain">' + (storageOK ? '' : '<div class="warn">⚠️ This browser isn\'t letting Sundial save. Add it to your home screen, or check private-browsing mode.</div>') + inner + '</main></div>';
  }
  function chip(action, label, on, data) {
    var extra = '';
    Object.keys(data || {}).forEach(function (k) { extra += ' data-' + k + '="' + esc(data[k]) + '"'; });
    return '<button class="segb' + (on ? ' sel' : '') + '" data-a="' + action + '"' + extra + ' aria-pressed="' + !!on + '">' + label + '</button>';
  }
  function toggleRow(label, sub, on, action, data) {
    var extra = '';
    Object.keys(data || {}).forEach(function (k) { extra += ' data-' + k + '="' + esc(data[k]) + '"'; });
    return '<button class="toggle' + (on ? ' on' : '') + '" data-a="' + action + '"' + extra + ' aria-pressed="' + !!on + '"><span class="tg-l"><b>' + label + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span><span class="tg-sw"><i></i></span></button>';
  }

  V['p-today'] = function () {
    var t = T(), c = cur(), ps = parents();
    var tripOn = !!t.trip;
    var weatherNote = t.carried ? '<p class="note">Weather carried over from yesterday. Still right?</p>' : '';
    var h = '<section class="pcard"><h2>' + esc(longDate()) + '</h2>' +
      (ps.length > 1 ? '<div class="field"><span class="flabel">Who\'s on today?</span><div class="seg">' + ps.map(function (p) { return chip('setToday', esc(p.name), t.on === p.id, { k: 'on', val: p.id }); }).join('') + '</div></div>' : '') +
      '<div class="field"><span class="flabel">Day</span><div class="seg">' + chip('setToday', '🏠 Home', t.day === 'home', { k: 'day', val: 'home' }) + chip('setToday', '🛋️ Cosy day', t.day === 'cosy', { k: 'day', val: 'cosy' }) + '</div>' +
      (t.day === 'cosy' ? '<p class="note warm">Rough days happen. Today\'s only goal: everyone OK at bedtime. Easy cards only, nothing that needs a grown-up, screens up to ' + S.answers.cosyScreenMinutes + ' min.</p>' : '') + '</div>' +
      '<div class="field"><span class="flabel">Weather</span><div class="seg">' + [['nice', '☀️ Nice'], ['hot', '🔥 Hot'], ['rain', '🌧️ Rain'], ['storm', '⛈️ Storm']].map(function (w) { return chip('setToday', w[1], t.weather === w[0], { k: 'weather', val: w[0] }); }).join('') + '</div>' + weatherNote + '</div>' +
      '<div class="field"><span class="flabel">Going out</span><div class="seg">' + (tripOn
        ? '<button class="segb sel wide" data-a="tripEnd">🏡 We\'re home</button>'
        : chip('trip', '🚗 Out & About', false, { type: 'out' }) + chip('trip', '🏖️ Beach', false, { type: 'beach' })) + '</div></div>' +
      (baby() ? '<button class="bubbtn' + (t.bub ? ' asleep' : '') + '" data-a="' + (t.bub ? 'bubAwake' : 'bubAsleep') + '">' + (t.bub ? '<span>😴</span><b>' + esc(baby()) + ' is asleep</b><small>Tap when ' + esc(baby()) + ' wakes up</small>' : '<span>👶</span><b>' + esc(baby()) + ' is awake</b><small>Tap when ' + esc(baby()) + ' goes to sleep</small>') + '</button>' : '') +
      toggleRow('💻 I\'m working', 'Cards that need no grown-up. No water play.', t.working, 'toggleToday', { k: 'working' }) +
      (t.working ? '<div class="field indent"><span class="flabel">Working until</span><div class="seg">' + c.bl.slice(c.i + 1).map(function (b) { return chip('setToday', esc(b.label), t.workUntil === b.id, { k: 'workUntil', val: b.id }); }).join('') + '</div></div>' : '') +
      toggleRow('🧽 No mess today', 'Hides the messy cards.', t.noMess, 'toggleToday', { k: 'noMess' }) +
      '</section>';

    h += '<section class="pcard"><h2>Today\'s rhythm <small>' + esc(SD.TEMPLATES[tplKey(t)].name) + '</small></h2><ol class="rhythm">' + c.bl.map(function (b, k) {
      return '<li class="' + (k === c.i && !tripOn ? 'cur' : '') + (k < c.i ? ' past' : '') + '"><span class="rb-e">' + b.e + '</span><span class="rb-l">' + esc(b.label) + '</span><span class="rb-t">' + fmt(b.start) + '</span>' +
        (k > c.i ? '<button class="mini" data-a="jump" data-id="' + b.id + '">Start now</button>' : (k === c.i && !tripOn ? '<span class="nowtag">Now</span>' : '<span></span>')) + '</li>';
    }).join('') + '</ol><div class="row wrap"><button class="pill" data-a="runLate">🐢 Running late +30 min</button><button class="pill" data-a="nextNow">⏭ Next block now</button><button class="pill ghost" data-a="backOnSchedule">↺ Usual times</button></div></section>';

    var used = Math.max(0, screenLimit() * 60 - screenLeftMs() / 1000) / 60;
    h += '<section class="pcard"><h2>Screen time</h2><p><b data-live="screenUsed">' + Math.round(used) + '</b> of ' + screenLimit() + ' minutes used' + (screenRunning() ? ' · <b>running now</b>' : '') + '.</p>' +
      '<div class="row wrap">' + (screenRunning() ? '<button class="pill" data-a="screenStop">⏸ Stop timer</button>' : '<button class="pill" data-a="screenStartP">▶ Start timer</button>') +
      '<button class="pill ghost" data-a="screenBonus">+15 min today</button><button class="pill ghost" data-a="screenReset">↺ Reset today</button></div>' +
      toggleRow('✋ A grown-up had to turn it off', S.screenShort ? 'Tomorrow\'s screen time will be 15 minutes shorter, as the rule says. Tap again to undo.' : 'The rule: next screen time is 15 minutes shorter.', !!S.screenShort, 'screenShort') +
      '<p class="note">Screens are at ' + (t.day === 'cosy' ? 'any time on a Cosy day' : 'Quiet Time') + '. Never earned, never taken away for other things: that keeps the asking down.</p></section>';

    var extras = [];
    if (S.ideas.length) extras.push('<button class="pill" data-a="go" data-v="p-acts">💡 ' + S.ideas.length + ' idea' + (S.ideas.length > 1 ? 's' : '') + ' from the kids</button>');
    var days = S.lastBackup ? Math.floor((Date.now() - S.lastBackup) / 86400000) : null;
    if (days === null || days >= 7) extras.push('<button class="pill ghost" data-a="backup">💾 ' + (days === null ? 'Save your first backup' : 'Last backup ' + days + ' days ago') + '</button>');
    if (extras.length) h += '<section class="pcard"><div class="row wrap">' + extras.join('') + '</div></section>';
    h += '<button class="gobtn" data-a="lock">✅ Done, back to kids</button>';
    return pframe('p-today', h);
  };

  V['p-house'] = function () {
    var A = S.answers;
    function ta(key, label) { return '<label class="field">' + label + '<textarea rows="2" data-set="answers.' + key + '">' + esc(A[key]) + '</textarea></label>'; }
    var h = '<section class="pcard"><h2>House answers</h2><p class="note">Agree these together. The kids see them in Ask the House. Some answers change by themselves with the time of day and the weather.</p>' +
      '<div class="field"><span class="flabel">Screen time on a normal day</span><div class="seg">' + [30, 45, 60, 90, 120].map(function (m) { return chip('setAns', m + ' min', A.screenMinutes === m, { k: 'screenMinutes', val: m }); }).join('') + '</div></div>' +
      '<div class="field"><span class="flabel">Screen time on a Cosy day</span><div class="seg">' + [60, 90, 120, 180].map(function (m) { return chip('setAns', m + ' min', A.cosyScreenMinutes === m, { k: 'cosyScreenMinutes', val: m }); }).join('') + '</div></div>' +
      '<div class="field"><span class="flabel">Who starts the screen timer?</span><div class="seg">' + chip('setAns', 'Kids can', A.screenStarter === 'kids', { k: 'screenStarter', val: 'kids' }) + chip('setAns', 'Grown-ups only', A.screenStarter === 'grownups', { k: 'screenStarter', val: 'grownups' }) + '</div></div>' +
      '<p class="note">Australian guidelines: no more than 2 hours of recreational screen time a day for 5–17-year-olds, and none for under-2s. Screens sit in the baby\'s nap, so the baby isn\'t in front of them.</p>' +
      toggleRow('🍎 Fruit and water any time', '', A.fruitAnytime, 'toggleAns', { k: 'fruitAnytime' }) +
      ta('snackText', '🍎 Snacks') + ta('treatText', '🍦 Treats') + ta('outsideText', '🌳 Going outside (added when it\'s a yes)') + ta('waterText', '💦 Water play') + ta('friendText', '🧒 Friends coming over') +
      '<button class="pill ghost" data-a="previewAsk">👀 See what the kids see</button></section>';

    h += '<section class="pcard"><h2>House rules</h2><p class="note">Keep them few and say them positively. What makes rules work is teaching them and following through the same way every time.</p>' +
      S.rules.map(function (r, i) {
        return '<div class="ruleedit"><input class="emo" maxlength="4" value="' + esc(r.e) + '" data-set="rules.' + i + '.e" aria-label="Picture">' +
          '<div class="re-txt"><textarea rows="2" data-set="rules.' + i + '.t" aria-label="Rule">' + esc(fill(r.t)) + '</textarea><textarea rows="2" data-set="rules.' + i + '.f" placeholder="If we forget…" aria-label="If we forget">' + esc(fill(r.f || '')) + '</textarea></div>' +
          '<button class="mini danger" data-a="ruleDel" data-i="' + i + '" aria-label="Remove rule">✕</button></div>';
      }).join('') + (S.rules.length < 7 ? '<button class="pill ghost" data-a="ruleAdd">+ Add a rule</button>' : '') + '</section>';

    h += '<section class="pcard"><h2>Family bucket list</h2>' + S.bucket.map(function (b, i) {
      return '<div class="ruleedit"><input class="emo" maxlength="4" value="' + esc(b.e) + '" data-set="bucket.' + i + '.e" aria-label="Picture"><div class="re-txt"><textarea rows="2" data-set="bucket.' + i + '.t" aria-label="Bucket list item">' + esc(b.t) + '</textarea></div>' +
        '<button class="mini danger" data-a="bucketDel" data-i="' + i + '" aria-label="Remove">✕</button></div>';
    }).join('') + '<button class="pill ghost" data-a="bucketAdd">+ Add something</button></section>';
    return pframe('p-house', h);
  };

  V['p-kids'] = function () {
    var h = kids().map(function (k, i) {
      var listRows = Object.keys(SD.LIST_DEFAULTS).map(function (lk) {
        return '<div class="field"><span class="flabel">' + SD.LIST_NAMES[lk] + '</span><div class="seg itemseg">' + Object.keys(SD.ITEMS).filter(function (id) { return relevantItem(lk, id); }).map(function (id) {
          return chip('kidItem', SD.ITEMS[id].e + ' ' + esc(SD.ITEMS[id].t), k.lists[lk].indexOf(id) >= 0, { k: k.id, l: lk, i: id });
        }).join('') + '</div></div>';
      }).join('');
      var e = k.entries;
      return '<section class="pcard kidcard" style="--kc:' + esc(k.colour) + '"><h2>' + avatar(k, 'sm') + ' ' + esc(k.name || 'Child ' + (i + 1)) + '</h2>' +
        '<div class="grid2"><label class="field">Nickname<input value="' + esc(k.name) + '" maxlength="20" data-set="family.kids.' + i + '.name" data-rr="1"></label>' +
        '<label class="field">Age<select data-set="family.kids.' + i + '.age" data-type="int">' + ageOptions(k.age) + '</select></label>' +
        '<label class="field">Bedtime<input type="time" value="' + toHHMM(k.bedtime) + '" data-set="family.kids.' + i + '.bedtime" data-type="time"></label></div>' +
        toggleRow('📖 Reads on their own', 'Non-readers get more pictures and read-aloud.', k.reads, 'kidReads', { k: k.id }) +
        '<div class="field"><span class="flabel">Animal</span><div class="avgrid">' + SD.AVATARS.map(function (a) { return '<button class="avpick' + (k.avatar === a ? ' sel' : '') + '" data-a="kidAvatar" data-k="' + k.id + '" data-av="' + a + '">' + a + '</button>'; }).join('') + '</div></div>' +
        '<div class="field"><span class="flabel">Colour</span><div class="seg">' + SD.KID_COLOURS.map(function (c) { return '<button class="colpick' + (k.colour === c ? ' sel' : '') + '" style="background:' + c + '" data-a="kidColour" data-k="' + k.id + '" data-c="' + c + '" aria-label="Colour"></button>'; }).join('') + '</div></div>' +
        '<details><summary>Picture checklists</summary>' + listRows + '</details>' +
        '<details><summary>Summer collections so far</summary><ul class="tally">' +
        '<li>📚 Books: ' + e.books.length + (e.books.length ? ' <button class="mini" data-a="entryUndo" data-k="' + k.id + '" data-c="books">Remove last</button>' : '') + '</li>' +
        '<li>🥕 Brave tastes: ' + e.tastes.length + (e.tastes.length ? ' <button class="mini" data-a="entryUndo" data-k="' + k.id + '" data-c="tastes">Remove last</button>' : '') + '</li>' +
        '<li>🤝 Helper hands: ' + e.helper.length + (e.helper.length ? ' <button class="mini" data-a="entryUndo" data-k="' + k.id + '" data-c="helper">Remove last</button>' : '') + '</li>' +
        '<li>🏃 Moving stamps: ' + e.moving.length + (e.moving.length ? ' <button class="mini" data-a="entryUndo" data-k="' + k.id + '" data-c="moving">Remove last</button>' : '') + '</li>' +
        '<li>🎯 Learning: ' + (k.skill ? esc(k.skill.name) + ' (' + SD.SKILL_STEPS[k.skill.step][1] + ')' : 'not picked yet') + '</li></ul>' +
        '<p class="note">These are only ever shown to the child they belong to. No totals, no comparisons.</p></details>' +
        (kids().length > 1 ? '<button class="pill ghost danger" data-a="kidDel" data-k="' + k.id + '">Remove ' + esc(k.name || 'this child') + '</button>' : '') + '</section>';
    }).join('');
    if (kids().length < 4) h += '<button class="pill" data-a="kidAdd">+ Add a child</button>';
    return pframe('p-kids', h);
  };
  function relevantItem(lk, id) {
    var map = { ready: ['dressed', 'breakfast', 'plate', 'teeth', 'bed', 'hair', 'water', 'toilet', 'sunscreen', 'hat'], wind: ['tidy', 'bath', 'pjs', 'teeth', 'toilet', 'books'], cosy: ['breakfast', 'teeth', 'water', 'dressed', 'plate'], packOut: ['toilet', 'shoes', 'hat', 'sunscreen', 'water', 'snack', 'sunnies'], packBeach: ['swimmers', 'rashie', 'hat', 'sunscreen', 'sunnies', 'towel', 'water', 'snack', 'toilet'] };
    return (map[lk] || []).indexOf(id) >= 0;
  }
  function ageOptions(sel) { var o = ''; for (var a = 3; a <= 12; a++) o += '<option value="' + a + '"' + (a === sel ? ' selected' : '') + '>' + a + '</option>'; return o; }

  V['p-acts'] = function () {
    var f = ui.actFilter || 'all', q = (ui.actQuery || '').toLowerCase();
    var h = '';
    if (S.ideas.length) {
      h += '<section class="pcard"><h2>💡 Ideas from the kids</h2>' + S.ideas.map(function (idea) {
        var k = kidById(idea.by);
        return '<div class="ideacard"><b>' + esc(idea.t) + '</b>' + (k ? ' <small>from ' + esc(k.avatar + ' ' + k.name) + '</small>' : '') + (idea.how ? '<p>' + esc(idea.how) + '</p>' : '') +
          '<div class="row"><button class="pill" data-a="ideaYes" data-id="' + idea.id + '">✔ Add to the deck</button><button class="pill ghost" data-a="ideaNo" data-id="' + idea.id + '">Not this one</button></div></div>';
      }).join('') + '<p class="note">If you say no, tell them why. It\'s their idea.</p></section>';
    }
    var filters = [['all', 'All'], ['in', '🏡 Inside'], ['out', '🌳 Outside'], ['beach', '🏖️ Beach & out'], ['quiet', '🌙 Nap-safe'], ['together', '👫 Together'], ['kitchen', '🍳 Kitchen'], ['hidden', '🙈 Hidden']];
    var list = allActs().filter(function (a) {
      if (q && (a.t + ' ' + (a.need || []).join(' ')).toLowerCase().indexOf(q) < 0) return false;
      var hidden = S.hidden.indexOf(a.id) >= 0;
      if (f === 'hidden') return hidden;
      if (f === 'in') return a.place === 'in' || a.place === 'either';
      if (f === 'out') return a.place === 'out' || a.place === 'either';
      if (f === 'beach') return a.place === 'beach' || a.trip || a.travel;
      if (f === 'quiet') return a.quiet && a.energy !== 'active';
      if (f === 'together') return a.who !== 'solo';
      if (f === 'kitchen') return a.kind === 'kitchen';
      return true;
    });
    h += '<section class="pcard"><h2>Activity deck <small>' + allActs().length + ' activities</small></h2>' +
      '<input class="search" type="search" placeholder="Search: tape, beach, socks…" value="' + esc(ui.actQuery || '') + '" data-ch="actSearch">' +
      '<div class="seg scroll">' + filters.map(function (x) { return chip('actFilter', x[1], f === x[0], { f: x[0] }); }).join('') + '</div>' +
      '<p class="note">The House picks 3 that fit the moment: age, weather, block, nap, your "working" switch and mess. Hide any you don\'t want.</p>' +
      '<ul class="actlist">' + list.map(function (a) {
        var hidden = S.hidden.indexOf(a.id) >= 0;
        return '<li class="' + (hidden ? 'hidden' : '') + '"><details><summary><span class="al-e">' + esc(a.e) + '</span><span class="al-t"><b>' + esc(a.t) + '</b><small>Ages ' + a.age[0] + '–' + a.age[1] + ' · ' + a.min + ' min · ' +
          ['no mess', 'a bit messy', 'messy'][a.mess] + ' · ' + ['no grown-up needed', 'grown-up sets up', 'grown-up stays'][a.help] + (a.quiet ? ' · nap-safe' : '') + '</small></span><span class="al-f">' + flagIcons(a) + '</span></summary>' +
          '<div class="al-body">' + (a.need && a.need.length ? '<p><b>Need:</b> ' + esc(a.need.join(', ')) + '</p>' : '') + '<ol>' + (a.steps || []).map(function (s) { return '<li>' + esc(s[0] + ' ' + s[1]) + '</li>'; }).join('') + '</ol>' +
          ((a.flags || []).length ? '<p>' + a.flags.map(function (fl) { return SD.FLAGS[fl] ? esc(SD.FLAGS[fl].e + ' ' + fill(SD.FLAGS[fl].t)) : ''; }).join('<br>') + '</p>' : '') +
          '<div class="row"><button class="mini" data-a="actHide" data-id="' + esc(a.id) + '">' + (hidden ? '👀 Show it again' : '🙈 Hide from the deck') + '</button>' + (a.custom ? '<button class="mini danger" data-a="actDel" data-id="' + esc(a.id) + '">Delete</button>' : '') + '</div></div></details></li>';
      }).join('') + '</ul></section>';
    h += '<section class="pcard"><h2>Add your own</h2><form class="form" data-form="custom">' +
      '<div class="grid2"><label class="field">Name<input name="t" required maxlength="50" placeholder="e.g. Nanna\'s card game"></label><label class="field">Picture (an emoji)<input name="e" maxlength="4" placeholder="🃏"></label></div>' +
      '<label class="field">How to do it<textarea name="how" rows="3" maxlength="400"></textarea></label>' +
      '<div class="grid2"><label class="field">Where<select name="place"><option value="in">Inside</option><option value="out">Outside</option><option value="either">Either</option></select></label>' +
      '<label class="field">Mess<select name="mess"><option value="0">None</option><option value="1">A bit</option><option value="2">Messy</option></select></label></div>' +
      '<label class="check"><input type="checkbox" name="quiet" checked> OK while ' + esc(babyName()) + ' sleeps</label>' +
      '<label class="check"><input type="checkbox" name="together"> Needs both kids</label>' +
      '<button class="pill" type="submit">+ Add to the deck</button></form></section>';
    return pframe('p-acts', h);
  };

  V['p-family'] = function () {
    var f = S.family, tm = f.times;
    var h = '<section class="pcard"><h2>Grown-ups &amp; baby</h2><div class="grid2">' +
      f.parents.map(function (p, i) { return '<label class="field">Grown-up ' + (i + 1) + '<input value="' + esc(p.name) + '" maxlength="20" placeholder="' + (i ? 'e.g. Dad' : 'e.g. Mum') + '" data-set="family.parents.' + i + '.name"></label>'; }).join('') +
      '<label class="field">Baby\'s nickname <small>(blank if none)</small><input value="' + esc(f.baby.name) + '" maxlength="20" data-set="family.baby.name" data-rr="1"></label>' +
      '<div class="field"><span class="flabel">Naps a day</span><div class="seg">' + chip('setNaps', '1 nap', f.baby.naps === 1, { val: 1 }) + chip('setNaps', '2 naps', f.baby.naps === 2, { val: 2 }) + '</div></div></div></section>';
    h += '<section class="pcard"><h2>Your usual day</h2><p class="note">Every rhythm hangs off these times. Approximate is fine. On the day, "Running late" and "Bub asleep" adjust things.</p><div class="grid2">' +
      timeField('Wake up', 'wake', tm.wake) + timeField('Lunch', 'lunch', tm.lunch) + timeField(esc(babyName()) + '\'s main nap', 'nap', tm.nap) +
      '<label class="field">Nap length<select data-set="family.times.napLen" data-type="int">' + [60, 90, 120, 150, 180].map(function (m) { return '<option value="' + m + '"' + (tm.napLen === m ? ' selected' : '') + '>' + (m / 60) + ' hours</option>'; }).join('') + '</select></label>' +
      timeField('Dinner', 'dinner', tm.dinner) + '</div></section>';
    h += '<section class="pcard"><h2>The House screen</h2>' +
      toggleRow('🔆 Keep the screen on', 'Best when the tablet is plugged in. Also set Auto-Lock to Never in the tablet\'s settings.', S.prefs.keepAwake, 'togglePref', { k: 'keepAwake' }) +
      toggleRow('🔔 Chime when timers finish', '', S.prefs.chime, 'togglePref', { k: 'chime' }) +
      toggleRow('🕐 Show "about" times on Next', 'Handy for a child learning to tell the time.', S.prefs.showTimes, 'togglePref', { k: 'showTimes' }) +
      '<button class="pill ghost" data-a="changePin">🔑 Change PIN</button></section>';
    var lb = S.lastBackup ? new Date(S.lastBackup).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }) : 'never';
    h += '<section class="pcard"><h2>Backup &amp; other devices</h2><p>Last backup: <b>' + lb + '</b></p>' +
      '<div class="row wrap"><button class="pill" data-a="backup">💾 Save a backup</button><button class="pill ghost" data-a="restore">📂 Restore from a backup</button></div>' +
      '<p class="note">A backup is one small file. Save it to Files, iCloud, Google Drive or email it to yourself. <b>To copy Sundial to the other grown-up\'s phone:</b> save a backup here, send it to them (AirDrop or Messages), open Sundial on their phone, and choose Restore. Changes don\'t sync by themselves. The House tablet is the one source of truth.</p>' +
      '<input type="file" id="restoreFile" accept=".json,application/json" hidden></section>';
    h += '<section class="pcard"><h2>Install on this device</h2>' + installHelp() + '</section>';
    h += '<section class="pcard"><h2>Privacy</h2><ul class="plain"><li>Everything you enter stays on this device. Nothing is sent anywhere.</li><li>No accounts, no ads, no analytics, no tracking. The app blocks itself from contacting other websites.</li><li>Nicknames only. The PIN is a kid gate, not bank-grade security.</li><li>Deleting the app from the home screen deletes its data, so keep a backup.</li></ul></section>';
    h += '<section class="pcard danger-zone"><h2>Start again</h2><p class="note">Erases everything on this device: family, collections, rules. Save a backup first.</p><button class="pill ghost danger" data-a="eraseAll">Erase everything</button></section>';
    h += '<p class="note center">Sundial ' + VERSION + ' · made for your family · fonts: Fredoka &amp; Nunito (SIL Open Font Licence)</p>';
    return pframe('p-family', h);
  };
  function timeField(label, key, val) { return '<label class="field">' + label + '<input type="time" value="' + toHHMM(val) + '" data-set="family.times.' + key + '" data-type="time"></label>'; }
  function installHelp() {
    var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    if (standalone) return '<p>✅ Sundial is installed on this device.</p>';
    return '<p><b>iPad / iPhone (Safari):</b> tap the Share button <span class="kbd">⬆︎</span>, then <b>Add to Home Screen</b>.</p>' +
      '<p><b>Android (Chrome):</b> tap the menu <span class="kbd">⋮</span>, then <b>Install app</b> or <b>Add to Home screen</b>.</p>' +
      '<p class="note">Installing matters on iPhone and iPad: it keeps Sundial\'s data safe from Safari\'s automatic clean-up.</p>';
  }

  V['p-guide'] = function () {
    return pframe('p-guide', '<section class="pcard"><h2>Guide</h2>' + SD.GUIDES.map(function (g, i) {
      return '<details class="guide"' + (i === 0 ? ' open' : '') + '><summary>' + g.e + ' ' + esc(g.title) + '</summary><div class="gbody">' + fill(g.html, true) + '</div></details>';
    }).join('') + '</section>');
  };

  /* ---------- Setup ---------- */
  var SETUP_STEPS = 7;
  V.setup = function (p) {
    var step = +(p.step || 0), f = S.family, h = '';
    var dots = '<div class="stepdots">' + Array.from({ length: SETUP_STEPS }, function (_, i) { return '<span class="' + (i === step ? 'on' : (i < step ? 'done' : '')) + '">' + (i + 1) + '</span>'; }).join('') + '</div>';
    var nav = function (ok, label) { return '<div class="row setupnav">' + (step ? '<button class="pill ghost" data-a="setupGo" data-step="' + (step - 1) + '">‹ Back</button>' : '<span></span>') + '<button class="gobtn" data-a="setupNext" data-step="' + step + '"' + (ok === false ? ' disabled' : '') + '>' + (label || 'Next ▶') + '</button></div>'; };
    if (step === 0) {
      h = '<div class="welcome"><div class="bigsun"></div><h1>Sundial</h1><p class="lead">The House shows the day.</p>' +
        '<p>Sundial turns a tablet in your kitchen into "the House". It shows the kids what\'s happening now and next, deals 3 ideas when someone\'s bored, and gives the same answer to "Can I…?" whichever grown-up is home.</p>' +
        '<p class="note">Setup takes about 4 minutes. Everything stays on this device.</p>' +
        '<button class="gobtn" data-a="setupGo" data-step="1">Let\'s set up ▶</button>' +
        '<button class="linkbtn" data-a="restore">I have a backup file</button><input type="file" id="restoreFile" accept=".json,application/json" hidden></div>';
      return '<div class="setup">' + h + '</div>';
    }
    if (step === 1) {
      h = '<h1>Who are the grown-ups?</h1><p class="note">The kids will see these names, as in "Mum is working until Lunch".</p>' +
        f.parents.map(function (pp, i) { return '<label class="field">Grown-up ' + (i + 1) + (i ? ' <small>(optional)</small>' : '') + '<input value="' + esc(pp.name) + '" maxlength="20" placeholder="' + (i ? 'e.g. Dad' : 'e.g. Mum') + '" data-set="family.parents.' + i + '.name" data-live-next="1"></label>'; }).join('') +
        nav(!!(f.parents[0].name || '').trim());
    } else if (step === 2) {
      if (!f.kids.length) { f.kids.push(newKid(0, 8)); f.kids.push(newKid(1, 5)); save(); }
      h = '<h1>The kids</h1><p class="note">Nicknames only. Change anything later.</p>' + f.kids.map(function (k, i) {
        return '<section class="pcard kidcard" style="--kc:' + esc(k.colour) + '"><div class="grid2"><label class="field">Nickname<input value="' + esc(k.name) + '" maxlength="20" placeholder="' + (i ? 'e.g. Pip' : 'e.g. Kit') + '" data-set="family.kids.' + i + '.name" data-live-next="1"></label>' +
          '<label class="field">Age<select data-ch="kidAge" data-i="' + i + '">' + ageOptions(k.age) + '</select></label></div>' +
          '<div class="field"><span class="flabel">Pick an animal</span><div class="avgrid">' + SD.AVATARS.map(function (a) { return '<button class="avpick' + (k.avatar === a ? ' sel' : '') + '" data-a="kidAvatar" data-k="' + k.id + '" data-av="' + a + '">' + a + '</button>'; }).join('') + '</div></div>' +
          toggleRow('📖 Reads on their own', 'If not, Sundial leans on pictures and reads things aloud.', k.reads, 'kidReads', { k: k.id }) +
          (f.kids.length > 1 ? '<button class="mini danger" data-a="kidDel" data-k="' + k.id + '">Remove</button>' : '') + '</section>';
      }).join('') + (f.kids.length < 4 ? '<button class="pill ghost" data-a="kidAdd">+ Add a child</button>' : '') +
        '<section class="pcard"><h2>The baby</h2><p class="note">The baby isn\'t a user, but naps shape everyone\'s day. Leave blank if there\'s no baby.</p><div class="grid2"><label class="field">Baby\'s nickname<input value="' + esc(f.baby.name) + '" maxlength="20" data-set="family.baby.name"></label>' +
        '<div class="field"><span class="flabel">Naps a day</span><div class="seg">' + chip('setNaps', '1 nap', f.baby.naps === 1, { val: 1 }) + chip('setNaps', '2 naps', f.baby.naps === 2, { val: 2 }) + '</div></div></div></section>' +
        nav(f.kids.every(function (k) { return (k.name || '').trim(); }));
    } else if (step === 3) {
      var tm = f.times;
      h = '<h1>Your usual day</h1><p class="note">Roughly. Sundial uses these to shape each day, and it bends when the day does.</p><div class="grid2">' +
        timeField('Everyone wakes about', 'wake', tm.wake) + timeField('Lunch about', 'lunch', tm.lunch) +
        (baby() ? timeField(esc(baby()) + '\'s main nap starts', 'nap', tm.nap) + '<label class="field">Nap usually lasts<select data-set="family.times.napLen" data-type="int">' + [60, 90, 120, 150, 180].map(function (m) { return '<option value="' + m + '"' + (tm.napLen === m ? ' selected' : '') + '>' + (m / 60) + ' hours</option>'; }).join('') + '</select></label>' : timeField('Quiet Time starts', 'nap', tm.nap)) +
        timeField('Dinner about', 'dinner', tm.dinner) + '</div><h2>Bedtimes</h2><div class="grid2">' +
        f.kids.map(function (k, i) { return '<label class="field">' + esc(k.avatar + ' ' + k.name) + '<input type="time" value="' + toHHMM(k.bedtime) + '" data-set="family.kids.' + i + '.bedtime" data-type="time"></label>'; }).join('') + '</div>' + nav();
    } else if (step === 4) {
      var A = S.answers;
      h = '<h1>Screens</h1><p>Sundial\'s default: screens happen at <b>Quiet Time</b>, while ' + esc(babyName()) + ' naps. They\'re <b>never earned and never taken away</b> for unrelated things. When screen time has a fixed place in the day, kids stop asking all day.</p>' +
        '<div class="field"><span class="flabel">How long on a normal day?</span><div class="seg">' + [30, 45, 60, 90, 120].map(function (m) { return chip('setAns', m + ' min', A.screenMinutes === m, { k: 'screenMinutes', val: m }); }).join('') + '</div></div>' +
        '<div class="field"><span class="flabel">On a Cosy day (a rough day: sick, tired, deadlines)</span><div class="seg">' + [60, 90, 120, 180].map(function (m) { return chip('setAns', m + ' min', A.cosyScreenMinutes === m, { k: 'cosyScreenMinutes', val: m }); }).join('') + '</div></div>' +
        '<div class="field"><span class="flabel">Who can start the screen timer?</span><div class="seg">' + chip('setAns', 'Kids can', A.screenStarter === 'kids', { k: 'screenStarter', val: 'kids' }) + chip('setAns', 'Grown-ups only', A.screenStarter === 'grownups', { k: 'screenStarter', val: 'grownups' }) + '</div></div>' +
        '<p class="note">Australian guidelines: no more than 2 hours of recreational screen time a day for ages 5–17, none for under-2s.</p>' + nav();
    } else if (step === 5) {
      h = '<h1>Rules &amp; answers</h1><p>Read these <b>together</b>. You can change any of them later (Grown-ups ▸ House), ideally with the kids, at a family meeting.</p>' +
        '<ol class="rulelist small">' + S.rules.map(function (r) { return '<li><span class="r-e">' + esc(r.e) + '</span><div><b>' + esc(fill(r.t)) + '</b><small>If we forget: ' + esc(fill(r.f)) + '</small></div></li>'; }).join('') + '</ol>' +
        '<ul class="plain"><li>🍎 ' + esc(S.answers.snackText) + (S.answers.fruitAnytime ? ' Fruit and water any time.' : '') + '</li><li>🍦 ' + esc(S.answers.treatText) + '</li><li>💦 ' + esc(S.answers.waterText) + '</li><li>🧒 ' + esc(S.answers.friendText) + '</li></ul>' + nav(true, 'These work for us ▶');
    } else if (step === 6) {
      return V.pin({ mode: ui.pinMode || 'set', setup: true });
    }
    return '<div class="setup">' + dots + h + '</div>';
  };
  V.setupdone = function () {
    return '<div class="setup"><div class="welcome"><div class="bigsun"></div><h1>All set!</h1>' +
      '<section class="pcard"><h2>1. Put it on the home screen</h2>' + installHelp() + '</section>' +
      '<section class="pcard"><h2>2. Introduce it to the kids</h2><p>Use the 10-minute script in Grown-ups ▸ Guide. Make it theirs: they pick their collections and add their own ideas.</p></section>' +
      '<section class="pcard"><h2>3. Each morning</h2><p>Grown-ups ▸ Today: pick the day and the weather. About 30 seconds. Forget? It still works.</p></section>' +
      '<button class="gobtn" data-a="setupFinish">Go to the House ☀️</button></div></div>';
  };

  /* ---------- render ---------- */
  function autoWorkOff() {
    var t = T(); if (!t.working || t.trip) return;
    var c = cur(), wi = c.bl.findIndex(function (b) { return b.id === t.workUntil; });
    if (wi < 0 || c.i >= wi) { t.working = false; save(); }
  }
  function render() {
    if (S.setupDone) autoWorkOff();
    if (!S.setupDone && ui.view.indexOf('setup') !== 0 && ui.view !== 'pin') { ui.view = 'setup'; if (ui.p.step === undefined) ui.p = { step: 0 }; }
    if (S.setupDone && isParentView(ui.view) && Date.now() > ui.parentUntil) { ui.p = { then: ui.view }; ui.view = 'pin'; }
    var fn = V[ui.view] || V.home;
    var c = S.setupDone ? cur() : null;
    document.body.className = (isKidView(ui.view) && c ? 'sky-' + skyFor(c) + ' mode-kid' : 'mode-parent') + (T().day === 'cosy' ? ' cosy' : '');
    app.innerHTML = fn(ui.p);
    ui.lastKey = S.setupDone ? blockKey() : '';
    clearTimeout(ui.goTimer);
    if (ui.view === 'go' || ui.view === 'fixed') ui.goTimer = setTimeout(function () { if (ui.view === 'go' || ui.view === 'fixed') go('home'); }, 25000);
    keepAwake(wantAwake());
  }

  /* ---------- actions ---------- */
  var A = {};
  A.go = function (d) {
    var p = {};
    ['step', 'k', 'c', 'ids', 'q', 'id', 'f'].forEach(function (key) { if (d[key] !== undefined) p[key] = d[key]; });
    if (d.v === 'summer-choose') ui.p = {};
    go(d.v, p);
  };
  A.say = function (d) { speak(d.say); };
  A.sayButtons = function () { speak('The orange button is I\'m bored: it gives you 3 ideas. The blue button is Ask the House: it answers questions like can I have screen time. The green button is Sort it out: for when you\'re fighting. The yellow button is My Summer: your collections.'); };
  A.undo = function () { if (ui.undo) { ui.undo(); ui.undo = null; toastEl.classList.remove('show'); save(); render(); } };
  A.check = function (d) {
    var t = T(); t.checks[d.k] = t.checks[d.k] || {}; var arr = t.checks[d.k][d.l] = t.checks[d.k][d.l] || [];
    var i = arr.indexOf(d.i), k = kidById(d.k);
    if (i >= 0) arr.splice(i, 1); else { arr.push(d.i); if (k && !k.reads) speak(SD.ITEMS[d.i].t + '. Done!'); }
    save(); render();
  };
  A.bored = function () { var ks = kids(); if (ks.length === 1) go('bored', { ids: ks[0].id }); else go('bored-who'); };
  A.boredFor = function (d) { go('bored', { ids: d.ids }); };
  A.card = function (d) { go('card', { id: d.id, ids: d.ids }); };
  A.shuffle = function (d) {
    var ids = String(d.ids).split(','), ctx = deckCtx(ids), t = T(), old = t.deals[ctx.key];
    var fresh = dealCards(ctx, old ? old.ids : []);
    t.deals[ctx.key] = { sig: ctxSig(ctx), ids: fresh.map(function (a) { return a.id; }), shuffled: true };
    save(); render();
  };
  A.letsgo = function (d) { S.picks[d.id] = (S.picks[d.id] || 0) + 1; save(); go('go', { id: d.id }); };
  A.summerHelper = function (d) {
    var k = kidById(String(d.ids).split(',')[0]);
    if (k) go('col', { k: k.id, c: 'helper' }); else go('home');
  };
  A.answer = function (d) { go('answer', { q: d.q }); };
  A.screenStart = function () { screenStart(); toast('📺 Screen time started. The House will chime when it\'s done.'); go('answer', { q: 'screens' }); };
  A.screenStartP = function () { screenStart(); render(); };
  A.screenStop = function () { screenStop(); render(); };
  A.screenBonus = function () { T().screen.used -= 15; save(); toast('+15 minutes today'); render(); };
  A.screenShort = function () { S.screenShort = S.screenShort ? 0 : 15; save(); render(); };
  A.screenReset = function () { T().screen = { used: 0, start: 0 }; save(); render(); };
  A.talk = function (d) { ui.p.talk = ui.p.talk === d.k ? null : d.k; var k = kidById(d.k); if (ui.p.talk && k) speak(k.name + ' is talking. Everyone else listens.'); render(); };
  A.fix = function (d) {
    if (d.f === 'turn') { ui.turn = null; go('turn'); }
    else if (d.f === 'together') go('bored', { ids: kids().map(function (k) { return k.id; }).join(',') });
    else if (d.f === 'else') A.bored();
    else go('fixed', { f: d.f });
  };
  A.turnFirst = function (d) { ui.turn = Object.assign(ui.turn || {}, { first: d.k }); render(); };
  A.turnMins = function (d) { ui.turn = Object.assign(ui.turn || {}, { mins: +d.m }); render(); };
  A.turnStart = function () {
    var tu = ui.turn || {}, ks = kids().map(function (k) { return k.id; });
    var first = tu.first || ks[0];
    var order = [first].concat(ks.filter(function (x) { return x !== first; }));
    ui.turn = { first: first, mins: tu.mins || 5, order: order, idx: 0, end: Date.now() + (tu.mins || 5) * 60000 };
    audio(); render();
  };
  A.turnNext = function () { var tu = ui.turn; tu.idx = (tu.idx + 1) % tu.order.length; tu.over = false; tu.end = Date.now() + tu.mins * 60000; render(); };
  A.turnPause = function () {
    var tu = ui.turn; if (!tu) return;
    if (tu.paused) { tu.end = Date.now() + tu.pausedLeft; tu.paused = false; } else { tu.pausedLeft = Math.max(0, tu.end - Date.now()); tu.paused = true; tu.end = 0; }
    render();
  };
  A.turnDone = function () { ui.turn = null; go('home'); };

  A.summer = function () { var ks = kids(); if (ks.length === 1) go('summer', { k: ks[0].id }); else go('summer-who'); };
  A.colToggle = function (d) {
    var sel = ui.p.sel || [], i = sel.indexOf(d.c);
    if (i >= 0) sel.splice(i, 1);
    else if (sel.length >= 3) { speak('Three is the most. Tap one to take it off first.'); toast('3 is the most. Tap one to take it off.'); return; }
    else sel.push(d.c);
    ui.p.sel = sel; ui.p.k = d.k; render();
  };
  A.kidAnimal = function (d) { var k = kidById(d.k); if (!k) return; k.avatar = d.av; save(); go('summer', { k: k.id }); };
  A.colSave = function (d) { var k = kidById(d.k); if (!k) return; k.collections = (ui.p.sel || k.collections).slice(); k.chose = true; save(); go('summer', { k: k.id }); };
  A.taste = function (d) {
    var k = kidById(d.k); k.entries.tastes.push({ f: d.f, e: d.e, d: Date.now() }); save();
    speak('Brave taste! ' + d.f + '.');
    toast('🥕 Brave taste: ' + d.f + '!', function () { k.entries.tastes.pop(); });
    render();
  };
  A.helped = function (d) {
    var k = kidById(d.k); k.entries.helper.push({ j: d.j, d: Date.now() }); save();
    speak('Thanks, Helper!');
    toast('🖐️ Thanks, Helper!', function () { k.entries.helper.pop(); });
    render();
  };
  A.moved = function (d) {
    var k = kidById(d.k); k.entries.moving.push({ m: d.m, e: d.e, d: Date.now() }); save();
    toast(d.e + ' Stamped: ' + d.m + '!', function () { k.entries.moving.pop(); });
    render();
  };
  A.skillPick = function (d) { var k = kidById(d.k); k.skill = { name: d.s, step: 0 }; save(); speak('You are learning: ' + d.s); render(); };
  A.skillStep = function (d) { var k = kidById(d.k); k.skill.step = +d.i; save(); if (+d.i === 4) speak('Wow. You can teach someone!'); render(); };
  A.skillClear = function (d) { var k = kidById(d.k); var old = k.skill; k.skill = null; save(); toast('Pick something new to learn', function () { k.skill = old; }); render(); };
  A.jobToggle = function (d) {
    var k = kidById(d.k), i = k.helperJobs.indexOf(d.j);
    if (i >= 0) k.helperJobs.splice(i, 1);
    else if (k.helperJobs.length >= 4) { speak('Four jobs is the most. Tap one to take it off first.'); toast('4 is the most. Tap one to take it off.'); return; }
    else k.helperJobs.push(d.j);
    save(); render();
  };
  A.bucketToggle = function (d) {
    var b = S.bucket.find(function (x) { return x.id === d.id; }); if (!b) return;
    var was = b.done; b.done = b.done ? null : Date.now(); save();
    if (b.done) { speak('Ticked off: ' + b.t); toast('🧺 Ticked off together!', function () { b.done = was; }); }
    render();
  };

  /* PIN */
  A.unlock = function () { ui.pin = ''; go('pin', { mode: 'unlock' }); };
  A.lock = function () { ui.parentUntil = 0; go('home'); };
  A.key = function (d) {
    var mode = ui.view === 'setup' ? (ui.pinMode || 'set') : (ui.p.mode || 'unlock');
    if (d.d === '⌫') ui.pin = ui.pin.slice(0, -1); else if (ui.pin.length < 4) ui.pin += d.d;
    ui.p.bad = false;
    if (ui.pin.length === 4) {
      var entered = ui.pin; ui.pin = '';
      if (mode === 'unlock') {
        if (hash('sundial:' + entered) === S.pin) { ui.parentUntil = Date.now() + 180000; go(ui.p.then && ui.p.then !== 'pin' ? ui.p.then : 'p-today'); }
        else { ui.p.bad = true; render(); }
        return;
      }
      if (mode === 'set') { ui.newPin = entered; ui.pinMode = 'confirm'; ui.p = Object.assign(ui.p, { mode: 'confirm' }); render(); return; }
      if (mode === 'confirm') {
        if (entered === ui.newPin) {
          S.pin = hash('sundial:' + entered); ui.newPin = null; ui.pinMode = null; save();
          if (!S.setupDone) { go('setupdone'); } else { ui.parentUntil = Date.now() + 180000; toast('🔑 New PIN saved'); go('p-family'); }
        } else { ui.newPin = null; ui.pinMode = 'set'; ui.p = Object.assign(ui.p, { mode: 'set', bad: true }); toast('Those didn\'t match. Try again.'); render(); }
        return;
      }
    }
    render();
  };
  A.changePin = function () { ui.pin = ''; ui.pinMode = 'set'; go('pin', { mode: 'set' }); };

  /* parent: today */
  A.setToday = function (d) {
    var t = T(); t[d.k] = d.val;
    if (d.k === 'weather') t.carried = false;
    if (d.k === 'day' && d.val === 'cosy') { t.adj = {}; t.skip = []; }
    save(); render();
  };
  A.toggleToday = function (d) {
    var t = T(); t[d.k] = !t[d.k];
    if (d.k === 'working' && t.working) { var c = cur(); var nb = c.bl[c.i + 1]; var lunch = c.bl.find(function (b) { return b.id === 'lunch'; }); t.workUntil = (lunch && c.bl.indexOf(lunch) > c.i) ? 'lunch' : (nb ? nb.id : 'lunch'); }
    save(); render();
  };
  A.trip = function (d) { var t = T(); t.trip = { type: d.type, at: Math.floor(nowMin()) }; t.working = false; save(); toast(d.type === 'beach' ? '🏖️ Beach mode. Tap "We\'re home" when you get back.' : '🚗 Out & About. Tap "We\'re home" when you get back.'); render(); };
  A.tripEnd = function () { T().trip = null; save(); render(); };
  A.bubAsleep = function () { bubAsleep(); render(); };
  A.bubAwake = function () { bubAwake(); render(); };
  A.runLate = function () { runLate(); toast('Everything later today moved 30 minutes'); render(); };
  A.nextNow = function () { nextNow(); render(); };
  A.jump = function (d) { jumpTo(d.id); render(); };
  A.backOnSchedule = function () { backOnSchedule(); render(); };
  A.previewAsk = function () { ui.parentUntil = 0; go('ask'); };

  /* parent: house */
  A.setAns = function (d) { var v = d.val; if (/^\d+$/.test(v)) v = +v; S.answers[d.k] = v; save(); render(); };
  A.toggleAns = function (d) { S.answers[d.k] = !S.answers[d.k]; save(); render(); };
  A.ruleDel = function (d) { var r = S.rules.splice(+d.i, 1)[0], i = +d.i; save(); toast('Rule removed', function () { S.rules.splice(i, 0, r); }); render(); };
  A.ruleAdd = function () { S.rules.push({ e: '⭐', t: '', f: '' }); save(); render(); };
  A.bucketDel = function (d) { var r = S.bucket.splice(+d.i, 1)[0], i = +d.i; save(); toast('Removed', function () { S.bucket.splice(i, 0, r); }); render(); };
  A.bucketAdd = function () { S.bucket.push({ id: 'b' + uid(), e: '⭐', t: '', done: null }); save(); render(); };

  /* parent: kids */
  A.kidAvatar = function (d) { kidById(d.k).avatar = d.av; save(); render(); };
  A.kidColour = function (d) { kidById(d.k).colour = d.c; save(); render(); };
  A.kidReads = function (d) { var k = kidById(d.k); k.reads = !k.reads; save(); render(); };
  A.kidItem = function (d) { var arr = kidById(d.k).lists[d.l], i = arr.indexOf(d.i); if (i >= 0) arr.splice(i, 1); else arr.push(d.i); save(); render(); };
  A.kidAdd = function () { S.family.kids.push(newKid(S.family.kids.length, 6)); save(); render(); };
  A.kidDel = function (d) {
    var k = kidById(d.k); if (!k) return;
    if (S.setupDone && !confirm('Remove ' + (k.name || 'this child') + ' and their collections?')) return;
    S.family.kids = S.family.kids.filter(function (x) { return x.id !== d.k; }); save(); render();
  };
  A.entryUndo = function (d) { kidById(d.k).entries[d.c].pop(); save(); render(); };
  A.setNaps = function (d) { S.family.baby.naps = +d.val; save(); render(); };
  A.togglePref = function (d) { S.prefs[d.k] = !S.prefs[d.k]; save(); render(); };

  /* parent: activities */
  A.actFilter = function (d) { ui.actFilter = d.f; render(); };
  A.actSearch = function (d, el) { ui.actQuery = el.value; render(); var s = document.querySelector('.search'); if (s) { s.focus(); s.setSelectionRange(s.value.length, s.value.length); } };
  A.actHide = function (d) { var i = S.hidden.indexOf(d.id); if (i >= 0) S.hidden.splice(i, 1); else S.hidden.push(d.id); save(); render(); };
  A.actDel = function (d) { S.custom = S.custom.filter(function (a) { return a.id !== d.id; }); save(); render(); };
  A.ideaYes = function (d) {
    var idea = S.ideas.find(function (x) { return x.id === d.id; }); if (!idea) return;
    var k = kidById(idea.by);
    S.custom.push(customAct({ t: idea.t, how: idea.how, place: idea.place, e: '💡', by: k ? k.name : '', quiet: idea.place !== 'out' }));
    S.ideas = S.ideas.filter(function (x) { return x.id !== d.id; }); save(); toast('💡 Added to the deck'); render();
  };
  A.ideaNo = function (d) { S.ideas = S.ideas.filter(function (x) { return x.id !== d.id; }); save(); render(); };
  function customAct(o) {
    var ages = kids().map(function (k) { return k.age; });
    return {
      id: 'c' + uid(), t: o.t, e: o.e || '⭐', age: [Math.min.apply(null, ages.concat([3])), Math.max.apply(null, ages.concat([12]))],
      who: o.together ? 'together' : 'either', min: 20, mess: +(o.mess || 0), energy: o.place === 'out' ? 'active' : 'busy', place: o.place || 'either',
      help: 0, quiet: !!o.quiet, kind: 'idea', hot: o.place !== 'out', wet: o.place !== 'out', flags: [], need: [],
      steps: o.how ? [['💡', o.how]] : [['💡', 'Play it your way!']], custom: true, by: o.by || ''
    };
  }

  /* backup & restore */
  A.backup = function () {
    var data = JSON.stringify({ app: 'sundial', v: 1, exported: new Date().toISOString(), data: S }, null, 1);
    var name = 'sundial-backup-' + dateKey() + '.json';
    var file;
    try { file = new File([data], name, { type: 'application/json' }); } catch (e) { file = null; }
    var done = function () { S.lastBackup = Date.now(); save(); toast('💾 Backup saved'); render(); };
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && /iPad|iPhone|Android/i.test(navigator.userAgent)) {
      navigator.share({ files: [file], title: 'Sundial backup' }).then(done).catch(function () {});
      return;
    }
    var url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    done();
  };
  A.restore = function () { var inp = document.getElementById('restoreFile'); if (inp) inp.click(); };
  function doRestore(file) {
    var r = new FileReader();
    r.onload = function () {
      try {
        var j = JSON.parse(r.result);
        if (!j || j.app !== 'sundial' || !j.data) throw new Error('not a Sundial backup');
        if (S.setupDone && !confirm('Replace everything on this device with the backup from ' + (j.exported ? new Date(j.exported).toLocaleDateString('en-AU') : 'that file') + '?')) return;
        S = upgrade(j.data); S.setupDone = true; save();
        toast('📂 Restored. Welcome back!');
        ui.parentUntil = 0; go('home');
      } catch (e) { toast('That file isn\'t a Sundial backup.'); }
    };
    r.readAsText(file);
  }
  A.eraseAll = function () {
    var ans = prompt('This erases everything on this device. Type ERASE to confirm.');
    if (ans && ans.trim().toUpperCase() === 'ERASE') { try { localStorage.removeItem(KEY); } catch (e) {} S = defaults(); ui.parentUntil = 0; go('setup', { step: 0 }); }
  };

  /* setup */
  A.setupGo = function (d) { go('setup', { step: +d.step }); };
  A.setupNext = function (d) {
    var step = +d.step;
    if (step === 1 && !(S.family.parents[0].name || '').trim()) return;
    if (step === 2) {
      if (!S.family.kids.every(function (k) { return (k.name || '').trim(); })) { toast('Give each child a nickname'); return; }
      S.family.kids.forEach(function (k) { var dd = kidDefaults(k.age); k.lists = dd.lists; k.collections = dd.collections; k.helperJobs = dd.helperJobs; k.bedtime = k.bedtime || (k.age >= 7 ? 1200 : 1170); });
      save();
    }
    if (step + 1 === 6) { ui.pin = ''; ui.pinMode = 'set'; }
    go('setup', { step: step + 1 });
  };
  A.setupFinish = function () {
    S.setupDone = true;
    var t = T(); t.on = (S.family.parents.find(function (p) { return (p.name || '').trim(); }) || { id: 'p1' }).id;
    save(); go('home');
  };

  /* ---------- clicks, inputs, forms ---------- */
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-a]');
    if (!el || el.disabled) return;
    var fn = A[el.dataset.a]; if (!fn) return;
    ev.preventDefault();
    ui.last = Date.now();
    if (isParentView(ui.view)) ui.parentUntil = Date.now() + 180000;
    fn(el.dataset, el, ev);
  });
  document.addEventListener('pointerdown', function () { audio(); }, { once: true });
  function setPath(path, value) {
    var parts = path.split('.'), o = S;
    for (var i = 0; i < parts.length - 1; i++) o = o[/^\d+$/.test(parts[i]) ? +parts[i] : parts[i]];
    o[parts[parts.length - 1]] = value;
  }
  document.addEventListener('input', function (ev) {
    var el = ev.target;
    ui.last = Date.now();
    if (isParentView(ui.view)) ui.parentUntil = Date.now() + 180000;
    if (el.dataset && el.dataset.set && (el.tagName === 'INPUT' && el.type === 'text' || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !el.type))) {
      setPath(el.dataset.set, el.value); save();
      if (el.dataset.liveNext) setupNextOK();
    }
  });
  function setupNextOK() {
    if (ui.view !== 'setup') return;
    var st = +ui.p.step, ok = true;
    if (st === 1) ok = !!(S.family.parents[0].name || '').trim();
    if (st === 2) ok = S.family.kids.every(function (k) { return (k.name || '').trim(); });
    var nb = document.querySelector('.setupnav .gobtn'); if (nb) nb.disabled = !ok;
  }
  function isTyping(el) { return el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && /^(text|search|number|)$/.test(el.type))); }
  document.addEventListener('change', function (ev) {
    var el = ev.target;
    if (el.id === 'restoreFile' && el.files && el.files[0]) { doRestore(el.files[0]); el.value = ''; return; }
    if (el.dataset.set) {
      var v = el.type === 'checkbox' ? el.checked : el.value;
      if (el.dataset.type === 'int') v = parseInt(v, 10);
      if (el.dataset.type === 'time') { if (!v) return; v = fromHHMM(v); }
      setPath(el.dataset.set, v); save();
      if (el.dataset.liveNext) { setupNextOK(); return; }
      if (el.tagName === 'SELECT') { render(); return; }
      // Re-draw for a new name only once nobody is typing, so moving to the next field never loses the keyboard.
      if (el.dataset.rr) setTimeout(function () { if (!isTyping(document.activeElement)) render(); }, 0);
      return;
    }
    if (el.dataset.ch && A[el.dataset.ch]) A[el.dataset.ch](el.dataset, el, ev);
  });
  A.kidAge = function (d, el) { S.family.kids[+d.i].age = parseInt(el.value, 10); S.family.kids[+d.i].reads = +el.value >= 7; save(); render(); };
  document.addEventListener('submit', function (ev) {
    var f = ev.target, kind = f.dataset.form; if (!kind) return;
    ev.preventDefault(); ui.last = Date.now();
    var fd = new FormData(f), g = function (n) { return (fd.get(n) || '').toString().trim(); };
    if (kind === 'idea') {
      if (!g('t')) return;
      S.ideas.push({ id: 'i' + uid(), t: g('t'), how: g('how'), place: g('place') || 'either', by: g('by'), at: Date.now() });
      save(); toast('💌 Sent to the grown-ups!'); go('bored', { ids: f.dataset.ids });
    } else if (kind === 'book') {
      var k = kidById(f.dataset.k); k.entries.books.push({ t: g('t'), c: g('c') || SPINES[0], d: Date.now() }); save();
      speak('Another book on your shelf!'); toast('📚 On the shelf!', function () { k.entries.books.pop(); }); render();
    } else if (kind === 'taste') {
      if (!g('f')) return;
      A.taste({ k: f.dataset.k, f: g('f'), e: '🍽️' });
    } else if (kind === 'skill') {
      if (!g('s')) return;
      A.skillPick({ k: f.dataset.k, s: g('s') });
    } else if (kind === 'custom') {
      if (!g('t')) return;
      S.custom.push(customAct({ t: g('t'), e: g('e'), how: g('how'), place: g('place'), mess: g('mess'), quiet: !!fd.get('quiet'), together: !!fd.get('together') }));
      save(); toast('Added to the deck'); render();
    } else if (kind === 'pinreset') {
      if (+g('ans') === ui.resetAns) { ui.pin = ''; ui.pinMode = 'set'; ui.parentUntil = Date.now() + 180000; go('pin', { mode: 'set' }); }
      else toast('Not quite. Try again.');
    }
  });

  /* ---------- the clock ---------- */
  function tick() {
    if (!S.setupDone) return;
    var t = T();
    if (t.screen.start && screenLeftMs() <= 0) {
      t.screen.used = screenLimit(); t.screen.start = 0; save(); chime();
      if (isKidView(ui.view)) go('screendone'); else render();
    }
    autoWorkOff();
    if (ui.turn && ui.turn.end && Date.now() >= ui.turn.end) { ui.turn.end = 0; ui.turn.over = true; chime(); if (ui.view === 'turn') render(); }
    var live = document.querySelectorAll('[data-live]');
    for (var i = 0; i < live.length; i++) {
      var el = live[i], what = el.dataset.live;
      if (what === 'screenLeft') el.textContent = screenLeftText();
      if (what === 'turnLeft' && ui.turn && ui.turn.end) el.textContent = mmss(Math.max(0, ui.turn.end - Date.now()));
      if (what === 'turnRing' && ui.turn && ui.turn.end) { var C = 2 * Math.PI * 90, f = clamp((ui.turn.end - Date.now()) / (ui.turn.mins * 60000), 0, 1); el.setAttribute('stroke-dashoffset', (C * (1 - f)).toFixed(1)); }
    }
    var idle = Date.now() - ui.last;
    if (isParentView(ui.view) && Date.now() > ui.parentUntil) { go('home'); return; }
    if (isKidView(ui.view) && ['home', 'turn', 'screendone'].indexOf(ui.view) < 0 && idle > 120000) { go('home'); return; }
    if (ui.view === 'pin' && S.setupDone && (ui.p.mode || 'unlock') === 'unlock' && idle > 60000) { go('home'); return; }
    if (ui.view === 'home' && blockKey() !== ui.lastKey) render();
  }

  /* ---------- start ---------- */
  load();
  if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().catch(function () {}); }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { if (S.setupDone) render(); keepAwake(wantAwake()); } });
  render();
  setInterval(tick, 1000);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  window.__sundial = { state: function () { return S; }, render: render, go: go, version: VERSION, eligible: function (ids) { return eligible(deckCtx(ids)).map(function (a) { return a.id; }); }, block: function () { return cur().b.id; } };
})();
