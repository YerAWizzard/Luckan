import { useEffect, useRef, useState } from 'react';
import type { AdventureMusic, AdventureScene, AdventureStepView, AdventureTheme } from '../../../types';

/**
 * Upphov till bild, musik och film i flerstegsluckor (återanvändbart). Visas i en diskret informationsruta i popupens
 * hörn i stället för under innehållet. CC BY och CC BY-SA kräver att upphovsperson, källa och licens anges på ett sätt
 * som är rimligt för mediet; en informationsknapp på samma vy, alltid synlig, räcker enligt Creative Commons
 * vägledning. Public domain kräver inget men anges ändå. Fullständiga källor: docs/IMAGE-CREDITS.md och docs/SOUND-CREDITS.md.
 */
export interface Credit {
  /** Vad det gäller, t.ex. "Bakgrund" eller "Musik". */
  kind: string;
  title: string;
  author: string;
  source: string;
  license: string;
  /** Länk till licensen, saknas för public domain. */
  licenseUrl?: string;
}

const CC_BY_3 = 'https://creativecommons.org/licenses/by/3.0/';
const CC_BY_4 = 'https://creativecommons.org/licenses/by/4.0/';
const CC_BY_SA_4 = 'https://creativecommons.org/licenses/by-sa/4.0/';
const PD = 'Public domain';

const SCENES: Partial<Record<AdventureScene, Omit<Credit, 'kind'>>> = {
  palace: { title: 'Schloss Neuschwanstein im Winter', author: 'Gliwi', source: 'https://commons.wikimedia.org/wiki/File:Schloss_Neuschwanstein_im_Winter.jpg', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  moonlight: { title: 'Vintermånsken (1895, Nationalmuseum)', author: 'Gustaf Fjæstad', source: 'https://commons.wikimedia.org/wiki/File:Gustaf_Fj%C3%A6stad_-_Winter_Moonlight_-_NM_1628_-_Nationalmuseum.jpg', license: PD },
  santashop: { title: 'Julkort med tomteverkstad, ca 1909 (Missouri History Museum)', author: 'Okänd', source: 'https://commons.wikimedia.org/wiki/File:Christmas_postcard_with_shirt-sleeved_Santa_Claus_in_workshop_making_toys,_with_%22Wishing_You_a_Merry_Xmas%22.jpg', license: PD },
  studio: { title: 'Julkort med tomteverkstad, ca 1909 (Missouri History Museum)', author: 'Okänd', source: 'https://commons.wikimedia.org/wiki/File:Christmas_postcard_with_shirt-sleeved_Santa_Claus_in_workshop_making_toys,_with_%22Wishing_You_a_Merry_Xmas%22.jpg', license: PD },
  ballroom: { title: 'Julpyntad pelarhall, Vita huset 2019', author: 'The White House', source: 'https://commons.wikimedia.org/wiki/File:2019_Christmas_Decorations_at_the_White_House.jpg', license: PD },
  salon: { title: 'Julpyntad salong, Vita huset 2018', author: 'The White House', source: 'https://commons.wikimedia.org/wiki/File:White_House_Christmas_2018_(46062087801).jpg', license: PD },
  treasury: { title: 'Tronsalen på Neuschwanstein, fotokrom ca 1890–1900 (Library of Congress)', author: 'Detroit Publishing Co.', source: 'https://commons.wikimedia.org/wiki/File:Throne_room,_Neuschwanstein_Castle,_Upper_Bavaria,_Germany-LCCN2002696256.jpg', license: PD },
  bedchamber: { title: "Queen Mary's State Bedchamber, Hampton Court (1816, Royal Collection)", author: 'Richard Cattermole', source: 'https://commons.wikimedia.org/wiki/File:Hampton_Court,_Queen_Mary%27s_State_Bedchamber,_by_Richard_Cattermole,_1816_-_royal_coll_922134_313706_ORI_2.jpg', license: PD },
};

const HAGA: Omit<Credit, 'kind'> = { title: 'Haga Nygata i julbelysning', author: 'Andrzej Otrębski', source: 'https://commons.wikimedia.org/wiki/File:Goteborg_Haga_Nygata_noc.jpg', license: 'CC BY-SA 4.0', licenseUrl: CC_BY_SA_4 };

const MUSIC: Partial<Record<AdventureMusic, Omit<Credit, 'kind'>>> = {
  magic: { title: 'Dance of the Sugar Plum Fairies (Tjajkovskij)', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:Dance_of_the_Sugar_Plum_Fairies_%28ISRC_USUAN1100270%29.oga', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  sneaky: { title: 'Sneaky Snitch', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:Sneaky_Snitch_by_Kevin_MacLeod.ogg', license: 'CC BY 4.0', licenseUrl: CC_BY_4 },
  triumph: { title: 'Deck the Halls', author: 'United States Air Force Band', source: 'https://commons.wikimedia.org/wiki/File:Deck_the_Halls_%28USAFB_Concert_Band%29_-_abridged.ogg', license: PD },
  circus: { title: 'Circus Tent', author: 'Kevin MacLeod (incompetech.com)', source: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100769', license: 'CC BY 4.0', licenseUrl: CC_BY_4 },
  castle: { title: 'Graveyard Shift', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:Graveyard_Shift_(ISRC_USUAN1700044).mp3', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  accordion: { title: 'Jingle Bells (Calm)', author: 'Kevin MacLeod (incompetech.com)', source: 'https://commons.wikimedia.org/wiki/File:Jingle_Bells_%28Calm%29_%28ISRC_USUAN1100188%29.mp3', license: 'CC BY 3.0', licenseUrl: CC_BY_3 },
  tension: { title: 'Oh Christmas Tree', author: 'United States Air Force Heartland of America Band', source: 'https://commons.wikimedia.org/wiki/File:Oh_Christmas_Tree_-_Raptor_-_United_States_Air_Force_Heartland_of_America_Band.mp3', license: PD },
  waltz: { title: 'Blomstervalsen (Tjajkovskij)', author: 'The U.S. Army Band "Pershing\'s Own"', source: 'https://commons.wikimedia.org/wiki/File:P.I._Tchaikovsky%27s_Waltz_of_the_Flowers_Performed_by_The_U.S._Army_Band,_c._2019.mp3', license: PD },
  oratorio: { title: 'Jauchzet, frohlocket! (Bach, Juloratoriet)', author: 'United States Air Force Academy Band', source: 'https://commons.wikimedia.org/wiki/File:Jauchzet,_frohlocket!_-_Stellar_Brass_-_United_States_Air_Force_Academy_Band.mp3', license: PD },
};

const LOTTIE: Credit = { kind: 'Animation', title: 'Animerad figur', author: 'LottieFiles', source: 'https://lottiefiles.com/', license: 'Lottie Simple License', licenseUrl: 'https://lottiefiles.com/page/license' };

/** Upphovet till det som syns och hörs i steget. Egen bild eller egen musik från biblioteket har sina uppgifter där. */
export function stepCredits(step: AdventureStepView, theme: AdventureTheme, animated: boolean): Credit[] {
  const out: Credit[] = [];
  const scene = step.mediaId ? null : theme === 'albert' && step.kind === 'reward' ? HAGA : SCENES[step.scene];
  if (scene && (theme !== 'albert' || step.kind === 'reward' || step.scene === 'studio')) out.push({ kind: 'Bakgrund', ...scene });
  const music = step.audioId ? null : MUSIC[step.music];
  if (music) out.push({ kind: 'Musik', ...music });
  if (animated && !step.figureMediaId) out.push(LOTTIE);
  if (step.kind === 'video' && step.videoId)
    out.push({ kind: 'Filmklipp', title: step.title || 'Filmklipp', author: 'Rättighetsinnehavaren, inbäddat från YouTube', source: `https://www.youtube.com/watch?v=${step.videoId}`, license: 'Visas via YouTubes inbäddning' });
  return out;
}

/** Informationsknappen i popupens hörn och rutan med fullständigt upphov. */
export function CreditsInfo({ credits }: { credits: Credit[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Escape stänger rutan, inte luckan.
      e.stopPropagation();
      setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    window.addEventListener('keydown', esc, true);
    return () => {
      document.removeEventListener('pointerdown', away);
      window.removeEventListener('keydown', esc, true);
    };
  }, [open]);
  if (!credits.length) return null;
  return (
    <div className="credits-info" ref={box}>
      <button type="button" className="credits-info__button" aria-expanded={open} aria-label="Om bilder, musik och film" title="Om bilder, musik och film" onClick={() => setOpen((o) => !o)}>
        i
      </button>
      {open && (
        <div className="credits-info__panel" role="dialog" aria-label="Upphov">
          <strong>Bilder, musik och film</strong>
          <dl>
            {credits.map((c, i) => (
              <div key={i}>
                <dt>{c.kind}</dt>
                <dd>
                  <a href={c.source} target="_blank" rel="noreferrer">
                    {c.title}
                  </a>
                  <br />
                  {c.author} ·{' '}
                  {c.licenseUrl ? (
                    <a href={c.licenseUrl} target="_blank" rel="noreferrer">
                      {c.license}
                    </a>
                  ) : (
                    c.license
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
