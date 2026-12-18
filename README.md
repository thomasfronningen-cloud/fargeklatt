# Fargeklatt

En enkel tegne- og fargeleggingsapp for barn, laget for iPad.

**Åpne appen:** https://thomasfronningen-cloud.github.io/fargeklatt/

## Legg den på hjemskjermen (iPad)

1. Åpne lenken over i **Safari** på iPaden.
2. Trykk på **Del-knappen** (firkant med pil opp) øverst.
3. Velg **Legg til på Hjem-skjerm** og trykk **Legg til**.
4. Åpne Fargeklatt fra hjemskjermen. Første gang må iPaden være på nett, etter det virker appen uten nett.

Tegningene lagres på iPaden, inne i hjemskjerm-appen. Ikke slett appen fra hjemskjermen hvis du vil beholde tegningene. Bruk 📤-knappen for å lagre en tegning i Bilder.

## Hva den kan

- **Tegn fritt**: blyant, pensel, regnbue, spray, malingsspann og viskelær.
- **Fargelegg**: trykk med malingsspannet for å fylle et felt.
- **Tegn steg for steg**: blå hjelpestreker viser hva som skal tegnes i hvert steg.
- **Tegn på papir**: se en animasjon av hvert steg på iPaden og tegn det selv på papir. Med tips i hvert steg og rutenett (▦) som hjelp til proporsjoner.
- **Lag fra et bilde**: ta eller velg et foto, så blir det en tegneguide i steg (store former først, detaljer til slutt). Velg Enkel, Middels eller Detaljert. Bildet kan brukes i alle modusene.
- **8 motiver i tre nivåer**: katt, fisk, hus, blomst, sommerfugl, ugle, rakett og enhjørning, hver for 3–5 år, 6–9 år, 10–16 år og Proff. Proff-tegningene (i `pages-pro.js`) starter med lette hjelpelinjer som viskes ut til slutt, og har skravering for skygge. Alderen velges øverst i bildevelgeren.
- **Tilpass bildet** før start: speilvend, størrelse, bakgrunn (hage, natt, sjø, snø) og pynt (krone, hatt, sløyfe, blomst).
- **Mine tegninger**: lagres automatisk og kan åpnes igjen.

## Endre eller legge til bilder

Alle bildene ligger i `pages.js`. Hvert bilde består av steg, og hvert steg har en tekst og noen streker. Tabellen `META` nederst sier hvilket tema og nivå hvert bilde hører til.
Fargeleggingsarket er alle stegene samlet.

Når du endrer filer, øk tallet i `VERSION` øverst i `sw.js`, så henter iPaden den nye versjonen.
