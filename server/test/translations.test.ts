import { describe, expect, it } from 'vitest';
import { H, setup } from './helpers.js';

describe('Visa svenska översättningar per konto', () => {
  it('är av som standard och ändrar bara det egna kontot', async () => {
    const t = setup();
    const owner = await t.owner('Test');
    const a = await t.user(owner, 'anna', 'member');
    const b = await t.user(owner, 'bo', 'member');
    const sa = await t.login(a);
    const sb = await t.login(b);
    expect((await sa.get('/api/auth/me')).body.user.showTranslations).toBe(false);
    expect((await sa.put('/api/auth/translations').set(H).send({ showTranslations: 'ja' })).status).toBe(400);
    expect((await sa.put('/api/auth/translations').set(H).send({ showTranslations: true })).status).toBe(200);
    expect((await sa.get('/api/auth/me')).body.user.showTranslations).toBe(true);
    expect((await sb.get('/api/auth/me')).body.user.showTranslations).toBe(false);
    expect((await sa.put('/api/auth/translations').set(H).send({ showTranslations: false })).status).toBe(200);
    expect((await sa.get('/api/auth/me')).body.user.showTranslations).toBe(false);
  });
});
