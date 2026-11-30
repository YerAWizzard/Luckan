import { Router } from 'express';
import { z } from 'zod';
import type { Ctx } from '../context.js';
import { all, one, run, tx } from '../db/index.js';
import { auth, clientIp, requireAdmin } from '../auth/session.js';
import { generatePersonalCode, hashCode, hashPassword, newId } from '../lib/crypto.js';
import { HttpError, badRequest, notFound, param, parseBody } from '../lib/http.js';
import { logSecurity } from '../lib/audit.js';

const username = z
  .string()
  .trim()
  .min(3)
  .max(40)
  .regex(/^[a-zA-Z0-9._-]+$/, 'Användarnamn får innehålla bokstäver a–z, siffror, punkt, bindestreck och understreck');
const password = z.string().min(10, 'Lösenordet måste vara minst 10 tecken').max(200);

const createUserSchema = z.object({
  displayName: z.string().trim().min(1).max(80),
  username: username.nullable().optional(),
  password: password.nullable().optional(),
  role: z.enum(['admin', 'member']).default('member'),
});
const updateUserSchema = z.object({
  displayName: z.string().trim().min(1).max(80).optional(),
  username: username.nullable().optional(),
  role: z.enum(['admin', 'member']).optional(),
  active: z.boolean().optional(),
});

interface UserRow {
  id: string;
  owner_id: string;
  username: string | null;
  display_name: string;
  password_hash: string | null;
  role: 'admin' | 'member';
  active: number;
  created_at: string;
}

export function adminUserRoutes(ctx: Ctx): Router {
  const r = Router();
  r.use(requireAdmin);

  const ownUser = (ownerId: string, id: string) => {
    const u = one<UserRow>(ctx.db, 'SELECT * FROM users WHERE id = ? AND owner_id = ?', id, ownerId);
    if (!u) throw notFound('Användaren hittades inte');
    return u;
  };
  const usernameTaken = (name: string, exceptId?: string) =>
    !!one(ctx.db, 'SELECT 1 FROM users WHERE username = ? AND id <> ?', name, exceptId ?? '');
  const activeAdmins = (ownerId: string) =>
    one<{ n: number }>(ctx.db, "SELECT COUNT(*) AS n FROM users WHERE owner_id = ? AND role = 'admin' AND active = 1 AND password_hash IS NOT NULL", ownerId)!.n;

  r.get('/', (req, res) => {
    const a = auth(req);
    const users = all<UserRow & { code_count: number; last_code_use: string | null }>(
      ctx.db,
      `SELECT u.*, (SELECT COUNT(*) FROM personal_codes c WHERE c.user_id = u.id AND c.revoked_at IS NULL) AS code_count,
         (SELECT MAX(last_used_at) FROM personal_codes c WHERE c.user_id = u.id) AS last_code_use
       FROM users u WHERE u.owner_id = ? ORDER BY u.active DESC, u.display_name COLLATE NOCASE`,
      a.user.ownerId,
    );
    const memberships = all<{ user_id: string; group_id: string }>(
      ctx.db,
      'SELECT gm.user_id, gm.group_id FROM group_members gm JOIN user_groups g ON g.id = gm.group_id WHERE g.owner_id = ?',
      a.user.ownerId,
    );
    res.json({
      users: users.map((u) => ({
        id: u.id,
        displayName: u.display_name,
        username: u.username,
        role: u.role,
        active: !!u.active,
        hasPassword: !!u.password_hash,
        activeCodes: u.code_count,
        lastCodeUse: u.last_code_use,
        groupIds: memberships.filter((m) => m.user_id === u.id).map((m) => m.group_id),
        isSelf: u.id === a.user.id,
        createdAt: u.created_at,
      })),
    });
  });

  r.post('/', async (req, res) => {
    const a = auth(req);
    const b = parseBody(createUserSchema, req);
    if (b.role === 'admin' && (!b.username || !b.password)) throw badRequest('En administratör behöver användarnamn och lösenord');
    if (b.password && !b.username) throw badRequest('Lösenord kräver ett användarnamn');
    if (b.username && usernameTaken(b.username)) throw badRequest('Användarnamnet är upptaget');
    const id = newId();
    const now = new Date().toISOString();
    const hash = b.password ? await hashPassword(b.password) : null;
    run(
      ctx.db,
      'INSERT INTO users (id, owner_id, username, display_name, password_hash, role, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)',
      id, a.user.ownerId, b.username ?? null, b.displayName, hash, b.role, now, now,
    );
    logSecurity(ctx.db, 'user.created', { ownerId: a.user.ownerId, userId: a.user.id, ip: clientIp(req), detail: `target=${id}` });
    res.status(201).json({ id });
  });

  r.patch('/:id', (req, res) => {
    const a = auth(req);
    const u = ownUser(a.user.ownerId, param(req, 'id'));
    const b = parseBody(updateUserSchema, req);
    if (b.username !== undefined && b.username !== null && usernameTaken(b.username, u.id)) throw badRequest('Användarnamnet är upptaget');
    const role = b.role ?? u.role;
    const active = b.active ?? !!u.active;
    const newUsername = b.username !== undefined ? b.username : u.username;
    if (role === 'admin' && (!newUsername || !u.password_hash)) throw badRequest('En administratör behöver användarnamn och lösenord');
    const losesAdmin = u.role === 'admin' && u.active && u.password_hash && (role !== 'admin' || !active);
    if (losesAdmin && activeAdmins(a.user.ownerId) <= 1) throw badRequest('Det måste finnas minst en aktiv administratör');
    if (u.id === a.user.id && !active) throw badRequest('Du kan inte inaktivera dig själv');
    tx(ctx.db, () => {
      run(
        ctx.db,
        'UPDATE users SET display_name = ?, username = ?, role = ?, active = ?, updated_at = ? WHERE id = ?',
        b.displayName ?? u.display_name, newUsername, role, active ? 1 : 0, new Date().toISOString(), u.id,
      );
      if (!active || role !== u.role) run(ctx.db, 'DELETE FROM sessions WHERE user_id = ? AND id <> ?', u.id, a.sessionId);
    });
    logSecurity(ctx.db, 'user.updated', { ownerId: a.user.ownerId, userId: a.user.id, ip: clientIp(req), detail: `target=${u.id}` });
    res.json({ ok: true });
  });

  r.post('/:id/password', async (req, res) => {
    const a = auth(req);
    const u = ownUser(a.user.ownerId, param(req, 'id'));
    const b = parseBody(z.object({ password: password.nullable() }), req);
    if (b.password && !u.username) throw badRequest('Ange ett användarnamn innan lösenord sätts');
    if (!b.password && u.role === 'admin') throw badRequest('En administratör måste ha lösenord');
    const hash = b.password ? await hashPassword(b.password) : null;
    tx(ctx.db, () => {
      run(ctx.db, 'UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?', hash, new Date().toISOString(), u.id);
      run(ctx.db, "DELETE FROM sessions WHERE user_id = ? AND auth_method = 'password' AND id <> ?", u.id, a.sessionId);
    });
    logSecurity(ctx.db, 'user.password_reset', { ownerId: a.user.ownerId, userId: a.user.id, ip: clientIp(req), detail: `target=${u.id}` });
    res.json({ ok: true });
  });

  r.get('/:id/codes', (req, res) => {
    const a = auth(req);
    const u = ownUser(a.user.ownerId, param(req, 'id'));
    res.json({
      codes: all(
        ctx.db,
        `SELECT id, hint, label, created_at AS createdAt, revoked_at AS revokedAt, last_used_at AS lastUsedAt
         FROM personal_codes WHERE user_id = ? ORDER BY created_at DESC`,
        u.id,
      ),
    });
  });

  /** Skapar en ny personlig kod. Koden visas i klartext ENDAST i detta svar. */
  r.post('/:id/codes', (req, res) => {
    const a = auth(req);
    const u = ownUser(a.user.ownerId, param(req, 'id'));
    const b = parseBody(z.object({ label: z.string().trim().max(80).optional(), revokeExisting: z.boolean().optional() }), req);
    const code = generatePersonalCode();
    tx(ctx.db, () => {
      if (b.revokeExisting) run(ctx.db, 'UPDATE personal_codes SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL', new Date().toISOString(), u.id);
      run(
        ctx.db,
        'INSERT INTO personal_codes (id, user_id, code_hash, hint, label, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        newId(), u.id, hashCode(code, ctx.config.codePepper), code.slice(-2), b.label ?? null, new Date().toISOString(),
      );
    });
    logSecurity(ctx.db, 'code.created', { ownerId: a.user.ownerId, userId: a.user.id, ip: clientIp(req), detail: `target=${u.id}` });
    res.status(201).json({ code });
  });

  r.delete('/:id/codes/:codeId', (req, res) => {
    const a = auth(req);
    const u = ownUser(a.user.ownerId, param(req, 'id'));
    const result = run(
      ctx.db,
      'UPDATE personal_codes SET revoked_at = ? WHERE id = ? AND user_id = ? AND revoked_at IS NULL',
      new Date().toISOString(), param(req, 'codeId'), u.id,
    );
    if (!result.changes) throw notFound('Koden hittades inte');
    run(ctx.db, "DELETE FROM sessions WHERE user_id = ? AND auth_method = 'code'", u.id);
    logSecurity(ctx.db, 'code.revoked', { ownerId: a.user.ownerId, userId: a.user.id, ip: clientIp(req), detail: `target=${u.id}` });
    res.json({ ok: true });
  });

  return r;
}

export function adminGroupRoutes(ctx: Ctx): Router {
  const r = Router();
  r.use(requireAdmin);
  const nameSchema = z.object({ name: z.string().trim().min(1).max(80) });

  const ownGroup = (ownerId: string, id: string) => {
    const g = one<{ id: string; name: string }>(ctx.db, 'SELECT id, name FROM user_groups WHERE id = ? AND owner_id = ?', id, ownerId);
    if (!g) throw notFound('Gruppen hittades inte');
    return g;
  };

  r.get('/', (req, res) => {
    const a = auth(req);
    const groups = all<{ id: string; name: string }>(ctx.db, 'SELECT id, name FROM user_groups WHERE owner_id = ? ORDER BY name COLLATE NOCASE', a.user.ownerId);
    const members = all<{ group_id: string; user_id: string }>(
      ctx.db,
      'SELECT gm.group_id, gm.user_id FROM group_members gm JOIN user_groups g ON g.id = gm.group_id WHERE g.owner_id = ?',
      a.user.ownerId,
    );
    res.json({ groups: groups.map((g) => ({ ...g, memberIds: members.filter((m) => m.group_id === g.id).map((m) => m.user_id) })) });
  });

  r.post('/', (req, res) => {
    const a = auth(req);
    const { name } = parseBody(nameSchema, req);
    const id = newId();
    run(ctx.db, 'INSERT INTO user_groups (id, owner_id, name, created_at) VALUES (?, ?, ?, ?)', id, a.user.ownerId, name, new Date().toISOString());
    res.status(201).json({ id });
  });

  r.patch('/:id', (req, res) => {
    const a = auth(req);
    const g = ownGroup(a.user.ownerId, param(req, 'id'));
    const { name } = parseBody(nameSchema, req);
    run(ctx.db, 'UPDATE user_groups SET name = ? WHERE id = ?', name, g.id);
    res.json({ ok: true });
  });

  r.delete('/:id', (req, res) => {
    const a = auth(req);
    const g = ownGroup(a.user.ownerId, param(req, 'id'));
    run(ctx.db, 'DELETE FROM user_groups WHERE id = ?', g.id);
    res.json({ ok: true });
  });

  r.put('/:id/members', (req, res) => {
    const a = auth(req);
    const g = ownGroup(a.user.ownerId, param(req, 'id'));
    const { userIds } = parseBody(z.object({ userIds: z.array(z.string().max(64)).max(500) }), req);
    const unique = [...new Set(userIds)];
    for (const id of unique) {
      if (!one(ctx.db, 'SELECT 1 FROM users WHERE id = ? AND owner_id = ?', id, a.user.ownerId)) throw new HttpError(404, 'Användaren hittades inte');
    }
    tx(ctx.db, () => {
      run(ctx.db, 'DELETE FROM group_members WHERE group_id = ?', g.id);
      for (const id of unique) run(ctx.db, 'INSERT INTO group_members (group_id, user_id) VALUES (?, ?)', g.id, id);
    });
    res.json({ ok: true });
  });

  return r;
}
