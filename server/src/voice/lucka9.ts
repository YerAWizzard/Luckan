/**
 * Lucka 9 (Ensam hemma – Operation Rädda julen): replikerna exakt som i luckans dialoger (data/lucka9-ensamhemma.json,
 * även nej-grenen och resultatets reaktioner), med känslotaggar för eleven_v3. Ändras en replik i luckan måste raden ändras
 * här och rösten läsas in igen (npm run voice:character -- --character kevin|harry|marv|spelaren9).
 */
export const LUCKA9_KEVIN: [string, string][] = [
  ["Hej! God jul! Jag heter Kevin McCallister, och det här är vårt hus.", "[cheerful] [excited] Hej! God jul! Jag heter Kevin McCallister, och det här är vårt hus."],
  ["I går kväll var vi femton personer här. Fem syskon, kusiner, mostrar och farbröder. Ingen lyssnade någonsin på mig.", "[sighs] [annoyed] I går kväll var vi femton personer här. Fem syskon, kusiner, mostrar och farbröder. Ingen lyssnade någonsin på mig."],
  ["Men i morse var det alldeles tyst. Ingen som bråkade om pizzan. Ingen som tog all mjölk.", "[curious] [softly] Men i morse var det alldeles tyst. Ingen som bråkade om pizzan. Ingen som tog all mjölk."],
  ["Mamma? Pappa? Buzz? … Hallå?", "[calling out] [uncertain] Mamma? Pappa? Buzz? … Hallå?"],
  ["Jag har fått min familj att försvinna!", "[gasps] [amazed] [excited] Jag har fått min familj att försvinna!"],
  ["Helt ensam! Jag kan äta glass till frukost och titta på vilka filmer jag vill!", "[laughs] [excited] Helt ensam! Jag kan äta glass till frukost och titta på vilka filmer jag vill!"],
  ["Fast … det är lite läskigt också. Och jag tror inte att jag är den enda som har märkt att huset står tomt.", "[nervous] Fast … det är lite läskigt också. Och jag tror inte att jag är den enda som har märkt att huset står tomt."],
  ["Kan du hjälpa mig att skydda huset? Jag har en plan. Nästan i alla fall.", "[hopeful] Kan du hjälpa mig att skydda huset? Jag har en plan. Nästan i alla fall."],
  ["Snälla? Det är jul, och jag är bara åtta år. Utan dig blir det jag mot hela världen.", "[pleading] Snälla? Det är jul, och jag är bara åtta år. Utan dig blir det jag mot hela världen."],
  ["Hör du? Det låter som en bil.", "[whispers] [nervous] Hör du? Det låter som en bil."],
  ["Släck lampan! Göm dig bakom soffan!", "[whispers] [urgent] Släck lampan! Göm dig bakom soffan!"],
  ["Klockan nio! Vi har bara några timmar på oss.", "[worried] Klockan nio! Vi har bara några timmar på oss."],
  ["Det här är mitt hus. Jag måste försvara det. Hämta papper och penna, vi ritar en plan!", "[determined] Det här är mitt hus. Jag måste försvara det. Hämta papper och penna, vi ritar en plan!"],
  ["Nu! Alla på sina platser.", "[whispers] [excited] Nu! Alla på sina platser."],
  ["Hallå, ni där nere! Akta huvudet!", "[shouting] [mischievous] Hallå, ni där nere! Akta huvudet!"],
  ["Vi gjorde det! Huset är räddat!", "[cheering] [laughs] Vi gjorde det! Huset är räddat!"],
  ["Oj då! Det verkar som att du sov dig igenom hela filmen. Vi tar det en gång till!", "[laughs] Oj då! Det verkar som att du sov dig igenom hela filmen. Vi tar det en gång till!"],
  ["Ett rätt! Inte illa, men Harry och Marv skulle nog klara det bättre. Försök igen!", "[playful] Ett rätt! Inte illa, men Harry och Marv skulle nog klara det bättre. Försök igen!"],
  ["Två av tre! Nästan som en riktig McCallister. Vill du försöka igen, eller ska vi fira?", "[cheerful] Två av tre! Nästan som en riktig McCallister. Vill du försöka igen, eller ska vi fira?"],
  ["Tre av tre! Du kan filmen bättre än jag. Behåll växeln, ditt smutsiga djur! … Det säger man bara i filmer.", "[excited] [laughs] Tre av tre! Du kan filmen bättre än jag. Behåll växeln, ditt smutsiga djur! … Det säger man bara i filmer."],
  ["Tack för hjälpen. Utan dig hade Harry och Marv tagit allt.", "[warmly] Tack för hjälpen. Utan dig hade Harry och Marv tagit allt."],
  ["Jag har lärt mig en sak i jul. Det är rätt skönt att vara ensam hemma … i ungefär en dag.", "[thoughtful] Jag har lärt mig en sak i jul. Det är rätt skönt att vara ensam hemma … i ungefär en dag."],
  ["Sen saknar man dem. Till och med Buzz.", "[softly] [wistful] Sen saknar man dem. Till och med Buzz."],
  ["Mamma? … MAMMA!", "[surprised] [overjoyed] Mamma? … MAMMA!"],
  ["God jul! Och kom ihåg: lås dörren, kolla fällorna och glöm aldrig bort någon på julen.", "[warmly] [cheerful] God jul! Och kom ihåg: lås dörren, kolla fällorna och glöm aldrig bort någon på julen."],
];
export const LUCKA9_SPELAREN: [string, string][] = [
  ["Försvinna? Är du alldeles ensam hemma?", "[surprised] Försvinna? Är du alldeles ensam hemma?"],
  ["Okej, okej. Jag hjälper dig!", "[laughs] [warmly] Okej, okej. Jag hjälper dig!"],
  ["Vad gör vi nu?", "[nervous] Vad gör vi nu?"],
  ["Det fungerade! Alla fyra fällorna!", "[excited] [laughs] Det fungerade! Alla fyra fällorna!"],
];
export const LUCKA9_HARRY: [string, string][] = [
  ["Det här är huset. Hela familjen har åkt bort över julen. Tomt hus, fullt med silver och videobandspelare.", "[gruff] [sly] Det här är huset. Hela familjen har åkt bort över julen. Tomt hus, fullt med silver och videobandspelare."],
  ["Rör ingenting, Marv. Inte än.", "[annoyed] [stern] Rör ingenting, Marv. Inte än."],
  ["Hallå? Nån hemma? … Nä. Tomt som en kyrka på en tisdag.", "[calling out] [gruff] Hallå? Nån hemma? … Nä. Tomt som en kyrka på en tisdag."],
  ["Vi kommer tillbaka klockan nio. Då är det mörkt på hela gatan.", "[sly] [low voice] Vi kommer tillbaka klockan nio. Då är det mörkt på hela gatan."],
  ["AAAAH! Min hand! Det är ju glödhett!", "[screaming] [in pain] AAAAH! Min hand! Det är ju glödhett!"],
  ["Gå runt till källaren, Marv! NU!", "[shouting] [angry] Gå runt till källaren, Marv! NU!"],
  ["Jag VET att den brinner!", "[shouting] [furious] Jag VET att den brinner!"],
];
export const LUCKA9_MARV: [string, string][] = [
  ["Snyggt hus. Får jag ta pepparkakorna, Harry?", "[goofy] [cheerful] Snyggt hus. Får jag ta pepparkakorna, Harry?"],
  ["Ska vi kolla om nån är hemma?", "[goofy] Ska vi kolla om nån är hemma?"],
  ["Klockan nio, då. Jag tar med kofoten.", "[dim-witted] [cheerful] Klockan nio, då. Jag tar med kofoten."],
  ["Varför blåser du på handen, Harry?", "[confused] Varför blåser du på handen, Harry?"],
  ["Aj! Ett strykjärn … rakt i ansiktet!", "[in pain] [groaning] Aj! Ett strykjärn … rakt i ansiktet!"],
  ["Harry … din mössa brinner!", "[nervous] [goofy] Harry … din mössa brinner!"],
  ["Harry … jag ser stjärnor. Små, små julstjärnor.", "[dazed] [dreamy] Harry … jag ser stjärnor. Små, små julstjärnor."],
];
