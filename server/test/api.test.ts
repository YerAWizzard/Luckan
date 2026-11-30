import { describe, expect, it, beforeAll } from 'vitest';
import request from 'supertest';
import { H, PNG_1x1, setup } from './helpers.js';
import { defaultPositions } from '../src/services/layout.js';
import { todayIn, addYears } from '../src/lib/dates.js';

type Agent = Awaited<ReturnType<ReturnType<typeof setup>['login']>>;

describe('hjälpfunktioner', () => {
  it('räknar dagens datum i Europe/Stockholm', () => {
    // 23:30 UTC den 30 nov är redan 1 dec i Stockholm.
    expect(todayIn(new Date('2026-11-30T23:30:00Z'), 'Europe/Stockholm')).toBe('2026-12-01');
    expect(addYears('2028-02-29', 1)).toBe('2029-02-28');
  });
  it('standardplacering håller luckorna inom bilden', () => {
    for (const p of defaultPositions(25, 16 / 10)) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.x + p.w).toBeLessThanOrEqual(1.0001);
      expect(p.y + p.h).toBeLessThanOrEqual(1.0001);
    }
  });
});

describe('Adventskalendern API', () => {
  const t = setup('2026-12-05T10:00:00+01:00');
  let admin: Agent, frida: Agent, olle: Agent;
  let fridaInfo: { id: string; code: string }, olleInfo: { id: string; username: string; password: string; code: string };
  let adminInfo: { username: string; password: string; code: string };
  let calId: string;
  let doors: { id: string; label: string; seq: number }[];

  beforeAll(async () => {
    const ownerA = await t.owner('Familjen A');
    adminInfo = await t.user(ownerA, 'admin', 'admin');
    fridaInfo = await t.user(ownerA, 'frida', 'member');
    olleInfo = await t.user(ownerA, 'olle', 'member');
    admin = await t.login(adminInfo);
    frida = await t.loginCode(fridaInfo.code);
    olle = await t.login(olleInfo);

    const created = await admin.post('/api/admin/calendars').set(H).send({ name: 'Jul 2026', year: 2026 });
    expect(created.status).toBe(201);
    calId = created.body.id;
    const full = await admin.get(`/api/admin/calendars/${calId}`);
    doors = full.body.doors;
  });

  it('skapar 25 standardluckor 1–25 december', () => {
    expect(doors).toHaveLength(25);
    expect(doors[0].label).toBe('1');
    expect(doors[24].label).toBe('25');
  });

  it('kräver CSRF-header för ändrande anrop', async () => {
    const res = await admin.post('/api/admin/calendars').send({ name: 'X', year: 2026 });
    expect(res.status).toBe(403);
  });

  it('nekar fel lösenord och spärrar efter upprepade försök', async () => {
    for (let i = 0; i < 5; i++) {
      const res = await request(t.app).post('/api/auth/login').set(H).send({ username: 'olle', password: 'fel-lösenord-1' });
      expect(res.status).toBe(401);
    }
    const blocked = await request(t.app).post('/api/auth/login').set(H).send({ username: 'olle', password: olleInfo.password });
    expect(blocked.status).toBe(429);
  });

  it('personlig kod ger aldrig administratörsbehörighet', async () => {
    const adminViaCode = await t.loginCode(adminInfo.code);
    const me = await adminViaCode.get('/api/auth/me');
    expect(me.body.user.isAdmin).toBe(false);
    expect((await adminViaCode.get('/api/admin/calendars')).status).toBe(403);
    expect((await frida.get('/api/admin/users')).status).toBe(403);
    expect((await olle.get('/api/admin/calendars')).status).toBe(403);
  });

  it('opublicerad eller otilldelad kalender syns inte för mottagare', async () => {
    expect((await frida.get('/api/calendars')).body.calendars).toHaveLength(0);
    expect((await frida.get(`/api/calendars/${calId}`)).status).toBe(404);
  });

  it('tilldelning via grupp och publicering', async () => {
    const g = await admin.post('/api/admin/groups').set(H).send({ name: 'Barnen' });
    await admin.put(`/api/admin/groups/${g.body.id}/members`).set(H).send({ userIds: [fridaInfo.id, olleInfo.id] }).expect(200);
    await admin.put(`/api/admin/calendars/${calId}/assignments`).set(H).send({ userIds: [], groupIds: [g.body.id] }).expect(200);
    expect((await frida.get(`/api/calendars/${calId}`)).status).toBe(404); // fortfarande utkast
    await admin.post(`/api/admin/calendars/${calId}/status`).set(H).send({ status: 'published' }).expect(200);
    const list = await frida.get('/api/calendars');
    expect(list.body.calendars.map((c: { id: string }) => c.id)).toEqual([calId]);
  });

  it('lägger in innehåll inklusive presentkort i lucka 1 och 6', async () => {
    const block = (code: string) => ({ type: 'giftcard', data: { title: 'Presentkort', code, value: '100 kr' } });
    await admin.put(`/api/admin/calendars/${calId}/doors/${doors[0].id}/blocks`).set(H).send({
      blocks: [
        { type: 'greeting', data: { title: 'Hej', text: 'Första luckan' } },
        { type: 'rebus', data: { puzzle: '🎄+⭐', answer: 'Julstjärna', hint: 'topp' } },
        block('KOD-LUCKA-1'),
      ],
    }).expect(200);
    await admin.put(`/api/admin/calendars/${calId}/doors/${doors[5].id}/blocks`).set(H).send({ blocks: [block('HEMLIG-FRAMTIDA-KOD')] }).expect(200);
  });

  it('kalendervyn läcker inget innehåll eller framtida koder', async () => {
    const res = await frida.get(`/api/calendars/${calId}`);
    expect(res.status).toBe(200);
    const json = JSON.stringify(res.body);
    expect(json).not.toContain('HEMLIG-FRAMTIDA-KOD');
    expect(json).not.toContain('KOD-LUCKA-1');
    expect(json).not.toContain('Julstjärna');
    const states = res.body.doors.map((d: { state: string }) => d.state);
    expect(states[0]).toBe('openable');
    expect(states[1]).toBe('locked');
    expect(res.body.doors[1].lockReason).toBe('sequence');
    expect(res.body.doors[5].lockReason).toBe('date');
  });

  it('kräver rätt ordning och datum', async () => {
    expect((await frida.post(`/api/calendars/${calId}/doors/${doors[1].id}/open`).set(H)).status).toBe(403);
    const first = await frida.post(`/api/calendars/${calId}/doors/${doors[0].id}/open`).set(H);
    expect(first.status).toBe(200);
    expect(JSON.stringify(first.body)).toContain('KOD-LUCKA-1');
    expect(JSON.stringify(first.body)).not.toContain('Julstjärna'); // rebusens facit skickas inte
    for (let i = 1; i < 5; i++) {
      expect((await frida.post(`/api/calendars/${calId}/doors/${doors[i].id}/open`).set(H)).status).toBe(200);
    }
    // Lucka 6 är låst till 6 december även om 1–5 är öppnade.
    const sixth = await frida.post(`/api/calendars/${calId}/doors/${doors[5].id}/open`).set(H);
    expect(sixth.status).toBe(403);
    expect(JSON.stringify(sixth.body)).not.toContain('HEMLIG-FRAMTIDA-KOD');
    expect((await frida.get(`/api/calendars/${calId}/doors/${doors[5].id}`)).status).toBe(403);
    // Återbesök av öppnad lucka.
    expect((await frida.get(`/api/calendars/${calId}/doors/${doors[0].id}`)).status).toBe(200);
  });

  it('har egen öppningshistorik per användare i gruppkalender', async () => {
    const view = await olle.get(`/api/calendars/${calId}`);
    expect(view.body.doors[0].state).toBe('openable');
    expect(view.body.doors[1].state).toBe('locked');
    expect((await olle.get(`/api/calendars/${calId}/doors/${doors[0].id}`)).status).toBe(403);
  });

  it('kontrollerar rebus på servern', async () => {
    const content = await frida.get(`/api/calendars/${calId}/doors/${doors[0].id}`);
    const rebus = content.body.blocks.find((b: { type: string }) => b.type === 'rebus');
    expect(rebus.data.hasAnswer).toBe(true);
    const wrong = await frida.post(`/api/calendars/${calId}/blocks/${rebus.id}/rebus/check`).set(H).send({ answer: 'tomte' });
    expect(wrong.body.correct).toBe(false);
    const right = await frida.post(`/api/calendars/${calId}/blocks/${rebus.id}/rebus/check`).set(H).send({ answer: ' julstjärna! ' });
    expect(right.body.correct).toBe(true);
    // Olle har inte öppnat luckan och får inte använda blocket.
    expect((await olle.post(`/api/calendars/${calId}/blocks/${rebus.id}/rebus/reveal`).set(H)).status).toBe(403);
  });

  it('presentkort markeras använt separat från öppning', async () => {
    const content = await frida.get(`/api/calendars/${calId}/doors/${doors[0].id}`);
    const gift = content.body.blocks.find((b: { type: string }) => b.type === 'giftcard');
    expect(gift.data.redeemed).toBe(false);
    await frida.put(`/api/calendars/${calId}/blocks/${gift.id}/redeemed`).set(H).send({ redeemed: true }).expect(200);
    const again = await frida.get(`/api/calendars/${calId}/doors/${doors[0].id}`);
    expect(again.body.blocks.find((b: { type: string }) => b.type === 'giftcard').data.redeemed).toBe(true);
  });

  it('förhandsgranskning visar framtida innehåll men registrerar ingen öppning', async () => {
    const prev = await admin.get(`/api/admin/calendars/${calId}/preview/doors/${doors[5].id}`);
    expect(prev.status).toBe(200);
    expect(JSON.stringify(prev.body)).toContain('HEMLIG-FRAMTIDA-KOD');
    const progress = await admin.get(`/api/admin/calendars/${calId}/progress`);
    const adminRow = progress.body.recipients.find((r: { id: string }) => r.id === fridaInfo.id);
    expect(adminRow.openings).toHaveLength(5);
    expect((await frida.get(`/api/admin/calendars/${calId}/preview/doors/${doors[5].id}`)).status).toBe(403);
  });

  it('skyddar bilden bakom en låst lucka', async () => {
    const up = await admin.post('/api/admin/media').set(H).attach('file', PNG_1x1, 'bakom.png').field('category', 'test');
    expect(up.status).toBe(201);
    const mediaId = up.body.media.id;
    await admin.patch(`/api/admin/calendars/${calId}/doors/${doors[5].id}`).set(H).send({ backMediaId: mediaId }).expect(200);
    expect((await frida.get(`/api/media/${mediaId}/file`)).status).toBe(404);
    expect((await admin.get(`/api/media/${mediaId}/file`)).status).toBe(200);
    // Bilden får inte raderas när den används.
    expect((await admin.delete(`/api/admin/media/${mediaId}`).set(H)).status).toBe(409);
    // Efter datum + öppning blir den tillgänglig.
    t.clock.now = new Date('2026-12-06T08:00:00+01:00');
    expect((await frida.post(`/api/calendars/${calId}/doors/${doors[5].id}/open`).set(H)).status).toBe(200);
    expect((await frida.get(`/api/media/${mediaId}/file`)).status).toBe(200);
    expect((await olle.get(`/api/media/${mediaId}/file`)).status).toBe(404);
  });

  it('avvisar filer som inte är bilder eller ljud', async () => {
    const res = await admin.post('/api/admin/media').set(H).attach('file', Buffer.from('<svg onload="alert(1)"></svg>'), 'x.svg');
    expect(res.status).toBe(400);
  });

  it('separerar kalenderägare helt', async () => {
    const ownerB = await t.owner('Familjen B');
    const otherAdmin = await t.login(await t.user(ownerB, 'admin-b', 'admin'));
    expect((await otherAdmin.get(`/api/admin/calendars/${calId}`)).status).toBe(404);
    expect((await otherAdmin.get(`/api/admin/calendars/${calId}/preview/doors/${doors[0].id}`)).status).toBe(404);
    expect((await otherAdmin.patch(`/api/admin/calendars/${calId}`).set(H).send({ name: 'Kapad' })).status).toBe(404);
    expect((await otherAdmin.patch(`/api/admin/users/${fridaInfo.id}`).set(H).send({ active: false })).status).toBe(404);
    expect((await otherAdmin.get(`/api/calendars/${calId}`)).status).toBe(404);
    const users = await otherAdmin.get('/api/admin/users');
    expect(users.body.users.map((u: { username: string }) => u.username)).toEqual(['admin-b']);
    const media = await admin.get('/api/admin/media');
    const someMedia = media.body.media[0].id;
    expect((await otherAdmin.get(`/api/media/${someMedia}/file`)).status).toBe(404);
    // Kan inte heller tilldela främmande användare eller använda främmande bilder.
    const own = await otherAdmin.post('/api/admin/calendars').set(H).send({ name: 'B', year: 2026 });
    expect((await otherAdmin.put(`/api/admin/calendars/${own.body.id}/assignments`).set(H).send({ userIds: [fridaInfo.id], groupIds: [] })).status).toBe(404);
    expect((await otherAdmin.patch(`/api/admin/calendars/${own.body.id}`).set(H).send({ bgDesktopMediaId: someMedia })).status).toBe(404);
  });

  it('bonuslucka sorteras in efter datum', async () => {
    const res = await admin.post(`/api/admin/calendars/${calId}/doors`).set(H).send({ label: 'Första advent', openDate: '2026-11-29', isBonus: true });
    expect(res.status).toBe(201);
    const full = await admin.get(`/api/admin/calendars/${calId}`);
    expect(full.body.doors[0].label).toBe('Första advent');
    expect(full.body.doors).toHaveLength(26);
  });

  it('duplicerar kalender till nästa år som utkast', async () => {
    const res = await admin.post(`/api/admin/calendars/${calId}/duplicate`).set(H).send({ yearShift: 1 });
    const copy = await admin.get(`/api/admin/calendars/${res.body.id}`);
    expect(copy.body.calendar.status).toBe('draft');
    expect(copy.body.calendar.year).toBe(2027);
    expect(copy.body.doors.find((d: { label: string }) => d.label === '1').openDate).toBe('2027-12-01');
  });

  it('återkallad kod fungerar inte längre', async () => {
    const codes = await admin.get(`/api/admin/users/${fridaInfo.id}/codes`);
    await admin.delete(`/api/admin/users/${fridaInfo.id}/codes/${codes.body.codes[0].id}`).set(H).expect(200);
    expect((await request(t.app).post('/api/auth/code').set(H).send({ code: fridaInfo.code })).status).toBe(401);
    expect((await frida.get('/api/calendars')).status).toBe(401); // kodsessioner avslutas vid återkallning
  });
});
