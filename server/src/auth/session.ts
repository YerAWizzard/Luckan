import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { PLAYER_GENDERS, type Ctx, type AuthContext, type PlayerGender } from '../context.js';
import { one, run } from '../db/index.js';
import { newId, randomToken, sha256 } from '../lib/crypto.js';
import { HttpError } from '../lib/http.js';

const SESSION_DAYS = { password: 14, code: 60 } as const;
const DAY = 86_400_000;

interface SessionRow {
  id: string;
  user_id: string;
  auth_method: 'password' | 'code';
  expires_at: string;
  last_seen_at: string;
  owner_id: string;
  username: string | null;
  display_name: string;
  role: 'admin' | 'member';
  active: number;
  player_gender: string;
}

export function clientIp(req: Request): string {
  return req.ip ?? req.socket.remoteAddress ?? 'okänd';
}

export function createSession(ctx: Ctx, req: Request, res: Response, userId: string, method: 'password' | 'code'): void {
  const token = randomToken();
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_DAYS[method] * DAY);
  run(
    ctx.db,
    `INSERT INTO sessions (id, token_hash, user_id, auth_method, created_at, expires_at, last_seen_at, ip, user_agent)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    newId(),
    sha256(token),
    userId,
    method,
    now.toISOString(),
    expires.toISOString(),
    now.toISOString(),
    clientIp(req),
    String(req.headers['user-agent'] ?? '').slice(0, 200),
  );
  res.cookie(ctx.config.cookieName, token, {
    httpOnly: true,
    secure: ctx.config.cookieSecure,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS[method] * DAY,
  });
}

export function destroySession(ctx: Ctx, req: Request, res: Response): void {
  if (req.auth) run(ctx.db, 'DELETE FROM sessions WHERE id = ?', req.auth.sessionId);
  res.clearCookie(ctx.config.cookieName, { path: '/', httpOnly: true, secure: ctx.config.cookieSecure, sameSite: 'lax' });
}

/** Läser sessionscookien och sätter req.auth om sessionen är giltig. */
export function sessionMiddleware(ctx: Ctx): RequestHandler {
  return (req, _res, next) => {
    const token = req.cookies?.[ctx.config.cookieName];
    if (typeof token !== 'string' || token.length < 20 || token.length > 100) return next();
    const row = one<SessionRow>(
      ctx.db,
      `SELECT s.id, s.user_id, s.auth_method, s.expires_at, s.last_seen_at, u.owner_id, u.username, u.display_name, u.role, u.active, u.player_gender
       FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?`,
      sha256(token),
    );
    const now = new Date();
    if (!row || !row.active || new Date(row.expires_at) <= now) return next();

    // Glidande giltighet: förläng högst en gång per timme.
    if (now.getTime() - new Date(row.last_seen_at).getTime() > 3_600_000) {
      const expires = new Date(now.getTime() + SESSION_DAYS[row.auth_method] * DAY).toISOString();
      run(ctx.db, 'UPDATE sessions SET last_seen_at = ?, expires_at = ? WHERE id = ?', now.toISOString(), expires, row.id);
    }

    const auth: AuthContext = {
      sessionId: row.id,
      method: row.auth_method,
      isAdmin: row.role === 'admin' && row.auth_method === 'password',
      user: { id: row.user_id, ownerId: row.owner_id, username: row.username, displayName: row.display_name, role: row.role, playerGender: (PLAYER_GENDERS as readonly string[]).includes(row.player_gender) ? (row.player_gender as PlayerGender) : '' },
    };
    req.auth = auth;
    next();
  };
}

export function requireUser(req: Request, _res: Response, next: NextFunction): void {
  if (!req.auth) return next(new HttpError(401, 'Du behöver logga in'));
  next();
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.auth) return next(new HttpError(401, 'Du behöver logga in'));
  if (!req.auth.isAdmin) return next(new HttpError(403, 'Administratörsbehörighet krävs'));
  next();
}

export function auth(req: Request): AuthContext {
  if (!req.auth) throw new HttpError(401, 'Du behöver logga in');
  return req.auth;
}
