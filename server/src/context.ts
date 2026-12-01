import type { Config } from './config.js';
import type { DB } from './db/index.js';

export interface Ctx {
  db: DB;
  config: Config;
  /** Klocka – kan ersättas i tester och via FAKE_NOW i LOCAL/TEST. */
  now: () => Date;
}

export interface AuthUser {
  id: string;
  ownerId: string;
  username: string | null;
  displayName: string;
  role: 'admin' | 'member';
}

export interface AuthContext {
  user: AuthUser;
  sessionId: string;
  method: 'password' | 'code';
  /** Administratörsbehörighet kräver adminroll OCH inloggning med lösenord. */
  isAdmin: boolean;
  /** Får öppna luckor före deras datum: administratörer och mottagare med early_access. */
  canOpenEarly: boolean;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}
