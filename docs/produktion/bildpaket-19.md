# Lucka 19 – bildpaket för ChatGPT (Cuphead-inspirerad stil)

Bildresearch 2026-12-16: inget befintligt material (Wikimedia, Openclipart, OpenGameArt, Pixabay, Freepik m.fl.) hade en sammanhängande rubber hose-stil i tillräcklig upplösning. Allt nedan genereras därför. Luckan visar tydligt märkta platshållare tills filerna finns.

## Så gör du
1. Starta **en ny ChatGPT-konversation** och klistra in **Stilbibeln** (avsnitt A) först. Låt samma konversation göra alla bilder, så blir figurerna konsekventa.
2. Generera **B1 (figurark)** först. Är du nöjd med figurerna: skriv "Use exactly these three characters from now on" och fortsätt med resten i ordning.
3. Spara varje bild med **exakt filnamn** enligt tabellen i mappen `C:\Codex\Luckan\Adventskalendern\data\lucka19\nya\`.
4. Säg till, så kör jag `python data/lucka19/media.py --nya`: arken klipps i delar automatiskt (rutnät eller genomskinlighet), allt importeras med samma media-id och luckan byggs om. Inget annat behöver ändras. Enskilda bilder kan också bytas i admin.

Ark med transparent bakgrund: be om "transparent background PNG". Blir bakgrunden ändå enfärgad: be om "pure flat #00FF00 green background" så friläser skriptet.

## A. Stilbibel (klistra in först)
```
We are making illustrations for a short, humorous Christmas story: "Santa's Workshop".
STYLE (apply to every image): 1930s American rubber hose animation, in the spirit of early-1930s Fleischer and Van Beuren cartoons (original characters only, no existing characters, no logos, no text unless asked).
- Thick, slightly wobbly hand-inked black outlines, ink line weight varies.
- Pie-cut eyes, white gloves, rubbery noodle arms and legs, exaggerated squash-and-stretch poses.
- Hand-painted watercolor and gouache backgrounds with visible paper texture.
- Warm, slightly aged palette: cream, brick red, deep teal, mustard yellow, warm brown, soft gold lamplight; muted, never neon.
- Subtle vintage film grain and gentle vignette on full scenes (NOT on cutout sheets).
- Cozy Christmas details: garlands, candles, warm lamps, snow outside windows.
- Machines are alive and have personality: brass, riveted iron, cogs, steam pipes, pressure gauges.
CHARACTERS (keep identical in every image):
1. TOMTEN (Santa): big round man, rosy cheeks, huge fluffy white beard, small round gold spectacles, red wool coat with white fur trim and a wide brown belt, red pointed cap with white bobble, calm half-closed kind eyes, dry little smile. Warm and unhurried.
2. NISSE (workshop foreman): short thin elf, middle-aged, neat grey pointed beard, long pointed green cap, tidy dark green waistcoat with gold buttons, rolled-up white sleeves, pencil behind one ear, always holds a wooden clipboard. Raised eyebrow, perfectionist, a bit stern but loving.
3. KNUT (inventor elf): young, short and round, wild orange hair sticking out under a crooked red pointed cap, big brass goggles pushed up on his forehead, oil-stained mustard overalls, a large wrench in his tool belt, huge overconfident grin, freckles.
Proportions: elves reach Tomten's belt. All three wear white rubber-hose gloves.
```

## B. Bilder (i denna ordning)

| # | Filnamn | Format | Används i |
|---|---|---|---|
| B1 | `figurark.png` | 1536×1024, transparent | referens + porträtt |
| B2 | `portratt.png` | 1536×1024, transparent, 3 kolumner | Tomten, Nisse, Knut (dialogporträtt) |
| B3 | `helfigurer.png` | 1536×1024, transparent, 3×2 rutnät | figurer på scenen |
| B4 | `foremal.png` | 1024×1024, transparent, 3×3 rutnät | de nio föremålen |
| B5 | `ladorpaket.png` | 1536×1024, transparent, 3×2 rutnät | tre lådor + tre paket |
| B6 | `panelknappar.png` | 1024×1024, transparent, 2×2 rutnät | kontrollpanelens fyra knappar |
| B7 | `band.png` | 1536×1024, transparent | transportbandets remsa + rulle |
| B8 | `utsida.png` | 1536×1024 | steg 1 |
| B9 | `golvet.png` | 1536×1024 | steg 1 |
| B10 | `maskinen.png` | 1536×1024 | steg 2 |
| B11 | `bandet.png` | 1536×1024 | steg 3 |
| B12 | `panel.png` | 1536×1024 | steg 4 |
| B13 | `kontor.png` | 1536×1024 | steg 5–6 |
| B14 | `efterat.png` | 1536×1024 | steg 7–8 |
| B15 | `kortet.png` | 1536×1024 | julkortet |

### B1 figurark.png
```
Character model sheet, transparent background PNG, no text: TOMTEN, NISSE and KNUT standing side by side, full body, front three-quarter view, neutral friendly poses, exactly as described in the style bible. Even lighting, no background, no shadows on the ground except a tiny contact shadow.
```

### B2 portratt.png
```
Transparent background PNG, three separate head-and-shoulders portraits in a row with wide empty space between them (three equal columns), each centered in its column with at least 15% margin on all sides, no text, no frames:
1) TOMTEN, calm kind smile, looking slightly to the left.
2) NISSE, one eyebrow raised, pencil behind the ear, clipboard edge visible, looking slightly to the right.
3) KNUT, huge proud grin, goggles on forehead, looking slightly to the right.
```

### B3 helfigurer.png
```
Transparent background PNG, a 3x2 grid of six separate full-body character poses with generous empty space between them, each centered in its cell, no text:
Top row: 1) KNUT pulling a big lever with both hands, leaning back, tongue out in concentration (draw the lever too). 2) KNUT proudly standing with hands on hips, one foot on a big red mushroom-shaped emergency stop button. 3) KNUT hunched over, happily tightening a bolt with a large wrench.
Bottom row: 4) NISSE holding his clipboard, looking at something off-screen with a deadpan face. 5) NISSE calmly holding Knut's large wrench, walking away, eyes closed, satisfied. 6) TOMTEN sitting with a steaming bowl of rice porridge and a spoon, content.
```

### B4 foremal.png
```
Transparent background PNG, a 3x3 grid of nine separate cartoon objects, each centered in its cell with generous empty space, each with its own small rubber-hose personality (tiny pie-cut eyes are fine for toys, not required), thick black outlines, no text:
Row 1: a fluffy brown teddy bear; a red and teal wind-up toy train engine; a striped spinning top.
Row 2: a shiny brass trumpet; a red and cream marching drum with drumsticks; a red accordion.
Row 3: a pair of red woolly long johns (one-piece, with a button flap); a pair of cozy brown checked slippers; Santa's red pointed cap with white fur and bobble.
```

### B5 ladorpaket.png
```
Transparent background PNG, a 3x2 grid with six separate objects, each centered in its cell with generous space, no text and no letters anywhere:
Top row: three sturdy open wooden crates with brass corners, seen slightly from above, each with a blank brass label plate: 1) crate with a few wood shavings, 2) crate lined with red velvet, 3) crate lined with a red-and-white checked blanket.
Bottom row: 4) a neatly wrapped Christmas present, red paper with a gold ribbon and a big bow. 5) a beautiful small present wrapped in cream paper with a deep red ribbon and a sprig of holly, with a large blank luggage-style paper tag tied to it, tag facing the viewer. 6) the same present as 5, close-up, tag readable and handwritten in neat old-fashioned ink: "Till Frida" on the first line and "Från Tomten" on the second line (Swedish, exactly these words), letters fully inside the tag with wide margins.
```

### B6 panelknappar.png
```
Transparent background PNG, a 2x2 grid of four separate round brass-and-enamel control panel buttons from an old Christmas workshop machine, each a circular badge about 80% of its cell, with an engraved pictogram and no text:
1) a small golden sleigh bell, 2) a brass steam whistle with a puff of steam, 3) a wooden mallet/hammer, 4) a coiled metal spring.
Each button has a different enamel color ring: red, teal, mustard, cream. Thick black outlines, slight glossy highlight.
```

### B7 band.png
```
Transparent background PNG, two separate objects with wide space between them, no text:
TOP HALF: a long horizontal conveyor belt segment seen straight from the side, dark brown leather/rubber belt with evenly spaced riveted slats, running between thin iron side rails, perfectly seamless and tileable left-to-right, filling the full width.
BOTTOM HALF, centered: a single round metal conveyor roller seen end-on (a circle), iron with four bolt heads and radial spokes so rotation is visible, thick black outline.
```

### B8 utsida.png (steg 1)
```
Full scene, 3:2: Santa's workshop seen from outside on a snowy winter evening. A crooked, cozy wooden workshop building with steam pipes and a brass chimney puffing little clouds, warm golden light in all the windows, a big round clock above the door, garlands and a wreath, snowdrifts, a starry deep-teal sky, pine trees. No characters. Leave the upper third relatively calm (sky) and keep important details away from the edges.
```

### B9 golvet.png (steg 1)
```
Full scene, 3:2: the busy production floor inside Santa's workshop. Long workbenches, cheerful anthropomorphic machines with cogs and gauges, toy parts, wrapping paper rolls, hanging lamps, a big window with falling snow. TOMTEN stands calmly on the right, NISSE with his clipboard in the middle, KNUT bouncing excitedly on the left. Warm evening light.
```

### B10 maskinen.png (steg 2)
```
Full scene, 3:2: Knut's "improved" automatic packing machine: a towering, ridiculous contraption of brass pipes, cogs, bellows, a funnel, robotic wrapping arms and a conveyor belt coming out of it; the machine has a cheeky face made of gauges and a grille mouth. A big lever on the left side. Workshop background in watercolor. No characters (they are added separately). Leave the lower fifth of the image fairly clear.
```

### B11 bandet.png (steg 3)
```
Full scene, 3:2: a calm close view of the workshop's packing area: brick wall, shelves with tools and ribbon spools, warm lamps, a window with snow. The lower half is a plain wooden floor and wall area left mostly empty (a conveyor belt and crates will be placed there). No characters, no conveyor.
```

### B12 panel.png (steg 4)
```
Full scene, 3:2: the machine's old-fashioned mechanical control panel up close: riveted brass panel with pressure gauges, glass tubes, small blinking bulbs (currently dark), copper pipes and a big round dial; the machine looks asleep (closed gauge-eyes, little "Z" puffs of steam). The center area of the panel is a plain empty brass plate where four big buttons will be placed. No text.
```

### B13 kontor.png (steg 5–6)
```
Full scene, 3:2: Tomten's cozy office: a crackling fireplace, a big leather armchair, a desk piled with wish lists, a globe, a vintage film projector on a little table pointing at a pull-down screen, bookshelves, a steaming cup of cocoa, snow outside the window. No characters. Warm golden light.
```

### B14 efterat.png (steg 7–8)
```
Full scene, 3:2: the workshop after the shift. Machines resting with closed gauge-eyes, most lamps off except a warm glow from a stove, snow falling outside a big window, a single conveyor belt in the foreground. TOMTEN sits on a stool on the right with his bowl of porridge; NISSE stretches; KNUT yawns. Calm, nostalgic, quiet.
```

### B15 kortet.png (julkortet)
```
Christmas card illustration, 3:2: the elves of the workshop (NISSE, KNUT and four other small elves) sitting together drinking steaming mugs of hot chocolate, the machines resting with closed eyes, a decorated tree, snow falling outside the window, TOMTEN smiling in the doorway. Cozy, warm, vintage Christmas card feeling, decorative vignette border. No text.
```

## Filnamn → media-id
Alla id nedan har suffixet **V3** i luckan (t.ex. `To19TomtenV3`, `To19BandV3`), så att lucka 25 och 31 behåller sina äldre To19-bilder.

figurark: referens (importeras inte). portratt 1–3 → `To19Tomten`, `To19Nisse`, `To19Knut`. helfigurer 1–6 → `To19FigKnutSpak`, `To19FigKnutNodstopp`, `To19FigKnutSkiftnyckel`, `To19FigNisse`, `To19FigNisseSkiftnyckel`, `To19FigTomteGrot`. foremal 1–9 → `To19Nalle`, `To19Tag`, `To19Snurra`, `To19Trumpet`, `To19Trumma`, `To19Dragspel`, `To19Kalsonger`, `To19Tofflor`, `To19Luva`. ladorpaket 1–6 → `To19LadaLeksak`, `To19LadaMusik`, `To19LadaTomte`, `To19PaketRatt`, `To19PaketFrida`, `To19Etikett`. panelknappar 1–4 → `To19KnappBjallra`, `To19KnappVissla`, `To19KnappHammare`, `To19KnappFjader`. band → `To19Band`, `To19Rulle`. Scener → `To19Utsida`, `To19Golvet`, `To19Maskinen`, `To19Bandet`, `To19Panel`, `To19Kontor`, `To19Efterat`, `To19Kortet`.
