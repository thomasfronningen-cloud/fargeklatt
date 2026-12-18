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

    {
      id: 'ugle',
      name: 'Ugle',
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


  // ---------- Nye bilder: enkle (3–5 år) og avanserte (10–16 år) ----------
  const NEW = [
    {
      id: 'katt-1', name: 'Katt',
      steps: [
        { text: 'Tegn en stor sirkel.', paths: [circle(400, 310, 150)] },
        { text: 'Tegn to ører.', paths: ['M287,212 L282,92 L368,165', 'M513,212 L518,92 L432,165'] },
        { text: 'Tegn to øyne.', paths: [dot(345, 290, 18), dot(455, 290, 18)] },
        { text: 'Tegn nese og munn.', paths: ['M383,335 L417,335 L400,352 Z', 'M400,352 Q382,385 358,368', 'M400,352 Q418,385 442,368'] },
        { text: 'Tegn værhår.', paths: ['M330,345 L220,330 M330,360 L220,372', 'M470,345 L580,330 M470,360 L580,372'] },
      ],
    },
    {
      id: 'katt-3', name: 'Katt',
      steps: [
        { text: 'Tegn formen på hodet. Det er litt bredere nederst, som et eple.', paths: ['M330,150 Q298,200 308,252 Q316,302 360,326 Q400,342 440,326 Q484,302 492,252 Q502,200 470,150 Q400,124 330,150 Z'] },
        { text: 'Tegn ørene, og en liten trekant inni hvert øre.', paths: ['M333,151 L318,68 L382,136', 'M467,151 L482,68 L418,136', 'M337,133 L329,92 L364,127', 'M463,133 L471,92 L436,127'] },
        { text: 'Tegn mandelformede øyne med smale pupiller.', paths: ['M343,226 Q367,204 391,226 Q367,248 343,226 Z', 'M409,226 Q433,204 457,226 Q433,248 409,226 Z', { d: ellipse(367, 226, 14, 4, 90), fill: true }, { d: ellipse(433, 226, 14, 4, 90), fill: true }] },
        { text: 'Tegn nesen og munnen.', paths: ['M389,262 L411,262 L400,275 Z', 'M400,275 L400,286 M400,286 Q388,298 375,290 M400,286 Q412,298 425,290'] },
        { text: 'Tegn værhår og striper i pannen.', paths: ['M360,272 L282,256 M360,282 L282,288 M440,272 L518,256 M440,282 L518,288', 'M385,152 L390,176 M400,146 L400,173 M415,152 L410,176'] },
        { text: 'Tegn kroppen. Den er smal ved halsen og bred nederst.', paths: ['M357,321 Q292,380 286,460 Q282,530 320,550 L480,550 Q518,530 514,460 Q508,380 443,321'] },
        { text: 'Tegn forbeina og den lodne brystpelsen.', paths: ['M372,420 L366,546', 'M428,420 L434,546', 'M372,345 L382,365 L392,348 L400,368 L408,348 L418,365 L428,345'] },
        { text: 'Tegn potene med tær.', paths: [ellipse(345, 550, 32, 13), ellipse(455, 550, 32, 13), 'M335,541 L335,556 M350,541 L350,557', 'M450,541 L450,557 M465,541 L465,556'] },
        { text: 'Tegn striper på kroppen.', paths: ['M292,430 Q312,434 322,450 M289,470 Q309,474 319,490', 'M508,430 Q488,434 478,450 M511,470 Q491,474 481,490'] },
        { text: 'Tegn en tykk hale som krøller seg rundt.', paths: ['M514,520 Q600,530 620,470 Q640,410 600,380 Q585,372 590,392 Q620,420 600,470 Q585,505 511,498'] },
        { text: 'Tegn en pute hun sitter på.', paths: ['M200,550 L600,550 L622,586 L178,586 Z'] },
      ],
    },
    {
      id: 'fisk-1', name: 'Fisk',
      steps: [
        { text: 'Tegn en stor oval.', paths: [ellipse(370, 300, 200, 130)] },
        { text: 'Tegn en hale.', paths: ['M562,300 L690,195 L690,405 Z'] },
        { text: 'Tegn et øye.', paths: [circle(260, 270, 26), dot(264, 273, 11)] },
        { text: 'Tegn en munn.', paths: ['M182,322 Q204,338 226,324'] },
      ],
    },
    {
      id: 'fisk-3', name: 'Tropisk fisk',
      steps: [
        { text: 'Tegn kroppen. Den er spiss foran og bred på midten.', paths: ['M150,300 Q250,150 450,170 Q560,180 600,300 Q560,420 450,430 Q250,450 150,300 Z'] },
        { text: 'Tegn halen.', paths: ['M597,300 L700,190 Q680,300 700,410 Z'] },
        { text: 'Tegn finnen på ryggen og finnen under.', paths: ['M300,186 Q360,90 470,172', 'M330,438 Q385,505 440,431'] },
        { text: 'Tegn striper i finnene.', paths: ['M335,175 L352,128 M372,170 L392,115 M412,168 L432,122', 'M360,442 L372,478 M392,440 L402,470'] },
        { text: 'Tegn gjellelokket, en buet linje bak hodet.', paths: ['M250,212 Q292,300 250,388'] },
        { text: 'Tegn øyet og munnen.', paths: [circle(205, 275, 22), dot(208, 278, 9), 'M153,302 L176,312'] },
        { text: 'Tegn sidefinnen.', paths: ['M318,318 Q372,292 396,348 Q352,362 318,318 Z'] },
        { text: 'Tegn skjell, som små buer i rader.', paths: ['M300,232 Q318,252 336,232 Q354,252 372,232 Q390,252 408,232 Q426,252 444,232 Q462,252 480,232 Q498,252 516,232', 'M420,290 Q438,310 456,290 Q474,310 492,290 Q510,310 528,290 Q546,310 564,290', 'M420,350 Q438,370 456,350 Q474,370 492,350 Q510,370 528,350', 'M300,385 Q318,405 336,385 Q354,405 372,385 Q390,405 408,385'] },
        { text: 'Tegn tang og korall på bunnen.', paths: ['M60,590 Q80,520 55,470 Q35,420 70,380 M90,590 Q110,540 95,500', 'M640,590 L640,540 L610,500 M640,540 L680,495 M660,518 L690,520 M625,520 L600,525'] },
        { text: 'Tegn bobler og bunnen.', paths: [circle(130, 150, 18), circle(95, 95, 12), circle(140, 50, 8), circle(720, 120, 14), circle(745, 75, 9), 'M0,590 L800,590'] },
      ],
    },
    {
      id: 'hus-1', name: 'Hus',
      steps: [
        { text: 'Tegn en stor firkant.', paths: [rect(250, 290, 300, 240)] },
        { text: 'Tegn et tak som en trekant.', paths: ['M220,295 L400,135 L580,295 Z'] },
        { text: 'Tegn en dør.', paths: [rect(370, 425, 60, 105)] },
        { text: 'Tegn et vindu.', paths: [rect(285, 335, 60, 60), rect(455, 335, 60, 60)] },
      ],
    },
    {
      id: 'blomst-1', name: 'Blomst',
      steps: [
        { text: 'Tegn en sirkel i midten.', paths: [circle(400, 210, 50)] },
        { text: 'Tegn runde blader rundt.', paths: [0, 1, 2, 3, 4].map((i) => {
          const a = ((i * 72 - 90) * Math.PI) / 180;
          return circle(400 + Math.cos(a) * 95, 210 + Math.sin(a) * 95, 45);
        }) },
        { text: 'Tegn en stilk.', paths: ['M394,259 L394,540', 'M406,259 L406,540'] },
        { text: 'Tegn et blad på stilken.', paths: ['M406,440 Q470,390 520,420 Q470,470 406,455'] },
      ],
    },
    {
      id: 'blomst-3', name: 'Blomster i vase',
      steps: [
        { text: 'Tegn vasen. Den er smal oppe og rund nederst.', paths: ['M335,380 L325,425 Q280,490 322,560 L478,560 Q520,490 475,425 L465,380 Z'] },
        { text: 'Tegn kanten øverst på vasen.', paths: [rect(322, 362, 156, 18)] },
        { text: 'Tegn tre stilker som går ut til hver side.', paths: ['M380,362 Q360,290 305,212', 'M400,362 L400,189', 'M420,362 Q450,300 505,262'] },
        { text: 'Tegn en tulipan til venstre.', paths: ['M272,205 Q262,158 284,132 L300,152 L316,130 Q338,158 330,205 Q302,222 272,205 Z'] },
        { text: 'Tegn en prestekrage i midten: en liten sirkel og mange blader.', paths: [circle(400, 115, 22)].concat(petals(400, 115, 22, 26, 11, 9)) },
        { text: 'Tegn en solsikke til høyre.', paths: [circle(530, 210, 30)].concat(petals(530, 210, 30, 22, 9, 14)) },
        { text: 'Tegn blader på stilkene.', paths: ['M378,330 Q330,320 318,282 Q360,288 382,318', 'M424,345 Q470,345 488,310 Q448,308 422,330'] },
        { text: 'Tegn mønster på vasen.', paths: ['M305,470 Q400,500 495,470', circle(360, 515, 12), circle(400, 520, 12), circle(440, 515, 12)] },
        { text: 'Tegn bordet.', paths: ['M120,560 L680,560', 'M120,560 L100,600 M680,560 L700,600'] },
      ],
    },
    {
      id: 'sommerfugl-1', name: 'Sommerfugl',
      steps: [
        { text: 'Tegn en lang kropp.', paths: [ellipse(400, 300, 130, 22, 90)] },
        { text: 'Tegn to store vinger øverst.', paths: [circle(290, 225, 85), circle(510, 225, 85)] },
        { text: 'Tegn to små vinger nederst.', paths: [circle(318, 375, 58), circle(482, 375, 58)] },
        { text: 'Tegn følehorn.', paths: ['M392,172 Q370,120 340,105', 'M408,172 Q430,120 460,105', dot(340, 105, 9), dot(460, 105, 9)] },
      ],
    },
    {
      id: 'sommerfugl-3', name: 'Sommerfugl',
      steps: [
        { text: 'Tegn kroppen: hode, bryst og en lang bakkropp.', paths: [circle(400, 168, 20), ellipse(400, 225, 36, 20, 90), ellipse(400, 345, 85, 14, 90)] },
        { text: 'Tegn følehornene med små kuler.', paths: ['M393,150 Q372,100 344,84', 'M407,150 Q428,100 456,84', dot(344, 84, 8), dot(456, 84, 8)] },
        { text: 'Tegn de to store vingene øverst.', paths: ['M382,215 C300,95 120,105 150,240 C165,295 300,300 385,262', 'M418,215 C500,95 680,105 650,240 C635,295 500,300 415,262'] },
        { text: 'Tegn de to små vingene nederst.', paths: ['M386,285 C300,290 200,360 238,440 C280,500 372,435 389,355', 'M414,285 C500,290 600,360 562,440 C520,500 428,435 411,355'] },
        { text: 'Tegn årene i de store vingene.', paths: ['M383,230 L225,150', 'M384,240 L165,215', 'M385,250 L240,282', 'M417,230 L575,150', 'M416,240 L635,215', 'M415,250 L560,282'] },
        { text: 'Tegn årene i de små vingene.', paths: ['M387,305 L262,380', 'M388,330 L300,455', 'M413,305 L538,380', 'M412,330 L500,455'] },
        { text: 'Tegn prikker langs kanten av vingene.', paths: [circle(175, 165, 8), circle(150, 205, 8), circle(160, 255, 8), circle(625, 165, 8), circle(650, 205, 8), circle(640, 255, 8), circle(240, 430, 7), circle(275, 465, 7), circle(560, 430, 7), circle(525, 465, 7)] },
        { text: 'Tegn ringer på bakkroppen.', paths: ['M388,300 L412,300 M386,330 L414,330 M387,360 L413,360 M390,390 L410,390'] },
      ],
    },
    {
      id: 'ugle-1', name: 'Ugle',
      steps: [
        { text: 'Tegn en stor oval kropp.', paths: [ellipse(400, 330, 160, 200)] },
        { text: 'Tegn to ører.', paths: ['M300,192 L280,112 L350,152', 'M500,192 L520,112 L450,152'] },
        { text: 'Tegn to store øyne.', paths: [circle(342, 270, 50), circle(458, 270, 50), dot(350, 275, 20), dot(450, 275, 20)] },
        { text: 'Tegn et nebb.', paths: ['M380,322 L420,322 L400,358 Z'] },
        { text: 'Tegn føtter.', paths: ['M350,528 L340,560 M365,530 L365,562 M380,528 L390,560', 'M420,528 L410,560 M435,530 L435,562 M450,528 L460,560'] },
      ],
    },
    {
      id: 'ugle-3', name: 'Ugle på gren',
      steps: [
        { text: 'Tegn kroppen som et stort egg.', paths: ['M400,110 C540,110 580,260 570,380 C560,500 480,550 400,550 C320,550 240,500 230,380 C220,260 260,110 400,110 Z'] },
        { text: 'Tegn fjærtustene på toppen.', paths: ['M305,150 L272,75 L350,122', 'M495,150 L528,75 L450,122', 'M300,115 L285,88 M510,115 L515,88'] },
        { text: 'Tegn ansiktet, en hjerteform rundt øynene.', paths: ['M400,350 Q318,360 276,290 Q250,218 300,170 Q358,150 400,180 Q442,150 500,170 Q550,218 524,290 Q482,360 400,350 Z'] },
        { text: 'Tegn øynene med pupiller og et lite lys i hvert øye.', paths: [circle(345, 240, 48), circle(455, 240, 48), circle(350, 245, 24), circle(450, 245, 24), dot(354, 248, 13), dot(446, 248, 13)] },
        { text: 'Tegn nebbet.', paths: ['M384,295 L416,295 L400,330 Z'] },
        { text: 'Tegn fjær i ansiktet, små streker rundt øynene.', paths: ['M290,240 L278,240 M295,280 L284,290 M510,240 L522,240 M505,280 L516,290 M330,180 L326,168 M470,180 L474,168'] },
        { text: 'Tegn magen og rader med fjær.', paths: [ellipse(400, 455, 100, 80), 'M330,430 Q347,450 364,430 Q381,450 398,430 Q415,450 432,430 Q449,450 466,430', 'M340,470 Q357,490 374,470 Q391,490 408,470 Q425,490 442,470 Q459,490 470,475', 'M360,505 Q377,522 394,505 Q411,522 428,505 Q440,515 450,505'] },
        { text: 'Tegn vingene med fjær.', paths: ['M238,300 C180,360 190,470 262,495', 'M562,300 C620,360 610,470 538,495', 'M232,360 Q248,370 252,390 M236,410 Q252,420 256,440', 'M568,360 Q552,370 548,390 M564,410 Q548,420 544,440'] },
        { text: 'Tegn greina.', paths: ['M40,560 L760,560 L760,585 L40,585 Z', 'M640,560 Q680,520 720,525'] },
        { text: 'Tegn klørne og et blad.', paths: ['M350,545 L340,568 M365,548 L365,570 M380,546 L390,568', 'M420,546 L410,568 M435,548 L435,570 M450,545 L460,568', 'M720,525 Q745,490 780,500 Q765,540 720,525 Z'] },
        { text: 'Tegn månen.', paths: ['M120,60 A60,60 0 1 0 170,150 A48,48 0 1 1 120,60 Z'] },
      ],
    },
    {
      id: 'rakett-1', name: 'Rakett',
      steps: [
        { text: 'Tegn raketten.', paths: ['M400,100 Q470,180 470,300 L470,450 L330,450 L330,300 Q330,180 400,100 Z'] },
        { text: 'Tegn et vindu.', paths: [circle(400, 260, 40)] },
        { text: 'Tegn vinger.', paths: ['M330,355 L262,455 L330,450', 'M470,355 L538,455 L470,450'] },
        { text: 'Tegn flammer.', paths: ['M350,450 Q368,530 400,482 Q432,530 450,450'] },
      ],
    },
    {
      id: 'rakett-3', name: 'Romferd',
      steps: [
        { text: 'Tegn rakettkroppen, høy og spiss.', paths: ['M480,40 Q560,140 560,300 L560,440 L400,440 L400,300 Q400,140 480,40 Z'] },
        { text: 'Tegn en linje under spissen.', paths: ['M415,170 Q480,192 545,170'] },
        { text: 'Tegn et stort og et lite vindu.', paths: [circle(480, 235, 32), circle(480, 235, 20), circle(480, 322, 17)] },
        { text: 'Tegn plater og nagler nederst.', paths: ['M400,380 L560,380', 'M440,380 L440,440 M520,380 L520,440', dot(412, 392, 3), dot(428, 392, 3), dot(532, 392, 3), dot(548, 392, 3)] },
        { text: 'Tegn vingene.', paths: ['M400,330 L330,440 L330,500 L400,440', 'M560,330 L630,440 L630,500 L560,440'] },
        { text: 'Tegn motoren.', paths: ['M420,440 L405,480 L555,480 L540,440'] },
        { text: 'Tegn flammene.', paths: ['M415,480 Q420,560 445,530 Q460,590 480,535 Q500,590 515,530 Q540,560 545,480'] },
        { text: 'Tegn en planet med ring.', paths: [circle(150, 150, 60), ellipse(150, 150, 105, 24, -15), 'M110,120 Q150,135 192,128'] },
        { text: 'Tegn en asteroide med krater.', paths: ['M120,420 Q150,388 192,404 Q218,440 186,472 Q140,482 120,452 Z', circle(150, 430, 10), circle(178, 452, 7)] },
        { text: 'Tegn stjerner og et stjerneskudd.', paths: ['M700,100 L708,120 L730,122 L713,136 L719,158 L700,146 L681,158 L687,136 L670,122 L692,120 Z', 'M300,70 L304,80 L315,81 L307,88 L309,99 L300,93 L291,99 L293,88 L285,81 L296,80 Z', 'M690,300 L760,260 M700,318 L770,278', dot(250, 300, 5), dot(330, 520, 5), dot(720, 470, 5), dot(60, 300, 5)] },
      ],
    },
    {
      id: 'enhjorning-1', name: 'Enhjørning',
      steps: [
        { text: 'Tegn hodet.', paths: ['M262,330 Q258,192 380,180 Q470,180 510,262 L580,350 Q602,400 550,420 L420,430 Q268,440 262,330 Z'] },
        { text: 'Tegn et horn.', paths: ['M403,181 L432,70 L452,199 Z'] },
        { text: 'Tegn et øre.', paths: ['M345,187 L332,118 L388,181'] },
        { text: 'Tegn øye, nese og et smil.', paths: [dot(425, 290, 11), dot(560, 380, 7), 'M548,404 Q522,416 498,404'] },
        { text: 'Tegn manen.', paths: ['M345,187 Q275,190 262,262 Q230,290 262,330'] },
      ],
    },
    {
      id: 'enhjorning-3', name: 'Enhjørning',
      steps: [
        { text: 'Tegn hodet og halsen fra siden.', paths: ['M300,560 L330,330 Q340,222 420,192 Q470,176 520,215 L610,300 Q642,330 616,360 Q592,380 560,366 L472,332 Q452,430 482,560 Z'] },
        { text: 'Tegn kjeven, en bue under øyet.', paths: ['M472,332 Q500,300 540,330'] },
        { text: 'Tegn øret med en linje inni.', paths: ['M430,195 L440,128 L478,184', 'M440,180 L443,145'] },
        { text: 'Tegn hornet med spiral.', paths: ['M478,184 L540,72 L512,204 Z', 'M486,170 L522,176 M496,148 L528,154 M506,126 L533,132 M516,104 L537,108'] },
        { text: 'Tegn et stort øye med lys og vipper.', paths: [ellipse(492, 254, 16, 12, 10), dot(494, 256, 8), 'M478,244 L470,233 M490,240 L488,228 M503,241 L507,229'] },
        { text: 'Tegn nesebor og munn.', paths: ['M588,326 Q598,322 596,334', 'M603,352 Q588,364 574,354'] },
        { text: 'Tegn manen med lange bølger.', paths: ['M422,193 Q355,168 352,232 Q300,240 320,302 Q268,322 300,372 Q252,402 290,442 Q246,486 280,520 Q262,545 300,560'] },
        { text: 'Tegn hårstrå inni manen.', paths: ['M395,200 Q365,215 370,250', 'M350,250 Q325,270 336,300', 'M322,318 Q300,340 314,368', 'M305,390 Q285,410 300,438', 'M292,460 Q275,485 292,512'] },
        { text: 'Tegn en blomsterkrans i manen.', paths: [circle(392, 200, 13)].concat(petals(392, 200, 13, 12, 9, 5), [circle(345, 238, 12)], petals(345, 238, 12, 11, 8, 5)) },
        { text: 'Tegn stjerner og hjerter rundt.', paths: ['M660,110 L668,130 L690,132 L673,146 L679,168 L660,156 L641,168 L647,146 L630,132 L652,130 Z', 'M150,150 C150,120 190,120 190,150 C190,120 230,120 230,150 C230,180 190,200 190,215 C190,200 150,180 150,150 Z', 'M640,460 C640,438 670,438 670,460 C670,438 700,438 700,460 C700,482 670,496 670,508 C670,496 640,482 640,460 Z', 'M120,400 L125,412 L138,413 L128,422 L131,435 L120,428 L109,435 L112,422 L102,413 L115,412 Z'] },
      ],
    },
  ];

  // Tema, nivå (1 = 3–5 år, 2 = 6–9 år, 3 = 10–16 år), hvor pynt kan sitte, og om bildet har egen bakgrunn
  const META = {
    'katt-1': { theme: 'katt', level: 1, anchor: { x: 400, y: 162, s: 1.1 } },
    katt: { theme: 'katt', level: 2, anchor: { x: 400, y: 132, s: 0.8 } },
    'katt-3': { theme: 'katt', level: 3, anchor: { x: 400, y: 137, s: 0.75 }, scene: true },
    'fisk-1': { theme: 'fisk', level: 1 },
    fisk: { theme: 'fisk', level: 2, scene: true },
    'fisk-3': { theme: 'fisk', level: 3, scene: true },
    'hus-1': { theme: 'hus', level: 1 },
    hus: { theme: 'hus', level: 2, scene: true },
    slott: { theme: 'hus', level: 3, scene: true },
    'blomst-1': { theme: 'blomst', level: 1 },
    blomst: { theme: 'blomst', level: 2, scene: true },
    'blomst-3': { theme: 'blomst', level: 3, scene: true },
    'sommerfugl-1': { theme: 'sommerfugl', level: 1, anchor: { x: 400, y: 172, s: 0.45 } },
    sommerfugl: { theme: 'sommerfugl', level: 2, anchor: { x: 400, y: 156, s: 0.45 } },
    'sommerfugl-3': { theme: 'sommerfugl', level: 3, anchor: { x: 400, y: 148, s: 0.4 } },
    'ugle-1': { theme: 'ugle', level: 1, anchor: { x: 400, y: 132, s: 0.9 } },
    ugle: { theme: 'ugle', level: 2, anchor: { x: 400, y: 112, s: 0.8 }, scene: true },
    'ugle-3': { theme: 'ugle', level: 3, anchor: { x: 400, y: 112, s: 0.8 }, scene: true },
    'rakett-1': { theme: 'rakett', level: 1 },
    rakett: { theme: 'rakett', level: 2, scene: true },
    'rakett-3': { theme: 'rakett', level: 3, scene: true },
    'enhjorning-1': { theme: 'enhjorning', level: 1 },
    enhjorning: { theme: 'enhjorning', level: 2, scene: true },
    'enhjorning-3': { theme: 'enhjorning', level: 3, scene: true },
  };
  const ALL = PAGES.concat(NEW);
  ALL.forEach((p) => Object.assign(p, META[p.id] || { theme: null }));

  const THEMES = [
    ['katt', 'Katt'], ['fisk', 'Fisk'], ['hus', 'Hus'], ['blomst', 'Blomst'],
    ['sommerfugl', 'Sommerfugl'], ['ugle', 'Ugle'], ['rakett', 'Rakett'], ['enhjorning', 'Enhjørning'],
  ];

  // ---------- Pynt (står med bunnen midt på ankerpunktet) ----------
  const PYNT = {
    krone: { name: 'Krone', emoji: '👑', text: 'Tegn en krone på toppen!', paths: ['M-60,0 L-60,-62 L-30,-30 L0,-78 L30,-30 L60,-62 L60,0 Z', circle(0, -18, 8)] },
    hatt: { name: 'Hatt', emoji: '🎩', text: 'Tegn en flott hatt!', paths: ['M-78,0 L78,0 L78,-14 L-78,-14 Z', 'M-48,-14 L-48,-98 L48,-98 L48,-14', 'M-48,-34 L48,-34'] },
    sloyfe: { name: 'Sløyfe', emoji: '🎀', text: 'Tegn en sløyfe!', paths: ['M-12,-24 L-62,-56 L-62,8 Z', 'M12,-24 L62,-56 L62,8 Z', circle(0, -24, 13)] },
    blomst: { name: 'Blomst', emoji: '🌸', text: 'Tegn en blomst på toppen!', paths: [circle(0, -40, 13)].concat(petals(0, -40, 13, 15, 11, 6)) },
  };

  // ---------- Bakgrunner (legges til som ekstra steg) ----------
  const cloud = (x, y) => `M${x - 75},${y + 25} Q${x - 85},${y - 10} ${x - 45},${y - 15} Q${x - 30},${y - 45} ${x + 5},${y - 30} Q${x + 35},${y - 50} ${x + 55},${y - 15} Q${x + 90},${y - 10} ${x + 80},${y + 25} Z`;
  const star = (x, y, r) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
      d += (i ? 'L' : 'M') + r2(x + Math.cos(a) * rr) + ',' + r2(y + Math.sin(a) * rr) + ' ';
    }
    return d + 'Z';
  };
  function r2(n) { return Math.round(n * 10) / 10; }
  const BG = {
    hage: { name: 'Hage', emoji: '🌳', steps: [
      { text: 'Tegn gress nederst.', paths: ['M0,586 L800,586', 'M40,586 L50,560 L60,586 L70,562 L80,586', 'M700,586 L710,560 L720,586 L730,562 L740,586'] },
      { text: 'Tegn en sol i hjørnet.', paths: [circle(70, 70, 36), sunRays(70, 70, 48, 68, 10)] },
      { text: 'Tegn en sky.', paths: [cloud(700, 70)] },
    ] },
    natt: { name: 'Natt', emoji: '🌙', steps: [
      { text: 'Tegn en måne.', paths: ['M690,30 A50,50 0 1 0 735,110 A40,40 0 1 1 690,30 Z'] },
      { text: 'Tegn stjerner på himmelen.', paths: [star(70, 70, 22), star(150, 40, 12), star(60, 180, 12), star(740, 220, 14), star(590, 50, 10)] },
    ] },
    sjo: { name: 'Sjø', emoji: '🌊', steps: [
      { text: 'Tegn bølger nederst.', paths: ['M0,575 Q50,555 100,575 T200,575 T300,575 T400,575 T500,575 T600,575 T700,575 T800,575'] },
      { text: 'Tegn bobler.', paths: [circle(60, 90, 18), circle(95, 45, 11), circle(730, 110, 16), circle(755, 60, 10), circle(700, 40, 7)] },
    ] },
    sno: { name: 'Snø', emoji: '❄️', steps: [
      { text: 'Tegn snø på bakken.', paths: ['M0,585 Q200,560 400,585 T800,585'] },
      { text: 'Tegn snøfnugg.', paths: ['M50,60 L90,100 M90,60 L50,100 M70,52 L70,108', 'M710,50 L750,90 M750,50 L710,90 M730,42 L730,98', 'M680,200 L705,225 M705,200 L680,225 M692,195 L692,230', 'M100,230 L125,255 M125,230 L100,255 M112,225 L112,260'] },
    ] },
  };

  window.FK_H = { circle, ellipse, rect, dot, petals, sunRays, star };
  window.FK_PAGES = ALL;
  window.FK_THEMES = THEMES;
  window.FK_PYNT = PYNT;
  window.FK_BG = BG;
})();
