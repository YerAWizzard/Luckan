import type { DB } from '../db/index.js';
import { run } from '../db/index.js';

/** Säkerhetslogg. Lagra aldrig lösenord, koder eller andra hemligheter i detail. */
export function logSecurity(
  db: DB,
  event: string,
  opts: { ownerId?: string | null; userId?: string | null; ip?: string | null; detail?: string | null } = {},
): void {
  run(
    db,
    'INSERT INTO security_events (owner_id, user_id, event, ip, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    opts.ownerId ?? null,
    opts.userId ?? null,
    event,
    opts.ip ?? null,
    opts.detail ?? null,
    new Date().toISOString(),
  );
}
