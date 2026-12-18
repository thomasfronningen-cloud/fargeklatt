// Fargeklatt – bilder til fargelegging og "tegn steg for steg".
// Hvert bilde er laget i et 800 x 600-koordinatsystem.
// Et bilde består av steg. Hvert steg har en tekst og en liste med strekene (SVG-paths).
// Fargeleggingsarket er alle stegene tegnet samtidig.
// Vil du legge til et eget bilde: kopier et av bildene under og endre det.
(function () {
  const r = (n) => Math.round(n * 10) / 10;
  const circle = (cx, cy, rad) =>
    `M${r(cx - rad)},${r(cy)} A${rad},${rad} 0 1 0 ${r(cx + rad)},${r(cy)} A${rad},${rad} 0 1 0 ${r(cx - rad)},${r(cy)} Z`;
  const ellipse = (cx, cy, rx, ry, rot = 0) => {
    const a = (rot * Math.PI) / 180;
    const dx = Math.cos(a) * rx, dy = Math.sin(a) * rx;
    return `M${r(cx - dx)},${r(cy - dy)} A${rx},${ry} ${rot} 1 0 ${r(cx + dx)},${r(cy + dy)} A${rx},${ry} ${rot} 1 0 ${r(cx - dx)},${r(cy - dy)} Z`;
  };
  const rect = (x, y, w, h) => `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`;
  const dot = (cx, cy, rad) => ({ d: circle(cx, cy, rad), fill: true });

  // Blomsterblader rundt et punkt
  const petals = (cx, cy, inner, len, wid, n) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const ang = (360 / n) * i - 90;
      const a = (ang * Math.PI) / 180;
      const dist = inner + len;
      out.push(ellipse(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, len, wid, ang));
    }
    return out;
  };

  const sunRays = (cx, cy, r1, r2, n) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n;
      d += `M${r(cx + Math.cos(a) * r1)},${r(cy + Math.sin(a) * r1)} L${r(cx + Math.cos(a) * r2)},${r(cy + Math.sin(a) * r2)} `;
    }
    return d;
  };

  const PAGES = [
    {
      id: 'katt',
      name: 'Katt',
      steps: [
        { text: 'Tegn en stor sirkel. Det er hodet.', paths: [circle(400, 230, 100)] },
        { text: 'Tegn to spisse ører på toppen.', paths: ['M318,190 L325,82 L392,133', 'M482,190 L475,82 L408,133'] },
        { text: 'Tegn to runde øyne.', paths: [circle(362, 215, 18), circle(438, 215, 18), dot(366, 218, 8), dot(442, 218, 8)] },
        { text: 'Tegn en liten nese og et smil.', paths: ['M388,250 L412,250 L400,264 Z', 'M400,264 Q388,288 368,274', 'M400,264 Q412,288 432,274'] },
        { text: 'Tegn værhår på hver side.', paths: ['M345,255 L255,240', 'M345,265 L255,272', 'M455,255 L545,240', 'M455,265 L545,272'] },
        { text: 'Tegn en stor, rund kropp under hodet.', paths: ['M343,312 C240,350 230,530 300,545 L500,545 C570,530 560,350 457,312'] },
        { text: 'Tegn to poter nederst.', paths: [ellipse(345, 540, 38, 18), ellipse(455, 540, 38, 18)] },
        { text: 'Til slutt: en lang, buet hale!', paths: ['M545,500 Q680,500 660,380 Q650,330 690,320 Q720,330 700,360 Q690,390 700,430 Q710,540 540,530'] },
      ],
    },
    {
      id: 'fisk',
      name: 'Fisk',
      steps: [
        { text: 'Tegn en stor oval. Det er kroppen til fisken.', paths: [ellipse(370, 300, 190, 115)] },
        { text: 'Tegn en trekant-hale bak.', paths: ['M555,300 L690,200 L670,300 L690,400 Z'] },
        { text: 'Tegn et stort øye.', paths: [circle(260, 275, 24), dot(264, 278, 10)] },
        { text: 'Tegn en munn.', paths: ['M190,320 Q210,335 230,325'] },
        { text: 'Tegn en finne på ryggen.', paths: ['M330,188 Q380,110 470,195'] },
        { text: 'Tegn striper på kroppen.', paths: ['M330,190 Q290,300 330,410', 'M430,192 Q390,300 430,408'] },
        { text: 'Tegn bobler i vannet.', paths: [circle(150, 160, 20), circle(110, 95, 13), circle(165, 55, 9)] },
        { text: 'Tegn bølger og tang nederst.', paths: ['M0,540 Q100,510 200,540 T400,540 T600,540 T800,540', 'M620,540 Q600,480 630,440 Q660,400 640,360', 'M700,540 Q720,490 700,450'] },
      ],
    },
    {
      id: 'hus',
      name: 'Hus',
      steps: [
        { text: 'Tegn en stor firkant. Det er veggen.', paths: [rect(220, 280, 360, 240)] },
        { text: 'Tegn et tak som en trekant.', paths: ['M190,285 L400,120 L610,285 Z'] },
        { text: 'Tegn en dør.', paths: ['M360,520 L360,420 Q400,385 440,420 L440,520', dot(425, 470, 6)] },
        { text: 'Tegn to vinduer.', paths: [rect(250, 320, 80, 70), 'M290,320 L290,390 M250,355 L330,355', rect(470, 320, 80, 70), 'M510,320 L510,390 M470,355 L550,355'] },
        { text: 'Tegn en pipe på taket.', paths: ['M490,196 L490,140 L535,140 L535,231'] },
        { text: 'Tegn en sol oppe i hjørnet.', paths: [circle(690, 95, 42), sunRays(690, 95, 55, 80, 10)] },
        { text: 'Tegn en sky og bakken.', paths: ['M70,130 Q60,90 100,85 Q115,55 150,70 Q180,50 200,85 Q235,90 225,130 Z', 'M20,520 L780,520'] },
      ],
    },
    {
      id: 'blomst',
      name: 'Blomst',
      steps: [
        { text: 'Tegn en sirkel i midten.', paths: [circle(400, 200, 45)] },
        { text: 'Tegn blomsterblader rundt hele sirkelen.', paths: petals(400, 200, 45, 50, 32, 6) },
        { text: 'Tegn en lang stilk ned.', paths: ['M394,344 Q382,440 392,540', 'M406,344 Q396,440 408,540'] },
        { text: 'Tegn to blader på stilken.', paths: ['M390,450 Q320,390 270,430 Q330,480 390,465', 'M400,410 Q470,350 520,390 Q460,440 400,425'] },
        { text: 'Tegn gress og en liten sommerfugl.', paths: ['M60,540 L740,540', 'M120,540 L135,500 L150,540 L165,505 L180,540', 'M600,540 L615,500 L630,540 L645,505 L660,540', ellipse(640, 120, 22, 14, -30), ellipse(672, 120, 22, 14, 30), 'M656,108 L656,140'] },
      ],
    },
    {
      id: 'sommerfugl',
      name: 'Sommerfugl',
      steps: [
        { text: 'Tegn en lang, smal kropp.', paths: [ellipse(400, 310, 110, 18, 90)] },
        { text: 'Tegn et rundt hode og to følehorn.', paths: [circle(400, 180, 24), 'M392,158 Q370,110 345,95', 'M408,158 Q430,110 455,95', dot(345, 95, 8), dot(455, 95, 8)] },
        { text: 'Tegn de to store vingene øverst.', paths: ['M384,265 C300,120 130,130 160,250 C175,300 300,310 384,300', 'M416,265 C500,120 670,130 640,250 C625,300 500,310 416,300'] },
        { text: 'Tegn de to små vingene nederst.', paths: ['M384,320 C300,320 200,380 245,450 C290,500 370,430 384,360', 'M416,320 C500,320 600,380 555,450 C510,500 430,430 416,360'] },
        { text: 'Tegn mønster på vingene.', paths: [circle(260, 225, 32), circle(540, 225, 32), circle(300, 410, 20), circle(500, 410, 20), circle(200, 230, 12), circle(600, 230, 12)] },
      ],
    },
    {
      id: 'bil',
      name: 'Bil',
      steps: [
        { text: 'Tegn bunnen av bilen.', paths: ['M120,400 L120,335 Q125,310 170,305 L690,310 Q712,320 712,360 L712,400 Z'] },
        { text: 'Tegn taket.', paths: ['M270,306 L335,220 L515,220 L590,309'] },
        { text: 'Tegn to vinduer.', paths: ['M345,235 L415,235 L415,295 L295,295 Z', 'M435,235 L505,235 L560,295 L435,295 Z'] },
        { text: 'Tegn to store hjul.', paths: [circle(240, 410, 52), circle(240, 410, 22), circle(590, 410, 52), circle(590, 410, 22)] },
        { text: 'Tegn lys foran og bak.', paths: [ellipse(690, 340, 14, 10), rect(120, 340, 18, 22)] },
        { text: 'Tegn veien.', paths: ['M20,465 L780,465', 'M60,520 L160,520 M260,520 L360,520 M460,520 L560,520 M660,520 L760,520'] },
      ],
    },
    {
      id: 'snomann',
      name: 'Snømann',
      steps: [
        { text: 'Tegn en stor snøball nederst.', paths: [circle(400, 460, 100)] },
        { text: 'Tegn en mindre ball oppå.', paths: ['M349.7,373.6 A70,70 0 1 1 450.3,373.6'] },
        { text: 'Tegn hodet øverst.', paths: ['M370.5,261.5 A55,55 0 1 1 429.5,261.5'] },
        { text: 'Tegn en hatt.', paths: [rect(335, 146, 130, 14), rect(360, 76, 80, 70), 'M360,128 L440,128'] },
        { text: 'Tegn øyne og en gulrotnese.', paths: [dot(380, 195, 7), dot(420, 195, 7), 'M400,212 L460,225 L400,228 Z', 'M375,240 Q400,255 425,240'] },
        { text: 'Tegn armer av pinner.', paths: ['M335,320 L240,270 M270,286 L255,250', 'M465,320 L560,270 M530,286 L545,250'] },
        { text: 'Tegn knapper og snøfnugg.', paths: [dot(400, 300, 8), dot(400, 335, 8), dot(400, 430, 9), 'M120,120 L160,160 M160,120 L120,160 M140,112 L140,168', 'M640,180 L680,220 M680,180 L640,220 M660,172 L660,228', 'M60,560 L740,560'] },
      ],
    },
    {
      id: 'regnbue',
      name: 'Regnbue',
      steps: [
        { text: 'Tegn en stor bue.', paths: ['M100,450 A300,300 0 0 1 700,450'] },
        { text: 'Tegn en bue til inni.', paths: ['M150,450 A250,250 0 0 1 650,450'] },
        { text: 'Og en til ...', paths: ['M200,450 A200,200 0 0 1 600,450'] },
        { text: 'Og en til ...', paths: ['M250,450 A150,150 0 0 1 550,450'] },
        { text: 'Tegn den minste buen.', paths: ['M300,450 A100,100 0 0 1 500,450', 'M100,450 L300,450 M500,450 L700,450'] },
        { text: 'Tegn skyer i hver ende.', paths: ['M60,470 Q40,420 90,410 Q110,370 160,390 Q200,380 210,420 Q250,430 235,470 Z', 'M565,470 Q550,420 595,410 Q615,370 665,390 Q705,380 715,420 Q755,430 740,470 Z'] },
        { text: 'Tegn en sol.', paths: [circle(700, 100, 40), sunRays(700, 100, 52, 75, 10)] },
      ],
    },

    // ---------- Litt vanskeligere ----------
    {
      id: 'ugle',
      name: 'Ugle',
      level: 2,
      steps: [
        { text: 'Tegn en stor, rund kropp som et egg.', paths: ['M400,110 C540,110 580,260 570,380 C560,500 480,550 400,550 C320,550 240,500 230,380 C220,260 260,110 400,110 Z'] },
        { text: 'Tegn to spisse fjærtuster på toppen.', paths: ['M305,150 L272,75 L350,122', 'M495,150 L528,75 L450,122'] },
        { text: 'Tegn to store øyne ved siden av hverandre.', paths: [circle(342, 240, 56), circle(458, 240, 56)] },
        { text: 'Tegn pupiller inni øynene.', paths: [circle(348, 246, 26), circle(452, 246, 26), dot(352, 248, 13), dot(448, 248, 13)] },
        { text: 'Tegn et lite nebb mellom øynene.', paths: ['M382,300 L418,300 L400,338 Z'] },
        { text: 'Tegn en stor oval mage.', paths: [ellipse(400, 445, 105, 88)] },
        { text: 'Tegn små fjær på magen, som små buer.', paths: ['M335,420 Q352,440 369,420 Q386,440 403,420 Q420,440 437,420 Q454,440 471,420', 'M350,465 Q367,485 384,465 Q401,485 418,465 Q435,485 452,465'] },
        { text: 'Tegn vinger på hver side.', paths: ['M238,300 C180,360 190,470 262,495', 'M562,300 C620,360 610,470 538,495'] },
        { text: 'Tegn en gren og føtter.', paths: ['M60,560 L740,560 L740,585 L60,585 Z', 'M350,545 L340,568 M365,548 L365,570 M380,546 L390,568', 'M420,546 L410,568 M435,548 L435,570 M450,545 L460,568'] },
        { text: 'Tegn en måne og stjerner på himmelen.', paths: ['M120,60 A60,60 0 1 0 170,150 A48,48 0 1 1 120,60 Z', 'M660,90 L668,110 L690,112 L673,126 L679,148 L660,136 L641,148 L647,126 L630,112 L652,110 Z', 'M700,250 L705,262 L718,263 L708,272 L711,285 L700,278 L689,285 L692,272 L682,263 L695,262 Z'] },
      ],
    },
    {
      id: 'slott',
      name: 'Slott',
      level: 2,
      steps: [
        { text: 'Tegn en stor firkant midt på. Det er slottsmuren.', paths: [rect(240, 260, 320, 280)] },
        { text: 'Tegn et høyt tårn på hver side.', paths: [rect(130, 180, 110, 360), rect(560, 180, 110, 360)] },
        { text: 'Tegn spisse tak på tårnene.', paths: ['M120,180 L185,78 L250,180 Z', 'M550,180 L615,78 L680,180 Z'] },
        { text: 'Tegn et tårn i midten, med tak.', paths: [rect(335, 140, 130, 120), 'M325,140 L400,48 L475,140 Z'] },
        { text: 'Tegn tinder på muren, som små firkanter.', paths: ['M252,260 L252,232 L287,232 L287,260', 'M297,260 L297,232 L327,232 L327,260', 'M473,260 L473,232 L503,232 L503,260', 'M513,260 L513,232 L548,232 L548,260'] },
        { text: 'Tegn en stor port med bue.', paths: ['M345,540 L345,445 Q400,380 455,445 L455,540', 'M400,412 L400,540'] },
        { text: 'Tegn vinduer i tårnene.', paths: ['M168,320 L168,282 Q185,256 202,282 L202,320 Z', 'M598,320 L598,282 Q615,256 632,282 L632,320 Z', circle(400, 195, 24)] },
        { text: 'Tegn flagg på toppen av takene.', paths: ['M400,48 L400,14 L440,24 L400,34', 'M185,78 L185,44 L222,54 L185,64', 'M615,78 L615,44 L652,54 L615,64'] },
        { text: 'Tegn steiner på muren og bakken.', paths: ['M260,320 L300,320 M500,320 L540,320 M265,400 L310,400 M490,400 L535,400 M150,430 L190,430 M610,430 L650,430', 'M20,540 L780,540'] },
      ],
    },
    {
      id: 'skilpadde',
      name: 'Skilpadde',
      level: 2,
      steps: [
        { text: 'Tegn et stort, rundt skall som en halv ball.', paths: ['M200,380 Q205,175 400,170 Q595,175 600,380 Z'] },
        { text: 'Tegn kanten under skallet.', paths: ['M200,380 L600,380 Q622,382 618,400 Q614,412 594,412 L206,412 Q186,412 182,400 Q178,382 200,380 Z'] },
        { text: 'Tegn en sekskant midt på skallet.', paths: ['M345,255 L400,228 L455,255 L455,320 L400,347 L345,320 Z'] },
        { text: 'Tegn streker fra sekskanten ut til kanten.', paths: ['M345,255 L262,222', 'M455,255 L538,222', 'M345,320 L221,345', 'M455,320 L579,345', 'M400,228 L400,172', 'M400,347 L400,380'] },
        { text: 'Tegn hodet og halsen.', paths: ['M598,350 Q640,300 692,296 Q745,300 742,345 Q738,388 690,392 L612,394'] },
        { text: 'Tegn øye og smil.', paths: [dot(705, 330, 8), 'M690,362 Q710,375 728,360'] },
        { text: 'Tegn fire bein.', paths: ['M228,412 L222,472 Q252,492 282,472 L282,412', 'M518,412 L518,472 Q548,492 578,472 L574,412'] },
        { text: 'Tegn en liten hale.', paths: ['M193,388 L140,404 L186,408'] },
        { text: 'Tegn gress og en sol.', paths: ['M30,520 L770,520', 'M70,520 L82,492 L94,520 L106,494 L118,520', 'M660,520 L672,492 L684,520 L696,494 L708,520', circle(110, 100, 40), sunRays(110, 100, 52, 74, 10)] },
      ],
    },
    {
      id: 'rakett',
      name: 'Rakett',
      level: 2,
      steps: [
        { text: 'Tegn kroppen til raketten, spiss på toppen.', paths: ['M400,80 Q480,160 480,300 L480,430 L320,430 L320,300 Q320,160 400,80 Z'] },
        { text: 'Tegn et rundt vindu.', paths: [circle(400, 235, 45), circle(400, 235, 30)] },
        { text: 'Tegn en stripe under spissen og en lenger ned.', paths: ['M343,160 Q400,178 457,160', 'M320,360 L480,360'] },
        { text: 'Tegn vinger på hver side.', paths: ['M320,330 L248,430 L248,478 L320,430', 'M480,330 L552,430 L552,478 L480,430'] },
        { text: 'Tegn motoren nederst.', paths: ['M345,430 L330,465 L470,465 L455,430'] },
        { text: 'Tegn flammer!', paths: ['M340,465 Q345,530 368,500 Q382,565 400,508 Q418,565 432,500 Q455,530 460,465'] },
        { text: 'Tegn en planet med ring.', paths: [circle(135, 145, 48), ellipse(135, 145, 85, 20, -15)] },
        { text: 'Tegn stjerner rundt omkring.', paths: ['M650,100 L658,120 L680,122 L663,136 L669,158 L650,146 L631,158 L637,136 L620,122 L642,120 Z', 'M640,330 L645,342 L658,343 L648,352 L651,365 L640,358 L629,365 L632,352 L622,343 L635,342 Z', 'M150,380 L155,392 L168,393 L158,402 L161,415 L150,408 L139,415 L142,402 L132,393 L145,392 Z', dot(260, 70, 5), dot(560, 60, 5), dot(720, 230, 5), dot(90, 280, 5), dot(700, 470, 5)] },
      ],
    },
    {
      id: 'enhjorning',
      name: 'Enhjørning',
      level: 2,
      steps: [
        { text: 'Tegn hodet og halsen fra siden.', paths: ['M300,540 L330,330 Q340,222 420,192 Q470,176 520,215 L610,300 Q642,330 616,360 Q592,380 560,366 L472,332 Q452,430 472,540 Z'] },
        { text: 'Tegn et spisst øre.', paths: ['M430,195 L440,128 L478,184'] },
        { text: 'Tegn hornet på pannen.', paths: ['M478,184 L540,72 L512,204 Z', 'M488,165 L522,172 M500,140 L528,146 M512,114 L534,120'] },
        { text: 'Tegn et lukket øye med vipper.', paths: ['M468,252 Q490,270 512,252', 'M474,260 L466,272 M490,265 L490,279 M506,260 L514,272'] },
        { text: 'Tegn nesebor og munn.', paths: [dot(592, 330, 6), 'M603,352 Q588,364 574,354'] },
        { text: 'Tegn manen med store bølger.', paths: ['M422,193 Q355,168 352,232 Q300,240 320,302 Q268,322 300,372 Q252,402 290,442 Q250,482 300,540'] },
        { text: 'Tegn krøller inni manen.', paths: ['M395,200 Q365,215 370,250', 'M350,250 Q325,270 336,300', 'M322,318 Q300,340 314,368', 'M305,390 Q285,410 300,438'] },
        { text: 'Tegn stjerner og hjerter rundt.', paths: ['M660,110 L668,130 L690,132 L673,146 L679,168 L660,156 L641,168 L647,146 L630,132 L652,130 Z', 'M150,150 C150,120 190,120 190,150 C190,120 230,120 230,150 C230,180 190,200 190,215 C190,200 150,180 150,150 Z', 'M640,450 C640,428 670,428 670,450 C670,428 700,428 700,450 C700,472 670,486 670,498 C670,486 640,472 640,450 Z'] },
      ],
    },
  ];

  window.FK_PAGES = PAGES;
})();
