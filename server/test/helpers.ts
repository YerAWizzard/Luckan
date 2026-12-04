import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import type { Config } from '../src/config.js';
import { openDb, run } from '../src/db/index.js';
import { createApp } from '../src/app.js';
import { generatePersonalCode, hashCode, hashPassword, newId } from '../src/lib/crypto.js';

export const H = { 'X-Requested-With': 'adventskalendern' };

export function setup(nowIso = '2026-12-05T10:00:00+01:00') {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'advent-test-'));
  const config: Config = {
    env: 'local',
    version: 'test',
    host: '127.0.0.1',
    port: 0,
    dataDir,
    dbPath: ':memory:',
    uploadDir: path.join(dataDir, 'uploads'),
    cookieName: 'ak_test_sid',
    cookieSecure: false,
    codePepper: 'test-pepper-test-pepper-test-pepper-123',
    trustProxy: false,
    fakeNow: null,
    webDist: null,
    protectedDirs: [path.join(dataDir, 'protected')],
    root: dataDir,
  };
  const db = openDb(':memory:');
  const clock = { now: new Date(nowIso) };
  const app = createApp({ db, config, now: () => clock.now });
  const created = new Date().toISOString();

  async function owner(name: string) {
    const id = newId();
    run(db, 'INSERT INTO owners (id, name, created_at) VALUES (?, ?, ?)', id, name, created);
    return id;
  }
  async function user(ownerId: string, username: string, role: 'admin' | 'member', password = 'hemligt-lösen-123') {
    const id = newId();
    run(
      db,
      'INSERT INTO users (id, owner_id, username, display_name, password_hash, role, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)',
      id, ownerId, username, username, await hashPassword(password), role, created, created,
    );
    const code = generatePersonalCode();
    run(db, 'INSERT INTO personal_codes (id, user_id, code_hash, hint, created_at) VALUES (?, ?, ?, ?, ?)', newId(), id, hashCode(code, config.codePepper), 'xx', created);
    return { id, username, password, code };
  }
  async function login(u: { username: string; password: string }) {
    const agent = request.agent(app);
    const res = await agent.post('/api/auth/login').set(H).send({ username: u.username, password: u.password });
    if (res.status !== 200) throw new Error(`login failed ${res.status}`);
    return agent;
  }
  async function loginCode(code: string) {
    const agent = request.agent(app);
    const res = await agent.post('/api/auth/code').set(H).send({ code });
    if (res.status !== 200) throw new Error(`code login failed ${res.status}`);
    return agent;
  }
  return { app, db, config, clock, owner, user, login, loginCode };
}

/** Minimal giltig PNG (1×1). */
export const PNG_1x1 = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082',
  'hex',
);
