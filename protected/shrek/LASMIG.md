# Shrek (lucka 11): skyddat material som användaren lägger in själv

Filmmusik och filmstillbilder är upphovsrättsskyddade och följer inte med projektet. Lägg in egna, lagligt anskaffade
kopior här (nås bara inloggad via `/api/protected/shrek/`; aldrig i `web/public`). Saknas en musikfil är det tyst;
ingen annan musik spelas i stället.

> **Uppdatering 2026-12-06:** lucka 11 använder inte längre någon Shrek-musik. Alla steg har fri musik (CC BY 4.0) som följer med projektet: `sugarplum-dark` (Ett träsk i snö, En röst i pepparkaksburken, bildgåtan med start 10 s in), `holiday-weasel` (Någon har julstämning, båda filmklippen, Listan som blev en röra, logikpusslet) och `frankincense` (Pynta granen, Något värmer i träsket, Träsket tänds med musiken på 50 %, God jul från träsket, julkortet). Inga filer behöver läggas in här för musiken. Avsnittet nedan gäller bara om Shrek-musiken väljs igen i admin.

## Musik (MP3, exakt dessa filnamn)

Sex av spåren finns på albumet *Shrek (Original Motion Picture Score)*, Harry Gregson-Williams och John Powell,
Varèse Sarabande 2001 (27 spår, 44:16). *Shrek the Halls* (2007, musik av Harry Gregson-Williams) har ingen utgiven
filmmusik, och sångerna i specialen är kända julsånger och poplåtar, inte Shrek-musik. Därför används Shrek-filmens musik.

Köp albumet som nedladdning utan kopieringsskydd (MP3/FLAC; konvertera FLAC till MP3) eller rippa en egen cd/vinyl:
- Varèse Sarabande (cd, vinyl och digitalt): https://varesesarabande.com/collections/shrek
- Qobuz (nedladdning): https://www.qobuz.com/se-sv/search?q=Shrek%20Original%20Motion%20Picture%20Score
- iTunes Store (nedladdning, AAC fungerar inte här: konvertera till MP3): sök "Shrek (Original Motion Picture Score)"
- Amazon Musik MP3 eller begagnad cd (Varèse Sarabande 302 066 308 2)

Se upp: *Shrek 2 (Original Motion Picture Score)* och *Shrek (Music from the Original Motion Picture)* (låtalbumet) är andra album.

| Fil | Spår på albumet | Längd | Steg i lucka 11 |
|---|---|---|---|
| fairytale.mp3 | 1. Fairytale | 1:26 | 1 Ett träsk i snö |
| donkey-meets-shrek.mp3 | 3. Donkey Meets Shrek | 2:37 | 2 Någon har julstämning, 3 filmklippet (pausas under klippet) |
| uninvited-guests.mp3 | 5. Uninvited Guests | 2:09 | används inte längre (se nedan) |
| starry-night.mp3 | 18. Starry Night | 0:58 | används inte längre (se nedan) |
| eating-alone.mp3 | 4. Eating Alone | 1:17 | 8 filmklippet |
| the-end.mp3 | 27. Transformation / The End | 3:26 | 12 God jul från träsket |
| christmas-wrapping.mp3 | "Christmas Wrapping", The Waitresses (se nedan) | – | 13 julkortet (festlig avslutning) |

**Fri musik på sju steg (användarens beslut 2026-12-06):** `holiday-weasel` (Kevin MacLeod) på 4 Listan som blev en röra och 5 logikpusslet, `sugarplum-dark` (Kevin MacLeod) på 6 En röst i pepparkaksburken och 7 bildgåtan, samt `frankincense` (Scott Buckley) på 9 Pynta granen, 10 Något värmer i träsket och 11 Träsket tänds. Alla tre är CC BY 4.0 och ligger i `web/public/julljud/` (se `docs/SOUND-CREDITS.md`). `uninvited-guests.mp3` och `starry-night.mp3` behövs därför inte längre.

**Christmas Wrapping** (The Waitresses, 1981, ursprungligen ZE Records) är julsången som spelas i *Shrek the Halls*.
Köp originalinspelningen med The Waitresses som nedladdning utan kopieringsskydd (MP3/FLAC; konvertera till MP3), t.ex.
Qobuz (https://www.qobuz.com/se-sv/search?q=Christmas%20Wrapping%20Waitresses), iTunes Store (AAC: konvertera till MP3)
eller Amazon Musik MP3. Välj The Waitresses originalversion (inte covern med The Donnas).

Spåren loopas. Samma spår fortsätter utan omstart mellan steg som delar spår (även över filmklippen, där musiken
pausas medan klippet spelas och fortsätter sedan). Musiken sänks automatiskt under dialogerna.
Atmosfärsljuden (sprakande brasa inne i stugan, vintervind och träsk utomhus) följer med projektet och hörs även utan
musikfilerna.
Alternativ utan filer här: ladda upp egen musik per steg i admin (Egen musik), som då gäller före musikvalet.

## Bilder (laddas upp i admin, väljs per steg)

Stillbilder eller pressbilder från *Shrek the Halls* (DreamWorks Animation) laddas upp under Admin → Bilder och väljs
sedan på stegen (Egen bakgrund eller figurens bild i Samtal). Förslag på vad som behövs:

| Bild | Används som | Steg |
|---|---|---|
| Shrek, porträtt (gärna friställd eller kvadratisk) | figur Shrek i samtalen | alla samtal |
| Åsnan, porträtt | figur Åsnan | från "Någon har julstämning" |
| Pepparkaksgubben, porträtt | figur Pepparkaksgubben | från "Rösten i burken" |
| Shreks träskhus i snö med julpynt (liggande) | bakgrund | "Ett träsk i snö", "Någon har julstämning" |
| Stugans interiör, julstökig | bakgrund | "Listan som blev en röra" och logikpusslet |
| Julgranen i stugan | bakgrund | "Pynta granen", "Något värmer i träsket" |
| Träsket i julbelysning (gärna samma vinkel som träskhuset, mörkare) | bakgrund för awaken | "Träsket tänds" |

Tills bilderna finns visar samtalen platshållare med initial, och bakgrunden är biblioteksbilden "Slottsviken i Mölndal,
vinter" (CC BY-SA 3.0).
