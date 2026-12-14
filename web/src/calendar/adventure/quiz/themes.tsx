import { albert } from '../albert/albertAudio';
import { AlbertFigure } from '../albert/Art';
import { Phone } from '../albert/Phone';
import { useEffect } from 'react';
import type { AdventureTheme } from '../../../types';
import { sound } from '../../sound';
import { voiceUrl } from '../../voice';
import { ChristmasDecor, TardisDecor } from './Quiz';
import type { QuizTheme, QuizThemes } from './theme';

/** Ljuden är riktiga inspelningar där sådana finns (docs/SOUND-CREDITS.md) och fungerar i alla teman. */
const sounds: QuizTheme['sounds'] = {
  lock: () => albert.effect('drum'),
  // Själva svarsljudet spelas av den gemensamma hanteraren (answerSound); temat lägger bara till glitter.
  reveal: (correct) => {
    if (correct) albert.effect('sparkle');
  },
  fifty: () => albert.effect('fifty'),
};

/** Programledarens ledtråd utan egen figur. */
function HostHint({ text }: { text: string }) {
  return (
    <div className="ah-albert" role="status">
      <span className="ah-albert__face ah-albert__face--icon" aria-hidden="true">
        💡
      </span>
      <p className="ah-bubble">
        <strong>Programledaren:</strong> {text}
      </p>
    </div>
  );
}

function AlbertHint({ text }: { text: string }) {
  return (
    <div className="ah-albert" role="status">
      <span className="ah-albert__face" aria-hidden="true">
        <AlbertFigure />
      </span>
      <p className="ah-bubble">
        <strong>Albert:</strong> {text}
      </p>
    </div>
  );
}

/** Standard för alla luckor utan eget quiztema. Telefonvännen är Sprak, vars samtalsmanus finns på servern. */
const standard: QuizTheme = {
  lifelines: {
    fifty: { icon: '50:50', label: 'Halvera' },
    phone: { icon: '📞', label: 'Ring en vän' },
    albert: { icon: '💡', label: 'Fråga programledaren' },
  },
  Hint: HostHint,
  Call: Phone,
  friend: 'Sprak',
  Decor: ChristmasDecor,
  sounds,
};

const albertTheme: QuizTheme = {
  ...standard,
  lifelines: { ...standard.lifelines, albert: { icon: '🧓', label: 'Fråga Albert' } },
  comments: {
    suspense: ['Hebbe lille, nu håller vi i kepsen!', 'Herbert vågar inte ens titta...', 'Hjulen snurrar... vart stannar de?'],
    right: ['Hebbe lille, du är ju ett geni!', 'Rätt! Det här firar vi med en kopp glögg.', 'Hjulen snurrar, du har rätt!', 'Klockrent! Inte ens Herbert hade klarat den så fort.'],
    wrong: ['Aj aj aj, Hebbe lille... Den satt inte.', 'Nä du. Där rullade hjulet åt fel håll.', 'Ojdå! Vi skyller på glöggen.'],
  },
  Hint: AlbertHint,
  onHint: () => void albert.speak('Hebbe lille!', 'albert'),
};

/** Doctor Who: samma quiz, med TARDIS-pynt i stället för den färgglada julslingan. */
const tardisTheme: QuizTheme = { ...standard, Decor: TardisDecor };

/** Ledtråden från Lisebergskaninen. */
function RabbitHint({ text }: { text: string }) {
  return (
    <div className="ah-albert" role="status">
      <span className="ah-albert__face ah-albert__face--icon" aria-hidden="true">
        💡
      </span>
      <p className="ah-bubble">
        <strong>Kaninen:</strong> {text}
      </p>
    </div>
  );
}

/** Jul på Liseberg: samma quiz och samma samtal med Sprak; livlinorna heter 50:50, Ring Sprak och Ledtråd. */
const lisebergTheme: QuizTheme = {
  ...standard,
  lifelines: {
    fifty: { icon: '50:50', label: 'Halvera' },
    phone: { icon: '📞', label: 'Ring Sprak' },
    albert: { icon: '💡', label: 'Ledtråd' },
  },
  Hint: RabbitHint,
  prize: 'julklappen',
};

/** Mr. Bean (lucka 8): samma quiz; programledarens ledtråd heter bara Ledtråd, som i en brittisk julfrågesport. */
const beanTheme: QuizTheme = { ...standard, lifelines: { ...standard.lifelines, albert: { icon: '🔎', label: 'Ledtråd' } }, prize: 'julkortet' };

/** Ledtråden från Kevin. */
function KevinHint({ text }: { text: string }) {
  return (
    <div className="ah-albert" role="status">
      <span className="ah-albert__face ah-albert__face--icon" aria-hidden="true">
        🔦
      </span>
      <p className="ah-bubble">
        <strong>Kevin:</strong> {text}
      </p>
    </div>
  );
}

/** Ledtråden från Sorteringshatten. */
function HatHint({ text }: { text: string }) {
  return (
    <div className="ah-albert" role="status">
      <span className="ah-albert__face ah-albert__face--icon" aria-hidden="true">
        🎩
      </span>
      <p className="ah-bubble">
        <strong>Sorteringshatten:</strong> {text}
      </p>
    </div>
  );
}

/** Ensam hemma (lucka 9): Kevin kommenterar svaren; programledarens ledtråd är Kevins ledtråd. */
const homealoneTheme: QuizTheme = {
  ...standard,
  lifelines: { ...standard.lifelines, albert: { icon: '🔦', label: 'Kevins ledtråd' } },
  Hint: KevinHint,
  prize: 'julklappen under granen',
};

/** Hogwarts (lucka 10): Sorteringshatten ger ledtrådarna. Ring en vän används inte (lifelines.phone = 0 i luckan). */
const hogwartsTheme: QuizTheme = { ...standard, lifelines: { ...standard.lifelines, albert: { icon: '🎩', label: 'Fråga Hatten' } }, Hint: HatHint, prize: 'julhälsningen' };

/**
 * Ledtråd från en figur med porträtt ur bildbiblioteket och inspelad röst (om filen finns). Används av Krampus (lucka 12)
 * och Lucia (lucka 13); klassen styr temats utseende (kr-hint, lu-hint).
 */
function portraitHint(name: string, mediaId: string, cls: string) {
  return function PortraitHint({ text }: { text: string }) {
    useEffect(() => {
      let live = true;
      let spoken: ReturnType<typeof sound.voice> = null;
      void voiceUrl(text).then((url) => {
        if (live && url) spoken = sound.voice(url);
      });
      return () => {
        live = false;
        spoken?.pause();
      };
    }, [text]);
    return (
      <div className={`ah-albert ${cls}`} role="status">
        <img className={`${cls}__face`} src={`/api/media/${mediaId}/file`} alt="" aria-hidden="true" />
        <p className="ah-bubble">
          <strong>{name}:</strong> {text}
        </p>
      </div>
    );
  };
}
const KrampusHint = portraitHint('Krampus', 'Kr12KrampusSnall', 'kr-hint');
const LuciaHint = portraitHint('Lucia', 'Lu13LuciaPortratt', 'lu-hint');

/** Krampus (lucka 12): Krampus ger ledtrådarna. Ring en vän (Sprak) med det korta samtalet (phoneStyle kort). */
const krampusTheme: QuizTheme = { ...standard, lifelines: { ...standard.lifelines, albert: { icon: '🔔', label: 'Fråga Krampus' } }, Hint: KrampusHint, prize: 'julkortet' };

/** Lucia (lucka 13): Lucia ger ledtrådarna. Ring Sprak med de mysiga luciasamtalen (phoneStyle lucia). */
const luciaTheme: QuizTheme = { ...standard, lifelines: { ...standard.lifelines, phone: { icon: '📞', label: 'Ring Sprak' }, albert: { icon: '🕯️', label: 'Fråga Lucia' } }, Hint: LuciaHint, prize: 'julkortet' };

/** Kattjul (lucka 14, Pelle Svanslös): ledtrådarna viskas i gränden. Ring Sprak med kattsamtalen (phoneStyle katt). */
const GrandHint = portraitHint('Viskning i gränden', 'Kj14PMaja', 'kj-hint');
const kattjulTheme: QuizTheme = { ...standard, lifelines: { ...standard.lifelines, phone: { icon: '📞', label: 'Ring Sprak' }, albert: { icon: '🐾', label: 'Fråga Åsgränd' } }, Hint: GrandHint, prize: 'julkortet' };

/** Lucka 16–20 (burrow, dickens, cartoon, nightmare): standardquiz med temats färger och typsnitt (grundposter; luckans byggare fyller på hjälparen och figurerna). */
const burrowTheme: QuizTheme = { ...standard, prize: 'julkortet' };
const dickensTheme: QuizTheme = { ...standard, prize: 'julkortet' };
const cartoonTheme: QuizTheme = { ...standard, lifelines: { ...standard.lifelines, albert: { icon: '🔎', label: 'Ledtråd' } }, prize: 'julkortet' };
const nightmareTheme: QuizTheme = { ...standard, prize: 'julkortet' };

const QUIZ_THEMES: QuizThemes = { albert: albertTheme, tardis: tardisTheme, liseberg: lisebergTheme, bean: beanTheme, homealone: homealoneTheme, hogwarts: hogwartsTheme, krampus: krampusTheme, lucia: luciaTheme, kattjul: kattjulTheme, burrow: burrowTheme, dickens: dickensTheme, cartoon: cartoonTheme, nightmare: nightmareTheme };

/** Quiztemat för en lucka. Teman utan eget quiz får standardtemat. */
export const quizTheme = (theme: AdventureTheme) => QUIZ_THEMES[theme] ?? standard;
