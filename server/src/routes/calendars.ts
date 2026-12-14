import { Router, type Request } from 'express';
import { z } from 'zod';
import type { Ctx } from '../context.js';
import { all, one, run, tx } from '../db/index.js';
import { auth, clientIp, requireAdmin, requireUser } from '../auth/session.js';
import { logSecurity } from '../lib/audit.js';
import { HttpError, notFound, param, parseBody } from '../lib/http.js';
import { computeDoorStates, getAccessibleCalendar, listAccessibleCalendars } from '../services/access.js';
import { actionSchema, adventureView, applyAction, finishQuiz, quizTestRange, readAdventure, resetStep, rewardReached, rewardRedeemable, stepReached, testFillable, testResettable, testSolution } from '../services/adventure.js';
import { doorContent, findBlockInCalendar, houseFor, loadProgress, saveProgress } from '../services/calendars.js';
import { normalizeAnswer } from '../services/blocks.js';
import { buildCalendarView } from '../services/view.js';
import { todayIn } from '../lib/dates.js';
import { parseJson } from '../services/rows.js';
import { listVouchers } from '../services/vouchers.js';
import { pendingSurprise, saveSecretState, secretLines, secretState } from '../services/secretDoor.js';
import { loadMediaRefs } from '../services/rows.js';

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
           FROM doors WHERE calendar_id = ?
             AND (json_extract(style, '$.secret') IS NULL OR EXISTS (SELECT 1 FROM app_settings s
               WHERE s.key = 'secret:' || doors.id || ':' || ? AND json_extract(s.value, '$.seen') IS NOT NULL))`,
          c.id,
          a.user.id,
          a.isAdmin ? 1 : 0,
          todayIn(ctx.now(), c.timezone),
          c.id,
          a.user.id,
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

  /** Hemlig bonuslucka: överraskningen som ska spelas nu, annars null (avslöjar inte att någon lucka finns). */
  r.get('/:calendarId/surprise', (req, res) => {
    const a = auth(req);
    const cal = getAccessibleCalendar(ctx.db, a, param(req, 'calendarId'));
    const pending = pendingSurprise(ctx.db, cal, a.user.id);
    if (!pending) {
      res.json({ surprise: null });
      return;
    }
    const { flyerMediaId, lines, ...rest } = pending.secret.surprise;
    const flyer = flyerMediaId ? (loadMediaRefs(ctx.db, [flyerMediaId]).get(flyerMediaId)?.url ?? null) : null;
    res.json({ surprise: { ...rest, doorId: pending.door.id, flyer, lines: secretLines(ctx.db, lines) } });
  });

  /** Överraskningen är spelad: luckan finns från och med nu för användaren. */
  r.post('/:calendarId/surprise/:doorId/seen', (req, res) => {
    const a = auth(req);
    const cal = getAccessibleCalendar(ctx.db, a, param(req, 'calendarId'));
    const pending = pendingSurprise(ctx.db, cal, a.user.id);
    if (!pending || pending.door.id !== req.params.doorId) throw notFound('Innehållet hittades inte');
    saveSecretState(ctx.db, pending.door.id, a.user.id, { ...secretState(ctx.db, pending.door.id, a.user.id), seen: new Date().toISOString() });
    res.json({ ok: true });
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
    // Fördröjningen före en hemlig luckas överraskning räknas från slutförandet.
    pendingSurprise(ctx.db, getAccessibleCalendar(ctx.db, a, param(req, 'calendarId')), a.user.id);
    const redeemed = !!one(ctx.db, 'SELECT 1 FROM redemptions WHERE user_id = ? AND block_id = ?', a.user.id, block.id);
    res.json({ correct, adventure: adventureView(adventure, progress, redeemed, houseFor(ctx.db, String(req.params.calendarId), a.user.id, adventure), a.user) });
  });

  // ---- Testverktyg: Autofyll, Slutför och Nollställ (behörighet per kalender och användare, avstängd som standard) ----

  const testAllowed = (calendarId: string, userId: string) => !!one(ctx.db, 'SELECT 1 FROM calendar_test_users WHERE calendar_id = ? AND user_id = ?', calendarId, userId);

  /** Om den inloggade användaren får använda testverktygen i kalendern. */
  r.get('/:calendarId/test-tools', (req, res) => {
    const a = auth(req);
    const cal = getAccessibleCalendar(ctx.db, a, param(req, 'calendarId'));
    res.json({ allowed: testAllowed(cal.id, a.user.id) });
  });

  /**
   * solution: rätt lösning för ett nått steg, så att webbläsaren kan fylla i den (Autofyll) eller fylla i och skicka in
   * den genom stegets vanliga flöde (Slutför). Svaret prövas sedan av den vanliga rättningen; inget registreras här
   * utöver att framstegen markeras som test. reset: nollställer steget för den inloggade användaren (Nollställ).
   */
  r.post('/:calendarId/blocks/:blockId/adventure/test', (req, res) => {
    const b = parseBody(z.object({ stepId: z.string().max(40), op: z.enum(['solution', 'reset', 'finishQuiz']), correct: z.number().int().min(0).max(200).optional() }), req);
    const { a, block, data } = openedBlock(req, 'adventure');
    if (!testAllowed(String(req.params.calendarId), a.user.id)) throw new HttpError(403, 'Testverktygen är inte tillåtna för dig i den här kalendern');
    const adventure = readAdventure(data);
    const progress = loadProgress(ctx.db, a.user.id, block.id);
    const step = adventure.steps.find((s) => s.id === b.stepId);
    if (!step || !stepReached(adventure, progress, step.id)) throw notFound('Steget hittades inte');
    const redeemed = !!one(ctx.db, 'SELECT 1 FROM redemptions WHERE user_id = ? AND block_id = ?', a.user.id, block.id);
    if (b.op === 'solution') {
      if (!testFillable(step)) throw new HttpError(400, 'Steget har ingen lösning att fylla i');
      saveProgress(ctx.db, a.user.id, block.id, { ...progress, test: true });
      // Quiz: även hur många rätt som går att välja i Slutför quiz.
      res.json({ solution: testSolution(adventure, step), ...(step.kind === 'quiz' ? { quiz: quizTestRange(adventure, progress) } : {}) });
      return;
    }
    if (b.op === 'finishQuiz') {
      if (step.kind !== 'quiz') throw new HttpError(400, 'Steget är inte ett quiz');
      const next = finishQuiz(adventure, progress, b.correct ?? quizTestRange(adventure, progress).max);
      saveProgress(ctx.db, a.user.id, block.id, next);
      res.json({ adventure: adventureView(adventure, next, redeemed, houseFor(ctx.db, String(req.params.calendarId), a.user.id, adventure), a.user) });
      return;
    }
    if (!testResettable(step)) throw new HttpError(400, 'Steget kan inte nollställas');
    const next = resetStep(adventure, progress, step.id);
    saveProgress(ctx.db, a.user.id, block.id, next);
    res.json({ adventure: adventureView(adventure, next, redeemed, houseFor(ctx.db, String(req.params.calendarId), a.user.id, adventure), a.user) });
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
    // Ett äventyr som körts med testverktygen ger ingen riktig vinst: inlösen registreras inte.
    if (type === 'adventure' && loadProgress(ctx.db, a.user.id, block.id).test) {
      res.json({ redeemed, test: true });
      return;
    }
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
