/* Fargeklatt – en enkel tegneapp for barn. Ingen eksterne biblioteker. */
(function () {
  'use strict';

  const W = 1600, H = 1200;           // fast oppløsning på tegneflaten
  const VB_W = 800, VB_H = 600;       // koordinatsystemet bildene er laget i
  const PAGES = window.FK_PAGES;

  const COLORS = [
    '#1f1a24', '#ffffff', '#8a8a8a', '#7a4a2a',
    '#ff3b3b', '#ff8fb1', '#ff8a00', '#ffd21f',
    '#4cd964', '#1e9e4a', '#4fc3f7', '#2463eb',
    '#a066ff', '#6a2fb8', '#ffcfa3', '#c9f2ff',
  ];
  const SIZES = {
    pencil: [4, 8, 14],
    brush: [12, 24, 44],
    rainbow: [14, 28, 50],
    spray: [24, 44, 72],
    eraser: [20, 44, 90],
  };
  const MAX_UNDO = 30;

  // ---------- Hjelpere ----------
  const $ = (s) => document.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function toast(text, ms = 1800) {
    const t = $('#toast');
    t.textContent = text;
    t.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.add('hidden'), ms);
  }

  function ask(text) {
    return new Promise((resolve) => {
      $('#modal-text').textContent = text;
      $('#modal').classList.remove('hidden');
      const done = (v) => {
        $('#modal').classList.add('hidden');
        $('#modal-yes').onclick = $('#modal-no').onclick = null;
        resolve(v);
      };
      $('#modal-yes').onclick = () => done(true);
      $('#modal-no').onclick = () => done(false);
    });
  }

  function celebrate(text) {
    const box = $('#celebrate');
    box.innerHTML = '';
    const emojis = ['⭐', '🎉', '🌟', '💖', '🎨', '✨', '🌈'];
    for (let i = 0; i < 28; i++) {
      const s = document.createElement('span');
      s.textContent = emojis[i % emojis.length];
      s.style.left = Math.random() * 100 + 'vw';
      s.style.animationDelay = Math.random() * 0.8 + 's';
      box.appendChild(s);
    }
    const big = document.createElement('div');
    big.className = 'big';
    big.textContent = text;
    box.appendChild(big);
    box.classList.remove('hidden');
    setTimeout(() => box.classList.add('hidden'), 3300);
  }

  // ---------- SVG for bildene ----------
  // ---------- Blekkstrek: tykk på midten, tynn i endene ----------
  const SVGNS = 'http://www.w3.org/2000/svg';
  let probe = null;
  const inkCache = new Map();
  function inkOutline(d, width) {
    const key = width + '|' + d;
    if (inkCache.has(key)) return inkCache.get(key);
    if (!probe) {
      const s = document.createElementNS(SVGNS, 'svg');
      s.setAttribute('width', '0'); s.setAttribute('height', '0');
      s.style.position = 'absolute'; s.style.visibility = 'hidden';
      probe = document.createElementNS(SVGNS, 'path');
      s.appendChild(probe);
      document.body.appendChild(s);
    }
    const subs = d.trim().split(/(?=M)/);
    let out = '';
    const f = (n) => Math.round(n * 10) / 10;
    subs.forEach((sd, si) => {
      probe.setAttribute('d', sd);
      const len = probe.getTotalLength();
      if (!(len > 1)) return;
      const closed = /z\s*$/i.test(sd);
      const n = Math.max(6, Math.ceil(len / 3));
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const q = probe.getPointAtLength((len * i) / n);
        pts.push([q.x, q.y]);
      }
      if (closed) pts.pop();
      const m = pts.length;
      const phase = (si * 1.7 + len) % 6.28;
      const left = [], right = [];
      for (let i = 0; i < m; i++) {
        const a = pts[closed ? (i - 1 + m) % m : Math.max(0, i - 1)];
        const b = pts[closed ? (i + 1) % m : Math.min(m - 1, i + 1)];
        let tx = b[0] - a[0], ty = b[1] - a[1];
        const tl = Math.hypot(tx, ty) || 1;
        tx /= tl; ty /= tl;
        const t = i / (m - 1 || 1);
        let w;
        if (closed) w = width * (0.82 + 0.18 * Math.sin(t * Math.PI * 4 + phase));
        else {
          const end = Math.min(1, t / 0.22, (1 - t) / 0.22);
          w = width * (0.18 + 0.82 * Math.pow(Math.max(0, end), 0.6)) * (0.92 + 0.08 * Math.sin(t * 9 + phase));
        }
        const h = w / 2;
        left.push([pts[i][0] - ty * h, pts[i][1] + tx * h]);
        right.push([pts[i][0] + ty * h, pts[i][1] - tx * h]);
      }
      if (closed) {
        out += 'M' + left.map((q) => f(q[0]) + ',' + f(q[1])).join(' L') + ' Z ';
        out += 'M' + right.reverse().map((q) => f(q[0]) + ',' + f(q[1])).join(' L') + ' Z ';
      } else {
        out += 'M' + left.map((q) => f(q[0]) + ',' + f(q[1])).join(' L') + ' L' +
          right.reverse().map((q) => f(q[0]) + ',' + f(q[1])).join(' L') + ' Z ';
      }
    });
    inkCache.set(key, out);
    return out;
  }

  function pathEl(p, cls, width) {
    const d = typeof p === 'string' ? p : p.d;
    const isFill = typeof p === 'object' && p.fill;
    const t = typeof p === 'object' && p.t ? ` transform="${p.t}"` : '';
    // k holder strektykkelsen lik når bildet eller pynten skaleres
    const mul = (typeof p === 'object' && p.k ? p.k : 1) * (typeof p === 'object' && p.w ? p.w : 1);
    const w = Math.round(width * mul * 100) / 100;
    if (typeof p === 'object' && p.light) cls += ' light';
    if (typeof p === 'object' && p.fill === 'white') return `<path d="${d}" class="${cls} hl" fill="#fff" stroke="none"${t}/>`;
    if (typeof p === 'object' && p.ink && !isFill && !p.light) {
      const od = inkOutline(d, Math.max(1, w * 1.25));
      const anim = cls.includes('new') ? ` data-center="${d}"` : '';
      return `<path d="${od}" class="${cls} ink" fill="currentColor" stroke="none"${t}${anim}/>`;
    }
    if (isFill) return `<path d="${d}" class="${cls} fill" fill="currentColor" stroke="none"${t}/>`;
    return `<path d="${d}" class="${cls}" fill="none" stroke-width="${w}"${t}/>`;
  }

  function pageSvg(page, { upTo = Infinity, color = '#1f1a24', width = 6 } = {}) {
    let body = '';
    page.steps.forEach((st, i) => {
      if (i <= upTo) st.paths.forEach((p) => { if (!p.light) body += pathEl(p, '', width); });
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB_W} ${VB_H}" style="color:${color}" stroke="${color}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  }

  // Hjelpelinjer vises bare til steget der de skal viskes ut
  const eraseIndex = (page) => {
    const i = page.steps.findIndex((st) => st.erase);
    return i < 0 ? Infinity : i;
  };
  function guideSvg(page, step) {
    let body = '';
    const showLight = step < eraseIndex(page);
    page.steps.forEach((st, i) => {
      if (i > step) return;
      const cls = i === step ? 'now' : 'done';
      st.paths.forEach((p) => { if (!p.light || showLight) body += pathEl(p, cls, i === step ? 9 : 7); });
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB_W} ${VB_H}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  }

  function svgToCanvas(svg) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        c.getContext('2d').drawImage(img, 0, 0, W, H);
        URL.revokeObjectURL(url);
        resolve(c);
      };
      img.onerror = reject;
      img.src = url;
    });
  }

  // ---------- Lagring (IndexedDB) ----------
  let dbPromise = null;
  function openDb() {
    if (!dbPromise) dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open('fargeklatt', 2);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('drawings')) db.createObjectStore('drawings', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos', { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => { dbPromise = null; reject(req.error); };
    });
    return dbPromise;
  }
  function makeStore(name) {
    const tx = async (mode, fn) => {
      const db = await openDb();
      return new Promise((resolve, reject) => {
        const t = db.transaction(name, mode);
        const out = fn(t.objectStore(name));
        t.oncomplete = () => resolve(out && out.result !== undefined ? out.result : out);
        t.onerror = () => reject(t.error);
      });
    };
    return {
      put: (rec) => tx('readwrite', (s) => s.put(rec)),
      get: (id) => tx('readonly', (s) => s.get(id)),
      del: (id) => tx('readwrite', (s) => s.delete(id)),
      all: () => tx('readonly', (s) => s.getAll()),
    };
  }
  const DB = makeStore('drawings');
  const PHOTOS = makeStore('photos');

  // Egne bilder (fra foto) lastes inn ved oppstart
  let CUSTOM = [];
  function photoPage(rec) {
    const labels = new Uint8Array(rec.labels);
    const steps = [];
    const T = rec.lineArt ? window.FK_PHOTO.LINE_TEXT : window.FK_PHOTO.STEP_TEXT;
    for (let i = 0; i < rec.nsteps; i++) {
      const last = i === rec.nsteps - 1;
      steps.push({ text: last && i > 0 ? T[3] : T[Math.min(i, 2)] });
    }
    return { id: rec.id, name: rec.name, photo: true, lineArt: !!rec.lineArt, labels, steps, thumb: rec.thumb, created: rec.created };
  }
  async function loadCustom() {
    try {
      const recs = await PHOTOS.all();
      recs.sort((a, b) => b.created - a.created);
      CUSTOM = recs.map(photoPage);
    } catch (e) { console.warn(e); CUSTOM = []; }
  }
  const customReady = loadCustom();
  // ---------- Tilpassede varianter av et bilde ----------
  // Id-en sier hva som er endret, f.eks. "katt~f.stor.hage.krone"
  const SIZES_SCALE = { liten: 0.8, vanlig: 1, stor: 1.12 };
  const VARIANTS = {};
  function variantId(base, o) {
    if (!o.flip && o.size === 'vanlig' && o.bg === 'ingen' && o.pynt === 'ingen') return base.id;
    return `${base.id}~${o.flip ? 'f' : 'n'}.${o.size}.${o.bg}.${o.pynt}`;
  }
  function variantPage(base, o) {
    const id = variantId(base, o);
    if (id === base.id) return base;
    if (VARIANTS[id]) return VARIANTS[id];
    const s = SIZES_SCALE[o.size] || 1;
    const g = `translate(400 300) scale(${o.flip ? -s : s} ${s}) translate(-400 -300)`;
    const wrap = (p, extra = '', k = 1 / s) => {
      const obj = typeof p === 'string' ? { d: p } : { ...p };
      obj.t = (g + ' ' + extra).trim();
      obj.k = k;
      return obj;
    };
    const steps = base.steps.map((st) => ({ text: st.text, paths: st.paths.map((p) => wrap(p)) }));
    const pynt = window.FK_PYNT[o.pynt];
    if (pynt && base.anchor) {
      const an = base.anchor;
      steps.push({ text: pynt.text, paths: pynt.paths.map((p) => wrap(p, `translate(${an.x} ${an.y}) scale(${an.s})`, 1 / (s * an.s))) });
    }
    const bg = window.FK_BG[o.bg];
    if (bg && !base.scene) bg.steps.forEach((st) => steps.push({ text: st.text, paths: st.paths.slice() }));
    const v = { ...base, id, steps, baseId: base.id, opts: o };
    VARIANTS[id] = v;
    return v;
  }
  function findPage(id) {
    if (!id) return null;
    if (id.includes('~')) {
      const [bid, rest] = id.split('~');
      const base = findPage(bid);
      if (!base) return null;
      const [f, size, bg, pynt] = rest.split('.');
      return variantPage(base, { flip: f === 'f', size, bg, pynt });
    }
    return PAGES.find((p) => p.id === id) || CUSTOM.find((p) => p.id === id) || null;
  }

  // Strekbilder for egne bilder
  const INK = '#1f1a24', GREY = '#c9c2d4', BLUE = '#2463eb';
  function photoLines(page, upTo, scale, thick) {
    return window.FK_PHOTO.render(page.labels, (s) => (s <= upTo ? INK : null), page.lineArt ? 0 : thick, scale);
  }
  function photoGuide(page, step, scale) {
    return window.FK_PHOTO.render(page.labels, (s) => (s < step + 1 ? GREY : s === step + 1 ? BLUE : null), 2, scale);
  }
  function pageThumbHtml(p) {
    if (p.photo) return `<img src="${URL.createObjectURL(p.thumb)}" alt="">`;
    return pageSvg(p, { width: 7 });
  }

  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  // ---------- Skjermer ----------
  let current = 'home';
  function show(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
    current = id;
    if (id === 'draw') requestAnimationFrame(layoutPaper);
  }

  $$('[data-go]').forEach((b) =>
    b.addEventListener('click', () => {
      const go = b.dataset.go;
      if (go === 'free') openDrawing({ mode: 'free' });
      else if (go === 'gallery') openGallery();
      else openPicker(go);
    })
  );
  $$('[data-back]').forEach((b) => b.addEventListener('click', () => show('home')));

  let pickerMode = 'color';
  const LEVELS = [[1, '3–5 år'], [2, '6–9 år'], [3, '10–16 år'], [4, 'Proff ⭐']];
  let pickLevel = 2;
  try { pickLevel = +localStorage.getItem('fk-level') || 2; } catch (e) { /* */ }

  async function openPicker(mode) {
    pickerMode = mode;
    await customReady;
    const titles = {
      color: 'Velg en tegning å fargelegge',
      trace: 'Hva vil du lære å tegne?',
      paper: 'Hva vil du tegne på papiret?',
    };
    $('#picker-title').textContent = titles[mode];
    const tabs = $('#level-tabs');
    tabs.innerHTML = '';
    LEVELS.forEach(([lv, label]) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.classList.toggle('active', lv === pickLevel);
      b.addEventListener('click', () => {
        pickLevel = lv;
        try { localStorage.setItem('fk-level', lv); } catch (e) { /* */ }
        openPicker(mode);
      });
      tabs.appendChild(b);
    });

    const grid = $('#picker-grid');
    const keepScroll = grid.scrollTop;
    grid.innerHTML = '';
    const head = (t) => {
      const h = document.createElement('h3');
      h.className = 'section-title';
      h.textContent = t;
      grid.appendChild(h);
    };
    const open = (p) => (mode === 'paper' ? openWatch(p.id) : openDrawing({ mode, pageId: p.id }));
    const badge = (p) => (mode !== 'color' ? `<span class="badge">${p.steps.length} steg</span>` : '');

    // Motiver for valgt alder
    head('Motiver');
    window.FK_THEMES.forEach(([theme]) => {
      const p = PAGES.find((x) => x.theme === theme && x.level === pickLevel);
      if (!p) return;
      const b = document.createElement('button');
      b.className = 'thumb';
      b.innerHTML = `<div class="img">${pageSvg(p, { width: 7 })}</div><div class="name"></div>` + badge(p);
      b.querySelector('.name').textContent = p.name;
      b.addEventListener('click', () => openCustomize(p, mode));
      grid.appendChild(b);
    });

    // Egne bilder fra foto
    head('Mine bilder 📷');
    const add = document.createElement('button');
    add.className = 'thumb add';
    add.innerHTML = '<div class="img add-img">＋📷</div><div class="name">Lag fra et bilde</div>';
    add.addEventListener('click', () => openPhotoSetup());
    grid.appendChild(add);
    CUSTOM.forEach((p) => {
      const b = document.createElement('div');
      b.className = 'thumb';
      b.setAttribute('role', 'button');
      b.innerHTML = `<div class="img">${pageThumbHtml(p)}</div><div class="name"></div><button class="del" aria-label="Slett">🗑️</button>` + badge(p);
      b.querySelector('.name').textContent = p.name;
      b.addEventListener('click', (e) => { if (!e.target.closest('.del')) open(p); });
      b.querySelector('.del').addEventListener('click', async () => {
        if (await ask('Vil du slette dette bildet?')) {
          await PHOTOS.del(p.id);
          await loadCustom();
          openPicker(mode);
        }
      });
      grid.appendChild(b);
    });
    show('picker');
    grid.scrollTop = current === 'picker' ? keepScroll : 0;
  }

  // ---------- Tilpass bildet før start ----------
  const CU = { base: null, mode: 'color', o: null };
  function openCustomize(base, mode) {
    CU.base = base; CU.mode = mode;
    CU.o = { flip: false, size: 'vanlig', bg: 'ingen', pynt: 'ingen' };
    $('#cu-title').textContent = 'Tilpass ' + base.name.toLowerCase();
    const opts = (el, items, key) => {
      el.innerHTML = '';
      items.forEach(([val, label]) => {
        const b = document.createElement('button');
        b.textContent = label;
        b.dataset.val = val;
        b.classList.toggle('active', CU.o[key] === val);
        b.addEventListener('click', () => {
          CU.o[key] = val;
          $$('button', el).forEach((x) => x.classList.toggle('active', x === b));
          renderCustomize();
        });
        el.appendChild(b);
      });
    };
    opts($('#cu-size'), [['liten', 'Liten'], ['vanlig', 'Vanlig'], ['stor', 'Stor']], 'size');
    opts($('#cu-bg'), [['ingen', 'Ingen']].concat(Object.entries(window.FK_BG).map(([k, v]) => [k, v.emoji + ' ' + v.name])), 'bg');
    opts($('#cu-pynt'), [['ingen', 'Ingen']].concat(Object.entries(window.FK_PYNT).map(([k, v]) => [k, v.emoji + ' ' + v.name])), 'pynt');
    $('#cu-bg-row').classList.toggle('hidden', !!base.scene);
    $('#cu-pynt-row').classList.toggle('hidden', !base.anchor);
    $('#cu-flip').classList.remove('on');
    renderCustomize();
    show('customize');
  }
  function renderCustomize() {
    const v = variantPage(CU.base, CU.o);
    $('#cu-preview').innerHTML = pageSvg(v, { width: 7 });
    $('#cu-steps').textContent = `${v.steps.length} steg`;
  }
  $('#cu-flip').addEventListener('click', () => {
    CU.o.flip = !CU.o.flip;
    $('#cu-flip').classList.toggle('on', CU.o.flip);
    renderCustomize();
  });
  $('#cu-back').addEventListener('click', () => openPicker(CU.mode));
  $('#cu-start').addEventListener('click', () => {
    const v = variantPage(CU.base, CU.o);
    if (CU.mode === 'paper') openWatch(v.id);
    else openDrawing({ mode: CU.mode, pageId: v.id });
  });

  // ---------- Lag tegning fra et bilde ----------
  const PH = { img: null, detail: 'middels', result: null, busy: false };

  function openPhotoSetup() {
    PH.img = null; PH.result = null;
    $('#photo-start').classList.remove('hidden');
    $('#photo-work').classList.add('hidden');
    $('#photo-name').value = 'Mitt bilde';
    show('photo');
  }
  $('#photo-back').addEventListener('click', () => openPicker(pickerMode));

  $$('.photo-input').forEach((inp) => inp.addEventListener('change', async () => {
    const file = inp.files && inp.files[0];
    inp.value = '';
    if (!file) return;
    try {
      PH.img = await blobToImage(file);
      PH.url && URL.revokeObjectURL(PH.url);
      PH.url = URL.createObjectURL(file);
    } catch (e) {
      toast('Klarte ikke å åpne bildet');
      return;
    }
    $('#pv-orig').innerHTML = '';
    const o = document.createElement('img');
    o.src = PH.url;
    $('#pv-orig').appendChild(o);
    $('#photo-start').classList.add('hidden');
    $('#photo-work').classList.remove('hidden');
    runPhoto();
  }));

  $('#detail-seg').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    PH.detail = b.dataset.detail;
    $$('#detail-seg button').forEach((x) => x.classList.toggle('active', x === b));
    runPhoto();
  });

  function runPhoto() {
    if (!PH.img) return;
    $('#pv-caption').textContent = 'Lager tegneguide ...';
    $('#photo-save').disabled = true;
    setTimeout(() => {
      PH.result = window.FK_PHOTO.process(PH.img, PH.detail);
      const c = window.FK_PHOTO.render(PH.result.labels, () => INK, PH.result.lineArt ? 0 : 1, 1);
      const wrap = document.createElement('canvas');
      wrap.width = c.width; wrap.height = c.height;
      const wx = wrap.getContext('2d');
      wx.fillStyle = '#fff'; wx.fillRect(0, 0, wrap.width, wrap.height);
      wx.drawImage(c, 0, 0);
      PH.thumbCanvas = wrap;
      $('#pv-lines').innerHTML = '';
      $('#pv-lines').appendChild(wrap);
      const n = PH.result.nsteps;
      $('#pv-caption').textContent = n ? `Tegneguiden: ${n} steg${PH.result.lineArt ? ' (strektegning)' : ''}` : 'Fant ingen tydelige linjer. Prøv et annet bilde.';
      $('#photo-save').disabled = !n;
    }, 30);
  }

  $('#photo-save').addEventListener('click', async () => {
    if (!PH.result || !PH.result.nsteps) return;
    const thumbC = document.createElement('canvas');
    thumbC.width = 400; thumbC.height = 300;
    thumbC.getContext('2d').drawImage(PH.thumbCanvas, 0, 0, 400, 300);
    const rec = {
      id: 'p' + Date.now(),
      name: ($('#photo-name').value || 'Mitt bilde').trim().slice(0, 24),
      labels: PH.result.labels.buffer.slice(0),
      nsteps: PH.result.nsteps,
      detail: PH.detail,
      lineArt: !!PH.result.lineArt,
      thumb: await canvasToBlob(thumbC, 'image/jpeg', 0.85),
      created: Date.now(),
    };
    try {
      await PHOTOS.put(rec);
    } catch (e) {
      toast('Klarte ikke å lagre bildet');
      return;
    }
    await loadCustom();
    toast('Bildet er lagret! 🎉');
    if (pickerMode === 'paper') openWatch(rec.id);
    else openDrawing({ mode: pickerMode, pageId: rec.id });
  });

  // ---------- Tegn på papir: animert steg for steg ----------
  const WATCH = { page: null, step: 0, raf: 0, wake: null };
  const SPEED = 280; // tegnehastighet, i bildepunkter per sekund

  function layoutWatch() {
    const st = $('#watch-stage');
    const sw = st.clientWidth, sh = st.clientHeight - 16;
    if (!sw || sh <= 0) return;
    let w = sw, h = (sw * 3) / 4;
    if (h > sh) { h = sh; w = (sh * 4) / 3; }
    $('#watch-paper').style.width = Math.floor(w) + 'px';
    $('#watch-paper').style.height = Math.floor(h) + 'px';
  }
  window.addEventListener('resize', layoutWatch);

  async function keepAwake(on) {
    try {
      if (on && 'wakeLock' in navigator && !WATCH.wake) {
        WATCH.wake = await navigator.wakeLock.request('screen');
        WATCH.wake.addEventListener('release', () => (WATCH.wake = null));
      } else if (!on && WATCH.wake) {
        await WATCH.wake.release();
        WATCH.wake = null;
      }
    } catch (e) { /* ikke støttet */ }
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && current === 'watch') keepAwake(true);
  });

  function openWatch(pageId) {
    WATCH.page = findPage(pageId);
    WATCH.step = 0;
    $('#watch-title').textContent = WATCH.page.name;
    show('watch');
    requestAnimationFrame(() => { layoutWatch(); renderWatch(); });
    keepAwake(true);
  }

  const TIPS = [
    'Tegn lett med blyanten, så kan du viske ut etterpå.',
    'Se godt på formen før du begynner å tegne.',
    'Det er lov å gjøre feil! Visk ut og prøv igjen.',
    'Store former først, små detaljer til slutt.',
    'Sammenlign størrelser: hva er stort og hva er lite?',
    'Hold blyanten løst og tegn rolig.',
    'Se på tegningen din fra litt avstand. Ser den riktig ut?',
    'Bruk rutenettet: tegn et lett rutenett på papiret også.',
  ];

  function renderWatch() {
    cancelAnimationFrame(WATCH.raf);
    const page = WATCH.page, n = page.steps.length;
    const finished = WATCH.step >= n;
    $('#watch-count').textContent = finished ? 'Ferdig!' : `Steg ${WATCH.step + 1} av ${n}`;
    $('#watch-text').textContent = finished ? 'Så flink du er! Nå kan du fargelegge tegningen din. 🎨' : page.steps[WATCH.step].text;
    $('#watch-tip').textContent = finished ? '' : '💡 ' + TIPS[(WATCH.step + page.name.length) % TIPS.length];
    $('#w-prev').disabled = WATCH.step === 0;
    $('#w-next').textContent = finished ? 'Ferdig ✓' : WATCH.step === n - 1 ? 'Ferdig! ⭐' : 'Neste ▶';
    $('#w-replay').classList.toggle('hidden', finished);
    const art = $('#watch-art');

    if (page.photo) {
      // Eget bilde: tidligere steg i svart, nytt steg tegnes fram piksel for piksel
      const c = photoLines(page, finished ? 99 : WATCH.step, 1, 1);
      art.innerHTML = '';
      art.appendChild(c);
      if (!finished) animatePhotoStep(c);
      return;
    }

    let body = '';
    const showLight = WATCH.step < eraseIndex(page);
    page.steps.forEach((st, i) => {
      if (i > WATCH.step) return;
      const cls = i === WATCH.step ? 'new' : 'old';
      st.paths.forEach((p) => { if (!p.light || showLight) body += pathEl(p, cls, i === WATCH.step ? 8 : 6); });
    });
    art.innerHTML =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB_W} ${VB_H}" stroke-linecap="round" stroke-linejoin="round">${body}<circle class="pen" r="11" cx="-50" cy="-50"/></svg>`;
    if (!finished) animateStep();
  }

  function animatePhotoStep(c) {
    const P = window.FK_PHOTO;
    const step = WATCH.step + 1;
    const order = P.drawOrder(WATCH.page.labels, step);
    const x = c.getContext('2d');
    const base = x.getImageData(0, 0, P.W, P.H);
    const d = base.data;
    const total = order.length;
    const duration = Math.min(9000, Math.max(2500, total * 2.2));
    const [r, g, b] = hexToRgb(BLUE);
    let done = 0, start = null;
    const frame = (t) => {
      if (start === null) start = t;
      const target = Math.min(total, Math.floor(((t - start) / duration) * total));
      for (; done < target; done++) {
        const i = order[done], x0 = i % P.W, y0 = (i / P.W) | 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const xx = x0 + dx, yy = y0 + dy;
          if (xx < 0 || yy < 0 || xx >= P.W || yy >= P.H) continue;
          const j = (yy * P.W + xx) * 4;
          d[j] = r; d[j + 1] = g; d[j + 2] = b; d[j + 3] = 255;
        }
      }
      x.putImageData(base, 0, 0);
      if (done < total) {
        const i = order[Math.max(0, done - 1)];
        x.beginPath();
        x.arc(i % P.W, (i / P.W) | 0, 9, 0, Math.PI * 2);
        x.fillStyle = '#ff6b8b'; x.strokeStyle = '#fff'; x.lineWidth = 3;
        x.fill(); x.stroke();
        WATCH.raf = requestAnimationFrame(frame);
      }
    };
    WATCH.raf = requestAnimationFrame(frame);
  }

  function animateStep() {
    const svg = $('#watch-art svg');
    const pen = svg.querySelector('.pen');
    let defs = svg.querySelector('defs');
    if (!defs) { defs = document.createElementNS(SVGNS, 'defs'); svg.prepend(defs); }
    const items = Array.from(svg.querySelectorAll('.new')).map((ref, idx) => {
      const isFill = ref.classList.contains('fill') || ref.classList.contains('hl');
      let el = ref;
      if (ref.classList.contains('ink')) {
        // Blekkstreker avdekkes gradvis med en maske langs midtlinja
        const mask = document.createElementNS(SVGNS, 'mask');
        mask.setAttribute('id', 'mk' + idx);
        mask.setAttribute('maskUnits', 'userSpaceOnUse');
        mask.setAttribute('x', '-2000'); mask.setAttribute('y', '-2000');
        mask.setAttribute('width', '5000'); mask.setAttribute('height', '5000');
        el = document.createElementNS(SVGNS, 'path');
        el.setAttribute('d', ref.getAttribute('data-center'));
        el.setAttribute('fill', 'none');
        el.setAttribute('stroke', '#fff');
        el.setAttribute('stroke-width', '30');
        el.setAttribute('stroke-linecap', 'round');
        mask.appendChild(el);
        defs.appendChild(mask);
        ref.setAttribute('mask', `url(#mk${idx})`);
      }
      const len = isFill ? 0 : el.getTotalLength();
      if (isFill) ref.style.opacity = 0;
      else { el.style.strokeDasharray = `${len} ${len + 40}`; el.style.strokeDashoffset = len; }
      return { el, ref, isFill, len, dur: isFill ? 250 : Math.max(350, (len / SPEED) * 1000) };
    });
    const PAUSE = items.length > 10 ? 80 : 250;
    let start = null;
    const total = items.reduce((s, it) => s + it.dur + PAUSE, 0);
    const frame = (t) => {
      if (start === null) start = t;
      let el = t - start;
      for (const it of items) {
        const k = clamp(el / it.dur, 0, 1);
        if (it.isFill) it.ref.style.opacity = k;
        else {
          it.el.style.strokeDashoffset = it.len * (1 - k);
          if (k > 0 && k < 1) {
            let pt = it.el.getPointAtLength(it.len * k);
            const tl = it.ref.transform && it.ref.transform.baseVal.consolidate();
            if (tl) pt = new DOMPoint(pt.x, pt.y).matrixTransform(tl.matrix);
            pen.setAttribute('cx', pt.x); pen.setAttribute('cy', pt.y);
          }
        }
        el -= it.dur + PAUSE;
      }
      if (t - start < total) WATCH.raf = requestAnimationFrame(frame);
      else pen.setAttribute('cx', -50);
    };
    WATCH.raf = requestAnimationFrame(frame);
  }

  $('#w-next').addEventListener('click', () => {
    const n = WATCH.page.steps.length;
    if (WATCH.step >= n) { leaveWatch(); return; }
    WATCH.step++;
    if (WATCH.step === n) celebrate('Så flink du er! 🎉');
    renderWatch();
  });
  $('#w-prev').addEventListener('click', () => {
    if (WATCH.step > 0) { WATCH.step--; renderWatch(); }
  });
  $('#w-replay').addEventListener('click', renderWatch);
  $('#w-grid').addEventListener('click', () => {
    const g = $('#watch-grid');
    g.classList.toggle('hidden');
    $('#w-grid').classList.toggle('on', !g.classList.contains('hidden'));
  });
  function leaveWatch() {
    cancelAnimationFrame(WATCH.raf);
    keepAwake(false);
    show('home');
  }
  $('#w-home').addEventListener('click', leaveWatch);

  async function openGallery() {
    const grid = $('#gallery-grid');
    grid.innerHTML = '';
    let items = [];
    try { items = await DB.all(); } catch (e) { console.warn(e); }
    items.sort((a, b) => b.updated - a.updated);
    $('#gallery-empty').classList.toggle('hidden', items.length > 0);
    items.forEach((rec) => {
      const b = document.createElement('div');
      b.className = 'thumb';
      b.setAttribute('role', 'button');
      const url = URL.createObjectURL(rec.thumb);
      const page = findPage(rec.pageId);
      const name = rec.mode === 'free' ? 'Min tegning' : page ? page.name : 'Tegning';
      const date = new Date(rec.updated).toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' });
      b.innerHTML = `<div class="img"><img src="${url}" alt=""></div><div class="name">${name} <small style="opacity:.6">${date}</small></div><button class="del" aria-label="Slett">🗑️</button>`;
      b.addEventListener('click', (e) => {
        if (e.target.closest('.del')) return;
        openDrawing({ id: rec.id });
      });
      b.querySelector('.del').addEventListener('click', async () => {
        if (await ask('Vil du slette denne tegningen?')) {
          await DB.del(rec.id);
          openGallery();
        }
      });
      grid.appendChild(b);
    });
    show('gallery');
  }

  // ---------- Tegneflaten ----------
  const paint = $('#paint');
  const ctx = paint.getContext('2d', { willReadFrequently: true });
  const before = document.createElement('canvas');
  before.width = W; before.height = H;
  const bctx = before.getContext('2d', { willReadFrequently: true });

  const S = {
    mode: 'free', page: null, step: 0, id: null,
    tool: 'brush', size: 1, color: '#ff3b3b',
    linesCanvas: null, barrier: null,
    undo: [], redo: [], dirty: false, guideOn: true, hue: 0, lastPen: 0,
  };

  // Palett
  const palette = $('#palette');
  COLORS.forEach((c) => {
    const b = document.createElement('button');
    b.className = 'swatch';
    b.style.background = c;
    b.dataset.color = c;
    b.setAttribute('aria-label', 'Farge');
    palette.appendChild(b);
  });
  const pick = document.createElement('label');
  pick.className = 'swatch picker';
  pick.innerHTML = '<input type="color" value="#ff3b3b" aria-label="Velg egen farge">';
  palette.appendChild(pick);

  function setColor(c, fromPicker) {
    S.color = c;
    $$('.swatch').forEach((s) => s.classList.toggle('active', s.dataset.color === c));
    if (fromPicker) { pick.classList.add('active'); pick.style.background = c; }
    if (S.tool === 'eraser' || S.tool === 'rainbow') setTool(S.lastColorTool || 'brush');
  }
  palette.addEventListener('click', (e) => {
    const s = e.target.closest('.swatch');
    if (s && s.dataset.color) setColor(s.dataset.color);
  });
  pick.querySelector('input').addEventListener('input', (e) => setColor(e.target.value, true));
  setColor(S.color);

  function setTool(t) {
    S.tool = t;
    if (t !== 'eraser' && t !== 'rainbow' && t !== 'fill') S.lastColorTool = t;
    $$('.tool').forEach((b) => b.classList.toggle('active', b.dataset.tool === t));
    $('#sizes').style.visibility = t === 'fill' ? 'hidden' : 'visible';
  }
  $('#tools').addEventListener('click', (e) => {
    const b = e.target.closest('.tool');
    if (b) setTool(b.dataset.tool);
    const sz = e.target.closest('.size');
    if (sz) {
      S.size = +sz.dataset.size;
      $$('.size').forEach((x) => x.classList.toggle('active', x === sz));
    }
  });

  // Tilpass arket til skjermen (4:3)
  function layoutPaper() {
    const stage = $('#stage');
    const sw = stage.clientWidth, sh = stage.clientHeight;
    if (!sw || !sh) return;
    let w = sw, h = (sw * 3) / 4;
    if (h > sh) { h = sh; w = (sh * 4) / 3; }
    const paper = $('#paper');
    paper.style.width = Math.floor(w) + 'px';
    paper.style.height = Math.floor(h) + 'px';
  }
  window.addEventListener('resize', layoutPaper);
  window.addEventListener('orientationchange', () => setTimeout(layoutPaper, 200));

  async function openDrawing(opts) {
    let rec = null;
    if (opts.id) {
      rec = await DB.get(opts.id);
      if (!rec) return;
      opts = { mode: rec.mode, pageId: rec.pageId };
    }
    S.mode = opts.mode;
    S.page = findPage(opts.pageId);
    S.id = rec ? rec.id : 'd' + Date.now();
    S.step = rec && rec.step != null ? rec.step : 0;
    S.undo = []; S.redo = []; S.dirty = false; S.guideOn = true;
    S.created = rec ? rec.created || rec.updated : Date.now();
    ctx.clearRect(0, 0, W, H);
    updateUndoButtons();

    if (rec && rec.paint) {
      const bmp = await blobToImage(rec.paint);
      ctx.drawImage(bmp, 0, 0, W, H);
    }

    // Linjer (fargelegging)
    $('#lines').innerHTML = '';
    S.linesCanvas = null; S.barrier = null;
    if (S.mode === 'color' && S.page && S.page.photo) {
      // Fargelegging: strektegninger viser alle linjer, foto bare de to første stegene
      const upTo = S.page.lineArt ? 99 : 2;
      S.linesCanvas = photoLines(S.page, upTo, 2, 1);
      const shown = photoLines(S.page, upTo, 2, 1);
      $('#lines').appendChild(shown);
      buildBarrierFromLines();
      if (!rec) setTool('fill');
    } else if (S.mode === 'color' && S.page) {
      const svg = pageSvg(S.page);
      $('#lines').innerHTML = svg;
      S.linesCanvas = await svgToCanvas(svg);
      buildBarrierFromLines();
      if (!rec) setTool('fill');
    } else if (S.tool === 'fill' && !rec) {
      setTool('brush');
    }

    // Steg for steg
    const lesson = S.mode === 'trace' && S.page;
    $('#lesson-box').classList.toggle('hidden', !lesson);
    $('#btn-guide').classList.toggle('hidden', !lesson);
    $('#preview').classList.add('hidden');
    if (lesson) {
      $('#preview').innerHTML = '';
      if (S.page.photo) $('#preview').appendChild(photoLines(S.page, 99, 1, 1));
      else $('#preview').innerHTML = pageSvg(S.page, { width: 8 });
      renderLesson();
    } else {
      $('#guide').innerHTML = '';
    }
    show('draw');
  }

  function blobToImage(blob) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(blob);
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = reject;
      img.src = url;
    });
  }

  function buildBarrierFromLines() {
    const d = S.linesCanvas.getContext('2d').getImageData(0, 0, W, H).data;
    const b = new Uint8Array(W * H);
    for (let i = 0, j = 3; i < b.length; i++, j += 4) b[i] = d[j] > 90 ? 1 : 0;
    S.barrier = b;
  }

  // ---------- Steg for steg ----------
  function renderLesson() {
    const n = S.page.steps.length;
    const finished = S.step >= n;
    const step = Math.min(S.step, n - 1);
    $('#lesson-count').textContent = finished ? 'Ferdig!' : `Steg ${step + 1} av ${n}`;
    $('#lesson-text').textContent = finished ? 'Nå kan du fargelegge tegningen din 🎨' : S.page.steps[step].text;
    $('#btn-next').textContent = finished ? 'Ferdig ✓' : step === n - 1 ? 'Ferdig! ⭐' : 'Neste ▶';
    $('#btn-prev').disabled = S.step === 0;
    $('#guide').innerHTML = '';
    if (!finished && S.guideOn) {
      if (S.page.photo) $('#guide').appendChild(photoGuide(S.page, step, 2));
      else $('#guide').innerHTML = guideSvg(S.page, step);
    }
    $('#guide').style.opacity = 0.85;
    $('#btn-guide').classList.toggle('on', S.guideOn && !finished);
    $('#btn-peek').classList.toggle('hidden', finished);
    if (finished) $('#preview').classList.add('hidden');
  }
  $('#btn-peek').addEventListener('click', () => {
    const pv = $('#preview');
    const showIt = pv.classList.contains('hidden');
    pv.classList.toggle('hidden', !showIt);
    clearTimeout(pv._t);
    if (showIt) pv._t = setTimeout(() => pv.classList.add('hidden'), 3000);
  });
  $('#btn-next').addEventListener('click', () => {
    const n = S.page.steps.length;
    if (S.step >= n) { leaveDrawing(); return; }
    S.step++;
    S.dirty = true;
    if (S.step === n) {
      celebrate('Så flink du er! 🎉');
      setTool('fill');
    }
    renderLesson();
    scheduleSave();
  });
  $('#btn-prev').addEventListener('click', () => {
    if (S.step > 0) { S.step--; S.dirty = true; renderLesson(); scheduleSave(); }
  });
  $('#btn-guide').addEventListener('click', () => {
    if (S.step >= S.page.steps.length) {
      // Vis hjelpestrekene igjen etter at hun er ferdig
      S.step = S.page.steps.length - 1;
    } else {
      S.guideOn = !S.guideOn;
    }
    renderLesson();
  });

  // ---------- Angre / gjør om ----------
  function pushUndo(x, y, w, h) {
    x = clamp(Math.floor(x), 0, W); y = clamp(Math.floor(y), 0, H);
    w = clamp(Math.ceil(w), 0, W - x); h = clamp(Math.ceil(h), 0, H - y);
    if (w <= 0 || h <= 0) return;
    S.undo.push({ x, y, before: bctx.getImageData(x, y, w, h), after: ctx.getImageData(x, y, w, h) });
    if (S.undo.length > MAX_UNDO) S.undo.shift();
    S.redo = [];
    S.dirty = true;
    updateUndoButtons();
    scheduleSave();
  }
  function updateUndoButtons() {
    $('#btn-undo').disabled = S.undo.length === 0;
    $('#btn-redo').disabled = S.redo.length === 0;
  }
  $('#btn-undo').addEventListener('click', () => {
    const e = S.undo.pop();
    if (!e) return;
    ctx.putImageData(e.before, e.x, e.y);
    S.redo.push(e);
    S.dirty = true; updateUndoButtons(); scheduleSave();
  });
  $('#btn-redo').addEventListener('click', () => {
    const e = S.redo.pop();
    if (!e) return;
    ctx.putImageData(e.after, e.x, e.y);
    S.undo.push(e);
    S.dirty = true; updateUndoButtons(); scheduleSave();
  });
  $('#btn-clear').addEventListener('click', async () => {
    if (!(await ask('Vil du begynne på nytt?'))) return;
    bctx.clearRect(0, 0, W, H);
    bctx.drawImage(paint, 0, 0);
    ctx.clearRect(0, 0, W, H);
    pushUndo(0, 0, W, H);
    if (S.mode === 'trace') { S.step = 0; S.guideOn = true; renderLesson(); }
  });

  // ---------- Tegning med finger eller Apple Pencil ----------
  let active = null; // { id, last, mid, minX, minY, maxX, maxY }

  function toCanvas(e) {
    const r = paint.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  }

  function grow(p, rad) {
    active.minX = Math.min(active.minX, p.x - rad);
    active.minY = Math.min(active.minY, p.y - rad);
    active.maxX = Math.max(active.maxX, p.x + rad);
    active.maxY = Math.max(active.maxY, p.y + rad);
  }

  function strokeStyle() {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = S.tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.lineWidth = SIZES[S.tool][S.size];
    if (S.tool === 'rainbow') {
      S.hue = (S.hue + 4) % 360;
      ctx.strokeStyle = ctx.fillStyle = `hsl(${S.hue},95%,55%)`;
    } else {
      ctx.strokeStyle = ctx.fillStyle = S.tool === 'eraser' ? '#000' : S.color;
    }
  }

  function spray(p) {
    const rad = SIZES.spray[S.size];
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = S.color;
    const n = Math.round(rad * 0.7);
    const dotR = Math.max(2, rad * 0.06);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.sqrt(Math.random()) * rad;
      ctx.beginPath();
      ctx.arc(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
    grow(p, rad + dotR + 2);
  }
  // Sprayen fortsetter mens fingeren holdes stille
  setInterval(() => { if (active && S.tool === 'spray') spray(active.last); }, 50);

  paint.addEventListener('pointerdown', (e) => {
    if (active || current !== 'draw') return;
    // Med Apple Pencil: ignorer håndflaten
    if (e.pointerType === 'touch' && Date.now() - S.lastPen < 4000) return;
    if (e.pointerType === 'pen') S.lastPen = Date.now();
    e.preventDefault();
    const p = toCanvas(e);
    if (S.tool === 'fill') { floodFill(p); return; }
    paint.setPointerCapture(e.pointerId);
    bctx.globalCompositeOperation = 'copy';
    bctx.drawImage(paint, 0, 0);
    bctx.globalCompositeOperation = 'source-over';
    active = { id: e.pointerId, last: p, mid: p, minX: p.x, minY: p.y, maxX: p.x, maxY: p.y };
    if (S.tool === 'spray') { spray(p); return; }
    strokeStyle();
    ctx.beginPath();
    ctx.arc(p.x, p.y, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    grow(p, ctx.lineWidth);
  });

  paint.addEventListener('pointermove', (e) => {
    if (!active || e.pointerId !== active.id) return;
    e.preventDefault();
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of (events.length ? events : [e])) {
      const p = toCanvas(ev);
      if (ev.pointerType === 'pen') S.lastPen = Date.now();
      if (S.tool === 'spray') { spray(p); active.last = p; continue; }
      const mid = { x: (active.last.x + p.x) / 2, y: (active.last.y + p.y) / 2 };
      strokeStyle();
      ctx.beginPath();
      ctx.moveTo(active.mid.x, active.mid.y);
      ctx.quadraticCurveTo(active.last.x, active.last.y, mid.x, mid.y);
      ctx.stroke();
      grow(p, ctx.lineWidth);
      active.last = p;
      active.mid = mid;
    }
  });

  function endStroke(e) {
    if (!active || e.pointerId !== active.id) return;
    if (S.tool !== 'spray') {
      strokeStyle();
      ctx.beginPath();
      ctx.moveTo(active.mid.x, active.mid.y);
      ctx.lineTo(active.last.x, active.last.y);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    const a = active;
    active = null;
    pushUndo(a.minX - 4, a.minY - 4, a.maxX - a.minX + 8, a.maxY - a.minY + 8);
  }
  paint.addEventListener('pointerup', endStroke);
  paint.addEventListener('pointercancel', endStroke);

  // Hindre zoom og scrolling på iPad
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('touchmove', (e) => { if (e.target.closest('.paper')) e.preventDefault(); }, { passive: false });

  // ---------- Fyll (malingsspann) ----------
  function floodFill(p) {
    let sx = Math.floor(p.x), sy = Math.floor(p.y);
    if (sx < 0 || sy < 0 || sx >= W || sy >= H) return;
    const img = ctx.getImageData(0, 0, W, H);
    const px = img.data;
    let barrier;

    if (S.mode === 'color' && S.barrier) {
      barrier = S.barrier;
      // Traff hun en strek? Finn nærmeste punkt som ikke er strek.
      if (barrier[sy * W + sx]) {
        let found = false;
        for (let r = 1; r < 14 && !found; r++) {
          for (let dy = -r; dy <= r && !found; dy++) for (let dx = -r; dx <= r && !found; dx++) {
            const x = sx + dx, y = sy + dy;
            if (x >= 0 && y >= 0 && x < W && y < H && !barrier[y * W + x]) { sx = x; sy = y; found = true; }
          }
        }
        if (!found) return;
      }
    } else {
      // Fritt: grensen er alt som har en annen farge enn der hun trykket
      const i0 = (sy * W + sx) * 4;
      const t = [px[i0], px[i0 + 1], px[i0 + 2], px[i0 + 3]];
      const tol = 60;
      barrier = new Uint8Array(W * H);
      for (let i = 0, j = 0; i < barrier.length; i++, j += 4) {
        const a = px[j + 3];
        let diff;
        if (t[3] < 20) diff = a; // tomt papir
        else diff = Math.max(Math.abs(px[j] - t[0]), Math.abs(px[j + 1] - t[1]), Math.abs(px[j + 2] - t[2]), Math.abs(a - t[3]));
        barrier[i] = diff > tol ? 1 : 0;
      }
    }

    // Skanne-linje-fyll
    const region = new Uint8Array(W * H);
    const stack = [sx, sy];
    let minX = sx, maxX = sx, minY = sy, maxY = sy;
    while (stack.length) {
      const y = stack.pop(), x0 = stack.pop();
      let x = x0;
      const row = y * W;
      if (region[row + x] || barrier[row + x]) continue;
      while (x > 0 && !barrier[row + x - 1] && !region[row + x - 1]) x--;
      let upOpen = false, downOpen = false;
      for (; x < W && !barrier[row + x] && !region[row + x]; x++) {
        region[row + x] = 1;
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y > 0) {
          const ok = !barrier[row - W + x] && !region[row - W + x];
          if (ok && !upOpen) { stack.push(x, y - 1); upOpen = true; } else if (!ok) upOpen = false;
        }
        if (y < H - 1) {
          const ok = !barrier[row + W + x] && !region[row + W + x];
          if (ok && !downOpen) { stack.push(x, y + 1); downOpen = true; } else if (!ok) downOpen = false;
        }
      }
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }

    // Utvid litt inn under strekene så det ikke blir hvite kanter
    const growBy = S.mode === 'color' ? 3 : 2;
    minX = Math.max(0, minX - growBy); maxX = Math.min(W - 1, maxX + growBy);
    minY = Math.max(0, minY - growBy); maxY = Math.min(H - 1, maxY + growBy);
    for (let pass = 0; pass < growBy; pass++) {
      const add = [];
      for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
        const i = y * W + x;
        if (region[i] || !barrier[i]) continue;
        if ((x > 0 && region[i - 1] === 1) || (x < W - 1 && region[i + 1] === 1) ||
            (y > 0 && region[i - W] === 1) || (y < H - 1 && region[i + W] === 1)) add.push(i);
      }
      for (const i of add) region[i] = 1;
    }

    // Mal
    bctx.globalCompositeOperation = 'copy';
    bctx.drawImage(paint, 0, 0);
    bctx.globalCompositeOperation = 'source-over';
    const [r, g, b] = hexToRgb(S.color);
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const i = y * W + x;
      if (!region[i]) continue;
      const j = i * 4;
      px[j] = r; px[j + 1] = g; px[j + 2] = b; px[j + 3] = 255;
    }
    ctx.putImageData(img, 0, 0, minX, minY, maxX - minX + 1, maxY - minY + 1);
    pushUndo(minX, minY, maxX - minX + 1, maxY - minY + 1);
  }

  // ---------- Lagre ----------
  function canvasToBlob(c, type = 'image/png', q) {
    return new Promise((res) => c.toBlob(res, type, q));
  }

  async function composite(scale = 1) {
    const c = document.createElement('canvas');
    c.width = Math.round(W * scale); c.height = Math.round(H * scale);
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(paint, 0, 0, c.width, c.height);
    if (S.linesCanvas) x.drawImage(S.linesCanvas, 0, 0, c.width, c.height);
    return c;
  }

  let saveTimer = null;
  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 1500);
  }

  async function save() {
    clearTimeout(saveTimer);
    if (!S.dirty) return;
    S.dirty = false;
    try {
      const [paintBlob, thumbBlob] = await Promise.all([
        canvasToBlob(paint),
        composite(0.25).then((c) => canvasToBlob(c, 'image/jpeg', 0.85)),
      ]);
      await DB.put({
        id: S.id, mode: S.mode, pageId: S.page ? S.page.id : null, step: S.step,
        paint: paintBlob, thumb: thumbBlob, created: S.created, updated: Date.now(),
      });
    } catch (e) {
      console.warn('Kunne ikke lagre', e);
      S.dirty = true;
    }
  }

  async function leaveDrawing() {
    await save();
    show('home');
  }
  $('#btn-home').addEventListener('click', leaveDrawing);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  window.addEventListener('pagehide', save);

  $('#btn-share').addEventListener('click', async () => {
    await save();
    const c = await composite(1);
    const blob = await canvasToBlob(c);
    const file = new File([blob], 'fargeklatt.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Fargeklatt' }); } catch (e) { /* avbrutt */ }
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'fargeklatt.png';
      a.click();
      toast('Bildet er lastet ned');
    }
  });

  // ---------- Offline ----------
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch((e) => console.warn(e));
  }

  // Til testing
  window.FK = { findPage, variantPage, openCustomize, S, openDrawing, floodFill, save, DB, openWatch, WATCH, PH, openPicker };
})();
