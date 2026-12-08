import { describe, expect, it } from 'vitest';
import { isSubtitleCandidate, rewardVoucherText, voucherKicker } from '../src/services/vouchers.js';

describe('voucherstandarden', () => {
  it('tar bort lucknummer och emoji ur överraden', () => {
    expect(voucherKicker('CHRISTMAS VOUCHER · 001 🎁')).toBe('CHRISTMAS VOUCHER');
    expect(voucherKicker('EXKLUSIV JULVOUCHER · LUCKA 3')).toBe('EXKLUSIV JULVOUCHER');
    expect(voucherKicker('ROYAL VOUCHER')).toBe('ROYAL VOUCHER');
  });

  it('använder gåvans namn och korta beskrivning när de är ifyllda', () => {
    const v = rewardVoucherText({ kicker: 'TIDSRESEVOUCHER · LUCKA 6', title: 'Julfilm i tid och rum', value: 'En filmkväll med varm choklad', text: 'Lång berättelse…', voucherTitle: 'Filmkväll med varm choklad', voucherText: 'En mysig filmkväll.' });
    expect(v).toEqual({ kicker: 'TIDSRESEVOUCHER', title: 'Filmkväll med varm choklad', subtitle: 'Julfilm i tid och rum', text: 'En mysig filmkväll.' });
  });

  it('härleder rubrik och text för äldre luckor utan de nya fälten', () => {
    expect(rewardVoucherText({ title: 'Dinner at Pinchos', value: 'Any day of the week', text: 'En mysig middag tillsammans – du väljer dagen, jag bjuder!' })).toMatchObject({
      title: 'Dinner at Pinchos',
      subtitle: 'Any day of the week',
      text: 'En mysig middag tillsammans – du väljer dagen, jag bjuder!',
    });
    // Julklappens namn och text går före rubriken; versalrubriker blir vanlig skrift; långa berättelser tas inte med.
    const long = 'x'.repeat(200);
    expect(rewardVoucherText({ title: 'JULMYS I HAGA', value: 'Lördag 5 december', text: long })).toMatchObject({ title: 'Julmys i haga', subtitle: '', text: '' });
    expect(rewardVoucherText({ title: 'Kort', gift: { title: 'Paketet', text: 'Det som finns i paketet.' }, text: long })).toMatchObject({ title: 'Paketet', subtitle: 'Kort', text: 'Det som finns i paketet.' });
  });

  it('använder aldrig avsändare eller datum som underrubrik, men den ifyllda underrubriken går först', () => {
    expect(isSubtitleCandidate('Från: Vätten, Kleva och Dorabella')).toBe(false);
    expect(isSubtitleCandidate('Bokningsdatum: Onsdag 16 december 2026')).toBe(false);
    expect(isSubtitleCandidate('Lördag 5 december 2026')).toBe(false);
    expect(isSubtitleCandidate('Giltig 12–13 december 2026')).toBe(false);
    expect(isSubtitleCandidate('Any day of the week')).toBe(true);
    expect(isSubtitleCandidate('Även kungligheter behöver sovmorgon!')).toBe(true);
    expect(rewardVoucherText({ title: 'En trollsk jul', value: 'Från: Vätten', voucherTitle: 'En trollsk jul på Kronhuset' }).subtitle).toBe('En trollsk jul');
    expect(rewardVoucherText({ title: 'X', value: 'Från: Vätten', voucherTitle: 'X' }).subtitle).toBe('');
    expect(rewardVoucherText({ title: 'Jul på Liseberg', subtitle: 'Premium', voucherSubtitle: 'Egen' }).subtitle).toBe('Egen');
  });
});
