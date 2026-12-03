# Adventskalendern – instruktioner

Allmänna utvecklingsregler (portar, godkännanden, versioner, databas, TEST/PROD): `docs/DEVELOPMENT-RULES.md`.
Arkitektur och stegtyper: `docs/ARCHITECTURE.md`. Media och upphov: `docs/IMAGE-CREDITS.md`, `docs/SOUND-CREDITS.md`.

## Design- och formateringsregler för luckor (OBLIGATORISKA)

Gäller samtliga nuvarande och framtida luckor, alla teman och alla stegtyper. En lucka är inte klar förrän reglerna är uppfyllda. Användaren ska aldrig behöva upprepa dem.

### Layout
1. **Mobil först.** Mottagaren (Frida) använder främst mobilen. Utgå från cirka 375 × 700 px och förbättra sedan för desktop.
2. **Respektera tillgänglig höjd och bredd.** Kompakt höjd med `dvh`; filmer och illustrationer krymper efter höjden; stegnavigeringen ligger fast längst ner. Kompakt men luftig: inget får kännas ihoptryckt.
3. **Invändig marginal.** Minst **32 px** på desktop (från 768 px bredd) och minst **20 px** på mobil. Varken text eller illustrationer får ligga nära kanter, inte heller text inne i illustrationer (adresser på kuvert, skyltar, etiketter i SVG), som ska ha minst cirka 10–15 % luft på varje sida och krympa eller radbrytas i stället för att nå kanten.
4. **Begränsad textbredd.** Cirka 60 tecken för brödtext och 28 för rubriker.
5. **Tydlig visuell hierarki och jämn rytm.** Samma avståndssteg (`--step-gap`) mellan rubrik, brödtext, illustrationer och knappar.
6. **Sidräknaren** (stegnavigeringen) har ordentligt avstånd till knappar och innehåll.
7. **Läsbarhet.** Brödtext minst 1rem med radavstånd cirka 1.45 och god kontrast mot bakgrunden, även på pergament och foton.

### Tema
8. **Tematisk typografi, grafik, musik och ljudeffekter.** Använd temats egna typsnitt (Hogwarts: Cinzel Decorative för rubriker, IM FELL English för brödtext, Pinyon Script för handskrift) och undvik generiska standardtypsnitt och emojis när det finns tematiska alternativ. Använd originalet som referens för färger, typsnitt, miljöer, ljud och magiska effekter.
9. **Ljud.** Musiken anpassas efter scenen (inte samma låt genom hela luckan) och tonas in och ut. Ljudeffekter får inte överrösta varandra eller filmklipp och ska följa den globala ljudknappen.

### Animationer
10. **Påkostade och tydliga**, inte små eller generiska. Huvudobjekten ska vara stora och i fokus. Gör hellre en separat introduktionssekvens (som Uggleposten) än att krympa animationen för att få plats med annat innehåll.
11. **Tidigare godkända animationer får inte försämras** när layouten ändras. Kontrollera dem efter varje layoutändring.
12. Respektera `prefers-reduced-motion`.

### Credits och media
13. **Credits ligger i informationsrutan** (i-knappen, `credits/Credits.tsx`), aldrig under innehållet, och obligatorisk attribution behålls.
14. **Upphovsrättsskyddat material** dokumenteras i `docs/IMAGE-CREDITS.md` och `docs/SOUND-CREDITS.md` med källa, upphovsperson och licens. Oklara rättigheter flaggas och markeras som att de ska granskas eller ersättas före en offentlig eller kommersiell lansering. Media ska kunna bytas i admin. DRM eller andra åtkomstskydd kringgås aldrig.

### Så genomförs reglerna
- Reglerna ligger i **gemensam CSS**: `web/src/styles/step-layout.css`, som laddas sist av luckornas stilar i `web/src/main.tsx`. Variablerna `--step-pad`, `--step-measure` och `--step-gap` styr marginal, textbredd och rytm.
- Gör **inga** individuella CSS-speciallösningar som kringgår reglerna. Behövs en ändring görs den i `step-layout.css`, så att den gäller alla luckor.
- En komponent med egen intern layout (t.ex. ett kort med `gap`) får nollställa marginaler på sina egna element, men aldrig rutans invändiga marginal eller textbredden.
- Kontrollera varje ny eller ändrad sida mot reglerna på mobil (cirka 375 px) och desktop innan den lämnas över.

## Arbetssätt

- Arbeta lokalt. Inga commits, push eller publicering utan användarens godkännande i chatten.
- Kör inte tester, typecheck eller webbläsarkontroller när användaren har sagt att hen testar själv.
- Rör inte andra branches eller worktrees (t.ex. Däriflane) utan att användaren ber om det.
