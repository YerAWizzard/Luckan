# Karaktärsröster

Alla röster spelas upp från färdiga ljudfiler. Ingen talsyntes körs i webbläsaren eller i PROD.

## Hur det fungerar
- **Filer:** `web/public/julljud/rost/<nyckel>.mp3|wav` och `index.json`. Nyckeln är en kontrollsumma (FNV-1a) av replikens exakta text, så texten i koden måste vara identisk med den inspelade. Funktionen heter `voiceKey` i `web/src/calendar/voice.ts`, och samma beräkning finns i skripten.
- **Uppspelning:** `voiceUrl(text)` i `calendar/voice.ts` ger filen för en replik. Varje luckas ljudmotor spelar upp den och följer luckans ljudinställningar (`soundLevels.effects()`). Medan någon talar sänks musiken mjukt med `sound.duck`. Exempel:
  - `hogwartsAudio.say(text, onStart)`: repliker överlappar aldrig, och texten visas när ljudet börjar;
  - `albertAudio.speak`.
- **Två sätt att skapa filerna:**
  - **Piper** (offline): Sprak och Albert. `npm run voice:lines -- --file data/luckaN.json --generate`. Karaktären byggs i `scripts/robot-voice.py`.
  - **ElevenLabs** (egen röst): t.ex. Sorteringshatten. `npm run voice:character -- --character <id>` med `ELEVENLABS_API_KEY` i `.env` (bara lokalt). Röst-id, modell, inställningar och repliker står i `server/src/voice/characters.ts`. Befintliga filer läses aldrig in igen.

## Ny karaktär (ElevenLabs)
1. Skapa och spara rösten på elevenlabs.io (Voice Design i webbgränssnittet; API:t kräver betald plan).
2. Lägg till karaktären i `characters.ts` med `voiceId` (från `GET /v2/voices`), `model`, `settings` och `lines`.
3. Gör ett prov och få det godkänt: `npm run voice:character -- --character <id> --sample "Repliken"`. Provet hamnar i `data/local/rostprov/`.
4. Läs in alla repliker: `npm run voice:character -- --character <id>`.
5. Spela upp i komponenten med luckans ljudmotor och `voiceUrl`. Använd exakt samma texter som i `lines`.
6. Dokumentera rösten i `docs/SOUND-CREDITS.md`. ElevenLabs gratisversion kräver att ElevenLabs anges som källa och tillåter inte kommersiell användning.

## Sorteringshatten (lucka 5)
- **Röst:** "Sorting hat - svenska" (`qHsZ5ZYl4gJQdCsKnJe2`), `eleven_v3`, röstens sparade inställningar.
- **Repliker:** 16 i `characters.ts`, plus 8 klippta ur användarens egen inspelning (repliken före avslöjandet och namnet för varje elevhem).
- **Slumpning:** kommentarerna slumpas per tillfälle ur pooler i `SortingHat.tsx`, utan att samma replik sägs två gånger i rad.
- **Tempo:** ceremonin följer ljudfilernas längd.
