// Fargeklatt – proff-nivå.
// Tegnes som ekte tegnere gjør: lette hjelpelinjer først, så omriss, detaljer og skygge.
// L() = hjelpelinje (viskes ut i siste steg), T() = tynn detaljstrek, H() = skravering.
(function () {
  'use strict';
  const { circle, ellipse, rect, dot, petals, star } = window.FK_H;
  const L = (d) => ({ d, light: true });
  const T = (d) => ({ d, w: 0.6 });
  const H = (d) => ({ d, w: 0.4 });
  const r = (n) => Math.round(n * 10) / 10;
  // Skravering: n parallelle streker som starter langs linja (x1,y1)-(x2,y2), hver med retning (dx,dy)
  const hatch = (x1, y1, x2, y2, n, dx, dy) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0 : i / (n - 1);
      const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
      d += `M${r(x)},${r(y)} L${r(x + dx)},${r(y + dy)} `;
    }
    return H(d.trim());
  };
  const ERASE = { text: 'Visk forsiktig ut hjelpelinjene. Ferdig, for en flott tegning!', paths: [], erase: true };

  const PRO = [
    // ---------------- KATT ----------------
    {
      id: 'katt-4', name: 'Katt', theme: 'katt', level: 4, anchor: { x: 400, y: 92, s: 0.6 },
      steps: [
        { text: 'Tegn lette hjelpelinjer: en sirkel til hodet, en oval til kroppen og en midtlinje.', paths: [L(circle(400, 165, 72)), L(ellipse(400, 360, 92, 125)), L('M400,70 L400,560'), L(ellipse(292, 478, 58, 72)), L(ellipse(508, 478, 58, 72)), L('M190,552 L640,552')] },
        { text: 'Tegn omrisset av hodet, med pels på kinnene.', paths: ['M338,150 C336,110 366,92 400,92 C434,92 464,110 462,150 C470,170 478,182 468,190 C474,200 462,212 452,214 C440,232 420,240 400,240 C380,240 360,232 348,214 C338,212 326,200 332,190 C322,182 330,170 338,150 Z'] },
        { text: 'Tegn spisse ører, og pelsen inni dem.', paths: ['M346,124 C340,95 338,70 343,48 C362,60 378,78 386,95', 'M454,124 C460,95 462,70 457,48 C438,60 422,78 414,95', T('M350,112 C349,95 350,80 352,68 M358,106 C360,94 364,86 368,80'), T('M450,112 C451,95 450,80 448,68 M442,106 C440,94 436,86 432,80')] },
        { text: 'Tegn mandeløyne med smale pupiller og øyelokk.', paths: ['M359,160 C367,147 384,145 393,157 C385,169 367,171 359,160 Z', 'M407,157 C416,145 433,147 441,160 C433,171 415,169 407,157 Z', { d: ellipse(377, 158, 10, 3.5, 90), fill: true }, { d: ellipse(423, 158, 10, 3.5, 90), fill: true }, T('M355,154 C364,140 386,138 397,151'), T('M403,151 C414,138 436,140 445,154')] },
        { text: 'Tegn nesen, munnen og værhårene.', paths: [{ d: 'M391,181 L409,181 C407,189 403,193 400,194 C397,193 393,189 391,181 Z', fill: true }, 'M400,194 L400,202 C394,210 384,210 377,204 M400,202 C406,210 416,210 423,204', T('M374,196 C350,190 320,188 288,192 M374,203 C350,201 322,205 294,214 M426,196 C450,190 480,188 512,192 M426,203 C450,201 478,205 506,214')] },
        { text: 'Tegn halsen, brystet og forbeina ned til potene.', paths: ['M352,226 C322,262 312,312 318,360 C322,400 330,440 336,520 C336,540 342,552 360,552 L386,552 C396,552 399,541 396,528 C392,480 390,420 393,360', 'M448,226 C478,262 488,312 482,360 C478,400 470,440 464,520 C464,540 458,552 440,552 L414,552 C404,552 401,541 404,528 C408,480 410,420 407,360'] },
        { text: 'Tegn bakbeina på hver side.', paths: ['M319,378 C262,390 232,448 240,508 C244,538 270,552 300,552 L336,552', 'M481,378 C538,390 568,448 560,508 C556,538 530,552 500,552 L464,552'] },
        { text: 'Tegn halen som ligger rundt potene.', paths: ['M548,532 C602,522 642,490 642,440 C642,410 622,394 606,400 C619,410 627,426 623,446 C616,482 582,507 545,514'] },
        { text: 'Tegn tær og pels på brystet.', paths: [T('M352,552 C353,544 357,541 362,543 M372,552 C372,544 377,541 382,545'), T('M418,545 C423,541 428,544 428,552 M438,543 C443,541 447,544 448,552'), T('M370,252 C378,264 374,274 382,283 M400,254 C404,268 398,278 404,290 M430,252 C422,264 426,274 418,283'), T('M330,250 C336,256 336,262 332,268 M470,250 C464,256 464,262 468,268')] },
        { text: 'Skraver skygger under hodet, på bakbeina og på bakken.', paths: [hatch(368, 244, 432, 244, 8, 6, 12), hatch(250, 500, 292, 545, 7, 18, -14), hatch(508, 545, 550, 500, 7, 18, 14), hatch(220, 560, 600, 560, 24, 14, 10)] },
        ERASE,
      ],
    },

    // ---------------- FISK ----------------
    {
      id: 'fisk-4', name: 'Gullfisk', theme: 'fisk', level: 4, scene: true,
      steps: [
        { text: 'Tegn lette hjelpelinjer: en oval til kroppen, en midtlinje og en trekant til halen.', paths: [L(ellipse(360, 295, 190, 95)), L('M160,295 L760,295'), L('M540,295 L740,180 L740,420 Z')] },
        { text: 'Tegn omrisset av kroppen, spiss foran og rund bak.', paths: ['M170,300 C200,230 290,195 380,200 C460,205 520,240 545,290 C520,345 460,380 380,385 C290,388 200,360 170,300 Z'] },
        { text: 'Tegn den store, bølgete halen.', paths: ['M540,278 C600,200 690,160 742,190 C705,228 690,262 702,298 C690,338 702,378 742,420 C682,440 600,392 540,318'] },
        { text: 'Tegn ryggfinnen og bukfinnen.', paths: ['M298,205 C330,130 422,108 492,150 C470,168 460,190 452,212', 'M330,381 C330,432 370,470 412,470 C400,440 400,410 410,383'] },
        { text: 'Tegn gjellelokket, øyet og munnen.', paths: ['M252,228 C278,268 278,332 252,372', circle(215, 284, 18), { d: circle(217, 285, 9), fill: true }, 'M172,300 C178,310 186,312 194,307'] },
        { text: 'Tegn sidefinnen.', paths: ['M298,312 C330,300 362,320 372,352 C340,352 310,342 298,312 Z'] },
        { text: 'Tegn striper i finnene og halen.', paths: [T('M560,285 C620,230 680,200 730,192 M560,295 C630,270 690,260 700,295 M560,308 C630,320 690,330 702,300 M556,318 C620,370 680,405 730,416'), T('M330,195 C360,150 410,130 470,148 M360,200 C390,165 420,150 460,160 M392,203 C410,180 430,170 455,180'), T('M350,390 C350,425 375,452 400,462 M372,388 C374,418 388,440 404,450')] },
        { text: 'Tegn skjell, rad for rad.', paths: [T('M285,235 Q298,250 311,235 Q324,250 337,235 Q350,250 363,235 Q376,250 389,235 Q402,250 415,235 Q428,250 441,235 Q454,250 467,235'), T('M298,268 Q311,283 324,268 Q337,283 350,268 Q363,283 376,268 Q389,283 402,268 Q415,283 428,268 Q441,283 454,268 Q467,283 480,268 Q493,283 506,268'), T('M380,300 Q393,315 406,300 Q419,315 432,300 Q445,315 458,300 Q471,315 484,300 Q497,315 510,300'), T('M290,335 Q303,350 316,335 Q329,350 342,335 Q355,350 368,335 Q381,350 394,335 Q407,350 420,335 Q433,350 446,335 Q459,350 472,335')] },
        { text: 'Skraver skygge på magen og bobler i vannet.', paths: [hatch(250, 372, 470, 372, 16, -8, -16), circle(130, 200, 14), circle(105, 150, 9), circle(125, 110, 6), circle(690, 90, 12), circle(710, 55, 7)] },
        { text: 'Tegn tang og steiner på bunnen.', paths: ['M70,590 C90,520 50,470 80,400 C100,360 85,330 95,300', 'M110,590 C125,540 105,500 125,460', 'M560,590 C560,565 590,555 615,560 C640,550 670,565 668,590', 'M650,590 C655,572 680,566 700,575 C720,570 735,580 735,590', 'M0,590 L800,590', hatch(570, 588, 660, 588, 8, 6, -10)] },
        ERASE,
      ],
    },

    // ---------------- HUS ----------------
    {
      id: 'hus-4', name: 'Hytte', theme: 'hus', level: 4, scene: true,
      steps: [
        { text: 'Tegn hjelpelinjer: en horisontlinje og linjer som møtes langt ute til høyre og venstre. Det kalles perspektiv.', paths: [L('M0,330 L800,330'), L('M420,300 L800,328 M420,545 L800,333'), L('M420,300 L0,326 M420,545 L0,336'), L('M420,280 L420,560')] },
        { text: 'Tegn det nærmeste hjørnet av huset, en loddrett strek.', paths: ['M420,300 L420,545'] },
        { text: 'Tegn veggen til venstre (med gavl) og veggen til høyre.', paths: ['M420,300 L180,318 L180,507 L420,545', 'M420,300 L640,316 L640,503 L420,545'] },
        { text: 'Tegn taket: en spiss gavl foran og taket som går bakover.', paths: ['M168,322 L300,168 L432,298', 'M300,168 L540,178 L652,318', 'M432,298 L652,318'] },
        { text: 'Tegn pipa på taket.', paths: ['M480,215 L480,150 L512,150 L512,220', 'M474,150 L518,150 L518,140 L474,140 Z'] },
        { text: 'Tegn døra og trappa på veggen til venstre.', paths: ['M270,512 L270,425 C270,405 310,402 310,425 L310,517', 'M258,517 L322,521 L322,532 L258,528 Z', T('M302,470 L306,470')] },
        { text: 'Tegn vinduer. De blir mindre jo lenger bak de er.', paths: ['M200,380 L245,377 L245,430 L200,433 Z', T('M222,378 L222,432 M200,405 L245,403'), 'M350,370 L398,367 L398,424 L350,428 Z', T('M374,368 L374,426 M350,397 L398,395'), 'M470,345 L525,350 L525,415 L470,412 Z', T('M497,347 L497,414 M470,380 L525,383'), 'M565,355 L610,359 L610,418 L565,416 Z', T('M587,357 L587,417 M565,387 L610,389'), circle(300, 255, 22)] },
        { text: 'Tegn plankene på veggene med tynne streker.', paths: [T('M180,350 L420,330 M180,395 L200,393 M245,390 L350,382 M398,378 L420,376 M180,460 L270,452 M310,449 L420,440 M180,485 L420,470'), T('M420,330 L640,345 M420,440 L640,455 M420,480 L640,488 M525,385 L565,388 M420,395 L470,398')] },
        { text: 'Skraver skygge på veggen til høyre og under taket.', paths: [hatch(430, 320, 630, 334, 14, 0, 18), hatch(430, 430, 630, 445, 14, -10, 40), hatch(180, 322, 420, 304, 16, 0, 10)] },
        { text: 'Tegn en sti, et tre og busker.', paths: ['M300,532 C300,560 260,580 200,600 M322,535 C330,565 320,585 300,600', 'M732,560 L732,440 M748,560 L748,440', 'M740,445 C690,448 682,400 706,382 C690,350 722,318 746,334 C770,312 800,345 786,370 C806,395 790,442 740,445 Z', 'M40,520 C30,490 60,470 80,485 C100,465 135,480 128,510 C140,520 130,535 110,535 L50,535 C35,535 30,525 40,520 Z', 'M0,560 L800,560'] },
        ERASE,
      ],
    },

    // ---------------- BLOMST ----------------
    {
      id: 'blomst-4', name: 'Rose', theme: 'blomst', level: 4, scene: true,
      steps: [
        { text: 'Tegn hjelpelinjer: en sirkel til rosen og en buet linje til stilken.', paths: [L(circle(400, 190, 75)), L('M400,265 C392,360 408,460 400,570'), L(ellipse(300, 380, 80, 30, -15)), L(ellipse(505, 450, 80, 30, 20))] },
        { text: 'Tegn knoppen i midten som en liten spiral.', paths: ['M402,150 C394,143 402,133 412,138 C422,145 415,160 400,159 C384,157 383,135 399,127 C420,118 440,134 436,156'] },
        { text: 'Tegn de innerste kronbladene som bretter seg rundt knoppen.', paths: ['M436,156 C432,180 406,190 386,182 C368,174 362,150 376,134 C384,124 396,118 408,116', 'M376,134 C368,124 372,110 384,106 C396,102 404,108 408,116', 'M408,116 C420,108 440,108 450,120 C458,130 456,146 436,156'] },
        { text: 'Tegn et kronblad på hver side, som en kopp rundt midten.', paths: ['M376,150 C346,150 330,178 338,206 C346,236 384,250 418,240', 'M450,128 C474,140 484,170 474,200 C466,224 444,238 418,240'] },
        { text: 'Tegn de store ytterste kronbladene med bøyde kanter.', paths: ['M338,206 C316,212 310,240 330,258 C352,278 404,282 440,272 C470,264 490,240 474,200', 'M338,206 C326,190 328,172 340,162 M474,200 C488,186 490,168 482,154', T('M330,258 C340,250 352,250 360,256 M440,272 C446,262 458,260 466,264')] },
        { text: 'Tegn begerbladene under blomsten og stilken.', paths: ['M372,270 L345,296 L388,276 M428,270 L458,293 L416,276', 'M396,278 C390,330 402,420 396,568', 'M406,278 C400,330 412,420 406,568'] },
        { text: 'Tegn torner på stilken.', paths: ['M397,330 L382,322 L398,338', 'M405,410 L420,400 L406,418', 'M398,490 L383,484 L399,500'] },
        { text: 'Tegn to blader med takkete kant.', paths: ['M398,370 C370,345 330,340 300,348 L312,356 L290,362 L304,370 L284,378 L300,384 L290,392 C330,402 370,395 398,382', 'M404,440 C430,420 470,418 500,428 L490,436 L512,440 L498,448 L518,456 L502,462 L512,470 C478,478 440,470 404,455'] },
        { text: 'Tegn årene i bladene.', paths: [T('M398,376 C360,370 330,372 296,372 M370,373 L345,358 M370,374 L350,388 M340,372 L320,360 M340,373 L322,385'), T('M404,448 C440,446 470,448 506,448 M430,447 L452,432 M430,448 L452,462 M460,448 L480,436 M460,449 L480,460')] },
        { text: 'Skraver skygger inni rosen og på undersiden av bladene.', paths: [hatch(390, 186, 420, 186, 5, 4, 10), hatch(345, 222, 400, 248, 8, 6, 14), hatch(452, 180, 462, 215, 5, 10, 0), hatch(300, 382, 390, 384, 9, 4, 10), hatch(420, 458, 500, 466, 8, 4, 8)] },
        ERASE,
      ],
    },

    // ---------------- SOMMERFUGL ----------------
    {
      id: 'sommerfugl-4', name: 'Svalestjert', theme: 'sommerfugl', level: 4, anchor: { x: 400, y: 150, s: 0.35 },
      steps: [
        { text: 'Tegn hjelpelinjer: en midtlinje og to skrå linjer for vingene. Vingene skal være like på begge sider.', paths: [L('M400,80 L400,520'), L('M400,250 L150,150 M400,250 L650,150'), L('M400,300 L260,460 M400,300 L540,460')] },
        { text: 'Tegn kroppen: hode, bryst og bakkropp med ringer.', paths: [circle(400, 168, 18), ellipse(400, 222, 36, 19, 90), ellipse(400, 345, 88, 13, 90), T('M389,290 L411,290 M388,315 L412,315 M388,340 L412,340 M389,365 L411,365 M391,390 L409,390')] },
        { text: 'Tegn følehornene med kølle i enden.', paths: ['M394,152 C378,110 356,86 334,74', 'M406,152 C422,110 444,86 466,74', ellipse(332, 72, 9, 5, 30), ellipse(468, 72, 9, 5, -30)] },
        { text: 'Tegn de store forvingene.', paths: ['M382,212 C320,130 200,90 140,110 C120,150 140,220 170,262 C220,285 320,282 385,258', 'M418,212 C480,130 600,90 660,110 C680,150 660,220 630,262 C580,285 480,282 415,258'] },
        { text: 'Tegn bakvingene med lange haler.', paths: ['M386,280 C320,280 240,320 225,380 C220,420 250,445 285,440 L300,520 L322,438 C350,420 378,390 389,350', 'M414,280 C480,280 560,320 575,380 C580,420 550,445 515,440 L500,520 L478,438 C450,420 422,390 411,350'] },
        { text: 'Tegn en kantlinje innenfor kanten på alle vingene.', paths: [T('M160,122 C150,160 162,215 186,248 C230,268 300,266 360,250'), T('M640,122 C650,160 638,215 614,248 C570,268 500,266 440,250'), T('M246,375 C246,405 262,422 290,422 C320,410 350,385 368,352'), T('M554,375 C554,405 538,422 510,422 C480,410 450,385 432,352')] },
        { text: 'Tegn årene i vingene, som greiner ut fra kroppen.', paths: [T('M383,225 L180,125 M384,235 L155,170 M385,245 L165,225 M386,252 L240,268 M300,190 L250,140'), T('M417,225 L620,125 M416,235 L645,170 M415,245 L635,225 M414,252 L560,268 M500,190 L550,140'), T('M388,300 L250,365 M389,320 L272,420 M390,340 L312,430'), T('M412,300 L550,365 M411,320 L528,420 M410,340 L488,430')] },
        { text: 'Tegn prikker i kantbåndet.', paths: [circle(152, 140, 7), circle(150, 180, 7), circle(158, 218, 7), circle(180, 250, 7), circle(648, 140, 7), circle(650, 180, 7), circle(642, 218, 7), circle(620, 250, 7), circle(236, 395, 7), circle(262, 430, 6), circle(564, 395, 7), circle(538, 430, 6), circle(312, 445, 6), circle(488, 445, 6)] },
        { text: 'Skraver skygge nær kroppen, der vingene møtes.', paths: [hatch(330, 215, 330, 255, 5, 40, 0), hatch(430, 215, 430, 255, 5, 40, 0), hatch(345, 295, 345, 340, 5, 30, 0), hatch(425, 295, 425, 340, 5, 30, 0)] },
        ERASE,
      ],
    },

    // ---------------- UGLE ----------------
    {
      id: 'ugle-4', name: 'Hubro', theme: 'ugle', level: 4, anchor: { x: 400, y: 98, s: 0.6 }, scene: true,
      steps: [
        { text: 'Tegn hjelpelinjer: en sirkel til hodet, en stor oval til kroppen og en midtlinje.', paths: [L(circle(400, 200, 105)), L(ellipse(400, 380, 150, 175)), L('M400,60 L400,560'), L('M290,200 L510,200')] },
        { text: 'Tegn omrisset av hodet og kroppen i ett, med fjærtuster på toppen.', paths: ['M312,135 C290,88 280,60 286,42 C312,62 338,86 352,108 C380,100 420,100 448,108 C462,86 488,62 514,42 C520,60 510,88 488,135 C520,180 545,250 548,330 C552,430 520,520 430,548 L370,548 C280,520 248,430 252,330 C255,250 280,180 312,135 Z'] },
        { text: 'Tegn ansiktsskiven, en stor hjerteform rundt øynene.', paths: ['M400,300 C350,320 290,300 282,240 C276,190 320,150 368,165 C382,170 392,178 400,190 C408,178 418,170 432,165 C480,150 524,190 518,240 C510,300 450,320 400,300 Z'] },
        { text: 'Tegn de store, runde øynene med pupiller.', paths: [circle(350, 225, 36), circle(450, 225, 36), { d: circle(354, 228, 19), fill: true }, { d: circle(446, 228, 19), fill: true }, T('M312,212 C325,190 350,184 372,192 M488,212 C475,190 450,184 428,192')] },
        { text: 'Tegn det krokete nebbet.', paths: ['M388,255 C390,245 410,245 412,255 C412,272 404,285 400,292 C396,285 388,272 388,255 Z'] },
        { text: 'Tegn de foldede vingene på hver side.', paths: ['M268,300 C230,360 230,450 262,520 C285,505 300,470 305,420', 'M532,300 C570,360 570,450 538,520 C515,505 500,470 495,420'] },
        { text: 'Tegn de lange svingfjærene nederst på vingene.', paths: [T('M248,450 C258,480 268,500 270,522 M262,430 C272,465 282,490 284,510 M278,420 C286,450 292,475 296,495'), T('M552,450 C542,480 532,500 530,522 M538,430 C528,465 518,490 516,510 M522,420 C514,450 508,475 504,495')] },
        { text: 'Tegn mønster på brystet: små v-er og buer.', paths: [T('M350,340 L360,350 L370,340 M390,335 L400,345 L410,335 M430,340 L440,350 L450,340'), T('M330,380 L340,390 L350,380 M370,375 L380,385 L390,375 M410,375 L420,385 L430,375 M450,380 L460,390 L470,380'), T('M340,420 L350,430 L360,420 M380,418 L390,428 L400,418 M420,420 L430,430 L440,420 M460,424 L468,432 L476,424'), T('M355,465 L365,475 L375,465 M395,463 L405,473 L415,463 M435,465 L445,475 L455,465'), T('M330,195 C320,215 322,240 334,258 M470,195 C480,215 478,240 466,258')] },
        { text: 'Tegn greina med bark og klørne som holder fast.', paths: ['M60,548 C200,540 600,540 760,552 L760,582 C600,572 200,572 60,580 Z', 'M360,548 C355,560 352,566 345,572 M378,548 L376,572 M394,548 C396,560 398,566 404,572', 'M406,548 C402,560 400,566 395,572 M422,548 L424,572 M440,548 C445,560 448,566 455,572', T('M120,560 L170,558 M220,566 L280,563 M520,566 L580,566 M640,560 L700,562')] },
        { text: 'Skraver skygge på sidene av kroppen og under greina.', paths: [hatch(268, 300, 262, 470, 12, 16, 8), hatch(532, 300, 538, 470, 12, -16, 8), hatch(80, 584, 740, 584, 30, 8, 12)] },
        ERASE,
      ],
    },

    // ---------------- RAKETT ----------------
    {
      id: 'rakett-4', name: 'Oppskyting', theme: 'rakett', level: 4, scene: true,
      steps: [
        { text: 'Tegn hjelpelinjer: en loddrett midtlinje og en lang rektangel til raketten.', paths: [L('M420,30 L420,560'), L(rect(375, 120, 90, 330)), L('M180,450 L660,450')] },
        { text: 'Tegn rakettkroppen i tre deler som blir smalere oppover.', paths: ['M372,450 L372,320 L468,320 L468,450', 'M380,320 L380,210 L460,210 L460,320', 'M390,210 L390,140 L450,140 L450,210'] },
        { text: 'Tegn spissen og redningstårnet på toppen.', paths: ['M390,140 C392,100 410,78 420,70 C430,78 448,100 450,140', 'M420,70 L420,36', T('M412,52 L428,52')] },
        { text: 'Tegn finnene og motorene nederst.', paths: ['M372,400 L332,460 L372,455', 'M468,400 L508,460 L468,455', 'M380,450 L372,475 L408,475 L402,450', 'M438,450 L432,475 L468,475 L460,450'] },
        { text: 'Tegn striper, vinduer og flagg på raketten.', paths: [T('M372,380 L468,380 M372,392 L468,392'), T('M380,265 L460,265'), T('M390,175 L450,175'), rect(405, 290, 30, 18), T('M420,290 L420,308 M405,299 L435,299'), circle(420, 238, 10)] },
        { text: 'Tegn oppskytingstårnet ved siden av, med rette streker.', paths: ['M560,450 L560,110 M610,450 L610,110', 'M560,110 L610,110'] },
        { text: 'Tegn kryss i tårnet. Det får det til å se sterkt ut.', paths: [T('M560,150 L610,110 M560,150 L610,190 M560,230 L610,190 M560,230 L610,270 M560,310 L610,270 M560,310 L610,350 M560,390 L610,350 M560,390 L610,430'), T('M560,150 L610,150 M560,190 L610,190 M560,230 L610,230 M560,270 L610,270 M560,310 L610,310 M560,350 L610,350 M560,390 L610,390 M560,430 L610,430')] },
        { text: 'Tegn armene fra tårnet til raketten.', paths: ['M560,200 L460,200 L460,212 L560,212', 'M560,330 L468,330 L468,342 L560,342'] },
        { text: 'Tegn flammer og store røykskyer nederst.', paths: ['M378,475 C380,520 395,540 390,575 C405,555 410,530 405,475', 'M435,475 C432,530 440,555 452,575 C450,540 465,520 462,475', 'M120,560 C90,520 130,480 175,495 C185,455 245,445 270,480 C300,460 345,470 350,505 C340,520 330,535 330,560 Z', 'M520,560 C510,530 520,505 545,500 C560,465 615,465 630,495 C665,480 710,500 700,535 C720,545 720,560 710,560 Z'] },
        { text: 'Skraver skygge på høyre side av raketten, og tegn stjerner.', paths: [hatch(448, 145, 448, 445, 30, 12, 0), { d: star(100, 90, 16) }, { d: star(200, 200, 9) }, { d: star(700, 80, 13) }, { d: star(720, 260, 8) }, dot(120, 300, 3), dot(300, 60, 3), dot(680, 360, 3)] },
        ERASE,
      ],
    },

    // ---------------- ENHJØRNING ----------------
    {
      id: 'enhjorning-4', name: 'Enhjørning', theme: 'enhjorning', level: 4, scene: true,
      steps: [
        { text: 'Tegn hjelpelinjer: en sirkel til hodet, en mindre til mulen og linjer til halsen.', paths: [L(circle(450, 240, 85)), L(circle(590, 330, 48)), L('M500,180 L630,300'), L('M385,280 L320,560 M470,320 L490,560')] },
        { text: 'Tegn omrisset av hodet og mulen.', paths: ['M395,250 C395,190 430,160 480,165 C520,170 560,220 600,270 C630,300 645,330 632,360 C620,382 590,388 562,378 C540,370 520,362 498,352'] },
        { text: 'Tegn halsen som buer seg ned.', paths: ['M395,250 C380,320 350,420 330,560', 'M498,352 C482,400 482,480 498,560'] },
        { text: 'Tegn kjeven og kinnet.', paths: [T('M498,352 C470,340 452,310 460,282 C470,255 505,260 520,290')] },
        { text: 'Tegn ørene og hornet med spiral.', paths: ['M430,170 C424,140 428,112 440,92 C454,115 460,140 458,165', 'M470,165 L520,40 L500,172', T('M473,152 L506,140 M480,128 L511,118 M489,104 L515,94 M497,80 L519,72'), T('M436,155 C437,135 440,120 444,108')] },
        { text: 'Tegn øyet med lange vipper, og neseboret.', paths: ['M488,222 C498,212 518,212 526,224 C516,232 498,234 488,222 Z', { d: circle(508, 223, 6), fill: true }, T('M490,218 L482,206 M500,213 L496,200 M512,211 L512,198 M523,215 L528,204'), 'M608,322 C620,316 626,332 614,338', T('M600,362 C590,368 578,368 568,362')] },
        { text: 'Tegn manen med lange, myke bølger.', paths: ['M440,96 C380,90 360,140 372,180 C330,200 330,250 350,280 C300,310 300,370 330,400 C285,440 290,500 320,530 C300,545 300,555 310,560', 'M395,250 C380,240 372,215 376,195'] },
        { text: 'Tegn hårstrå inni manen.', paths: [T('M420,110 C395,130 390,160 398,185'), T('M372,190 C352,215 352,245 365,268'), T('M350,290 C325,320 325,360 342,385'), T('M330,410 C305,440 305,480 322,505'), T('M400,130 C380,160 380,190 388,215')] },
        { text: 'Tegn en blomsterkrans i manen.', paths: [circle(410, 150, 14)].concat(petals(410, 150, 14, 13, 9, 6), [circle(372, 196, 12)], petals(372, 196, 12, 11, 8, 6), [circle(358, 250, 10)], petals(358, 250, 10, 10, 7, 5)) },
        { text: 'Skraver skygge under kjeven og på halsen, og tegn glitrende stjerner.', paths: [hatch(470, 360, 490, 440, 8, 20, 6), hatch(400, 300, 380, 400, 8, 20, 4), { d: star(160, 120, 18) }, { d: star(240, 300, 10) }, { d: star(680, 140, 14) }, { d: star(150, 460, 12) }, T('M690,420 L700,440 M680,430 L710,430')] },
        ERASE,
      ],
    },
  ];

  window.FK_PAGES.push(...PRO);
})();
