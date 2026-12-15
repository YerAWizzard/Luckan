import { Router } from 'express';
import { z } from 'zod';
import { PLAYER_GENDERS, type Ctx } from '../context.js';
import { one, run } from '../db/index.js';
import { hashCode, verifyPassword } from '../lib/crypto.js';
import { HttpError, parseBody } from '../lib/http.js';
import { FailureLimiter } from '../lib/rateLimit.js';
import { logSecurity } from '../lib/audit.js';
import { clientIp, createSession, destroySession, requireUser } from './session.js';

const loginSchema = z.object({ username: z.string().trim().min(1).max(64), password: z.string().min(1).max(200) });
const codeSchema = z.object({ code: z.string().trim().min(4).max(40) });

export function authRoutes(ctx: Ctx): Router {
  const r = Router();
  const ipLimiter = new FailureLimiter(20, 15 * 60_000);
  const userLimiter = new FailureLimiter(5, 15 * 60_000);
  const codeLimiter = new FailureLimiter(10, 15 * 60_000);
  const tooMany = () => new HttpError(429, 'För många misslyckade försök. Vänta en stund och försök igen.');

  r.post('/login', async (req, res) => {
    const { username, password } = parseBody(loginSchema, req);
    const ip = clientIp(req);
    const userKey = username.toLowerCase();
    if (ipLimiter.isBlocked(ip) || userLimiter.isBlocked(userKey)) {
      logSecurity(ctx.db, 'login.blocked', { ip, detail: `username=${userKey}` });
      throw tooMany();
    }
    const user = one<{ id: string; owner_id: string; password_hash: string | null; active: number }>(
      ctx.db,
      'SELECT id, owner_id, password_hash, active FROM users WHERE username = ?',
      username,
    );
    const ok = await verifyPassword(password, user?.password_hash ?? null);
    if (!user || !ok || !user.active) {
      ipLimiter.fail(ip);
      userLimiter.fail(userKey);
      logSecurity(ctx.db, 'login.failed', { ownerId: user?.owner_id, userId: user?.id, ip, detail: `username=${userKey}` });
      throw new HttpError(401, 'Fel användarnamn eller lösenord');
    }
    userLimiter.reset(userKey);
    createSession(ctx, req, res, user.id, 'password');
    logSecurity(ctx.db, 'login.password', { ownerId: user.owner_id, userId: user.id, ip });
    res.json({ ok: true });
  });

  r.post('/code', (req, res) => {
    const { code } = parseBody(codeSchema, req);
    const ip = clientIp(req);
    if (codeLimiter.isBlocked(ip)) {
      logSecurity(ctx.db, 'code.blocked', { ip });
      throw tooMany();
    }
    const row = one<{ code_id: string; user_id: string; owner_id: string; active: number }>(
      ctx.db,
      `SELECT c.id AS code_id, u.id AS user_id, u.owner_id, u.active
       FROM personal_codes c JOIN users u ON u.id = c.user_id
       WHERE c.code_hash = ? AND c.revoked_at IS NULL`,
      hashCode(code, ctx.config.codePepper),
    );
    if (!row || !row.active) {
      codeLimiter.fail(ip);
      logSecurity(ctx.db, 'code.failed', { ip });
      throw new HttpError(401, 'Koden är inte giltig');
    }
    run(ctx.db, 'UPDATE personal_codes SET last_used_at = ? WHERE id = ?', new Date().toISOString(), row.code_id);
    createSession(ctx, req, res, row.user_id, 'code');
    logSecurity(ctx.db, 'login.code', { ownerId: row.owner_id, userId: row.user_id, ip });
    res.json({ ok: true });
  });

  r.post('/logout', (req, res) => {
    destroySession(ctx, req, res);
    res.json({ ok: true });
  });

  r.get('/me', (req, res) => {
    if (!req.auth) {
      res.json({ user: null });
      return;
    }
    const { user, method, isAdmin } = req.auth;
    const showTranslations = one<{ show_translations: number }>(ctx.db, 'SELECT show_translations FROM users WHERE id = ?', user.id)?.show_translations === 1;
    res.json({ user: { id: user.id, displayName: user.displayName, username: user.username, role: user.role, isAdmin, authMethod: method, playerGender: user.playerGender, showTranslations } });
  });

  // Ljudinställningar per användare (Inställningar i menyn). Klienten tål saknade fält och fyller i standardvärden.
  const profile = z.object({ music: z.boolean(), musicVolume: z.number().int().min(0).max(100), effects: z.boolean(), effectsVolume: z.number().int().min(0).max(100) });
  const soundSettings = z.object({ calendar: profile, door: profile });

  r.get('/sound-settings', requireUser, (req, res) => {
    const row = one<{ sound_settings: string | null }>(ctx.db, 'SELECT sound_settings FROM users WHERE id = ?', req.auth!.user.id);
    let settings: unknown = null;
    try {
      settings = row?.sound_settings ? JSON.parse(row.sound_settings) : null;
    } catch {
      settings = null;
    }
    res.json({ settings });
  });

  // Spelarens figur i äventyren (Inställningar i menyn): styr spelaravataren i dialoger, förberett för röstval.
  r.put('/player', requireUser, (req, res) => {
    const { playerGender } = parseBody(z.object({ playerGender: z.enum(PLAYER_GENDERS) }), req);
    run(ctx.db, 'UPDATE users SET player_gender = ? WHERE id = ?', playerGender, req.auth!.user.id);
    res.json({ ok: true, playerGender });
  });

  // "Visa svenska översättningar": gäller bara den inloggade användarens eget konto (av som standard).
  r.put('/translations', requireUser, (req, res) => {
    const { showTranslations } = parseBody(z.object({ showTranslations: z.boolean() }), req);
    run(ctx.db, 'UPDATE users SET show_translations = ? WHERE id = ?', showTranslations ? 1 : 0, req.auth!.user.id);
    res.json({ ok: true, showTranslations });
  });

  r.put('/sound-settings', requireUser, (req, res) => {
    const settings = parseBody(soundSettings, req);
    run(ctx.db, 'UPDATE users SET sound_settings = ? WHERE id = ?', JSON.stringify(settings), req.auth!.user.id);
    res.json({ ok: true });
  });

  return r;
}
