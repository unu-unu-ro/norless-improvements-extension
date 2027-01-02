# TODOs

Idei de luat în calcul, nu lucruri hotărâte.

## Ecranele Norless să revină fără clipit (`keepAlive` la `updateFrame`)

**Status:** de decis, dacă deranjează în practică. PR-ul #11 (2.12.0) nu depinde de asta.

**Când se vede:** cu ceva live în Norless, un verset din bible.com acoperă un ecran Norless; la ESC sau
când intră altceva live, ecranul revine și clipește o dată.

**De ce:** extensia bible.com șterge pagina din fereastră (`removeFrame`) când apare textul, deci la
revenire pagina se încarcă de la zero. De aici putem decide doar când o retrimitem.

**Pașii:**

- [ ] în `chrome-bible-utilities`: promptul de mai jos
- [ ] aici, după aceea: `keepAlive: true` în `getScreenMessages` (`views/norless-live/projection.js`), cu testul
      lui; de verificat că versiunile mai vechi ale extensiei bible.com ignoră câmpul

**Prompt pentru `chrome-bible-utilities`:**

```text
Adaugă în API-ul extern, la updateFrame, opțiunea keepAlive: true (implicit false).
Scop: o pagină live (ex. un ecran norless.com) acoperită de un verset să revină instant,
fără reîncărcare și fără clipit.

Cu keepAlive: true:
- când pagina e înlocuită de updateText (verset, ESC, Live Text, altă extensie), iframe-ul
  rămâne încărcat, doar ascuns; se văd normal textul și fundalul din bible.com
- un updateFrame cu același url o arată din nou, fără reîncărcare
- un updateFrame cu alt url o înlocuiește; url: "" o șterge de tot, și când e ascunsă
- cât e ascunsă, nu primește focus, click-uri sau taste

Fără keepAlive totul rămâne ca acum: pagina se șterge, ca un video să nu se mai audă.

Vezi showFrame, removeFrame și updateText din views/projector/tab.js și projectExternal din
views/background.js. Atenție: keepSame compară acum url-ul iframe-ului existent, deci trebuie
să și arate pagina când era ascunsă.

Actualizează getExternalHelp(), docs/external-api.md și release-notes.md (2.27.0). Adaugă
teste, inclusiv în test/integration/external-api.mjs: numărul de încărcări ale paginii nu
crește după verset + ESC + același url. Respectă AGENTS.md, rulează npm run format și
npm test. Fără commit până nu cer.
```
