// Fargeklatt – proff-nivå.
// Tegnes som ekte tegnere gjør: lette hjelpelinjer først, så omriss, detaljer og skygge.
// Alle streker vises som blekkstreker (tykke på midten, tynne i endene).
// L() = hjelpelinje (viskes ut i siste steg), T() = tynn strek, H() = skravering, B() = kraftig strek.
(function () {
  'use strict';
  const { circle, ellipse, rect, star } = window.FK_H;
  const L = (d) => ({ d, light: true });
  const T = (d) => ({ d, w: 0.55 });
  const H = (d) => ({ d, w: 0.38 });
  const B = (d) => ({ d, w: 1.25 });
  const F = (d) => ({ d, fill: true });
  const W = (d) => ({ d, fill: 'white' });
  const f = (n) => Math.round(n * 10) / 10;
  const P = (x, y) => `${f(x)},${f(y)}`;

  // Forutsigbare "tilfeldige" tall, så tegningen blir lik hver gang
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const jit = (a) => (rnd() - 0.5) * 2 * a;

  // Speilvender en tegning rundt midtlinja (x = 400). Buer (A) får snudd retning.
  const mirror = (d) => d.split(/(?=[MLCQAZTS])/).map((seg) => {
    if (seg[0] === 'A') {
      return seg.replace(/A\s*([\d.]+),([\d.]+)\s+(-?[\d.]+)\s+([01])\s+([01])\s+(-?[\d.]+),(-?[\d.]+)/,
        (m, rx, ry, rot, la, sw, x, y) => `A${rx},${ry} ${-rot} ${la} ${1 - sw} ${f(800 - +x)},${y} `);
    }
    return seg.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (m, x, y) => `${f(800 - +x)},${y}`);
  }).join('');

  // Skravering: n streker langs linja (x1,y1)-(x2,y2), hver med retning (dx,dy)
  const hatch = (x1, y1, x2, y2, n, dx, dy) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0 : i / (n - 1);
      const x = x1 + (x2 - x1) * t + jit(1.5), y = y1 + (y2 - y1) * t + jit(1.5);
      const k = 0.85 + rnd() * 0.3;
      d += `M${P(x, y)} L${P(x + dx * k, y + dy * k)} `;
    }
    return H(d.trim());
  };
  // Korte pelsstrøk langs en linje, pekende i retning (dx,dy)
  const fur = (x1, y1, x2, y2, n, dx, dy, w = 0.5) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const x = x1 + (x2 - x1) * t + jit(3), y = y1 + (y2 - y1) * t + jit(3);
      const k = 0.7 + rnd() * 0.6;
      d += `M${P(x, y)} Q${P(x + dx * k * 0.5 + jit(3), y + dy * k * 0.5 + jit(3))} ${P(x + dx * k, y + dy * k)} `;
    }
    return { d: d.trim(), w };
  };
  // Stråler rundt et punkt (fjær rundt øyne osv.)
  const radial = (cx, cy, r1, r2, n, a0 = 0, a1 = 360, w = 0.4) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = ((a0 + ((a1 - a0) * (i + 0.5)) / n + jit(3)) * Math.PI) / 180;
      const rr2 = r2 * (0.85 + rnd() * 0.25);
      d += `M${P(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1)} L${P(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2)} `;
    }
    return { d: d.trim(), w };
  };
  // Små buer (fjær eller skjell) i rader innenfor en ellipse
  const scallops = (cx, cy, rx, ry, y0, y1, gap, size, w = 0.45) => {
    let d = '';
    let row = 0;
    for (let y = y0; y <= y1; y += gap, row++) {
      const k = 1 - ((y - cy) / ry) ** 2;
      if (k <= 0) continue;
      const half = rx * Math.sqrt(k) - size;
      if (half < size) continue;
      const off = row % 2 ? size / 2 : 0;
      let x = cx - half + off;
      d += `M${P(x, y)} `;
      while (x + size <= cx + half) {
        d += `Q${P(x + size / 2, y + size * 0.8)} ${P(x + size, y)} `;
        x += size;
      }
    }
    return { d: d.trim(), w };
  };
  // Lange, bølgete hårstrå
  const strands = (pts, dx, dy, wave, w = 0.55) => {
    let d = '';
    pts.forEach(([x, y], i) => {
      const s = 0.8 + rnd() * 0.4;
      const ex = x + dx * s, ey = y + dy * s;
      const sw = wave * (i % 2 ? 1 : -1);
      d += `M${P(x, y)} C${P(x + dx * 0.3 * s + sw, y + dy * 0.3 * s)} ${P(x + dx * 0.6 * s - sw, y + dy * 0.6 * s)} ${P(ex, ey)} `;
    });
    return { d: d.trim(), w };
  };
  // Grantre med takkete greiner
  const firTree = (x, base, h, wdt) => {
    const tiers = 5;
    let d = `M${P(x, base - h)} `;
    const left = [], right = [];
    for (let i = 1; i <= tiers; i++) {
      const y = base - h + (h * 0.85 * i) / tiers;
      const ww = (wdt / 2) * (i / tiers);
      right.push(`L${P(x + ww, y)} L${P(x + ww * 0.45, y - 4)}`);
      left.unshift(`L${P(x - ww * 0.45, y - 4)} L${P(x - ww, y)}`);
    }
    d += right.join(' ') + ` L${P(x + 6, base - h * 0.15)} L${P(x - 6, base - h * 0.15)} ` + left.join(' ') + ' Z';
    return d;
  };

  const ERASE = { text: 'Visk forsiktig ut hjelpelinjene. Ferdig, for en flott tegning!', paths: [], erase: true };

  // ======================= KATT: portrett =======================
  seed = 11;
  const catHeadL = 'M268,215 C262,150 315,110 400,108 C485,110 538,150 532,215';
  const catCheekL = 'M268,215 C258,250 252,278 236,300 C252,300 256,306 246,318 C262,318 268,326 262,338 C278,340 288,350 292,362 C320,395 360,410 400,412';
  // Brystpels i rader, som peker ned mot midten (V-form)
  const chestFur = () => {
    let d = '';
    [[430, 7, 26], [468, 9, 30], [508, 11, 32], [548, 13, 34]].forEach(([y, n, len], row) => {
      const half = 60 + row * 32;
      for (let i = 0; i < n; i++) {
        const x = 400 - half + (2 * half * (i + 0.5)) / n + jit(4);
        const yy = y + jit(5) - Math.abs(x - 400) * 0.12;
        const dx = (400 - x) * 0.18, dy = len * (0.8 + rnd() * 0.4);
        d += `M${P(x, yy)} C${P(x + dx * 0.2 + jit(3), yy + dy * 0.4)} ${P(x + dx * 0.6, yy + dy * 0.8)} ${P(x + dx, yy + dy)} `;
      }
    });
    return { d: d.trim(), w: 0.5 };
  };
  const katt = {
    id: 'katt-4', name: 'Katteportrett', theme: 'katt', level: 4, anchor: { x: 400, y: 108, s: 0.7 }, scene: true,
    steps: [
      { text: 'Tegn lette hjelpelinjer: en stor sirkel til hodet, en midtlinje og en linje der øynene skal være.', paths: [L(circle(400, 250, 150)), L('M400,70 L400,580'), L('M245,225 L555,225'), L('M300,315 L500,315'), L(circle(400, 330, 62))] },
      { text: 'Tegn toppen av hodet og kinnene med pelsdotter.', paths: [catHeadL, catCheekL, mirror(catCheekL)] },
      { text: 'Tegn ørene. De er store og spisse.', paths: ['M286,168 C270,118 268,80 281,44 C316,62 345,90 361,117', mirror('M286,168 C270,118 268,80 281,44 C316,62 345,90 361,117')] },
      { text: 'Tegn pelsen inni ørene med lange, tynne strøk.', paths: [T('M292,150 C289,120 289,95 294,72 M302,142 C303,120 307,102 313,90 M314,133 C320,119 326,109 334,101'), T(mirror('M292,150 C289,120 289,95 294,72 M302,142 C303,120 307,102 313,90 M314,133 C320,119 326,109 334,101'))] },
      { text: 'Tegn mandelformede øyne med et tykt øvre øyelokk.', paths: ['M318,232 C330,208 362,200 386,218 C377,241 346,250 318,232 Z', mirror('M318,232 C330,208 362,200 386,218 C377,241 346,250 318,232 Z'), B('M312,229 C327,199 366,191 392,213'), B(mirror('M312,229 C327,199 366,191 392,213'))] },
      { text: 'Tegn iris, en smal pupill og et lite lys i hvert øye.', paths: [T(circle(353, 224, 18)), T(circle(447, 224, 18)), F(ellipse(353, 224, 15, 5, 90)), F(ellipse(447, 224, 15, 5, 90)), W(circle(359, 215, 4)), W(circle(453, 215, 4))] },
      { text: 'Tegn nesen, neseryggen og munnen.', paths: ['M382,290 C390,283 410,283 418,290 C416,301 406,309 400,313 C394,309 384,301 382,290 Z', F(ellipse(392, 297, 5, 2.6, 30)), F(ellipse(408, 297, 5, 2.6, -30)), T('M386,248 C388,264 386,278 382,290'), T(mirror('M386,248 C388,264 386,278 382,290')), 'M400,313 L400,327 C392,339 377,341 365,332', mirror('M400,327 C392,339 377,341 365,332')] },
      { text: 'Tegn prikker der værhårene vokser, og lange værhår.', paths: [F([[360, 320], [347, 328], [362, 336], [345, 344], [358, 350]].map(([x, y]) => circle(x, y, 2.2)).join(' ')), F([[360, 320], [347, 328], [362, 336], [345, 344], [358, 350]].map(([x, y]) => circle(800 - x, y, 2.2)).join(' ')), T('M352,330 C300,318 250,310 172,312 M352,338 C300,334 250,336 178,352 M354,346 C305,352 262,364 202,392'), T(mirror('M352,330 C300,318 250,310 172,312 M352,338 C300,334 250,336 178,352 M354,346 C305,352 262,364 202,392'))] },
      { text: 'Tegn tabby-stripene i pannen og over øynene.', paths: [T('M380,150 C384,165 386,180 392,192 M400,138 L400,188 M420,150 C416,165 414,180 408,192'), T('M352,160 C358,170 362,178 370,186 M332,190 C346,182 362,182 374,188'), T(mirror('M352,160 C358,170 362,178 370,186 M332,190 C346,182 362,182 374,188')), T('M300,180 C312,186 320,196 324,206 M290,206 C300,210 306,216 308,224'), T(mirror('M300,180 C312,186 320,196 324,206 M290,206 C300,210 306,216 308,224'))] },
      { text: 'Tegn halsen og den lodne brystpelsen. Pelsen peker nedover mot midten.', paths: ['M262,338 C236,400 216,480 196,590', mirror('M262,338 C236,400 216,480 196,590'), chestFur()] },
      { text: 'Tegn pels med korte strøk på kinnene, brystet og hodet.', paths: [fur(270, 240, 290, 350, 12, -16, 8), fur(530, 240, 510, 350, 12, 16, 8),  fur(330, 130, 470, 130, 10, 0, 14, 0.4), fur(240, 420, 220, 560, 8, 14, 10), fur(560, 420, 580, 560, 8, -14, 10)] },
      { text: 'Skraver skygger: under haken, på sidene av hodet og inni ørene.', paths: [hatch(345, 405, 455, 405, 14, 4, 22), hatch(274, 250, 270, 320, 7, 16, 3), hatch(526, 250, 530, 320, 7, -16, 3), hatch(288, 78, 300, 150, 9, 14, -4), hatch(512, 78, 500, 150, 9, -14, -4), hatch(216, 440, 204, 580, 12, 28, 0), hatch(584, 440, 596, 580, 12, -28, 0), hatch(318, 236, 386, 222, 8, 0, 6)] },
      ERASE,
    ],
  };

  // ======================= FISK: koi sett ovenfra =======================
  seed = 23;
  const koiScales = () => {
    const sp = (t) => {
      const u = 1 - t;
      const p0 = [262, 130], p1 = [340, 175], p2 = [420, 300], p3 = [505, 405];
      return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]];
    };
    let d = '';
    for (let i = 0; i < 16; i++) {
      const t = 0.2 + i * 0.045;
      const [x, y] = sp(t), [x2, y2] = sp(t + 0.01);
      let tx = x2 - x, ty = y2 - y;
      const tl = Math.hypot(tx, ty); tx /= tl; ty /= tl;
      const nx = -ty, ny = tx;
      const half = 52 * Math.pow(1 - t, 0.9) + 6;
      const s = 13;
      for (let o = -half + s / 2 + (i % 2 ? s / 2 : 0); o < half - s / 2; o += s) {
        const cx = x + nx * o, cy = y + ny * o;
        const ax = cx - (nx * s) / 2, ay = cy - (ny * s) / 2, bx = cx + (nx * s) / 2, by = cy + (ny * s) / 2;
        d += `M${P(ax, ay)} Q${P(cx + tx * s * 0.9, cy + ty * s * 0.9)} ${P(bx, by)} `;
      }
    }
    return { d: d.trim(), w: 0.4 };
  };
  const fisk = {
    id: 'fisk-4', name: 'Koi-karpe', theme: 'fisk', level: 4, scene: true,
    steps: [
      { text: 'Tegn en lett S-formet linje. Det er ryggraden til fisken, sett ovenfra.', paths: [L('M262,130 C340,175 420,300 505,405'), L(circle(262, 140, 55)), L('M505,405 L700,420 M505,405 L630,590')] },
      { text: 'Tegn kroppen rundt ryggraden. Den er bred ved hodet og smal mot halen.', paths: [B('M250,92 C322,94 352,140 372,190 C397,250 432,320 472,370 C487,390 501,402 513,410 C491,421 471,413 451,396 C401,351 351,301 301,251 C265,215 221,190 206,150 C199,115 221,93 250,92 Z')] },
      { text: 'Tegn den store, svaiende halen.', paths: ['M508,404 C560,398 640,380 702,420 C652,440 612,452 592,470 C622,500 642,540 632,590 C582,560 542,500 514,418'] },
      { text: 'Tegn sidefinnene ved hodet og magefinnene.', paths: ['M222,185 C180,190 140,220 118,272 C160,266 202,246 236,216', 'M360,166 C400,138 452,118 504,124 C472,160 422,186 372,200', 'M332,272 C302,300 282,330 286,366 C312,346 336,320 352,296', 'M410,262 C446,250 482,252 507,270 C482,290 452,298 422,292'] },
      { text: 'Tegn striper i finnene og halen.', paths: [T('M215,195 C180,215 150,240 130,266 M222,205 C195,228 172,248 152,268 M228,212 C210,230 192,248 175,264'), T('M370,172 C410,150 450,135 495,128 M375,182 C410,165 445,152 480,145 M378,192 C405,180 432,170 458,163'), T('M520,408 C580,405 640,400 690,420 M520,414 C570,425 610,440 640,455 M518,420 C560,460 600,510 625,580 M516,416 C545,470 570,520 590,560'), T('M340,282 C320,305 305,330 296,352 M400,270 C440,262 470,265 495,272')] },
      { text: 'Tegn hodet: øyne, munn og to skjeggtråder.', paths: [F(ellipse(224, 118, 7, 5, -20)), F(ellipse(286, 104, 7, 5, 20)), 'M232,100 C240,96 252,95 260,97', T('M234,98 C222,84 210,80 196,82 M258,96 C262,80 270,70 282,64'), T('M215,140 C232,155 255,160 278,150')] },
      { text: 'Tegn skjell i rader nedover kroppen.', paths: [koiScales()] },
      { text: 'Tegn de flekkete mønstrene til koien.', paths: [T('M300,150 C330,138 352,168 342,200 C322,216 290,200 300,150 Z'), T('M352,250 C380,236 405,262 398,292 C378,306 342,288 352,250 Z'), T('M430,330 C452,322 470,342 462,362 C446,372 424,358 430,330 Z')] },
      { text: 'Tegn et vannlilje-blad med årer, og ringer i vannet.', paths: ['M640,170 L690,105 C745,115 775,160 762,212 C748,262 690,282 640,262 C595,244 585,190 640,170 Z', T('M640,170 L700,230 M640,170 L740,170 M640,170 L700,128 M640,170 L612,230 M640,170 L680,265'), T('M120,420 C150,395 230,395 260,420 M90,440 C130,405 250,405 290,440'), T('M600,60 C620,48 660,48 680,60')] },
      { text: 'Skraver skygge på den ene siden av kroppen og under bladet.', paths: [hatch(300, 255, 470, 400, 18, 10, -10), hatch(210, 150, 250, 250, 8, 12, -12), hatch(600, 250, 700, 280, 10, 8, 12)] },
      ERASE,
    ],
  };

  // ======================= HUS: hytte i perspektiv =======================
  seed = 31;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const shingles = () => {
    const A = [302, 172], Bp = [540, 180], C = [650, 316], D = [432, 296];
    let d = '';
    for (let r = 1; r <= 7; r++) {
      const t = r / 8;
      const s = lerp(A, D, t), e = lerp(Bp, C, t);
      const n = 12;
      d += `M${P(s[0], s[1])} `;
      for (let i = 1; i <= n; i++) {
        const p = lerp(s, e, i / n), q = lerp(s, e, (i - 0.5) / n);
        d += `Q${P(q[0] + 2, q[1] + 9)} ${P(p[0], p[1])} `;
      }
    }
    return { d: d.trim(), w: 0.4 };
  };
  const planks = (tl, tr, bl, br, n) => {
    let d = '';
    for (let i = 1; i < n; i++) {
      const a = lerp(tl, bl, i / n), b = lerp(tr, br, i / n);
      d += `M${P(a[0], a[1])} L${P(b[0], b[1])} `;
    }
    return { d: d.trim(), w: 0.35 };
  };
  const hus = {
    id: 'hus-4', name: 'Hytte i skogen', theme: 'hus', level: 4, scene: true,
    steps: [
      { text: 'Tegn hjelpelinjer: en horisont og linjer som møtes langt ute på hver side. Det kalles perspektiv.', paths: [L('M0,330 L800,330'), L('M420,300 L800,328 M420,545 L800,333'), L('M420,300 L0,326 M420,545 L0,336'), L('M420,280 L420,560')] },
      { text: 'Tegn det nærmeste hjørnet og de to veggene.', paths: [B('M420,300 L420,545'), 'M420,300 L180,318 L180,507 L420,545', 'M420,300 L640,316 L640,503 L420,545'] },
      { text: 'Tegn gavlen med en tykk vindskie og taket som går bakover.', paths: [B('M160,326 L301,160 L442,297'), 'M182,320 L301,182 L420,300', 'M301,160 L540,170 L655,320 L442,297'] },
      { text: 'Tegn takstein, rad for rad. Radene følger perspektivet.', paths: [shingles()] },
      { text: 'Tegn pipa av murstein og røyk som krøller seg.', paths: ['M478,214 L478,140 L514,140 L514,220', 'M470,140 L522,140 L522,128 L470,128 Z', T('M478,155 L514,155 M478,170 L514,170 M478,185 L514,185 M478,200 L514,200 M494,140 L494,155 M486,155 L486,170 M502,170 L502,185 M490,185 L490,200'), T('M496,124 C480,104 506,94 492,74 C480,56 508,48 500,24 M506,120 C522,104 510,92 524,78')] },
      { text: 'Tegn døra med planker, og et rundt vindu på gavlen.', paths: ['M268,513 L268,425 C268,404 310,401 310,425 L310,518', T('M282,412 L282,515 M296,407 L296,517'), F(circle(302, 472, 3)), 'M256,518 L322,522 L322,534 L256,530 Z', circle(301, 258, 22), T('M301,236 L301,280 M279,258 L323,258')] },
      { text: 'Tegn vinduer med karm. De blir mindre jo lenger bak de er.', paths: ['M200,380 L245,377 L245,430 L200,433 Z', 'M195,436 L250,432 L250,438 L195,442 Z', T('M222,378 L222,432 M200,405 L245,403'), 'M350,370 L398,367 L398,424 L350,428 Z', 'M345,431 L403,427 L403,433 L345,437 Z', T('M374,368 L374,426 M350,397 L398,395'), 'M468,345 L525,350 L525,415 L468,412 Z', T('M496,347 L496,414 M468,380 L525,383'), 'M563,355 L610,359 L610,418 L563,416 Z', T('M586,357 L586,417 M563,387 L610,389')] },
      { text: 'Tegn plankene på veggene og en grunnmur av stein.', paths: [planks([180, 340], [420, 322], [180, 490], [420, 525], 9), planks([420, 322], [640, 337], [420, 525], [640, 486], 9), T('M180,490 L420,525 L640,486'), T('M200,493 L202,510 M240,499 L242,515 M280,505 L282,521 M330,512 L332,528 M380,519 L382,535 M460,518 L460,535 M510,509 L510,526 M560,500 L560,517 M610,491 L610,508')] },
      { text: 'Tegn grantrær, fjell og en sti med steiner.', paths: [firTree(80, 560, 300, 130), 'M76,560 L76,580 M86,560 L86,580', firTree(735, 560, 250, 110), 'M731,560 L731,580 M741,560 L741,580', T('M0,330 L45,270 L80,300'), T('M655,320 L700,262 L745,300 L800,250'), 'M300,534 C300,560 262,580 200,600 M322,537 C330,566 322,586 304,600', T(ellipse(280, 556, 12, 5) + ' ' + ellipse(258, 576, 14, 6) + ' ' + ellipse(236, 594, 15, 5)), 'M0,560 L180,560 M640,560 L800,560'] },
      { text: 'Skraver skygge: kryss-skraver veggen til høyre og under takskjegget.', paths: [hatch(428, 330, 632, 344, 22, 0, 150), hatch(428, 330, 632, 344, 22, 28, 120), hatch(185, 330, 415, 312, 20, 0, 12), hatch(205, 382, 240, 380, 4, 0, 44), hatch(355, 372, 393, 369, 4, 0, 50), hatch(60, 300, 100, 300, 5, -10, 230)] },
      ERASE,
    ],
  };

  // ======================= BLOMST: solsikke =======================
  seed = 41;
  const seedsDots = () => {
    let d = '';
    const n = 330, R = 80;
    for (let i = 1; i < n; i++) {
      const rr = R * Math.sqrt(i / n), a = i * 2.39996;
      const s = 1.2 + (rr / R) * 2.1;
      d += circle(400 + Math.cos(a) * rr, 230 + Math.sin(a) * rr, f(s)) + ' ';
    }
    return F(d.trim());
  };
  const sunPetals = (n, r0, len, wid, offset) => {
    let out = '', veins = '';
    for (let i = 0; i < n; i++) {
      const a = ((i + offset) / n) * Math.PI * 2 + jit(0.04);
      const l = len * (0.85 + rnd() * 0.3);
      const c = Math.cos(a), s = Math.sin(a);
      const bx = 400 + c * r0, by = 230 + s * r0;
      const tx = 400 + c * (r0 + l), ty = 230 + s * (r0 + l);
      const nx = -s, ny = c;
      const bend = jit(10);
      out += `M${P(bx + nx * wid, by + ny * wid)} C${P(bx + c * l * 0.5 + nx * wid * 1.3, by + s * l * 0.5 + ny * wid * 1.3)} ${P(tx + nx * (4 + bend) - c * 10, ty + ny * (4 + bend) - s * 10)} ${P(tx + nx * bend * 0.4, ty + ny * bend * 0.4)} C${P(tx - nx * (4 - bend) - c * 10, ty - ny * (4 - bend) - s * 10)} ${P(bx + c * l * 0.5 - nx * wid * 1.3, by + s * l * 0.5 - ny * wid * 1.3)} ${P(bx - nx * wid, by - ny * wid)} `;
      veins += `M${P(bx + c * 6, by + s * 6)} L${P(bx + c * l * 0.7, by + s * l * 0.7)} `;
    }
    return [out.trim(), { d: veins.trim(), w: 0.3 }];
  };
  const [petA, veinA] = sunPetals(22, 98, 95, 12, 0);
  const leaf = (x, y, ang, len, wid, flip) => {
    const c = Math.cos(ang), s = Math.sin(ang), nx = -s * flip, ny = c * flip;
    const tip = [x + c * len, y + s * len];
    let edge = `M${P(x, y)} `;
    const teeth = 9;
    for (let i = 1; i <= teeth; i++) {
      const t = i / teeth;
      const wv = wid * Math.sin(Math.PI * Math.pow(t, 0.8));
      const px = x + c * len * t + nx * wv, py = y + s * len * t + ny * wv;
      edge += `L${P(px + c * 6, py + s * 6)} L${P(px, py)} `;
    }
    edge += `L${P(tip[0], tip[1])} `;
    for (let i = teeth; i >= 1; i--) {
      const t = i / teeth;
      const wv = wid * Math.sin(Math.PI * Math.pow(t, 0.8));
      const px = x + c * len * t - nx * wv, py = y + s * len * t - ny * wv;
      edge += `L${P(px, py)} L${P(px - c * 6, py - s * 6)} `;
    }
    edge += 'Z';
    let veins = `M${P(x, y)} L${P(tip[0], tip[1])} `;
    for (let i = 1; i <= 4; i++) {
      const t = i / 5, px = x + c * len * t, py = y + s * len * t;
      const wv = wid * 0.75 * Math.sin(Math.PI * t);
      veins += `M${P(px, py)} Q${P(px + c * 20 + nx * wv * 0.5, py + s * 20 + ny * wv * 0.5)} ${P(px + c * 30 + nx * wv, py + s * 30 + ny * wv)} M${P(px, py)} Q${P(px + c * 20 - nx * wv * 0.5, py + s * 20 - ny * wv * 0.5)} ${P(px + c * 30 - nx * wv, py + s * 30 - ny * wv)} `;
    }
    return [edge, { d: veins.trim(), w: 0.35 }];
  };
  const [leaf1, leaf1v] = leaf(394, 470, Math.PI * 1.12, 170, 52, 1);
  const [leaf2, leaf2v] = leaf(408, 430, -Math.PI * 0.08, 165, 48, -1);
  const blomst = {
    id: 'blomst-4', name: 'Solsikke', theme: 'blomst', level: 4, scene: true,
    steps: [
      { text: 'Tegn hjelpelinjer: en liten sirkel til midten, en stor sirkel for kronbladene og en linje til stilken.', paths: [L(circle(400, 230, 90)), L(circle(400, 230, 190)), L('M400,420 C395,480 405,540 398,600'), L('M394,470 L230,410 M408,430 L570,400')] },
      { text: 'Tegn midten av blomsten: to sirkler inni hverandre.', paths: [B(circle(400, 230, 92)), T(circle(400, 230, 84))] },
      { text: 'Tegn kronbladene rundt hele blomsten. De er spisse og litt forskjellige.', paths: [petA] },
      { text: 'Tegn en åre midt i hvert kronblad.', paths: [veinA] },
      { text: 'Tegn frøene i et spiralmønster, små i midten og større ytterst.', paths: [seedsDots()] },
      { text: 'Tegn den tykke stilken.', paths: ['M388,416 C384,480 396,540 388,600', 'M412,416 C408,480 420,540 412,600'] },
      { text: 'Tegn to store blader med takkete kant.', paths: [leaf1, leaf2] },
      { text: 'Tegn årene i bladene.', paths: [leaf1v, leaf2v] },
      { text: 'Tegn en liten humle som flyr mot blomsten.', paths: [ellipse(660, 110, 26, 17, 15), T('M650,95 C654,110 652,122 646,128 M664,96 C668,110 666,124 660,130'), circle(690, 118, 11), F(circle(693, 116, 3)), ellipse(650, 82, 18, 10, -40), ellipse(670, 80, 16, 9, -70), T('M632,116 L620,120 M696,106 L708,92 M690,108 L700,92')] },
      { text: 'Skraver skygge: på kronbladene nær midten, på stilken og under bladene.', paths: [radial(400, 230, 96, 118, 40, 0, 360, 0.35), hatch(404, 420, 404, 590, 18, 8, 3), hatch(260, 440, 380, 480, 12, 6, 14), hatch(430, 440, 550, 420, 12, 4, 14)] },
      ERASE,
    ],
  };

  // ======================= SOMMERFUGL: monark =======================
  seed = 53;
  const foreL = 'M386,208 C350,160 290,112 200,94 C168,88 138,92 126,106 C120,142 128,182 150,216 C170,250 202,270 242,278 C300,286 350,272 388,252';
  const hindL = 'M390,262 C340,272 280,292 250,332 C228,362 233,402 262,428 C290,448 332,442 362,410 C382,385 391,342 392,300';
  const foreInnerL = 'M140,108 C134,140 142,178 162,208 C180,238 210,256 246,264';
  const hindInnerL = 'M262,338 C246,362 250,396 272,414 C296,430 330,424 352,400';
  const veinsL = 'M384,214 C330,170 260,130 170,104 M385,224 C320,200 240,170 145,150 M386,236 C320,226 240,215 140,196 M387,246 C330,250 260,250 175,240 M300,180 C280,200 250,215 210,226 M388,270 C340,300 300,330 268,368 M389,282 C350,320 320,360 296,410 M390,292 C372,330 352,370 334,416';
  const spotsL = () => {
    let d = '';
    [[150, 120], [146, 150], [150, 180], [164, 208], [184, 232], [210, 250], [240, 262], [258, 360], [256, 392], [270, 418], [298, 430], [326, 424], [128, 112], [134, 140], [138, 170], [152, 200]].forEach(([x, y], i) => {
      d += circle(x, y, i > 11 ? 3 : 4.5) + ' ';
    });
    return d.trim();
  };
  const tipSpots = circle(200, 116, 7) + ' ' + circle(222, 128, 6) + ' ' + circle(180, 132, 6);
  const sommerfugl = {
    id: 'sommerfugl-4', name: 'Monarksommerfugl', theme: 'sommerfugl', level: 4, anchor: { x: 400, y: 150, s: 0.35 },
    steps: [
      { text: 'Tegn hjelpelinjer: en midtlinje og skrå linjer for vingene. Begge sider skal speile hverandre.', paths: [L('M400,80 L400,520'), L('M400,240 L130,100 M400,240 L670,100'), L('M400,300 L250,430 M400,300 L550,430')] },
      { text: 'Tegn de store forvingene.', paths: [foreL, mirror(foreL)] },
      { text: 'Tegn de runde bakvingene.', paths: [hindL, mirror(hindL)] },
      { text: 'Tegn kroppen: hode med øyne, et lodent bryst og bakkroppen.', paths: [circle(400, 170, 17), F(circle(392, 168, 4)), F(circle(408, 168, 4)), ellipse(400, 222, 36, 19, 90), ellipse(400, 345, 88, 12, 90), T('M390,290 L410,290 M389,312 L411,312 M389,334 L411,334 M390,356 L410,356 M392,378 L408,378 M394,400 L406,400')] },
      { text: 'Tegn følehorn og bein.', paths: ['M394,155 C378,112 356,86 332,72', mirror('M394,155 C378,112 356,86 332,72'), F(ellipse(330, 70, 8, 4, 30)), F(ellipse(470, 70, 8, 4, -30)), T('M386,228 L360,250 L352,276 M388,236 L366,270 L362,300'), T(mirror('M386,228 L360,250 L352,276 M388,236 L366,270 L362,300'))] },
      { text: 'Tegn den svarte kanten innenfor vingekanten.', paths: [foreInnerL, mirror(foreInnerL), hindInnerL, mirror(hindInnerL)] },
      { text: 'Tegn de kraftige årene i vingene.', paths: [B(veinsL), B(mirror(veinsL))] },
      { text: 'Tegn de hvite prikkene i kanten og ved vingespissen.', paths: [T(spotsL()), T(mirror(spotsL())), T(tipSpots), T(mirror(tipSpots))] },
      { text: 'Tegn hår på brystet med korte strøk.', paths: [fur(384, 205, 384, 240, 6, -10, 4, 0.35), fur(416, 205, 416, 240, 6, 10, 4, 0.35), fur(392, 160, 408, 160, 4, 0, -8, 0.3)] },
      { text: 'Skraver de mørke feltene: kanten og områdene ved kroppen.', paths: [hatch(130, 112, 250, 270, 26, 12, -6), hatch(670, 112, 550, 270, 26, -12, -6), hatch(252, 338, 340, 428, 16, 10, -8), hatch(548, 338, 460, 428, 16, -10, -8), hatch(340, 200, 360, 250, 8, 26, 0), hatch(440, 200, 460, 250, 8, -26, 0)] },
      ERASE,
    ],
  };

  // ======================= UGLE: hubro =======================
  seed = 61;
  const owlBody = 'M312,135 C290,88 280,60 286,42 C312,62 338,86 352,108 C380,100 420,100 448,108 C462,86 488,62 514,42 C520,60 510,88 488,135 C520,180 545,250 548,330 C552,430 520,520 430,548 L370,548 C280,520 248,430 252,330 C255,250 280,180 312,135 Z';
  const disc = 'M400,302 C350,322 290,302 282,242 C276,192 320,152 368,167 C382,172 392,180 400,192 C408,180 418,172 432,167 C480,152 524,192 518,242 C510,302 450,322 400,302 Z';
  const wingL = 'M268,300 C228,360 228,452 262,522 C286,507 300,472 306,422';
  const featherRows = (side) => {
    let d = '';
    for (let r = 0; r < 4; r++) {
      const y0 = 340 + r * 45;
      for (let i = 0; i < 3; i++) {
        const x = 252 + i * 15 + r * 4, y = y0 + i * 8;
        d += `M${P(x, y)} C${P(x - 6, y + 20)} ${P(x - 2, y + 38)} ${P(x + 4, y + 46)} `;
      }
    }
    return side < 0 ? mirror(d.trim()) : d.trim();
  };
  const ugle = {
    id: 'ugle-4', name: 'Hubro', theme: 'ugle', level: 4, anchor: { x: 400, y: 100, s: 0.6 }, scene: true,
    steps: [
      { text: 'Tegn hjelpelinjer: en sirkel til hodet, en oval til kroppen og en midtlinje.', paths: [L(circle(400, 200, 108)), L(ellipse(400, 382, 150, 172)), L('M400,40 L400,560'), L('M290,225 L510,225')] },
      { text: 'Tegn omrisset av hode og kropp i ett, med fjærtuster på toppen.', paths: [B(owlBody)] },
      { text: 'Tegn ansiktsskiven, en hjerteform rundt øynene.', paths: [disc] },
      { text: 'Tegn de store øynene: iris, pupill og et lys.', paths: [circle(350, 228, 36), circle(450, 228, 36), T(circle(350, 228, 30)), T(circle(450, 228, 30)), F(circle(353, 230, 17)), F(circle(447, 230, 17)), W(circle(360, 220, 5)), W(circle(454, 220, 5))] },
      { text: 'Tegn nebbet og de buskete øyenbrynene.', paths: ['M388,256 C390,246 410,246 412,256 C412,274 404,286 400,294 C396,286 388,274 388,256 Z', T('M300,196 C320,176 350,170 376,180 M310,186 C326,168 350,162 372,170'), T(mirror('M300,196 C320,176 350,170 376,180 M310,186 C326,168 350,162 372,170'))] },
      { text: 'Tegn fine fjær som stråler ut fra øynene.', paths: [radial(350, 228, 40, 64, 34, 100, 340), radial(450, 228, 40, 64, 34, -160, 80)] },
      { text: 'Tegn fjær på øretustene og hodet.', paths: [fur(300, 120, 318, 60, 7, 6, -18, 0.4), fur(500, 120, 482, 60, 7, -6, -18, 0.4), fur(370, 120, 430, 120, 6, 0, 12, 0.4)] },
      { text: 'Tegn de foldede vingene med lange svingfjær.', paths: [wingL, mirror(wingL), T(featherRows(1)), T(featherRows(-1))] },
      { text: 'Tegn mønsteret på brystet: små buer i rader.', paths: [scallops(400, 420, 118, 140, 330, 520, 18, 16, 0.4), T('M380,340 L384,352 M420,340 L416,352 M400,370 L400,384 M372,392 L376,404 M428,392 L424,404')] },
      { text: 'Tegn greina med bark og klørne som holder fast.', paths: ['M40,548 C200,540 600,540 770,552 L770,584 C600,574 200,574 40,582 Z', 'M360,548 C355,562 352,568 344,574 M378,548 L376,574 M394,548 C396,562 398,568 404,574', mirror('M360,548 C355,562 352,568 344,574 M378,548 L376,574 M394,548 C396,562 398,568 404,574'), T('M90,560 C120,556 150,560 180,558 M220,568 C250,564 270,566 300,564 M500,568 C540,564 570,568 600,566 M640,560 C670,556 700,560 730,562')] },
      { text: 'Skraver skygge på sidene av kroppen, under ansiktet og under greina.', paths: [hatch(266, 290, 258, 470, 16, 18, 8), hatch(534, 290, 542, 470, 16, -18, 8), hatch(330, 306, 470, 306, 14, 0, 14), hatch(60, 586, 750, 586, 34, 10, 12)] },
      ERASE,
    ],
  };

  // ======================= RAKETT: oppskyting =======================
  seed = 71;
  const checker = () => {
    let d = '';
    [[392, 160, 414, 210], [414, 260, 438, 320], [400, 380, 424, 450]].forEach(([x1, y1, x2, y2]) => {
      for (let y = y1; y < y2; y += 6) d += `M${x1},${y} L${x2},${y + 3} `;
    });
    return { d: d.trim(), w: 0.35 };
  };
  const lattice = () => {
    let d = '';
    for (let y = 110; y < 450; y += 40) d += `M560,${y} L612,${y + 40} M612,${y} L560,${y + 40} M560,${y} L612,${y} `;
    return { d: d.trim(), w: 0.5 };
  };
  const smoke = (cx, cy, s) => {
    const parts = [[-90, 10, 40], [-50, -25, 45], [0, -40, 50], [50, -22, 44], [92, 8, 38]];
    let d = '';
    parts.forEach(([dx, dy, r]) => {
      const x = cx + dx * s, y = cy + dy * s, rr = r * s;
      d += `M${P(x - rr, y + 10)} A${f(rr)},${f(rr)} 0 0 1 ${P(x + rr * 0.9, y)} `;
    });
    return d.trim();
  };
  const rakett = {
    id: 'rakett-4', name: 'Oppskyting', theme: 'rakett', level: 4, scene: true,
    steps: [
      { text: 'Tegn hjelpelinjer: en loddrett midtlinje, et smalt rektangel til raketten og bakken.', paths: [L('M414,20 L414,580'), L(rect(370, 110, 88, 360)), L('M140,470 L700,470')] },
      { text: 'Tegn rakettkroppen i tre trinn som blir smalere oppover.', paths: [B('M372,470 L372,330 L456,330 L456,470'), B('M380,330 L380,222 L448,222 L448,330'), B('M388,222 L388,150 L440,150 L440,222')] },
      { text: 'Tegn overgangene mellom trinnene, spissen og redningstårnet.', paths: ['M372,330 L380,318 L448,318 L456,330', 'M380,222 L388,212 L440,212 L448,222', 'M388,150 C390,110 406,86 414,78 C422,86 438,110 440,150', 'M414,78 L414,40 M406,58 L422,58 M408,48 L420,48'] },
      { text: 'Tegn det svart-hvite rullemønsteret og et vindu.', paths: [T(rect(392, 160, 22, 50)), T(rect(414, 260, 24, 60)), T(rect(400, 380, 24, 70)), checker(), T('M380,250 L448,250 M380,290 L448,290 M372,360 L456,360 M372,440 L456,440 M388,180 L440,180'), circle(414, 196, 7)] },
      { text: 'Tegn finnene og motorene.', paths: ['M372,420 L340,480 L372,476', 'M456,420 L488,480 L456,476', 'M378,470 L372,494 L392,494 L388,470 M398,470 L394,500 L414,500 L410,470 M418,470 L414,500 L434,500 L430,470 M440,470 L436,494 L456,494 L450,470'] },
      { text: 'Tegn oppskytingstårnet med kryss-stag.', paths: [B('M560,470 L560,100 M612,470 L612,100'), 'M556,100 L616,100 L616,90 L556,90 Z', lattice()] },
      { text: 'Tegn armene fra tårnet og en kran på toppen.', paths: ['M560,200 L448,200 L448,212 L560,212', 'M560,300 L456,300 L456,312 L560,312', 'M560,400 L456,400 L456,410 L560,410', 'M586,90 L586,62 L660,62 M586,62 L612,90 M660,62 L660,80'] },
      { text: 'Tegn flammene med en indre flamme.', paths: ['M378,494 C372,540 392,560 380,600 C402,580 412,550 406,500', 'M420,500 C416,550 430,575 446,600 C446,560 460,530 452,494', T('M386,500 C384,530 392,548 390,566 M432,504 C432,530 440,550 444,566')] },
      { text: 'Tegn store røykskyer på begge sider.', paths: [smoke(230, 520, 1.1), smoke(640, 525, 1.05), 'M100,560 C80,540 100,500 140,505', 'M760,560 C780,540 760,505 720,508', T('M120,600 L360,600 M480,600 L780,600')] },
      { text: 'Skraver skygge på raketten og i røyken, og tegn måne og stjerner.', paths: [hatch(446, 155, 446, 465, 40, 9, 0), hatch(170, 540, 300, 540, 14, 4, 18), hatch(580, 545, 700, 545, 14, 4, 18), 'M110,60 A48,48 0 1 0 150,140 A38,38 0 1 1 110,60 Z', star(260, 80, 12), star(700, 180, 10), star(220, 300, 7), star(720, 330, 8), F(circle(320, 160, 2.5) + ' ' + circle(680, 260, 2.5) + ' ' + circle(150, 380, 2.5))] },
      ERASE,
    ],
  };

  // ======================= ENHJØRNING: hestehode med man =======================
  seed = 83;
  const maneStarts = [];
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    maneStarts.push([440 - t * 120 + jit(4), 130 + t * 420]);
  }
  const forelock = [[448, 128], [456, 132], [462, 138], [452, 130]];
  const enhjorning = {
    id: 'enhjorning-4', name: 'Enhjørning', theme: 'enhjorning', level: 4, scene: true,
    steps: [
      { text: 'Tegn hjelpelinjer: en sirkel til hodet, en mindre sirkel til mulen og to linjer til halsen.', paths: [L(circle(475, 245, 85)), L(circle(612, 352, 50)), L('M520,190 L640,320'), L('M430,140 L310,590 M470,340 L490,590')] },
      { text: 'Tegn panna, neseryggen og mulen.', paths: [B('M432,132 C462,122 502,132 522,152 C562,192 602,252 642,302 C667,332 674,367 657,392 C642,414 612,420 587,412')] },
      { text: 'Tegn munnen, haka og kjeven.', paths: ['M587,412 C567,427 537,427 522,412 C507,397 502,382 487,372 C462,362 442,342 432,317', T('M600,402 C612,396 636,396 652,392')] },
      { text: 'Tegn halsen: nakken bak og strupen foran.', paths: [B('M432,132 C402,152 382,192 372,242 C357,322 332,422 302,598'), 'M432,317 C426,362 432,422 447,482 C457,522 472,562 482,598'] },
      { text: 'Tegn det store kinnet og muskelen på halsen.', paths: [T('M478,262 C506,256 530,272 534,298 C538,330 516,352 490,358'), T('M522,202 C547,232 567,272 587,302'), T('M412,372 C402,420 400,470 410,520')] },
      { text: 'Tegn øret og hornet med spiraler.', paths: ['M442,136 C432,100 434,70 447,44 C462,70 470,100 464,136', T('M448,122 C446,100 447,82 450,66'), B('M478,136 L560,22 L508,150'), T('M486,126 L512,136 M494,112 L520,120 M503,98 L528,104 M512,84 L536,88 M521,70 L544,73 M530,56 L551,58 M540,42 L557,43')] },
      { text: 'Tegn øyet med øyelokk, lys og lange vipper.', paths: ['M490,222 C500,210 522,210 530,224 C520,234 500,236 490,222 Z', F(circle(511, 223, 7)), W(circle(514, 220, 2.2)), B('M486,220 C496,206 522,204 534,220'), T('M492,214 L484,202 M502,209 L498,196 M514,207 L514,194 M525,210 L530,199')] },
      { text: 'Tegn neseboret og leppene.', paths: ['M622,340 C636,332 646,350 632,358 C624,362 618,356 622,348', T('M608,388 C618,382 630,384 640,390'), T('M560,410 C566,418 576,420 586,414')] },
      { text: 'Tegn manen med lange, bølgete hårstrå.', paths: [strands(maneStarts, -95, 70, 22, 0.75), strands(maneStarts.map(([x, y]) => [x - 8, y + 14]), -80, 85, 18, 0.5)] },
      { text: 'Tegn luggen som faller ned i panna.', paths: [strands(forelock, 30, 85, 12, 0.6)] },
      { text: 'Tegn blomster i manen.', paths: [circle(372, 228, 13), T(window.FK_H.petals(372, 228, 13, 12, 8, 6).join(' ')), circle(338, 330, 11), T(window.FK_H.petals(338, 330, 11, 11, 7, 6).join(' '))] },
      { text: 'Skraver skygge under kjeven, på halsen og på kinnet, og tegn glitter.', paths: [hatch(450, 370, 470, 470, 12, 22, 6), hatch(400, 300, 360, 420, 12, 22, 4), hatch(500, 300, 530, 340, 6, -14, 12), star(170, 120, 16), star(250, 270, 9), star(690, 140, 13), star(160, 470, 11)] },
      ERASE,
    ],
  };

  const PRO = [katt, fisk, hus, blomst, sommerfugl, ugle, rakett, enhjorning];
  // Alle vanlige streker tegnes som blekk
  PRO.forEach((pg) => {
    pg.ink = true;
    pg.steps.forEach((st) => {
      st.paths = st.paths.map((p) => {
        const o = typeof p === 'string' ? { d: p } : { ...p };
        if (!o.light && !o.fill) o.ink = true;
        return o;
      });
    });
  });
  window.FK_PAGES.push(...PRO);
})();
