import { describe, expect, it } from 'vitest';
import { all, one, run } from '../src/db/index.js';
import { zonedTime } from '../src/lib/dates.js';
import { H, setup } from './helpers.js';

/** Hemlig bonuslucka: den finns inte för mottagaren förrän utlösarluckan är slutförd och överraskningen spelats. */
describe('hemlig bonuslucka', () => {
  it('läcker inte luckan före överraskningen och håller väntetiden', async () => {
    const t = setup('2026-12-24T09:00:00+01:00');
    const ownerId = await t.owner('A');
    const admin = await t.login(await t.user(ownerId, 'admin', 'admin'));
    const member = await t.user(ownerId, 'frida', 'member');

    const calId = (await admin.post('/api/admin/calendars').set(H).send({ name: 'Jul', year: 2026, startDate: '2026-12-23', endDate: '2026-12-24' })).body.id;
    const [trigger, secret] = all<{ id: string; label: string }>(t.db, 'SELECT id, label FROM doors WHERE calendar_id = ? ORDER BY seq', calId);
    const saved = await admin.patch(`/api/admin/calendars/${calId}/doors/${secret.id}`).set(H).send({
      style: { secret: { afterDoor: trigger.label, delay: 0, notBefore: '10:00', minHoursAfterOpen: 2, surprise: { lines: [{ speaker: 'Värden', text: 'Titta!' }] } } },
    });
    expect(saved.status).toBe(200);
    await admin.put(`/api/admin/calendars/${calId}/assignments`).set(H).send({ userIds: [member.id], groupIds: [] });
    expect((await admin.post(`/api/admin/calendars/${calId}/status`).set(H).send({ status: 'published' })).status).toBe(200);
    const agent = await t.login(member);

    const hidden = async () => {
      const view = await agent.get(`/api/calendars/${calId}`);
      expect(view.body.doors.map((d: { id: string }) => d.id)).toEqual([trigger.id]);
      expect(JSON.stringify(view.body)).not.toContain(secret.id);
      expect((await agent.get('/api/calendars')).body.calendars[0].doorCount).toBe(1);
      expect((await agent.post(`/api/calendars/${calId}/doors/${secret.id}/open`).set(H)).status).toBe(404);
    };
    await hidden();
    expect((await agent.get(`/api/calendars/${calId}/surprise`)).body).toEqual({ surprise: null });
    expect((await agent.post(`/api/calendars/${calId}/surprise/${secret.id}/seen`).set(H)).status).toBe(404);

    // Utlösarluckan (utan äventyr) räknas som slutförd när den är öppnad. Före seen syns luckan fortfarande inte.
    expect((await agent.post(`/api/calendars/${calId}/doors/${trigger.id}/open`).set(H)).status).toBe(200);
    const { surprise } = (await agent.get(`/api/calendars/${calId}/surprise`)).body;
    expect(surprise.doorId).toBe(secret.id);
    expect(surprise.lines[0].text).toBe('Titta!');
    await hidden();
    expect((await agent.post(`/api/calendars/${calId}/surprise/${secret.id}/seen`).set(H)).status).toBe(200);

    const door = async () => (await agent.get(`/api/calendars/${calId}`)).body.doors.find((d: { id: string }) => d.id === secret.id);
    const first = await door();
    expect(first).toMatchObject({ state: 'locked', lockReason: 'time' });
    expect(first.secret.waitSeconds).toBeGreaterThan(3600);
    expect(first.style.secret).toBeUndefined();
    expect((await agent.get(`/api/calendars/${calId}/surprise`)).body.surprise).toBeNull();

    // Båda villkoren måste vara uppfyllda: klockslaget räcker inte utan timmarna.
    t.clock.now = new Date('2026-12-24T10:30:00+01:00');
    expect((await door()).state).toBe('locked');
    run(t.db, 'UPDATE door_openings SET first_opened_at = ? WHERE user_id = ? AND door_id = ?', new Date(Date.now() - 3 * 3600_000).toISOString(), member.id, trigger.id);
    expect((await door()).state).toBe('openable');

    // Återställning: luckan göms igen.
    expect((await admin.post(`/api/admin/calendars/${calId}/doors/${secret.id}/secret`).set(H).send({ userId: member.id, action: 'reset' })).status).toBe(200);
    await hidden();
    expect(one(t.db, "SELECT 1 FROM app_settings WHERE key LIKE 'secret:%'")).toBeUndefined();
  });

  it('räknar svensk tid även vid sommartid', () => {
    expect(zonedTime('2026-12-24', '10:00', 'Europe/Stockholm').toISOString()).toBe('2026-12-24T09:00:00.000Z');
    expect(zonedTime('2026-06-24', '10:00', 'Europe/Stockholm').toISOString()).toBe('2026-06-24T08:00:00.000Z');
  });
});
