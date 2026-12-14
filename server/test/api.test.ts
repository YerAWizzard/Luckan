import path from 'node:path';
import fs from 'node:fs';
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
    expect(states.slice(0, 5)).toEqual(Array(5).fill('openable'));
    expect(states.slice(5)).toEqual(Array(20).fill('locked'));
    expect(res.body.doors[5].lockReason).toBe('date');
  });

  it('sparar animationsinställningar i temat och nekar okända animationer', async () => {
    const parade = { mode: 'mixed', enabled: { train: true, sleigh: false }, frequency: 'often' };
    await admin.patch(`/api/admin/calendars/${calId}`).set(H).send({ theme: { backdrop: 'night', parade } }).expect(200);
    expect((await frida.get(`/api/calendars/${calId}`)).body.calendar.theme.parade).toEqual(parade);
    expect((await admin.patch(`/api/admin/calendars/${calId}`).set(H).send({ theme: { parade: { mode: 'ufo' } } })).status).toBe(400);
    expect((await admin.patch(`/api/admin/calendars/${calId}`).set(H).send({ theme: { parade: { enabled: { ufo: true } } } })).status).toBe(400);
    await admin.patch(`/api/admin/calendars/${calId}`).set(H).send({ theme: { backdrop: 'night' } }).expect(200);
  });

  it('öppnar passerade luckor i valfri ordning men aldrig framtida', async () => {
    // Dagens lucka direkt, utan att 1–4 är öppnade.
    expect((await frida.post(`/api/calendars/${calId}/doors/${doors[4].id}/open`).set(H)).status).toBe(200);
    const first = await frida.post(`/api/calendars/${calId}/doors/${doors[0].id}/open`).set(H);
    expect(first.status).toBe(200);
    expect(JSON.stringify(first.body)).toContain('KOD-LUCKA-1');
    expect(JSON.stringify(first.body)).not.toContain('Julstjärna'); // rebusens facit skickas inte
    for (let i = 3; i >= 1; i--) {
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
    expect(view.body.doors.some((d: { state: string }) => d.state === 'opened')).toBe(false);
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

  it('flerstegslucka släpper ett steg i taget och läcker varken facit eller belöning', async () => {
    const url = `/api/admin/calendars/${calId}/doors/${doors[1].id}/blocks`;
    const steps = [
      { id: 'intro', kind: 'story', title: 'Åh nej!' },
      { id: 'r1', kind: 'rebus', title: 'Gåta', parts: [{ picture: '🦉', answer: 'Uggla', pick: 1 }], answers: ['HEMLIGTSVAR'], hints: ['HEMLIG-LEDTRÅD'] },
      { id: 'mellan', kind: 'story', title: 'Inte illa', text: 'HEMLIG-MELLANTEXT' },
      { id: 'gava', kind: 'reward', title: 'Middag', code: 'HEMLIG-BELÖNING' },
    ];
    await admin.put(url).set(H).send({ blocks: [{ type: 'adventure', data: { title: 'Äventyr', steps: [steps[0], steps[0]] } }] }).expect(400);
    await admin.put(url).set(H).send({ blocks: [{ type: 'adventure', data: { title: 'Äventyr', steps } }] }).expect(200);
    const doorUrl = `/api/calendars/${calId}/doors/${doors[1].id}`;
    const read = async () => (await frida.get(doorUrl)).body.blocks[0];
    const block = await read();
    const act = (who: Agent, action: object) => who.post(`/api/calendars/${calId}/blocks/${block.id}/adventure`).set(H).send(action);
    const secrets = /HEMLIG|Uggla/;
    expect(block.data.steps).toHaveLength(1);
    expect(JSON.stringify(block)).not.toMatch(secrets);

    // Att hoppa framåt ger ingenting, och utan öppnad lucka nekas man helt.
    expect((await act(frida, { type: 'answer', stepId: 'r1', answer: 'HEMLIGTSVAR' })).body.adventure.current).toBe(0);
    expect((await act(frida, { type: 'next', stepId: 'mellan' })).body.adventure.current).toBe(0);
    expect((await act(olle, { type: 'next', stepId: 'intro' })).status).toBe(403);

    const atRebus = await act(frida, { type: 'next', stepId: 'intro' });
    expect(atRebus.body.adventure.current).toBe(1);
    expect(JSON.stringify(atRebus.body)).not.toMatch(secrets);
    expect((await act(frida, { type: 'next', stepId: 'r1' })).body.adventure.current).toBe(1);
    const part = await act(frida, { type: 'part', stepId: 'r1', index: 0, answer: ' uggla ' });
    expect(part.body.correct).toBe(true);
    expect(part.body.adventure.steps[1].parts[0].letter).toBe('U');
    expect((await act(frida, { type: 'hint', stepId: 'r1' })).body.adventure.steps[1].hints).toEqual(['HEMLIG-LEDTRÅD']);
    const wrong = await act(frida, { type: 'answer', stepId: 'r1', answer: 'fel' });
    expect(wrong.body.correct).toBe(false);
    expect(wrong.body.adventure.current).toBe(1);
    const redeemUrl = `/api/calendars/${calId}/blocks/${block.id}/redeemed`;
    expect((await frida.put(redeemUrl).set(H).send({ redeemed: true })).status).toBe(403);
    // Mina vouchers visar inte belöningen förrän den är nådd.
    const vouchersUrl = `/api/calendars/${calId}/vouchers`;
    expect(JSON.stringify((await frida.get(vouchersUrl)).body)).not.toContain('HEMLIG-BELÖNING');

    const right = await act(frida, { type: 'answer', stepId: 'r1', answer: 'hemligt-svar' });
    expect(right.body.correct).toBe(true);
    expect(right.body.adventure.current).toBe(2);
    expect(JSON.stringify(right.body)).not.toContain('HEMLIG-BELÖNING');
    expect((await act(frida, { type: 'next', stepId: 'mellan' })).body.adventure.steps[3].code).toBe('HEMLIG-BELÖNING');
    // Läget finns kvar vid nästa besök, och belöningen kan nu markeras använd.
    expect((await read()).data.current).toBe(3);
    expect((await frida.put(redeemUrl).set(H).send({ redeemed: true })).status).toBe(200);
    expect((await read()).data.steps[3].redeemed).toBe(true);
    const vouchers = (await frida.get(vouchersUrl)).body.vouchers as { kind: string; blockId: string; code: string; redeemed: boolean }[];
    expect(vouchers.find((v) => v.kind === 'reward')).toMatchObject({ blockId: block.id, code: 'HEMLIG-BELÖNING', redeemed: true });
    expect(vouchers.find((v) => v.kind === 'giftcard')).toMatchObject({ redeemed: true });
    // Olle har inte öppnat några luckor och har inga vouchers.
    expect((await olle.get(vouchersUrl)).body.vouchers).toEqual([]);

    // Utan rutan syns ingen markering och den kan inte heller sättas. Läget i äventyret finns kvar.
    const saveWith = (redeemable: boolean) =>
      admin.put(url).set(H).send({ blocks: [{ id: block.id, type: 'adventure', data: { title: 'Äventyr', steps: [...steps.slice(0, 3), { ...steps[3], redeemable }] } }] }).expect(200);
    await saveWith(false);
    const hidden = (await read()).data;
    expect(hidden.current).toBe(3);
    expect(hidden.steps[3]).toMatchObject({ redeemable: false, redeemed: false });
    expect((await frida.put(redeemUrl).set(H).send({ redeemed: true })).status).toBe(403);
    await saveWith(true);
    expect((await read()).data.steps[3]).toMatchObject({ redeemable: true, redeemed: true });
  });

  it('äventyr med siffror, pussel och kista avslöjar inget i förväg', async () => {
    const url = `/api/admin/calendars/${calId}/doors/${doors[2].id}/blocks`;
    const rebus = { id: 'a', kind: 'rebus', title: 'Rebus', parts: [], answers: ['SVARETT'], hints: [], digit: 7 };
    const riddle = { id: 'b', kind: 'rebus', title: 'Gåta', parts: [], answers: ['SVARTVÅ'], hints: [], digit: 0 };
    const puzzle = { id: 'c', kind: 'puzzle', title: 'Pussel', pairs: [{ slot: 'Torn', item: 'Öst' }, { slot: 'Kök', item: 'Alf' }], clues: ['En ledtråd'], digit: 4 };
    const chest = { id: 'k', kind: 'chest', title: 'Kistan', hints: ['HEMLIG-KISTLEDTRÅD'] };
    const film = { id: 'v', kind: 'video', title: 'Film', url: 'https://www.youtube.com/watch?v=abcdefghijk' };
    const reward = { id: 'g', kind: 'reward', title: 'Skatt', code: 'HEMLIG-SKATT' };
    const before = (await admin.get(`/api/admin/calendars/${calId}`)).body.doors[2].blocks;
    const save = (steps: object[]) => admin.put(url).set(H).send({ blocks: [{ type: 'adventure', data: { title: 'Slott', theme: 'greveholm', steps } }] });
    expect((await save([rebus, chest, reward])).status).toBe(400);
    expect((await save([rebus, riddle, chest, puzzle])).status).toBe(400);
    expect((await save([{ ...puzzle, digit: 10 }])).status).toBe(400);
    expect((await save([{ ...film, url: 'https://example.com' }])).status).toBe(400);
    expect((await save([{ ...puzzle, pairs: [puzzle.pairs[0], puzzle.pairs[0]] }])).status).toBe(400);
    await save([film, rebus, riddle, puzzle, chest, reward]).expect(200);

    const old = t.clock.now;
    t.clock.now = new Date('2026-12-06T08:00:00+01:00');
    const opened = await frida.post(`/api/calendars/${calId}/doors/${doors[2].id}/open`).set(H);
    const block = opened.body.blocks[0];
    expect(block.data).toMatchObject({ theme: 'greveholm', digits: [null, null, null] });
    expect(block.data.steps[0].videoId).toBe('abcdefghijk');
    const act = async (action: object) => (await frida.post(`/api/calendars/${calId}/blocks/${block.id}/adventure`).set(H).send(action)).body;

    // Koden fungerar inte innan utmaningarna är lösta, även om någon gissar den.
    expect(await act({ type: 'answer', stepId: 'k', answer: '704' })).toMatchObject({ correct: null, adventure: { current: 0 } });
    const atRebus = await act({ type: 'next', stepId: 'v' });
    expect(atRebus.adventure.steps[1].digit).toBeNull();
    expect(JSON.stringify(atRebus)).not.toMatch(/SVAR|HEMLIG|"digit":7/);
    expect((await act({ type: 'answer', stepId: 'a', answer: 'svarett' })).adventure.digits).toEqual([7, null, null]);
    expect((await act({ type: 'answer', stepId: 'b', answer: 'svartvå' })).adventure.digits).toEqual([7, 0, null]);

    const wrong = await act({ type: 'arrange', stepId: 'c', order: ['Alf', 'Öst'] });
    expect(wrong.correct).toBe(false);
    expect(wrong.adventure.steps[3]).toMatchObject({ slots: ['Torn', 'Kök'], items: ['Alf', 'Öst'], order: null, digit: null });
    expect(wrong.adventure.steps[3]).not.toHaveProperty('pairs');
    expect((await act({ type: 'arrange', stepId: 'c', order: ['Öst'] })).correct).toBe(false);
    expect((await act({ type: 'answer', stepId: 'c', answer: 'Öst' })).correct).toBeNull();
    expect((await act({ type: 'next', stepId: 'c' })).adventure.current).toBe(3);
    const solved = await act({ type: 'arrange', stepId: 'c', order: ['Öst', 'Alf'] });
    expect(solved).toMatchObject({ correct: true, adventure: { current: 4, digits: [7, 0, 4] } });
    expect(JSON.stringify(solved)).not.toContain('HEMLIG');

    expect((await act({ type: 'next', stepId: 'k' })).adventure.current).toBe(4);
    expect((await act({ type: 'arrange', stepId: 'k', order: ['7', '0', '4'] })).correct).toBeNull();
    const bad = await act({ type: 'answer', stepId: 'k', answer: '407' });
    expect(bad.correct).toBe(false);
    expect(JSON.stringify(bad)).not.toContain('HEMLIG');
    const redeem = () => frida.put(`/api/calendars/${calId}/blocks/${block.id}/redeemed`).set(H).send({ redeemed: true });
    expect((await redeem()).status).toBe(403);
    expect((await act({ type: 'hint', stepId: 'k' })).adventure.steps[4].hints).toEqual(['HEMLIG-KISTLEDTRÅD']);
    const open = await act({ type: 'answer', stepId: 'k', answer: '704' });
    expect(open).toMatchObject({ correct: true, adventure: { current: 5 } });
    expect(open.adventure.steps[5].code).toBe('HEMLIG-SKATT');
    expect((await redeem()).status).toBe(200);

    // Återställ så att övriga tester ser samma kalender.
    t.clock.now = old;
    await admin.put(url).set(H).send({ blocks: before }).expect(200);
  });

  it('förhandsgranskar en flerstegslucka utan att spara', async () => {
    const full = await admin.get(`/api/admin/calendars/${calId}/preview/doors/${doors[1].id}`);
    const url = `/api/admin/calendars/${calId}/preview/blocks/${full.body.blocks[0].id}/adventure`;
    const start = await admin.post(url).set(H).send({});
    expect(start.body.adventure.current).toBe(0);
    const next = await admin.post(url).set(H).send({ progress: start.body.progress, action: { type: 'next', stepId: 'intro' } });
    expect(next.body.adventure.current).toBe(1);
    expect((await admin.post(url).set(H).send({})).body.adventure.current).toBe(0);
    expect((await frida.post(url).set(H).send({})).status).toBe(403);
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

  it('lämnar bara ut skyddat material till inloggade', async () => {
    const dir = path.join(t.config.protectedDirs[0], 'hp');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'hedwig.mp3'), Buffer.alloc(2048, 1));
    expect((await request(t.app).get('/api/protected/hp/hedwig.mp3')).status).toBe(401);
    const ok = await frida.get('/api/protected/hp/hedwig.mp3');
    expect(ok.status).toBe(200);
    expect(ok.headers['cache-control']).toBe('private, no-cache');
    expect((await frida.get('/api/protected/hp/hedwig.mp3').set('Range', 'bytes=0-99')).status).toBe(206);
    expect((await frida.get('/api/protected/hp/saknas.mp3')).status).toBe(404);
    expect((await frida.get('/api/protected/hp/%2e%2e/%2e%2e/secrets.json')).status).toBe(404);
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

  it('administratören ändrar öppnad status för flera rutor samtidigt', async () => {
    const url = `/api/admin/calendars/${calId}/progress`;
    const act = (action: string, userIds: string[], d: number[], extra: object = {}) =>
      admin.post(url).set(H).send({ action, userIds, doorIds: d.map((i) => doors[i].id), ...extra });
    const stateOf = async (agent: Agent, d: number) => (await agent.get(`/api/calendars/${calId}`)).body.doors.find((x: { id: string }) => x.id === doors[d].id).state;
    await act('open', [fridaInfo.id, olleInfo.id], [2, 3]).expect(200);
    expect(await stateOf(frida, 3)).toBe('opened');
    expect(await stateOf(olle, 2)).toBe('opened');
    await act('unopen', [fridaInfo.id, olleInfo.id], [2, 3], { reset: true }).expect(200);
    expect(await stateOf(frida, 3)).toBe('openable');
    expect(await stateOf(olle, 2)).toBe('openable');
    // Behåll respektive nollställ använda presentkort.
    const used = async () => (await admin.get(url)).body.recipients.find((x: { id: string }) => x.id === fridaInfo.id).redemptions.filter((x: { doorId: string }) => x.doorId === doors[5].id).length;
    const full = await frida.get(`/api/calendars/${calId}/doors/${doors[5].id}`);
    await frida.put(`/api/calendars/${calId}/blocks/${full.body.blocks[0].id}/redeemed`).set(H).send({ redeemed: true }).expect(200);
    await act('unopen', [fridaInfo.id], [5]).expect(200);
    expect(await used()).toBe(1);
    await act('unopen', [fridaInfo.id], [5], { reset: true }).expect(200);
    expect(await used()).toBe(0);
    // Behörighet och validering.
    await frida.post(url).set(H).send({ action: 'open', userIds: [fridaInfo.id], doorIds: [doors[3].id] }).expect(403);
    const other = await t.login(await t.user(await t.owner('Familjen C'), 'admin-c', 'admin'));
    await other.post(url).set(H).send({ action: 'open', userIds: [fridaInfo.id], doorIds: [doors[3].id] }).expect(404);
    const stranger = await t.user(await t.owner('Familjen D'), 'frammande', 'member');
    await act('unlock', [fridaInfo.id, stranger.id], [20]).expect(404);
    expect(await stateOf(frida, 20)).toBe('locked'); // inget ändrades
    await act('explode', [fridaInfo.id], [3]).expect(400);
  });

  it('Öppna och slutför: äventyret förs till belöningen, framsteg behålls och ingen inlösen registreras', async () => {
    const url = `/api/admin/calendars/${calId}/progress`;
    const steps = [
      { id: 'intro', kind: 'story', title: 'Start' },
      { id: 'gata', kind: 'rebus', title: 'Gåta', parts: [{ picture: '🦉', answer: 'Uggla', pick: 1 }], answers: ['SVAR'], hints: ['Ledtråd'] },
      { id: 'val', kind: 'choice', title: 'Välj', alternatives: [{ label: 'Pizza' }, { label: 'Tacos' }] },
      { id: 'pris', kind: 'reward', title: 'Middag', text: 'Det blir {val}', code: 'KOD-123' },
    ];
    const door = doors[3];
    await admin.put(`/api/admin/calendars/${calId}/doors/${door.id}/blocks`).set(H).send({ blocks: [{ type: 'adventure', data: { title: 'Äventyr', steps } }] }).expect(200);
    const status = async (userId: string) => {
      const body = (await admin.get(url)).body;
      const r = body.recipients.find((x: { id: string }) => x.id === userId);
      return { hasAdventure: body.adventureDoors.includes(door.id), completed: r.completedDoors.includes(door.id), opened: r.openings.some((o: { doorId: string }) => o.doorId === door.id), redemptions: r.redemptions.length };
    };
    // Frida har börjat själv: intro klar och en ledtråd tagen.
    await admin.post(url).set(H).send({ action: 'open', userIds: [fridaInfo.id], doorIds: [door.id] }).expect(200);
    const block = (await frida.get(`/api/calendars/${calId}/doors/${door.id}`)).body.blocks[0];
    const act = (action: object) => frida.post(`/api/calendars/${calId}/blocks/${block.id}/adventure`).set(H).send(action);
    await act({ type: 'next', stepId: 'intro' });
    await act({ type: 'hint', stepId: 'gata' });
    expect(await status(fridaInfo.id)).toMatchObject({ hasAdventure: true, opened: true, completed: false });
    const redeemedBefore = (await status(fridaInfo.id)).redemptions;

    // Bara öppna (Olle) slutför ingenting; Öppna och slutför (båda) gör det.
    await admin.post(url).set(H).send({ action: 'open', userIds: [olleInfo.id], doorIds: [door.id] }).expect(200);
    expect(await status(olleInfo.id)).toMatchObject({ opened: true, completed: false });
    await admin.post(url).set(H).send({ action: 'complete', userIds: [fridaInfo.id, olleInfo.id], doorIds: [door.id] }).expect(200);
    expect(await status(fridaInfo.id)).toMatchObject({ opened: true, completed: true, redemptions: redeemedBefore });
    expect(await status(olleInfo.id)).toMatchObject({ opened: true, completed: true });

    // Administratören syns utan tilldelning (först, markerad) och kan också få luckor öppnade och slutförda.
    const listed = (await admin.get(url)).body.recipients as { id: string; displayName: string; admin: boolean }[];
    const me = listed.find((x) => x.admin);
    expect(me).toBeTruthy();
    expect(listed[0].admin).toBe(true);
    expect(listed.filter((x) => !x.admin).every((x) => x.admin === false)).toBe(true);
    await admin.post(url).set(H).send({ action: 'complete', userIds: [me!.id], doorIds: [door.id] }).expect(200);
    expect(await status(me!.id)).toMatchObject({ opened: true, completed: true });
    await admin.post(url).set(H).send({ action: 'unopen', userIds: [me!.id], doorIds: [door.id], reset: true }).expect(200);

    // Mottagaren ser belöningen, ledtråden finns kvar och framstegen är inte markerade som test.
    const view = (await frida.get(`/api/calendars/${calId}/doors/${door.id}`)).body.blocks[0].data;
    expect(view.current).toBe(3);
    expect(JSON.stringify(view)).toContain('KOD-123');
    expect(JSON.stringify(view)).toContain('Det blir Pizza');
    expect(view.steps[1].hints).toEqual(['Ledtråd']);
    expect(JSON.stringify(view)).not.toMatch(/"test":true/);
    // Belöningen kan sedan lösas in av mottagaren som en riktig vinst.
    expect((await frida.put(`/api/calendars/${calId}/blocks/${block.id}/redeemed`).set(H).send({ redeemed: true })).body).toEqual({ redeemed: true });
    expect((await status(fridaInfo.id)).redemptions).toBe(redeemedBefore + 1);

    // Att slutföra igen ändrar ingenting; börja om nollställer slutförandet.
    await admin.post(url).set(H).send({ action: 'complete', userIds: [fridaInfo.id], doorIds: [door.id] }).expect(200);
    expect((await status(fridaInfo.id)).redemptions).toBe(redeemedBefore + 1);
    // Markera som ej öppnad behåller framstegen, och det syns i statusen; börja om tar bort dem.
    const started = async (userId: string) => ((await admin.get(url)).body.recipients.find((x: { id: string }) => x.id === userId).startedDoors as string[]).includes(door.id);
    await admin.post(url).set(H).send({ action: 'unopen', userIds: [fridaInfo.id], doorIds: [door.id] }).expect(200);
    expect(await status(fridaInfo.id)).toMatchObject({ opened: false, completed: true });
    expect(await started(fridaInfo.id)).toBe(true);
    await admin.post(url).set(H).send({ action: 'unopen', userIds: [fridaInfo.id, olleInfo.id], doorIds: [door.id], reset: true }).expect(200);
    expect(await status(fridaInfo.id)).toMatchObject({ opened: false, completed: false, redemptions: redeemedBefore });
    expect(await started(fridaInfo.id)).toBe(false);
  });

  it('Val: svar och värde är tomma före valet, rätt efter, och {val} blir värdet', async () => {
    const url = `/api/admin/calendars/${calId}/progress`;
    const door = doors[3];
    const steps = [
      { id: 'val', kind: 'choice', title: 'Välj', alternatives: [{ label: 'Vanlig', reply: 'Bra val', text: 'Beskrivning', value: 'Vanlig film' }, { label: 'Hemlig', reply: 'Överraskning!', value: 'Hemliga filmen' }] },
      { id: 'pris', kind: 'reward', title: 'Biljett', text: 'Du ser {val}', voucherText: 'Biobiljett till {val}', code: 'KOD-9' },
    ];
    await admin.put(`/api/admin/calendars/${calId}/doors/${door.id}/blocks`).set(H).send({ blocks: [{ type: 'adventure', data: { title: 'Val', steps } }] }).expect(200);
    await admin.post(url).set(H).send({ action: 'open', userIds: [fridaInfo.id], doorIds: [door.id] }).expect(200);
    const get = async () => (await frida.get(`/api/calendars/${calId}/doors/${door.id}`)).body.blocks[0];
    const block = await get();
    const before = block.data.steps[0].alternatives;
    expect(before.map((a: { reply: string; value: string }) => [a.reply, a.value])).toEqual([['', ''], ['', '']]);
    expect(JSON.stringify(block.data)).not.toContain('Hemliga filmen');
    await frida.post(`/api/calendars/${calId}/blocks/${block.id}/adventure`).set(H).send({ type: 'answer', stepId: 'val', answer: '1' }).expect(200);
    const after = (await get()).data.steps[0];
    expect(after.chosen).toBe(1);
    expect(after.alternatives.map((a: { reply: string; value: string }) => [a.reply, a.value])).toEqual([['', ''], ['Överraskning!', 'Hemliga filmen']]);
    await frida.post(`/api/calendars/${calId}/blocks/${block.id}/adventure`).set(H).send({ type: 'next', stepId: 'val' }).expect(200);
    const reward = (await get()).data.steps[1];
    expect(reward.text).toBe('Du ser Hemliga filmen');
    expect(reward.voucherText).toBe('Biobiljett till Hemliga filmen');
    await admin.post(url).set(H).send({ action: 'unopen', userIds: [fridaInfo.id], doorIds: [door.id], reset: true }).expect(200);
  });

  it('låser upp framtida luckor per mottagare och låser dem igen', async () => {
    const url = `/api/admin/calendars/${calId}/progress`;
    const act = (action: string, d: number[]) => admin.post(url).set(H).send({ action, userIds: [olleInfo.id], doorIds: d.map((i) => doors[i].id) });
    const door = (d: number) => `/api/calendars/${calId}/doors/${doors[d].id}`;
    const up = await admin.post('/api/admin/media').set(H).attach('file', PNG_1x1, 'tidig.png');
    const mediaId = up.body.media.id;
    t.db.prepare('UPDATE doors SET back_media_id = ? WHERE id = ?').run(mediaId, doors[22].id);
    try {
      await act('unlock', [22, 23]).expect(200);
      const view = await olle.get(`/api/calendars/${calId}`).expect(200);
      const st = (d: number) => view.body.doors.find((x: { id: string }) => x.id === doors[d].id).state;
      expect([st(22), st(23), st(24)]).toEqual(['openable', 'openable', 'locked']);
      await olle.post(`${door(22)}/open`).set(H).expect(200);
      expect((await olle.get(`/api/media/${mediaId}/file`)).status).toBe(200);
      const progress = (await admin.get(url)).body.recipients.find((x: { id: string }) => x.id === olleInfo.id);
      expect(progress.unlocks.sort()).toEqual([doors[22].id, doors[23].id].sort());
      // Bara Olle påverkas och han får ingen adminbehörighet.
      expect((await frida.post(`${door(22)}/open`).set(H)).status).toBe(403);
      expect((await frida.get(`/api/media/${mediaId}/file`)).status).toBe(404);
      expect((await olle.get('/api/admin/users')).status).toBe(403);
      // Låsa igen: låst och markerad som ej öppnad.
      await act('lock', [22, 23]).expect(200);
      expect((await olle.get(door(22))).status).toBe(403);
      expect((await olle.get(`/api/media/${mediaId}/file`)).status).toBe(404);
      const after = (await admin.get(url)).body.recipients.find((x: { id: string }) => x.id === olleInfo.id);
      expect(after.unlocks).toEqual([]);
      expect(after.openings.some((o: { doorId: string }) => o.doorId === doors[22].id)).toBe(false);
      // Markera framtida lucka som öppnad låser upp den.
      await act('open', [24]).expect(200);
      expect((await olle.get(door(24))).status).toBe(200);
      await act('lock', [24]).expect(200);
      expect((await olle.get(door(24))).status).toBe(403);
    } finally {
      t.db.prepare('UPDATE doors SET back_media_id = NULL WHERE id = ?').run(doors[22].id);
    }
  });

  it('administratören öppnar alla luckor, mottagaren aldrig framtida ens om de står som öppnade', async () => {
    const door = (d: number) => `/api/calendars/${calId}/doors/${doors[d].id}`;
    // Ej tilldelad, men ser och öppnar allt. Via personlig kod gäller mottagarens regler.
    const own = await admin.get(`/api/calendars/${calId}`).expect(200);
    expect(own.body.doors.some((d: { state: string }) => d.state === 'locked')).toBe(false);
    await admin.post(`${door(5)}/open`).set(H).expect(200);
    const full = await admin.get(door(5)).expect(200);
    const viaCode = await t.loginCode(adminInfo.code);
    expect((await viaCode.get(`/api/calendars/${calId}`)).status).toBe(404);
    const other = await t.login(await t.user(await t.owner('Familjen E'), 'admin-e', 'admin'));
    expect((await other.get(`/api/calendars/${calId}`)).status).toBe(404);
    // En framtida lucka som står som öppnad sedan tidigare förblir låst.
    const at = new Date().toISOString();
    t.db.prepare('INSERT OR REPLACE INTO door_openings (user_id, door_id, calendar_id, first_opened_at, last_opened_at, open_count) VALUES (?, ?, ?, ?, ?, 1)').run(fridaInfo.id, doors[20].id, calId, at, at);
    const up = await admin.post('/api/admin/media').set(H).attach('file', PNG_1x1, 'framtida.png');
    expect(up.status).toBeLessThan(300);
    const mediaId = up.body.media.id;
    t.db.prepare('UPDATE doors SET back_media_id = ? WHERE id = ?').run(mediaId, doors[20].id);
    const view = await frida.get(`/api/calendars/${calId}`);
    const locked = view.body.doors.find((d: { id: string }) => d.id === doors[20].id);
    expect(locked).toMatchObject({ state: 'locked', back: null });
    expect((await frida.get(door(20))).status).toBe(403);
    expect((await frida.get(`/api/media/${mediaId}/file`)).status).toBe(404);
    t.db.prepare('UPDATE doors SET open_date = ? WHERE id = ?').run('2026-12-05', doors[20].id);
    expect((await frida.get(`/api/media/${mediaId}/file`)).status).toBe(200);
    t.db.prepare('UPDATE doors SET open_date = ?, back_media_id = NULL WHERE id = ?').run('2026-12-21', doors[20].id);
    t.db.prepare('DELETE FROM door_openings WHERE door_id = ?').run(doors[20].id);
    // Samma sak för själva innehållet.
    const { open_date } = t.db.prepare('SELECT open_date FROM doors WHERE id = ?').get(doors[5].id) as { open_date: string };
    if (full.body.blocks.length) {
      t.db.prepare('INSERT OR REPLACE INTO door_openings (user_id, door_id, calendar_id, first_opened_at, last_opened_at, open_count) VALUES (?, ?, ?, ?, ?, 1)').run(fridaInfo.id, doors[5].id, calId, at, at);
      t.db.prepare('UPDATE doors SET open_date = ? WHERE id = ?').run('2026-12-24', doors[5].id);
      await frida.put(`/api/calendars/${calId}/blocks/${full.body.blocks[0].id}/redeemed`).set(H).send({ redeemed: true }).expect(403);
      t.db.prepare('UPDATE doors SET open_date = ? WHERE id = ?').run(open_date, doors[5].id);
    }
    t.db.prepare('DELETE FROM door_openings WHERE door_id = ?').run(doors[5].id);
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

  it('administratören stänger en lucka: oöppnad igen och egna framsteg borta, mottagarens kvar', async () => {
    const door = doors[1];
    await admin.post(`/api/calendars/${calId}/doors/${door.id}/open`).set(H).expect(200);
    const block = (await admin.get(`/api/calendars/${calId}/doors/${door.id}`)).body.blocks[0];
    const act = (who: Agent) => who.post(`/api/calendars/${calId}/blocks/${block.id}/adventure`).set(H).send({ type: 'next', stepId: 'intro' });
    expect((await act(admin)).body.adventure.current).toBe(1);
    const others = () => t.db.prepare('SELECT COUNT(*) AS n FROM adventure_progress WHERE block_id = ? AND user_id = ?').get(block.id, fridaInfo.id);
    const othersBefore = others();

    // Bara administratörer får stänga luckor.
    expect((await olle.delete(`/api/calendars/${calId}/doors/${door.id}/opening`).set(H)).status).toBe(403);

    const res = await admin.delete(`/api/calendars/${calId}/doors/${door.id}/opening`).set(H).expect(200);
    expect(res.body.blockIds).toEqual([block.id]);
    const view = await admin.get(`/api/calendars/${calId}`);
    expect(view.body.doors.find((d: { id: string }) => d.id === door.id).state).toBe('openable');
    expect((await admin.get(`/api/calendars/${calId}/doors/${door.id}`)).status).toBe(403);

    // Öppnas igen från början.
    const reopened = await admin.post(`/api/calendars/${calId}/doors/${door.id}/open`).set(H).expect(200);
    expect(reopened.body.blocks[0].data.current).toBe(0);
    expect(others()).toEqual(othersBefore);
  });
});
