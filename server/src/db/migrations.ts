/**
 * Databasmigrationer. Varje migration körs exakt en gång och registreras i schema_migrations.
 * Lägg alltid till nya migrationer i slutet – ändra aldrig en migration som redan körts i TEST/PROD.
 */
export interface Migration {
  version: number;
  name: string;
  sql: string;
}

export const migrations: Migration[] = [
  {
    version: 1,
    name: 'init',
    sql: `
CREATE TABLE owners (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
  username TEXT UNIQUE COLLATE NOCASE,
  display_name TEXT NOT NULL,
  password_hash TEXT,
  role TEXT NOT NULL CHECK (role IN ('admin', 'member')),
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_users_owner ON users(owner_id);

CREATE TABLE personal_codes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL UNIQUE,
  hint TEXT NOT NULL,
  label TEXT,
  created_at TEXT NOT NULL,
  revoked_at TEXT,
  last_used_at TEXT
);
CREATE INDEX idx_codes_user ON personal_codes(user_id);

CREATE TABLE user_groups (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_groups_owner ON user_groups(owner_id);

CREATE TABLE group_members (
  group_id TEXT NOT NULL REFERENCES user_groups(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (group_id, user_id)
);

CREATE TABLE media (
  id TEXT PRIMARY KEY,
  owner_id TEXT REFERENCES owners(id) ON DELETE CASCADE, -- NULL = installationens gemensamma bibliotek
  kind TEXT NOT NULL CHECK (kind IN ('image', 'audio')),
  category TEXT NOT NULL DEFAULT 'övrigt',
  title TEXT NOT NULL DEFAULT '',
  storage_name TEXT NOT NULL,
  original_name TEXT,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL,
  width INTEGER,
  height INTEGER,
  source TEXT,
  author TEXT,
  source_url TEXT,
  license TEXT,
  attribution TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_media_owner ON media(owner_id);

CREATE TABLE calendars (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  year INTEGER NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Europe/Stockholm',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'unpublished', 'archived')),
  bg_desktop_media_id TEXT REFERENCES media(id) ON DELETE SET NULL,
  bg_mobile_media_id TEXT REFERENCES media(id) ON DELETE SET NULL,
  default_front_media_id TEXT REFERENCES media(id) ON DELETE SET NULL,
  default_back_media_id TEXT REFERENCES media(id) ON DELETE SET NULL,
  theme TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  published_at TEXT
);
CREATE INDEX idx_calendars_owner ON calendars(owner_id);

CREATE TABLE calendar_assignments (
  id TEXT PRIMARY KEY,
  calendar_id TEXT NOT NULL REFERENCES calendars(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  group_id TEXT REFERENCES user_groups(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  CHECK ((user_id IS NULL) <> (group_id IS NULL)),
  UNIQUE (calendar_id, user_id),
  UNIQUE (calendar_id, group_id)
);

CREATE TABLE doors (
  id TEXT PRIMARY KEY,
  calendar_id TEXT NOT NULL REFERENCES calendars(id) ON DELETE CASCADE,
  seq INTEGER NOT NULL,
  label TEXT NOT NULL,
  open_date TEXT NOT NULL,
  is_bonus INTEGER NOT NULL DEFAULT 0,
  front_media_id TEXT REFERENCES media(id) ON DELETE SET NULL,
  back_media_id TEXT REFERENCES media(id) ON DELETE SET NULL,
  style TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_doors_calendar ON doors(calendar_id, seq);

CREATE TABLE door_positions (
  door_id TEXT NOT NULL REFERENCES doors(id) ON DELETE CASCADE,
  layout TEXT NOT NULL CHECK (layout IN ('desktop', 'mobile')),
  x REAL NOT NULL,
  y REAL NOT NULL,
  w REAL NOT NULL,
  h REAL NOT NULL,
  PRIMARY KEY (door_id, layout)
);

CREATE TABLE content_blocks (
  id TEXT PRIMARY KEY,
  door_id TEXT NOT NULL REFERENCES doors(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  type TEXT NOT NULL,
  data TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_blocks_door ON content_blocks(door_id, position);

CREATE TABLE block_media (
  block_id TEXT NOT NULL REFERENCES content_blocks(id) ON DELETE CASCADE,
  media_id TEXT NOT NULL REFERENCES media(id) ON DELETE CASCADE,
  PRIMARY KEY (block_id, media_id)
);
CREATE INDEX idx_block_media_media ON block_media(media_id);

CREATE TABLE door_openings (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  door_id TEXT NOT NULL REFERENCES doors(id) ON DELETE CASCADE,
  calendar_id TEXT NOT NULL REFERENCES calendars(id) ON DELETE CASCADE,
  first_opened_at TEXT NOT NULL,
  last_opened_at TEXT NOT NULL,
  open_count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (user_id, door_id)
);
CREATE INDEX idx_openings_calendar ON door_openings(calendar_id, user_id);

CREATE TABLE redemptions (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  block_id TEXT NOT NULL REFERENCES content_blocks(id) ON DELETE CASCADE,
  redeemed_at TEXT NOT NULL,
  PRIMARY KEY (user_id, block_id)
);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  auth_method TEXT NOT NULL CHECK (auth_method IN ('password', 'code')),
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  ip TEXT,
  user_agent TEXT
);
CREATE INDEX idx_sessions_user ON sessions(user_id);

CREATE TABLE security_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  owner_id TEXT,
  user_id TEXT,
  event TEXT NOT NULL,
  ip TEXT,
  detail TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_security_events_owner ON security_events(owner_id, created_at);
`,
  },
  {
    version: 2,
    name: 'adventure_progress',
    sql: `
CREATE TABLE adventure_progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  block_id TEXT NOT NULL REFERENCES content_blocks(id) ON DELETE CASCADE,
  progress TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, block_id)
);
`,
  },
  {
    version: 3,
    name: 'users_early_access',
    // Mottagare som får öppna alla luckor oavsett datum (påverkar inte vilka kalendrar de ser).
    sql: `ALTER TABLE users ADD COLUMN early_access INTEGER NOT NULL DEFAULT 0;`,
  },
  {
    version: 4,
    name: 'door_unlocks',
    // Upplåsning per mottagare och lucka ersätter users.early_access (kolumnen finns kvar men används inte).
    // Användare som hade early_access får alla befintliga luckor hos sin ägare upplåsta.
    sql: `
CREATE TABLE door_unlocks (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  door_id TEXT NOT NULL REFERENCES doors(id) ON DELETE CASCADE,
  calendar_id TEXT NOT NULL REFERENCES calendars(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  PRIMARY KEY (user_id, door_id)
);
CREATE INDEX idx_door_unlocks_calendar ON door_unlocks(calendar_id, user_id);
INSERT OR IGNORE INTO door_unlocks (user_id, door_id, calendar_id, created_at)
  SELECT u.id, d.id, d.calendar_id, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  FROM users u JOIN calendars c ON c.owner_id = u.owner_id JOIN doors d ON d.calendar_id = c.id
  WHERE u.early_access = 1;
UPDATE users SET early_access = 0;
`,
  },
  {
    version: 5,
    name: 'protected_assets',
    // Filmens vapen flyttades från publika web/public till skyddad lagring (/api/protected/, kräver inloggning).
    sql: `
UPDATE content_blocks SET data = replace(replace(data,
  '"/hogwarts/vapen-film.png"', '"/api/protected/hogwarts/vapen-film.png"'),
  '"/hogwarts/vapen-2000.png"', '"/api/protected/hogwarts/vapen-2000.png"')
  WHERE data LIKE '%/hogwarts/vapen-%';
`,
  },
  {
    version: 6,
    name: 'user_sound_settings',
    // Ljudinställningar per användare (Inställningar i menyn): JSON, tomt = standard.
    sql: `ALTER TABLE users ADD COLUMN sound_settings TEXT;`,
  },
  {
    version: 7,
    name: 'answer_sounds',
    // Gemensam svarsljudshantering: globala standardljud och svarsljud per steg ('' = standard, 'off', eller ett ljud).
    // Dagens beteende bevaras: kistan hade inget svarsljud, trollformlerna har egna trollstavsljud.
    sql: `
CREATE TABLE app_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL);
INSERT INTO app_settings (key, value, updated_at) VALUES ('answer_sounds', '{"ok":"ratt","fail":"fel"}', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
UPDATE content_blocks SET data = json_set(data, '$.steps', json((
  SELECT json_group_array(json(CASE json_extract(s.value, '$.kind')
    WHEN 'chest' THEN json_set(s.value, '$.okSound', 'off', '$.failSound', 'off')
    WHEN 'spells' THEN json_set(s.value, '$.okSound', 'trollstav-ratt', '$.failSound', 'trollstav-fel')
    ELSE s.value END) ORDER BY s.key)
  FROM json_each(content_blocks.data, '$.steps') s
))) WHERE type = 'adventure' AND json_type(data, '$.steps') = 'array';
`,
  },
  {
    version: 8,
    name: 'repair_adventure_steps_json',
    // Migrering 7 kunde lagra steps som JSON-text i stället för en lista (vissa SQLite-versioner tappar JSON-typen
    // från underfrågan). Gör om texten till en riktig lista igen. Innehåll och framsteg påverkas inte.
    sql: `UPDATE content_blocks SET data = json_set(data, '$.steps', json(json_extract(data, '$.steps'))) WHERE type = 'adventure' AND json_type(data, '$.steps') = 'text';`,
  },
  {
    version: 9,
    name: 'user_player_gender',
    // Spelarens figur i äventyren (Inställningar i menyn): '' = inte valt, 'man' eller 'kvinna'. Styr spelaravataren i
    // dialoger och är förberett för att senare välja spelarens röst. Befintliga användare får '' (standardavataren).
    sql: `ALTER TABLE users ADD COLUMN player_gender TEXT NOT NULL DEFAULT '';`,
  },
  {
    version: 10,
    name: 'calendar_test_users',
    // Testverktyg per kalender och användare (Redigera → Mottagare): Autofyll, Slutför och Nollställ i utmaningarna.
    // Avstängt som standard: ingen rad = ingen behörighet. Tas bort med kalendern eller användaren.
    sql: `CREATE TABLE calendar_test_users (
  calendar_id TEXT NOT NULL REFERENCES calendars(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  PRIMARY KEY (calendar_id, user_id)
);`,
  },
  {
    version: 160,
    name: 'user_show_translations',
    // Inställningen "Visa svenska översättningar" sparas per konto. 0 = av (standard för alla), 1 = på.
    sql: `ALTER TABLE users ADD COLUMN show_translations INTEGER NOT NULL DEFAULT 0;`,
  },
];
