import { Router, type Request } from 'express';
import { z } from 'zod';
import type { Ctx } from '../context.js';
import { all, one, run } from '../db/index.js';
import { auth, requireUser } from '../auth/session.js';
import { HttpError, notFound, param, parseBody } from '../lib/http.js';
import { computeDoorStates, getAccessibleCalendar, listAccessibleCalendars } from '../services/access.js';
import { doorContent, findBlockInCalendar } from '../services/calendars.js';
import { normalizeAnswer } from '../services/blocks.js';
import { buildCalendarView } from '../services/view.js';
import { parseJson } from '../services/rows.js';

/** Mottagarens API. Alla kontroller av datum, sekvens och tilldelning gÃ¶rs hÃ¤r pÃ¥ servern. */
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
             (SELECT COUNT(*) FROM door_openings o WHERE o.calendar_id = ? AND o.user_id = ?) AS opened
           FROM doors WHERE calendar_id = ?`,
          c.id,
          a.user.id,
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
    res.json(buildCalendarView(ctx.db, cal, computeDoorStates(ctx.db, cal, a.user.id, now), now));
  });

  function openableDoor(req: Request, mode: 'open' | 'read') {
    const a = auth(req);
    const cal = getAccessibleCalendar(ctx.db, a, param(req, 'calendarId'));
    const states = computeDoorStates(ctx.db, cal, a.user.id, ctx.now());
    const s = states.find((d) => d.door.id === req.params.doorId);
    if (!s) throw notFound('Luckan hittades inte');
    if (s.state === 'locked' || (mode === 'read' && s.state !== 'opened')) {
      const msg = s.lockReason === 'sequence' ? 'Ã–ppna fÃ¶regÃ¥ende lucka fÃ¶rst' : 'Den hÃ¤r luckan Ã¤r inte Ã¶ppningsbar Ã¤nnu';
      throw new HttpError(403, msg, { lockReason: s.lockReason ?? 'not-opened' });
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

  /** Block fÃ¥r bara anvÃ¤ndas om anvÃ¤ndaren har Ã¶ppnat luckan blocket ligger i. */
  function openedBlock(req: Request, type: string) {
    const a = auth(req);
    const cal = getAccessibleCalendar(ctx.db, a, param(req, 'calendarId'));
    const block = findBlockInCalendar(ctx.db, cal.id, param(req, 'blockId'));
    if (!block || block.type !== type) throw notFound('InnehÃ¥llet hittades inte');
    const opened = one(ctx.db, 'SELECT 1 FROM door_openings WHERE user_id = ? AND door_id = ?', a.user.id, block.door_id);
    if (!opened) throw new HttpError(403, 'Luckan Ã¤r inte Ã¶ppnad');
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

  r.put('/:calendarId/blocks/:blockId/redeemed', (req, res) => {
    const { redeemed } = parseBody(z.object({ redeemed: z.boolean() }), req);
    const type = findBlockInCalendar(ctx.db, String(req.params.calendarId), String(req.params.blockId))?.type;
    if (type !== 'giftcard' && type !== 'coupon') throw notFound('InnehÃ¥llet hittades inte');
    const { a, block } = openedBlock(req, type);
    if (redeemed) {
      run(ctx.db, 'INSERT OR IGNORE INTO redemptions (user_id, block_id, redeemed_at) VALUES (?, ?, ?)', a.user.id, block.id, new Date().toISOString());
    } else {
      run(ctx.db, 'DELETE FROM redemptions WHERE user_id = ? AND block_id = ?', a.user.id, block.id);
    }
    res.json({ redeemed });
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
