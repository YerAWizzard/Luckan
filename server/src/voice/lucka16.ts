/**
 * Lucka 16 (Christmas at the Weasleys): röstrepliker exakt som i data/lucka16-weasley.json (utan [undertext] och taggar),
 * med känslotaggar för eleven_v3 (taggarna ingår inte i filnamnet och syns aldrig för spelaren). Spelaren, Snow och Ugglan har ingen röst.
 * Brittiska biblioteksröster, registrerade i characters.ts. Läses in med `npm run voice:character -- --character weasley-<namn>`.
 */
export const LUCKA16_MOLLY: [string, string][] = [
  ["There you are! Oh, you're frozen. Arthur, they're frozen!", "[warmly] There you are! Oh, you're frozen. Arthur, they're frozen!"],
  ["Arthur.", "[sternly] Arthur."],
  ["Dinner is at seven, and nothing is ready. Nothing!", "[flustered] Dinner is at seven, and nothing is ready. Nothing!"],
  ["Fred, George, this is our guest. Behave.", "[sternly] Fred, George, this is our guest. Behave."],
  ["You two. Garden. The gnomes have dug up the potatoes again. No potatoes, no dinner.", "[exasperated] You two. Garden. The gnomes have dug up the potatoes again. No potatoes, no dinner."],
  ["Fred! George! Who put a firework in the pudding?", "[shouting] Fred! George! Who put a firework in the pudding?"],
  ["It sneezed into the gravy! Four things have gone wrong since our guest arrived, and every one of them smells of you two.", "[exasperated] It sneezed into the gravy! Four things have gone wrong since our guest arrived, and every one of them smells of you two."],
  ["Dear, you have sharp eyes. Find out who did what, before I do.", "[warmly] Dear, you have sharp eyes. Find out who did what, before I do."],
  ["More potatoes, dear? You did rescue them, after all.", "[warmly] More potatoes, dear? You did rescue them, after all."],
  ["We always lay one extra place. You never know who might need it. Tonight it was yours.", "[softly] We always lay one extra place. You never know who might need it. Tonight it was yours."],
  ["My dear,", "[warmly] My dear,"],
  ["Christmas dinner at our house is at seven. It is loud, crowded and usually slightly on fire. We should love to have you.", "[warmly] Christmas dinner at our house is at seven. It is loud, crowded and usually slightly on fire. We should love to have you."],
  ["I must be honest, dear: I could use an extra pair of hands. The gnomes are in the potatoes, the twins are up to something and Arthur is hiding in the shed.", "[softly] I must be honest, dear: I could use an extra pair of hands. The gnomes are in the potatoes, the twins are up to something and Arthur is hiding in the shed."],
  ["Do come hungry. Don't worry about a present, but if Fred or George offer you a sweet, say no.", "[cheerfully] Do come hungry. Don't worry about a present, but if Fred or George offer you a sweet, say no."],
  ["The owl is called Errol. Please give him a moment.", "[amused] The owl is called Errol. Please give him a moment."],
  ["With love, Molly Weasley", "[warmly] With love, Molly Weasley"],
  ["P.S. Arthur says you haven't got a fireplace. He has sent something instead. I am so sorry.", "[apologetically] P.S. Arthur says you haven't got a fireplace. He has sent something instead. I am so sorry."],
  ["Fred! George! Stop messing about! And bring our guest inside. I've got jumpers for everyone!", "[shouting] Fred! George! Stop messing about! And bring our guest inside. I've got jumpers for everyone!"],
  ["There you are! Come in, dear. You must be freezing!", "[warmly] There you are! Come in, dear. You must be freezing!"],
  ["Of course it is! Nobody sits at my Christmas table without a Weasley jumper.", "[cheerfully] Of course it is! Nobody sits at my Christmas table without a Weasley jumper."],
  ["Oh, don't be ridiculous! Now, dear, would you mind taking these jumpers upstairs? Ron's room is the orange one.", "[exasperated] Oh, don't be ridiculous! Now, dear, would you mind taking these jumpers upstairs? Ron's room is the orange one."],
  ["FRED! GEORGE! WHAT HAVE YOU DONE NOW?!", "[shouting] FRED! GEORGE! WHAT HAVE YOU DONE NOW?!"],
  ["Oh, call me Molly, dear. And have another helping!", "[warmly, delighted] Oh, call me Molly, dear. And have another helping!"],
  ["Nonsense, Arthur. We've barely touched the pudding!", "[dismissively, cheerful] Nonsense, Arthur. We've barely touched the pudding!"],
  ["FRED!", "[shouting, outraged] FRED!"],
  ["I've knitted you a little something, dear. Christmas wouldn't be Christmas without a Weasley jumper!", "[warmly, proudly] I've knitted you a little something, dear. Christmas wouldn't be Christmas without a Weasley jumper!"],
  ["Arthur, doesn't our guest look great in this?", "[delighted, proudly] Arthur, doesn't our guest look great in this?"]
];

export const LUCKA16_ARTHUR: [string, string][] = [
  ["Never mind that. Did it spin? The bottle opener. Clockwise?", "[eagerly] Never mind that. Did it spin? The bottle opener. Clockwise?"],
  ["Quite right, dear. Welcome! But was it clockwise?", "[cheerfully] Quite right, dear. Welcome! But was it clockwise?"],
  ["Anticlockwise! Molly, did you hear that? Fascinating!", "[excited] Anticlockwise! Molly, did you hear that? Fascinating!"],
  ["Shh! Come in, come in, quickly. Molly thinks I'm feeding the chickens.", "[whispers] Shh! Come in, come in, quickly. Molly thinks I'm feeding the chickens."],
  ["We don't have chickens, of course. We have a rather large collection of plugs.", "We don't have chickens, of course. We have a rather large collection of plugs."],
  ["I had two of everything, you see. Then Fred and George tidied up.", "I had two of everything, you see. Then Fred and George tidied up."],
  ["Pair them up for me, and I'll stretch Molly's table. Splendid?", "Pair them up for me, and I'll stretch Molly's table. Splendid?"],
  ["A toast! To family, to friends, and to whoever invented the bottle opener.", "[cheerfully] A toast! To family, to friends, and to whoever invented the bottle opener."],
  ["Oh! Before you go. There's a parcel. There's always a parcel.", "[warmly] Oh! Before you go. There's a parcel. There's always a parcel."],
  ["Fascinating little invention, isn't it? Muggles apparently use it to open bottles! I've made a few minor adjustments. Do try not to open any bottles with it until after Christmas. It leaves in fifteen minutes.", "[excited] Fascinating little invention, isn't it? Muggles apparently use it to open bottles! I've made a few minor adjustments. Do try not to open any bottles with it until after Christmas. It leaves in fifteen minutes."],
  ["A. Weasley", "[cheerfully] A. Weasley"],
  // Lappen i steg 4 (kapsylen), uppdelad i stycken så att texten visas i takt med rösten.
  ["Since Molly tells me you haven't got a fireplace, I've turned this fascinating little Muggle invention into a Portkey.", "[excited] Since Molly tells me you haven't got a fireplace, I've turned this fascinating little Muggle invention into a Portkey."],
  ["Simply hold on to it when it activates. It'll bring you straight to our house.", "[cheerfully] Simply hold on to it when it activates. It'll bring you straight to our house."],
  ["Oh, and do try not to open any bottles with it until after Christmas! It leaves in fifteen minutes.", "[amused] Oh, and do try not to open any bottles with it until after Christmas! It leaves in fifteen minutes."],
  ["Molly, I think we've got enough food to feed the whole of Hogwarts.", "[amused, gently] Molly, I think we've got enough food to feed the whole of Hogwarts."],
  ["You're always welcome here. Merry Christmas!", "[warmly] You're always welcome here. Merry Christmas!"],
  ["Wow, that looks great!", "[impressed, cheerful] Wow, that looks great!"]
];

export const LUCKA16_FRED: [string, string][] = [
  ["Mostly.", "[mischievously] [chuckles] Mostly."],
  ["That wasn't us.", "[grinning, innocently] That wasn't us."],
  ["Come on, then. Can you throw?", "[excited, mischievously] Come on, then. Can you throw?"],
  ["Not guilty.", "[grinning, innocently] Not guilty."],
  ["We were near the custard. Different thing entirely.", "[cheekily] We were near the custard. Different thing entirely."],
  ["Wheezes for every occasion. Today's special is a fir tree that sneezes.", "[excited, like a showman] Wheezes for every occasion. Today's special is a fir tree that sneezes."],
  ["Crackers, everyone! One, two…", "[excited, loudly] Crackers, everyone! One, two…"],
  ["Only when he's happy.", "[mischievously] [chuckles] Only when he's happy."],
  ["Not bad! You've got quite an arm!", "[excited] Not bad! You've got quite an arm!"],
  ["Brilliant. Someone else's problem now.", "[gleefully, mischievously] Brilliant. Someone else's problem now."],
  ["Run.", "[urgently, suppressing a laugh] Run."],
  ["We were afraid you'd say that.", "[cheekily] We were afraid you'd say that."],
  ["If you're not back by Christmas, we'll send a search party.", "[mischievously, cheerful] If you're not back by Christmas, we'll send a search party."],
  ["Wasn't me!", "[quickly, grinning] Wasn't me!"],
  // Julklappen (sista sidan): paketet från Weasleys' Wizard Wheezes.
  ["From Weasleys' Wizard Wheezes, with our compliments. Guaranteed not to explode. Mostly.", "[excited, like a showman] From Weasleys' Wizard Wheezes, with our compliments. Guaranteed not to explode. [mischievously] Mostly."],
  ["...What fireworks?", "[pause] [nervously, innocently] ...What fireworks?"],
  ["Hey, before you go, we have another gift for you! We've had a rather good year at Weasleys' Wizard Wheezes.", "[excited] Hey, before you go, we have another gift for you! [cheekily] We've had a rather good year at Weasleys' Wizard Wheezes."],
  ["Go on, grab your gift. Enjoy!", "[cheerfully, encouraging] Go on, grab your gift. Enjoy!"]
];

export const LUCKA16_GEORGE: [string, string][] = [
  ["We always behave.", "[innocently] We always behave."],
  ["It was, but it wasn't supposed to be that loud.", "[sheepishly] It was, but it wasn't supposed to be that loud."],
  ["We were nowhere near the pudding.", "[innocently] We were nowhere near the pudding."],
  ["Allow us to introduce ourselves. Fred and George Weasley, inventors and entertainers.", "[grandly] Allow us to introduce ourselves. Fred and George Weasley, inventors and entertainers."],
  ["Four? We only planned three.", "[amused] Four? We only planned three."],
  ["Three!", "[shouting] Three!"],
  ["Is Percy still chirping?", "[mischievously] Is Percy still chirping?"],
  ["That last one might actually have landed in France.", "[amused] That last one might actually have landed in France."],
  ["Oh no. The jumpers.", "[dismayed] Oh no. The jumpers."],
  ["Mum, please tell me that's not what I think it is.", "[pleadingly] Mum, please tell me that's not what I think it is."],
  ["Good luck finding it. We've lived here all our lives and still get lost.", "[amused] Good luck finding it. We've lived here all our lives and still get lost."],
  ["Wasn't me either!", "[innocently] Wasn't me either!"],
  ["Speaking of pudding, Fred, did you remember to remove the fireworks?", "[casually, mischievously] Speaking of pudding, Fred, did you remember to remove the fireworks?"],
  ["Looking rather fashionable, actually.", "[amused, approving] Looking rather fashionable, actually."],
  ["Business is booming. Quite literally!", "[mischievously] Business is booming. [chuckles] Quite literally!"],
  ["Fits like a glove. Mum's outdone herself this year!", "[amused, approving] Fits like a glove. Mum's outdone herself this year!"]
];

export const LUCKA16_KAPSYLOPPNAREN: [string, string][] = [
  ["Bzzz. Departure in three. Two. One.", "[politely] Bzzz. Departure in three. Two. One."],
  ["Please keep both hands on the bottle opener at all times.", "[politely] Please keep both hands on the bottle opener at all times."],
  ["Geese on your left. Do wave.", "[cheerfully] Geese on your left. Do wave."],
  ["Landing. Bend your knees.", "Landing. Bend your knees."],
  ["Too late. Welcome to Ottery St Catchpole.", "[apologetically] Too late. Welcome to Ottery St Catchpole."]
];

/** Berättarrader i dialogstegen 1, 2, 5 och 6 (svenska, utan namnprefix). Brevet (steg 3) läses inte upp. */
export const LUCKA16_BERATTARE: [string, string][] = [
  ["Mölndal, den 16 december. Snön faller, teet ångar och allt är precis så lugnt som det ska vara.", "[softly] Mölndal, den 16 december. Snön faller, teet ångar och allt är precis så lugnt som det ska vara."],
  ["DUNS. Något mjukt slog i fönstret.", "[dramatic] DUNS. Något mjukt slog i fönstret."],
  ["Ugglan gömmer brevet under vingen och stirrar längtansfullt på kakfatet innanför fönstret.", "[amused] Ugglan gömmer brevet under vingen och stirrar längtansfullt på kakfatet innanför fönstret."],
  ["Ugglan tittar förnärmat på dig.", "[deadpan] Ugglan tittar förnärmat på dig."],
  ["Golvet försvinner. Mölndal försvinner. Göteborg också, men det gör inte så mycket.", "[amused] Golvet försvinner. Mölndal försvinner. Göteborg också, men det gör inte så mycket."],
  ["Bakom grinden lyser ett hus som lutar åt minst tre håll. Det hålls ihop av magi och julbelysning.", "[warmly] Bakom grinden lyser ett hus som lutar åt minst tre håll. Det hålls ihop av magi och julbelysning."],
  ["Dörren flyger upp innan du hinner knacka.", "[dramatic] Dörren flyger upp innan du hinner knacka."],
  ["Något exploderar på övervåningen. Ingen reagerar.", "[deadpan] Något exploderar på övervåningen. Ingen reagerar."],
  ["Ur kuvertet trillar en varm kapsylöppnare. Den surrar svagt, och med den följer en lapp.", "[softly] Ur kuvertet trillar en varm kapsylöppnare. Den surrar svagt, och med den följer en lapp."],
  ["Kapsylöppnaren börjar vibrera. Den blir varm i handen, sedan het, och surrandet stiger.", "[dramatic] Kapsylöppnaren börjar vibrera. Den blir varm i handen, sedan het, och surrandet stiger."],
  ["\"Han landade på Percys rabatt\", säger George. \"Räknas ändå inte.\"", "[amused] \"Han landade på Percys rabatt\", säger George. \"Räknas ändå inte.\""],
  ["Tomten sätter sig upp, borstar av sig och går tillbaka in i häcken.", "[deadpan] Tomten sätter sig upp, borstar av sig och går tillbaka in i häcken."],
  ["\"Mer snurr!\" ropar Fred.", "[amused] \"Mer snurr!\" ropar Fred."],
  ["Rakt över häcken! Någonstans i mörkret hörs ett mjukt pluff.", "[excited] Rakt över häcken! Någonstans i mörkret hörs ett mjukt pluff."],
  ["\"Vackert!\" ropar George. \"Såg du hur han vinkade?\"", "[amused] \"Vackert!\" ropar George. \"Såg du hur han vinkade?\""],
  ["Tomten skriker något ohövligt hela vägen över häcken.", "[amused] Tomten skriker något ohövligt hela vägen över häcken."],
  ["\"Familjerekord!\" säger Fred. \"Säg inget till Ginny.\"", "[amused] \"Familjerekord!\" säger Fred. \"Säg inget till Ginny.\""],
  ["Tomten försvinner bland stjärnorna. \"Den där ser vi till påsk\", säger Fred.", "[amused] Tomten försvinner bland stjärnorna. \"Den där ser vi till påsk\", säger Fred."],
  ["Lite väl långt. Errol får väja.", "[deadpan] Lite väl långt. Errol får väja."],
  ["Inne i köket doftar det nybakade kakor. Molly står med en imponerande hög stickade jultröjor.", "[warmly] Inne i köket doftar det nybakade kakor. Molly står med en imponerande hög stickade jultröjor."],
  ["Rons rum är det orangea, högst upp. Ta tröjorna med dig och leta dig dit. Det är lättare sagt än gjort.", "[deadpan] Rons rum är det orangea, högst upp. Ta tröjorna med dig och leta dig dit. Det är lättare sagt än gjort."],
  ["Klockan visar inte tiden. Den visar var alla är. Åtta visare står på \"Hemma\". Den nionde har ditt namn, och den flyttar sig just från \"På väg\" till \"Hemma\".", "[mysterious] Klockan visar inte tiden. Den visar var alla är. Åtta visare står på \"Hemma\". Den nionde har ditt namn, och den flyttar sig just från \"På väg\" till \"Hemma\"."],
  ["Rons visare står på \"Hemma\", men han svarar aldrig när Molly ropar. Han bor för långt upp för att höra.", "[softly] Rons visare står på \"Hemma\", men han svarar aldrig när Molly ropar. Han bor för långt upp för att höra."],
  ["Varje trappsteg knarrar i en egen tonart. Det femte säger \"aj\".", "[amused] Varje trappsteg knarrar i en egen tonart. Det femte säger \"aj\"."],
  ["Trappan fortsätter långt ovanför tvillingarnas dörr.", "[softly] Trappan fortsätter långt ovanför tvillingarnas dörr."],
  ["Det luktar krut och mynta.", "[mysterious] Det luktar krut och mynta."],
  ["Bakom dörren med brännmärket experimenterar någon. Två någon.", "[softly] Bakom dörren med brännmärket experimenterar någon. Två någon."],
  ["Det dunkar och stönar ovanför taket.", "[dramatic] Det dunkar och stönar ovanför taket."],
  ["Vålnaden på vinden klagar alldeles ovanför det orangea rummet.", "[softly] Vålnaden på vinden klagar alldeles ovanför det orangea rummet."],
  ["Du stoppar in skjortan. Man bråkar inte med möbler.", "[deadpan] Du stoppar in skjortan. Man bråkar inte med möbler."],
  ["Du öppnar dörren. Det var ett skåp. Skåpet ber dig stänga.", "[deadpan] Du öppnar dörren. Det var ett skåp. Skåpet ber dig stänga."],
  ["Dörren står på glänt. Allt är orange: väggarna, taket, överkastet. Det är som att kliva in i en apelsin med affischer.", "[amused] Dörren står på glänt. Allt är orange: väggarna, taket, överkastet. Det är som att kliva in i en apelsin med affischer."],
  ["Ron tittar upp från sängen. \"Är det min tröja? Vinröd. Den är alltid vinröd.\" Han drar på sig den ändå. En klar, fyra högar kvar.", "[warmly] Ron tittar upp från sängen. \"Är det min tröja? Vinröd. Den är alltid vinröd.\" Han drar på sig den ändå. En klar, fyra högar kvar."],
  ["Alla har fått sin jultröja. På väg nerför trappan hörs plötsligt en kraftig smäll från köket.", "[dramatic] Alla har fått sin jultröja. På väg nerför trappan hörs plötsligt en kraftig smäll från köket."],
  ["En smäll, följd av kastruller som faller i golvet.", "[dramatic] En smäll, följd av kastruller som faller i golvet."],
  ["Det verkar som att julförberedelserna inte riktigt går enligt plan.", "[deadpan] Det verkar som att julförberedelserna inte riktigt går enligt plan."],
  ["Nu hör du till familjen. Det betyder att du diskar nästa år.", "[warmly] Nu hör du till familjen. Det betyder att du diskar nästa år."]
];

/** Berättarrader i steg 10, 12 och 16 (läses in i en andra omgång, ej registrerade i characters.ts än). */
export const LUCKA16_BERATTARE_SEN: [string, string][] = [
  ["En smäll från köket. Rök letar sig ut genom dörren.", "[dramatic] En smäll från köket. Rök letar sig ut genom dörren."],
  ["Skjulet luktar olja, kaffe och bränt gummi.", "[softly] Skjulet luktar olja, kaffe och bränt gummi."],
  ["Klockan är sju. Alla sitter. Ingenting brinner, nästan. Någon har trollat snö i taket, och den smakar vanilj.", "[warmly] Klockan är sju. Alla sitter. Ingenting brinner, nästan. Någon har trollat snö i taket, och den smakar vanilj."],
  ["Sorlet lägger sig. Elden sprakar, och snön faller över det snedaste huset i England.", "[softly] Sorlet lägger sig. Elden sprakar, och snön faller över det snedaste huset i England."]
];

/** Spelarens svenska repliker (steg 1 och 2), utan namnprefix. */
export const LUCKA16_GAST_SV: [string, string][] = [
  ["Men Snow, vad gjorde du nu?!", "[exasperated] Men Snow, vad gjorde du nu?!"],
  ["Har du … ett brev? Till mig?", "[surprised] Har du … ett brev? Till mig?"],
  ["En kaka, då. En!", "[amused] En kaka, då. En!"],
  ["Jaha, du vill ha betalt för leveransen?", "[amused] Jaha, du vill ha betalt för leveransen?"]
];

/** Spelarens engelska repliker (steg 6 och 16), utan namnprefix. */
export const LUCKA16_GAST: [string, string][] = [
  ["Thank you for having me. Anticlockwise, I think.", "[politely] Thank you for having me. Anticlockwise, I think."],
  ["To the Weasleys, and to the best Christmas dinner in England.", "[warmly] To the Weasleys, and to the best Christmas dinner in England."],
  ["It's absolutely delicious, Mrs Weasley.", "[warmly, politely] It's absolutely delicious, Mrs Weasley."]
];

export const LUCKA16_NAGON: [string, string][] = [
  ["Don't touch the doorknob.", "[deadpan] Don't touch the doorknob."]
];

export const LUCKA16_DORRHANDTAG: [string, string][] = [
  ["Please do.", "[mischievously] Please do."]
];

export const LUCKA16_VALNADEN: [string, string][] = [
  ["Too quiet! Far too quiet!", "[gleefully] Too quiet! Far too quiet!"]
];

export const LUCKA16_SPEGEL: [string, string][] = [
  ["Tuck your shirt in, you scruffy thing.", "[sniffily] Tuck your shirt in, you scruffy thing."]
];
