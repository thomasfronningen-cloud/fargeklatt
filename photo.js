// Fargeklatt – gjør et foto om til en tegneguide.
// Bildet skaleres til 800 x 600. Vi finner kanter (linjer) på flere nivåer:
// først med mye uskarphet (bare de store formene), så med mindre (detaljer).
// Hvert piksel får et stegnummer: 1 = store former, 2 = viktige linjer, osv.
(function () {
  'use strict';
  const W = 800, H = 600;

  // [uskarphet, andel piksler som blir linje, minste linjebit]
  const DETAIL = {
    enkel: [[7, 0.03, 180], [4, 0.045, 120], [2.5, 0.06, 90]],
    middels: [[6, 0.035, 150], [3, 0.055, 100], [1.5, 0.08, 70]],
    detaljert: [[5, 0.04, 130], [2.5, 0.065, 80], [1.2, 0.09, 55], [0.8, 0.12, 40]],
  };

  const LINE_TEXT = [
    'Tegn omrisset av hele figuren.',
    'Tegn de viktigste linjene inni.',
    'Tegn flere detaljer.',
    'Tegn de minste detaljene til slutt.',
  ];

  const STEP_TEXT = [
    'Tegn de store formene. Se på omrisset av det hele.',
    'Tegn de viktigste linjene inni formene.',
    'Tegn detaljene.',
    'Tegn de aller minste detaljene.',
  ];

  // Tegn fotoet inn i 800 x 600 (hele bildet synlig, hvit kant rundt)
  function toGray(img) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff';
    x.fillRect(0, 0, W, H);
    const s = Math.min(W / img.width, H / img.height);
    const w = img.width * s, h = img.height * s;
    x.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    const d = x.getImageData(0, 0, W, H).data;
    const g = new Float32Array(W * H);
    for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = 0.299 * d[j] + 0.587 * d[j + 1] + 0.114 * d[j + 2];
    return { gray: g, canvas: c };
  }

  // Tilnærmet gaussisk uskarphet med tre bokser
  function blur(src, radius) {
    if (radius < 0.5) return src.slice();
    const r = Math.max(1, Math.round(radius));
    let a = src.slice(), b = new Float32Array(src.length);
    for (let pass = 0; pass < 3; pass++) {
      for (let y = 0; y < H; y++) {
        let sum = 0; const row = y * W;
        for (let x = -r; x <= r; x++) sum += a[row + Math.min(W - 1, Math.max(0, x))];
        for (let x = 0; x < W; x++) {
          b[row + x] = sum / (2 * r + 1);
          sum += a[row + Math.min(W - 1, x + r + 1)] - a[row + Math.max(0, x - r)];
        }
      }
      for (let x = 0; x < W; x++) {
        let sum = 0;
        for (let y = -r; y <= r; y++) sum += b[Math.min(H - 1, Math.max(0, y)) * W + x];
        for (let y = 0; y < H; y++) {
          a[y * W + x] = sum / (2 * r + 1);
          sum += b[Math.min(H - 1, y + r + 1) * W + x] - b[Math.max(0, y - r) * W + x];
        }
      }
    }
    return a;
  }

  // Kantfinning (forenklet Canny): Sobel, tynning, terskel med hysterese
  function edges(gray, radius, keep, minSize) {
    const g = blur(gray, radius);
    const mag = new Float32Array(W * H), dir = new Uint8Array(W * H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const gx = -g[i - W - 1] - 2 * g[i - 1] - g[i + W - 1] + g[i - W + 1] + 2 * g[i + 1] + g[i + W + 1];
      const gy = -g[i - W - 1] - 2 * g[i - W] - g[i - W + 1] + g[i + W - 1] + 2 * g[i + W] + g[i + W + 1];
      mag[i] = Math.hypot(gx, gy);
      const ang = (Math.atan2(gy, gx) * 180) / Math.PI;
      const a = ang < 0 ? ang + 180 : ang;
      dir[i] = a < 22.5 || a >= 157.5 ? 0 : a < 67.5 ? 1 : a < 112.5 ? 2 : 3;
    }
    const thin = new Float32Array(W * H);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x, m = mag[i];
      let n1, n2;
      switch (dir[i]) {
        case 0: n1 = mag[i - 1]; n2 = mag[i + 1]; break;
        case 1: n1 = mag[i - W - 1]; n2 = mag[i + W + 1]; break;
        case 2: n1 = mag[i - W]; n2 = mag[i + W]; break;
        default: n1 = mag[i - W + 1]; n2 = mag[i + W - 1];
      }
      if (m >= n1 && m >= n2) thin[i] = m;
    }
    // Terskel: behold de sterkeste kantene
    const vals = Array.from(thin.filter((v) => v > 0)).sort((p, q) => q - p);
    if (!vals.length) return new Uint8Array(W * H);
    const hi = Math.max(8, vals[Math.min(vals.length - 1, Math.floor(W * H * keep * 0.35))]);
    const lo = hi * 0.45;
    const out = new Uint8Array(W * H);
    const stack = [];
    for (let i = 0; i < thin.length; i++) if (thin[i] >= hi && !out[i]) {
      out[i] = 1; stack.push(i);
      while (stack.length) {
        const k = stack.pop();
        const kx = k % W;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = kx + dx; if (nx < 0 || nx >= W) continue;
          const n = k + dy * W + dx;
          if (n >= 0 && n < out.length && !out[n] && thin[n] >= lo) { out[n] = 1; stack.push(n); }
        }
      }
    }
    return removeSmall(out, minSize);
  }

  function components(mask) {
    const comp = new Int32Array(W * H).fill(-1);
    const list = [];
    for (let i = 0; i < mask.length; i++) {
      if (!mask[i] || comp[i] >= 0) continue;
      const id = list.length, px = [i];
      comp[i] = id;
      for (let h = 0; h < px.length; h++) {
        const k = px[h], kx = k % W;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = kx + dx; if (nx < 0 || nx >= W) continue;
          const n = k + dy * W + dx;
          if (n >= 0 && n < mask.length && mask[n] && comp[n] < 0) { comp[n] = id; px.push(n); }
        }
      }
      list.push(px);
    }
    return list;
  }

  function removeSmall(mask, minSize) {
    const out = new Uint8Array(W * H);
    for (const px of components(mask)) if (px.length >= minSize) for (const i of px) out[i] = 1;
    return out;
  }

  function dilate(mask, r) {
    let a = mask;
    for (let k = 0; k < r; k++) {
      const b = a.slice();
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (a[i]) continue;
        if ((x > 0 && a[i - 1]) || (x < W - 1 && a[i + 1]) || (y > 0 && a[i - W]) || (y < H - 1 && a[i + W])) b[i] = 1;
      }
      a = b;
    }
    return a;
  }

  // Lag stegkartet. Returnerer { labels: Uint8Array(W*H), nsteps, canvas }
  function process(img, detail = 'middels') {
    const { gray, canvas } = toGray(img);
    if (isLineArt(gray)) return processLineArt(gray, canvas, detail);
    const levels = DETAIL[detail] || DETAIL.middels;
    const labels = new Uint8Array(W * H);
    let taken = new Uint8Array(W * H);
    let step = 0;
    levels.forEach(([radius, keep, minSize]) => {
      const e = edges(gray, radius, keep, minSize);
      const near = dilate(taken, 3);
      const fresh = new Uint8Array(W * H);
      let count = 0;
      for (let i = 0; i < e.length; i++) if (e[i] && !near[i]) { fresh[i] = 1; count++; }
      const cleaned = removeSmall(fresh, Math.max(25, minSize * 0.6));
      let n = 0;
      for (let i = 0; i < cleaned.length; i++) if (cleaned[i]) n++;
      if (n < 40) return;
      step++;
      for (let i = 0; i < cleaned.length; i++) if (cleaned[i]) { labels[i] = step; taken[i] = 1; }
    });
    return { labels, nsteps: step, canvas };
  }

  // ---------- Ferdige strektegninger (f.eks. fra en bildegenerator) ----------
  // Et bilde som nesten bare er hvitt med svarte streker, kalles strektegning.
  function isLineArt(gray) {
    let white = 0, mid = 0;
    for (let i = 0; i < gray.length; i++) {
      const v = gray[i];
      if (v > 200) white++;
      else if (v > 70) mid++;
    }
    return white / gray.length > 0.7 && mid / gray.length < 0.12;
  }

  // Avstand fra hvert blekkpiksel til nærmeste hvite piksel (chamfer 3-4)
  function inkDistance(ink) {
    const d = new Float32Array(W * H);
    for (let i = 0; i < d.length; i++) d[i] = ink[i] ? 1e9 : 0;
    const pass = (i, j, c) => { if (d[j] + c < d[i]) d[i] = d[j] + c; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (!d[i]) continue;
      if (x > 0) pass(i, i - 1, 3);
      if (y > 0) { pass(i, i - W, 3); if (x > 0) pass(i, i - W - 1, 4); if (x < W - 1) pass(i, i - W + 1, 4); }
    }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
      const i = y * W + x; if (!d[i]) continue;
      if (x < W - 1) pass(i, i + 1, 3);
      if (y < H - 1) { pass(i, i + W, 3); if (x < W - 1) pass(i, i + W + 1, 4); if (x > 0) pass(i, i + W - 1, 4); }
    }
    for (let i = 0; i < d.length; i++) d[i] = Math.min(d[i], 3000) / 3;
    return d;
  }

  // Tynning (Zhang-Suen): gjør hver strek om til en midtlinje på ett piksel
  function skeleton(mask) {
    const m = mask.slice();
    const del = [];
    let changed = true;
    while (changed) {
      changed = false;
      for (let sub = 0; sub < 2; sub++) {
        del.length = 0;
        for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
          const i = y * W + x;
          if (!m[i]) continue;
          const p2 = m[i - W], p3 = m[i - W + 1], p4 = m[i + 1], p5 = m[i + W + 1];
          const p6 = m[i + W], p7 = m[i + W - 1], p8 = m[i - 1], p9 = m[i - W - 1];
          const b = p2 + p3 + p4 + p5 + p6 + p7 + p8 + p9;
          if (b < 2 || b > 6) continue;
          const a = (!p2 && p3) + (!p3 && p4) + (!p4 && p5) + (!p5 && p6) + (!p6 && p7) + (!p7 && p8) + (!p8 && p9) + (!p9 && p2);
          if (a !== 1) continue;
          if (sub === 0 ? (p2 && p4 && p6) || (p4 && p6 && p8) : (p2 && p4 && p8) || (p2 && p6 && p8)) continue;
          del.push(i);
        }
        if (del.length) changed = true;
        for (const i of del) m[i] = 0;
      }
    }
    return m;
  }

  function neighbours(m, i) {
    const x = i % W;
    let n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if ((!dx && !dy) || x + dx < 0 || x + dx >= W) continue;
      const j = i + dy * W + dx;
      if (j >= 0 && j < m.length && m[j]) n++;
    }
    return n;
  }

  // Strektegning -> steg: 1 = omrisset, så de viktigste strekene, til slutt de små detaljene
  const LINE_SPLIT = { enkel: [0.6], middels: [0.45, 0.8], detaljert: [0.35, 0.65, 0.88] };
  function processLineArt(gray, canvas, detail) {
    const g = blur(gray, 0.6);
    let ink = new Uint8Array(W * H);
    for (let i = 0; i < g.length; i++) if (g[i] < 150) ink[i] = 1;
    ink = removeSmall(ink, 12);
    const dist = inkDistance(ink);
    const skel = skeleton(ink);
    // Utsiden: alt hvitt som henger sammen med kanten av bildet (små hull i streken tettes)
    const wall = dilate(ink, 2);
    const outside = new Uint8Array(W * H);
    const q = [];
    for (let x = 0; x < W; x++) { q.push(x, (H - 1) * W + x); }
    for (let y = 0; y < H; y++) { q.push(y * W, y * W + W - 1); }
    for (const i of q) if (!wall[i]) outside[i] = 1;
    for (let h = 0; h < q.length; h++) {
      const k = q[h];
      if (!outside[k]) continue;
      const kx = k % W;
      for (const n of [kx > 0 ? k - 1 : -1, kx < W - 1 ? k + 1 : -1, k - W, k + W]) {
        if (n >= 0 && n < outside.length && !outside[n] && !wall[n]) { outside[n] = 1; q.push(n); }
      }
    }
    const nearOut = dilate(outside, 8);
    // Del midtlinjene i biter ved kryss
    const junction = new Uint8Array(W * H);
    for (let i = 0; i < skel.length; i++) if (skel[i] && neighbours(skel, i) >= 3) junction[i] = 1;
    const seg = new Uint8Array(W * H);
    for (let i = 0; i < skel.length; i++) if (skel[i] && !junction[i]) seg[i] = 1;
    const segs = components(seg).map((px) => {
      let w = 0, out = 0;
      for (const i of px) { w += dist[i]; if (nearOut[i]) out++; }
      return { px, len: px.length, wsum: w, out };
    });
    // Kryss som henger sammen er ett knutepunkt
    const node = new Int32Array(W * H).fill(-1);
    components(junction).forEach((px, id) => { for (const i of px) node[i] = id; });
    const segOf = new Int32Array(W * H).fill(-1);
    segs.forEach((s, id) => { for (const i of s.px) segOf[i] = id; });
    // Endene av hver bit: hvilket knutepunkt de rører, og retningen inn i biten
    const ends = new Map();
    segs.forEach((s, id) => {
      const set = s.px;
      const isEnd = (p) => { let n = 0; const px = p % W;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if ((dx || dy) && px + dx >= 0 && px + dx < W && segOf[p + dy * W + dx] === id) n++;
        } return n <= 1; };
      const endPx = set.length === 1 ? [set[0]] : set.filter(isEnd);
      for (const e of endPx.slice(0, 2)) {
        const ex = e % W, ey = (e / W) | 0;
        let nd = -1;
        for (let dy = -1; dy <= 1 && nd < 0; dy++) for (let dx = -1; dx <= 1; dx++) {
          const j = e + dy * W + dx;
          if (ex + dx >= 0 && ex + dx < W && j >= 0 && j < node.length && node[j] >= 0) { nd = node[j]; break; }
        }
        if (nd < 0) continue;
        // Retning: snitt av pikslene nær enden
        let sx = 0, sy = 0, c = 0;
        for (const p of set) {
          const px = p % W, py = (p / W) | 0;
          const dd = Math.hypot(px - ex, py - ey);
          if (dd > 0 && dd <= 7) { sx += (px - ex) / dd; sy += (py - ey) / dd; c++; }
        }
        const l = Math.hypot(sx, sy) || 1;
        if (!ends.has(nd)) ends.set(nd, []);
        ends.get(nd).push({ id, dx: sx / l, dy: sy / l });
      }
    });
    // Bitene som fortsetter rett gjennom et kryss blir én sammenhengende strek
    const parent = segs.map((_, i) => i);
    const find = (a) => { while (parent[a] !== a) a = parent[a] = parent[parent[a]]; return a; };
    for (const list of ends.values()) {
      const pairs = [];
      for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
        if (list[a].id === list[b].id) continue;
        const dot = list[a].dx * list[b].dx + list[a].dy * list[b].dy;
        if (dot < -0.6) pairs.push([dot, a, b]);
      }
      pairs.sort((p, q) => p[0] - q[0]);
      const usedEnd = new Set();
      for (const [, a, b] of pairs) {
        if (usedEnd.has(a) || usedEnd.has(b)) continue;
        usedEnd.add(a); usedEnd.add(b);
        parent[find(list[a].id)] = find(list[b].id);
      }
    }
    const chainMap = new Map();
    segs.forEach((s, id) => {
      const r = find(id);
      if (!chainMap.has(r)) chainMap.set(r, { segs: [], len: 0, wsum: 0, out: 0 });
      const c = chainMap.get(r);
      c.segs.push(s); c.len += s.len; c.wsum += s.wsum; c.out += s.out;
    });
    const chains = [...chainMap.values()].map((c) => ({
      ...c, w: (c.wsum / c.len) * 2, outer: c.out / c.len > 0.35 && c.len > 25,
    }));
    const keep = chains;
    const labels = new Uint8Array(W * H);
    const paint = (c, l) => { for (const s of c.segs) for (const i of s.px) labels[i] = l; };
    const inner = keep.filter((s) => !s.outer);
    inner.forEach((s) => { s.score = s.len * Math.pow(Math.max(1, s.w), 1.5); });
    inner.sort((a, b) => b.score - a.score);
    const total = inner.reduce((t, s) => t + s.len, 0) || 1;
    const split = LINE_SPLIT[detail] || LINE_SPLIT.middels;
    const hasOuter = keep.some((s) => s.outer);
    const first = hasOuter ? 2 : 1;
    keep.filter((s) => s.outer).forEach((c) => paint(c, 1));
    // Biter av omrisset som hører til en annen strek, kommer også med i steg 1
    const outerBit = (s) => s.len > 6 && s.out / s.len > 0.6;
    let acc = 0;
    for (const s of inner) {
      let k = 0;
      while (k < split.length && acc / total >= split[k]) k++;
      acc += s.len;
      paint(s, first + k);
      if (hasOuter) for (const b of s.segs) if (outerBit(b)) for (const i of b.px) labels[i] = 1;
    }
    // Kryssene får samme steg som den tidligste streken de rører
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < junction.length; i++) {
      if (!junction[i] || labels[i]) continue;
      let best = 0; const x = i % W;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (x + dx < 0 || x + dx >= W) continue;
        const l = labels[i + dy * W + dx];
        if (l && (!best || l < best)) best = l;
      }
      labels[i] = best;
    }
    // Hele streken (ikke bare midtlinja) får steget til nærmeste midtlinje,
    // så tegningen beholder tykkelsen og har ingen hull å fargelegge gjennom
    const front = [];
    for (let i = 0; i < labels.length; i++) if (labels[i]) front.push(i);
    for (let h = 0; h < front.length; h++) {
      const k = front[h], kx = k % W;
      for (const n of [kx > 0 ? k - 1 : -1, kx < W - 1 ? k + 1 : -1, k - W, k + W]) {
        if (n >= 0 && n < labels.length && ink[n] && !labels[n]) { labels[n] = labels[k]; front.push(n); }
      }
    }
    // Nummerér stegene fortløpende (hopp over tomme)
    const used = new Map();
    for (let i = 0; i < labels.length; i++) if (labels[i]) used.set(labels[i], (used.get(labels[i]) || 0) + 1);
    const order = [...used.keys()].filter((k) => used.get(k) >= 40).sort((a, b) => a - b);
    const remap = new Uint8Array(16);
    order.forEach((k, n) => { remap[k] = n + 1; });
    for (let i = 0; i < labels.length; i++) labels[i] = remap[labels[i]];
    return { labels, nsteps: order.length, canvas, lineArt: true };
  }

  // Tegn stegene som streker på et lerret. colorFor(steg) gir farge eller null.
  function render(labels, colorFor, thickness = 1, scale = 1) {
    const c = document.createElement('canvas');
    c.width = W * scale; c.height = H * scale;
    const small = document.createElement('canvas');
    small.width = W; small.height = H;
    const x = small.getContext('2d');
    const img = x.createImageData(W, H);
    const d = img.data;
    const rgbCache = {};
    const top = new Uint8Array(W * H);
    for (let i = 0; i < labels.length; i++) {
      const s = labels[i];
      if (!s) continue;
      const col = colorFor(s);
      if (!col) continue;
      const rgb = rgbCache[col] || (rgbCache[col] = [parseInt(col.slice(1, 3), 16), parseInt(col.slice(3, 5), 16), parseInt(col.slice(5, 7), 16)]);
      const y0 = Math.floor(i / W), x0 = i % W;
      for (let dy = -thickness; dy <= thickness; dy++) for (let dx = -thickness; dx <= thickness; dx++) {
        if (dx * dx + dy * dy > thickness * thickness + 1) continue;
        const yy = y0 + dy, xx = x0 + dx;
        if (yy < 0 || yy >= H || xx < 0 || xx >= W) continue;
        const q = yy * W + xx, j = q * 4;
        // Nyeste steg (høyest nummer) tegnes over
        if (top[q] > s) continue;
        top[q] = s;
        d[j] = rgb[0]; d[j + 1] = rgb[1]; d[j + 2] = rgb[2]; d[j + 3] = 255;
      }
    }
    x.putImageData(img, 0, 0);
    const cx = c.getContext('2d');
    cx.imageSmoothingEnabled = true;
    cx.drawImage(small, 0, 0, c.width, c.height);
    return c;
  }

  // Rekkefølgen pikslene i ett steg tegnes i: én linjebit om gangen, langs linja
  function drawOrder(labels, step) {
    const mask = new Uint8Array(W * H);
    for (let i = 0; i < labels.length; i++) if (labels[i] === step) mask[i] = 1;
    const comps = components(mask);
    comps.sort((a, b) => b.length - a.length);
    // Linjebitene ordnes ovenfra og ned innen store/små grupper
    const big = comps.filter((c) => c.length >= 60), small = comps.filter((c) => c.length < 60);
    const byTop = (a, b) => Math.min(...a.slice(0, 50)) - Math.min(...b.slice(0, 50));
    big.sort(byTop); small.sort(byTop);
    const order = [];
    for (const px of big.concat(small)) {
      // Start i den ene enden av linja: pikselet med færrest naboer
      const set = new Set(px);
      let start = px[0];
      for (const p of px) {
        let n = 0; const pxx = p % W;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if ((dx || dy) && pxx + dx >= 0 && pxx + dx < W && set.has(p + dy * W + dx)) n++;
        }
        if (n <= 1) { start = p; break; }
      }
      const seen = new Set([start]);
      const queue = [start];
      for (let h = 0; h < queue.length; h++) {
        const k = queue[h], kx = k % W;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const n = k + dy * W + dx;
          if (kx + dx < 0 || kx + dx >= W) continue;
          if (set.has(n) && !seen.has(n)) { seen.add(n); queue.push(n); }
        }
      }
      for (const q of queue) order.push(q);
    }
    return order;
  }

  window.FK_PHOTO = { W, H, DETAIL, STEP_TEXT, LINE_TEXT, process, render, drawOrder, isLineArt };
})();
