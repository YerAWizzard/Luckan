import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { H, PNG_1x1, setup } from './helpers.js';

describe('videouppladdning (årsåterblick)', () => {
  it('sparar skyddat, kontrollerar filtypen och stöder Range', async () => {
    const t = setup();
    const owner = await t.owner('Familjen');
    const admin = await t.login(await t.user(owner, 'admin', 'admin'));
    const mp4 = Buffer.concat([Buffer.from('\0\0\0\x18ftypisom', 'latin1'), Buffer.alloc(100)]);

    await admin.post('/api/admin/media/video').set(H).attach('file', PNG_1x1, 'x.mp4').expect(400);
    const up = await admin.post('/api/admin/media/video').set(H).attach('file', mp4, 'klipp.mp4').expect(201);
    expect(up.body.url).toMatch(/^\/api\/protected\/recap\/[\w-]+\.mp4$/);

    await request(t.app).get(up.body.url).expect(401);
    const part = await admin.get(up.body.url).set('Range', 'bytes=0-1').expect(206);
    expect(part.headers['content-type']).toBe('video/mp4');
    expect(part.headers['content-range']).toBe(`bytes 0-1/${mp4.length}`);
  });
});
