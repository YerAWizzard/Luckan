import { mediaUrl } from '../../api';
import { Dialog } from './quiz/QuizParts';
import { Subtitle, splitSub } from './subtitle';
import './castline.css';

type Cast = { name: string; mediaId: string | null }[] | undefined;
/** Samma igenkänning av talaren som scripts/english-voice.py (SPEAKER): "Namn: text". */
const SPEAKER = /^[A-ZÅÄÖ][^:\n."]{0,39}$/;

/** En replik "Namn: text" delad i talare och text. Utan namn (eller med okänt namn som inte liknar ett) är hela raden texten. */
export function splitSpeaker(raw: string, cast?: Cast): { name: string; text: string } {
  const t = raw.trim();
  const m = /^([^:\n]{1,40}):\s*([\s\S]+)$/.exec(t);
  if (m && (SPEAKER.test(m[1]) || (cast ?? []).some((c) => c.name === m[1].trim()))) return { name: m[1].trim(), text: m[2] };
  return { name: '', text: t };
}

/**
 * Texten som rösten läser: replikens text UTAN namnet och utan [taggar]. Samma nyckel som scripts/english-voice.py
 * (voice_key på texten efter "Namn:" med alla [taggar] borttagna), så att inspelningen hittas av voiceUrl.
 */
export function spokenText(raw: string): string {
  return splitSpeaker(raw).text.replace(/\s*\[[^\]]*\]/g, '').trim();
}

/**
 * En replik "Namn: text" med talarens porträtt ur casten (om bilden finns) och namnet i Dialog. Rader utan namn visas med
 * fallbackSpeaker. [undertext: …] visas som undertext; övriga taggar visas inte. Delas av vyvarianten dance och stations.
 */
export function CastLine({ line, cast, fallbackSpeaker, className = '' }: { line: string; cast?: Cast; fallbackSpeaker?: string; className?: string }) {
  const { name, text: raw } = splitSpeaker(line, cast);
  const { text, sub } = splitSub(raw);
  const shown = text.replace(/\s*\[[^\]]*\]/g, '').trim();
  const portrait = (cast ?? []).find((c) => c.name === name)?.mediaId ?? null;
  if (!shown) return null;
  return (
    <div className={`castline ${className}`}>
      {portrait && <img className="castline__portrait" src={mediaUrl(portrait)} alt="" draggable={false} />}
      <Dialog speaker={name || fallbackSpeaker || undefined} className="castline__dialog">
        {shown}
        <Subtitle text={sub} />
      </Dialog>
    </div>
  );
}
