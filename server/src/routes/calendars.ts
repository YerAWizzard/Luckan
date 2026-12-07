import { Router, type Request } from 'express';
import { z } from 'zod';
import type { Ctx } from '../context.js';
import { all, one, run, tx } from '../db/index.js';
import { auth, clientIp, requireAdmin, requireUser } from '../auth/session.js';
import { logSecurity } from '../lib/audit.js';
import { HttpError, notFound, param, parseBody } from '../lib/http.js';
import { computeDoorStates, getAccessibleCalendar, listAccessibleCalendars } from '../services/access.js';
import { actionSchema, adventureView, applyAction, readAdventure, rewardReached, rewardRedeemable } from '../services/adventure.js';
import { doorContent, findBlockInCalendar, loadProgress, saveProgress } from '../services/calendars.js';
import { normalizeAnswer } from '../services/blocks.js';
import { buildCalendarView } from '../services/view.js';
import { todayIn } from '../lib/dates.js';
import { parseJson } from '../services/rows.js';
import { listVouchers } from '../services/vouchers.js';

/** Mottagarens API. Alla kontroller av datum och tilldelning görs här på servern. */
export function calendarRoutes(ctx: Ctx): Router {
  const r = Router();
  r.use(requireUser);
  r.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  r.get('/', (req, res) => {
    const a = auth(req);
    const cals = listAccessibleCalendars(ctx.db, a);
    res.json({
      calendars: cals.map((c) => {
        const counts = one<{ total: number; opened: number }>(
          ctx.db,
          `SELECT COUNT(*) AS total,
             (SELECT COUNT(*) FROM door_openings o JOIN doors d ON d.id = o.door_id
                WHERE o.calendar_id = ? AND o.user_id = ? AND (? = 1 OR d.open_date <= ?
                  OR EXISTS (SELECT 1 FROM door_unlocks u WHERE u.user_id = o.user_id AND u.door_id = d.id))) AS opened
           FROM doors WHERE calendar_id = ?`,
          c.id,
          a.user.id,
          a.isAdmin ? 1 : 0,
          todayIn(ctx.now(), c.timezone),
          c.id,
        )!;
        return { id: c.id, name: c.name, description: c.description, year: c.year, doorCount: counts.total, openedCount: counts.opened };
      }),
    });
  });

  r.get('/:calendarId', (req, res) => {
    const a = auth(req);
    const cal = getAccessibleCalendar(ctx.db, a, param(req, 'calendarId'));
    const now = ctx.now();
    res.json(buildCalendarView(ctx.db, cal, computeDoorStates(ctx.db, cal, a.user.id, now, a.isAdmin), now));
  });

  function openableDoor(req: Request, mode: 'open' | 'read') {
    const a = auth(req);
    const cal = getAccessibleCalendar(ctx.db, a, param(req, 'calendarId'));
    const states = computeDoorStates(ctx.db, cal, a.user.id, ctx.now(), a.isAdmin);
    const s = states.find((d) => d.door.id === req.params.doorId);
    if (!s) throw notFound('Luckan hittades inte');
    if (s.state === 'locked' || (mode === 'read' && s.state !== 'opened')) {
      throw new HttpError(403, s.state === 'locked' ? 'Den här luckan är inte öppningsbar ännu' : 'Luckan är inte öppnad', { lockReason: s.lockReason ?? 'not-opened' });
    }
    return { a, cal, s };
  }

  r.post('/:calendarId/doors/:doorId/open', (req, res) => {
    const { a, cal, s } = openableDoor(req, 'open');
    const now = new Date().toISOString();
    run(
      ctx.db,
      `INSERT INTO door_openings (user_id, door_id, calendar_id, first_opened_at, last_opened_at, open_count) VALUES (?, ?, ?, ?, ?, 1)
       ON CONFLICT (user_id, door_id) DO UPDATE SET last_opened_at = excluded.last_opened_at, open_count = open_count + 1`,
      a.user.id, s.door.id, cal.id, now, now,
    );
    res.json(doorContent(ctx.db, cal, s.door, { userId: a.user.id }));
  });

  r.get('/:calendarId/doors/:doorId', (req, res) => {
    const { a, cal, s } = openableDoor(req, 'read');
    res.json(doorContent(ctx.db, cal, s.door, { userId: a.user.id }));
  });

  /**
   * Stäng lucka (endast administratörer, för test): luckan blir oöppnad igen för den inloggade användaren och
   * framstegen i luckans block tas bort. Upplåsningar (door_unlocks) behålls. Svarar med blockens id så att
   * webbläsaren kan rensa sitt sparade läge för samma block.
   */
  r.delete('/:calendarId/doors/:doorId/opening', requireAdmin, (req, res) => {
    const a = auth(req);
    const cal = getAccessibleCalendar(ctx.db, a, param(req, 'calendarId'));
    const door = one<{ id: string; label: string }>(ctx.db, 'SELECT id, label FROM doors WHERE id = ? AND calendar_id = ?', param(req, 'doorId'), cal.id);
    if (!door) throw notFound('Luckan hittades inte');
    const blockIds = all<{ id: string }>(ctx.db, 'SELECT id FROM content_blocks WHERE door_id = ?', door.id).map((b) => b.id);
    tx(ctx.db, () => {
      for (const id of blockIds) {
        run(ctx.db, 'DELETE FROM adventure_progress WHERE user_id = ? AND block_id = ?', a.user.id, id);
        run(ctx.db, 'DELETE FROM redemptions WHERE user_id = ? AND block_id = ?', a.user.id, id);
      }
      run(ctx.db, 'DELETE FROM door_openings WHERE user_id = ? AND door_id = ?', a.user.id, door.id);
    });
    logSecurity(ctx.db, 'door_reset', { ownerId: a.user.ownerId, userId: a.user.id, ip: clientIp(req), detail: `${cal.id}/${door.id} (lucka ${door.label})` });
    res.json({ blockIds });
  });

  /** Block får bara användas om användaren har öppnat luckan blocket ligger i och dess datum har inträffat. */
  function openedBlock(req: Request, type: string) {
    const a = auth(req);
    const cal = getAccessibleCalendar(ctx.db, a, param(req, 'calendarId'));
    const block = findBlockInCalendar(ctx.db, cal.id, param(req, 'blockId'));
    if (!block || block.type !== type) throw notFound('Innehållet hittades inte');
    const state = computeDoorStates(ctx.db, cal, a.user.id, ctx.now(), a.isAdmin).find((d) => d.door.id === block.door_id)?.state;
    if (state !== 'opened') throw new HttpError(403, 'Luckan är inte öppnad');
    return { a, block, data: parseJson<Record<string, unknown>>(block.data, {}) };
  }

  r.post('/:calendarId/blocks/:blockId/rebus/check', (req, res) => {
    const { answer } = parseBody(z.object({ answer: z.string().max(200) }), req);
    const { data } = openedBlock(req, 'rebus');
    const correct = String(data.answer ?? '');
    if (!correct) throw new HttpError(400, 'Rebusen saknar facit');
    res.json({ correct: normalizeAnswer(answer) === normalizeAnswer(correct) });
  });

  r.post('/:calendarId/blocks/:blockId/rebus/reveal', (req, res) => {
    const { data } = openedBlock(req, 'rebus');
    res.json({ answer: String(data.answer ?? '') });
  });

  r.post('/:calendarId/blocks/:blockId/quiz/check', (req, res) => {
    const { answers } = parseBody(z.object({ answers: z.array(z.number().int().min(-1).max(20)).max(30) }), req);
    const { data } = openedBlock(req, 'quiz');
    const questions = data.questions as { correctIndex: number; feedback: string }[];
    res.json({
      results: questions.map((q, i) => ({ correct: answers[i] === q.correctIndex, correctIndex: q.correctIndex, feedback: q.feedback })),
    });
  });

  /** Ett steg framåt, ett svar eller en ledtråd i en flerstegslucka. */
  r.post('/:calendarId/blocks/:blockId/adventure', (req, res) => {
    const action = parseBody(actionSchema, req);
    const { a, block, data } = openedBlock(req, 'adventure');
    const adventure = readAdventure(data);
    const { progress, correct } = applyAction(adventure, loadProgress(ctx.db, a.user.id, block.id), action);
    saveProgress(ctx.db, a.user.id, block.id, progress);
    const redeemed = !!one(ctx.db, 'SELECT 1 FROM redemptions WHERE user_id = ? AND block_id = ?', a.user.id, block.id);
    res.json({ correct, adventure: adventureView(adventure, progress, redeemed) });
  });

  r.put('/:calendarId/blocks/:blockId/redeemed', (req, res) => {
    const { redeemed } = parseBody(z.object({ redeemed: z.boolean() }), req);
    const type = findBlockInCalendar(ctx.db, String(req.params.calendarId), String(req.params.blockId))?.type;
    if (type !== 'giftcard' && type !== 'coupon' && type !== 'adventure') throw notFound('Innehållet hittades inte');
    const { a, block, data } = openedBlock(req, type);
    if (type === 'adventure' && !rewardReached(readAdventure(data), loadProgress(ctx.db, a.user.id, block.id))) {
      throw new HttpError(403, 'Belöningen är inte upplåst ännu');
    }
    const redeemable = type === 'adventure' ? rewardRedeemable(readAdventure(data)) : data.redeemable !== false;
    if (redeemed && !redeemable) throw new HttpError(403, 'Det här kan inte markeras som använt');
    if (redeemed) {
      run(ctx.db, 'INSERT OR IGNORE INTO redemptions (user_id, block_id, redeemed_at) VALUES (?, ?, ?)', a.user.id, block.id, new Date().toISOString());
    } else {
      run(ctx.db, 'DELETE FROM redemptions WHERE user_id = ? AND block_id = ?', a.user.id, block.id);
    }
    res.json({ redeemed });
  });

  /** Menyn → Mina vouchers: kuponger, presentkort och upplåsta belöningar i öppnade luckor. */
  r.get('/:calendarId/vouchers', (req, res) => {
    const a = auth(req);
    const cal = getAccessibleCalendar(ctx.db, a, param(req, 'calendarId'));
    res.json({ vouchers: listVouchers(ctx.db, cal, a.user.id, ctx.now(), a.isAdmin) });
  });

  r.get('/:calendarId/history', (req, res) => {
    const a = auth(req);
    const cal = getAccessibleCalendar(ctx.db, a, param(req, 'calendarId'));
    res.json({
      openings: all(
        ctx.db,
        `SELECT o.door_id AS doorId, d.label, o.first_opened_at AS firstOpenedAt, o.last_opened_at AS lastOpenedAt, o.open_count AS openCount
         FROM door_openings o JOIN doors d ON d.id = o.door_id WHERE o.calendar_id = ? AND o.user_id = ? ORDER BY d.seq`,
        cal.id,
        a.user.id,
      ),
    });
  });

  return r;
}
