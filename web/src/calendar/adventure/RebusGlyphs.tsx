import type { RebusGlyph } from '../../types';

/** En bild i public (t.ex. /kunglig/rebus-ara.svg) i stället för en emoji. */
const isImage = (pic: string) => pic.startsWith('/');

/**
 * Bildrebusens rad (återanvändbar): bilder och tecken i följd, med små anvisningar under som "−S" eller "Ö=A".
 * En bild är en emoji eller en egen illustration i public. Bara utseende; lösningen rättas på servern.
 */
export function RebusGlyphs({ glyphs }: { glyphs: RebusGlyph[] }) {
  const label = glyphs.map((g) => [g.alt || (g.pic && !isImage(g.pic) ? g.pic : '') || g.text, g.mark].filter(Boolean).join(' ')).join(', ');
  return (
    <div className="rebus-glyphs" role="img" aria-label={label}>
      {glyphs.map((g, i) => (
        <span key={i} className={`rebus-glyph ${g.pic ? '' : 'rebus-glyph--text'}`} aria-hidden="true">
          <span className="rebus-glyph__main">{g.pic && isImage(g.pic) ? <img className="rebus-glyph__img" src={g.pic} alt="" draggable={false} /> : g.pic || g.text}</span>
          {g.mark && <span className="rebus-glyph__mark">{g.mark}</span>}
        </span>
      ))}
    </div>
  );
}
