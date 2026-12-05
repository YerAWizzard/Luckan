import { Router } from 'express';
import { z } from 'zod';
import type { Ctx } from '../context.js';
import { one, run } from '../db/index.js';
import { requireAdmin, requireUser } from '../auth/session.js';
import { parseBody } from '../lib/http.js';

/** Ett ljud ur det gemensamma ljudbiblioteket (web/src/calendar/sound.ts, Effect). */
export const effectName = z.string().regex(/^[a-z0-9-]{2,40}$/);
/** Svarsljud per steg: '' = globalt standardljud (Default), 'off' = avstängt, annars ett ljud (Custom). */
export const stepSound = z.string().regex(/^(|off|[a-z0-9-]{2,40})$/).default('');

const answerSoundsSchema = z.object({ ok: effectName, fail: effectName });
export type AnswerSounds = z.infer<typeof answerSoundsSchema>;
const FALLBACK: AnswerSounds = { ok: 'ratt', fail: 'fel' };

export function answerSounds(ctx: Ctx): AnswerSounds {
  const row = one<{ value: string }>(ctx.db, "SELECT value FROM app_settings WHERE key = 'answer_sounds'");
  const parsed = row ? answerSoundsSchema.safeParse(JSON.parse(row.value)) : null;
  return parsed?.success ? parsed.data : FALLBACK;
}

/** Globala svarsljud: alla inloggade läser, admin ändrar (Admin → Ljud). */
export function settingsRoutes(ctx: Ctx): Router {
  const r = Router();
  r.get('/answer-sounds', requireUser, (_req, res) => res.json(answerSounds(ctx)));
  r.put('/answer-sounds', requireAdmin, (req, res) => {
    const value = parseBody(answerSoundsSchema, req);
    run(
      ctx.db,
      "INSERT INTO app_settings (key, value, updated_at) VALUES ('answer_sounds', ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
      JSON.stringify(value),
      new Date().toISOString(),
    );
    res.json(value);
  });
  return r;
}
