import { describe, expect, it } from 'vitest';
import { sameAnswer } from '../src/services/answers.js';

describe('rättning av fria svar', () => {
  it.each([
    ['SPÖKTIMMEN', 'SPÖKTIMME'], ['spöktimmar', 'SPÖKTIMME'], ['en spöktimme!', 'SPÖKTIMME'], ['spök-timme', 'SPÖKTIMME'],
    ['spoktimmen', 'SPÖKTIMME'], ['spöktime', 'SPÖKTIMME'], ['spökitmme', 'SPÖKTIMME'], ['spöktimme', 'SPÖKTIMMEN'],
    ['nyckelhålet', 'NYCKELHÅL'], ['Greven', 'GREVE'], ['grevens', 'GREVE'], ['grevar', 'GREVE'], ['spindelnätet', 'SPINDELNÄT'],
    ['spegeln', 'SPEGEL'], ['speglar', 'SPEGEL'], ['rustningen', 'RUSTNING'], ['rustningar', 'RUSTNING'], ['snögubben', 'SNÖGUBBE'],
    ['tornet', 'TORN'], ['ett torn', 'TORN'], ['lönngången', 'LÖNNGÅNG'], ['skuggorna', 'SKUGGA'], ['1996', '1996'],
  ])('%s godkänns för %s', (given, expected) => expect(sameAnswer(given, expected)).toBe(true));

  it.each([
    ['', 'TORN'], ['...', 'TORN'], ['en', 'TORN'], ['horn', 'TORN'], ['torp', 'TORN'], ['segel', 'SPEGEL'], ['grevinna', 'GREVE'], ['spöke', 'SPÖKTIMME'],
    ['timme', 'SPÖKTIMME'], ['spindel', 'SPINDELNÄT'], ['nyckel', 'NYCKELHÅL'], ['snöboll', 'SNÖGUBBE'], ['skog', 'SKUGGA'], ['gång', 'LÖNNGÅNG'], ['1997', '1996'],
  ])('%s underkänns för %s', (given, expected) => expect(sameAnswer(given, expected)).toBe(false));
});
