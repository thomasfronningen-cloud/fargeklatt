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
  const $$ = (s) => Array.from(document.querySelectorAll(s));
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
  function pathEl(p, cls, width) {
    const d = typeof p === 'string' ? p : p.d;
    const isFill = typeof p === 'object' && p.fill;
    if (isFill) return `<path d="${d}" class="${cls} fill" fill="currentColor" stroke="none"/>`;
    return `<path d="${d}" class="${cls}" fill="none" stroke-width="${width}"/>`;
  }

  function pageSvg(page, { upTo = Infinity, color = '#1f1a24', width = 6 } = {}) {
    let body = '';
    page.steps.forEach((st, i) => {
      if (i <= upTo) st.paths.forEach((p) => (body += pathEl(p, '', width)));
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB_W} ${VB_H}" style="color:${color}" stroke="${color}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  }

  function guideSvg(page, step) {
    let body = '';
    page.steps.forEach((st, i) => {
      if (i > step) return;
      const cls = i === step ? 'now' : 'done';
      st.paths.forEach((p) => (body += pathEl(p, cls, i === step ? 9 : 7)));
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
  const DB = {
    db: null,
    open() {
      if (this.db) return Promise.resolve(this.db);
      return new Promise((resolve, reject) => {
        const req = indexedDB.open('fargeklatt', 1);
        req.onupgradeneeded = () => req.result.createObjectStore('drawings', { keyPath: 'id' });
        req.onsuccess = () => { this.db = req.result; resolve(this.db); };
        req.onerror = () => reject(req.error);
      });
    },
    async tx(mode, fn) {
      const db = await this.open();
      return new Promise((resolve, reject) => {
        const t = db.transaction('drawings', mode);
        const store = t.objectStore('drawings');
        const out = fn(store);
        t.oncomplete = () => resolve(out && out.result !== undefined ? out.result : out);
        t.onerror = () => reject(t.error);
      });
    },
    put(rec) { return this.tx('readwrite', (s) => s.put(rec)); },
    get(id) { return this.tx('readonly', (s) => s.get(id)); },
    del(id) { return this.tx('readwrite', (s) => s.delete(id)); },
    all() { return this.tx('readonly', (s) => s.getAll()); },
  };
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

  function openPicker(mode) {
    $('#picker-title').textContent = mode === 'color' ? 'Velg en tegning å fargelegge' : 'Hva vil du lære å tegne?';
    const grid = $('#picker-grid');
    grid.innerHTML = '';
    PAGES.forEach((p) => {
      const b = document.createElement('button');
      b.className = 'thumb';
      b.innerHTML = `<div class="img">${pageSvg(p, { width: 7 })}</div><div class="name">${p.name}</div>` +
        (mode === 'trace' ? `<span class="badge">${p.steps.length} steg</span>` : '');
      b.addEventListener('click', () => openDrawing({ mode, pageId: p.id }));
      grid.appendChild(b);
    });
    show('picker');
  }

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
      const page = PAGES.find((p) => p.id === rec.pageId);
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
    S.page = PAGES.find((p) => p.id === opts.pageId) || null;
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
    if (S.mode === 'color' && S.page) {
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
      $('#preview').innerHTML = pageSvg(S.page, { width: 8 });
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
    $('#guide').innerHTML = finished || !S.guideOn ? '' : guideSvg(S.page, step);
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
  window.FK = { S, openDrawing, floodFill, save, DB };
})();
