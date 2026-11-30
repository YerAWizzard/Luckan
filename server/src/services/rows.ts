import type { DB } from '../db/index.js';
import { all } from '../db/index.js';

export interface CalendarRow {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  year: number;
  start_date: string;
  end_date: string;
  timezone: string;
  status: 'draft' | 'published' | 'unpublished' | 'archived';
  bg_desktop_media_id: string | null;
  bg_mobile_media_id: string | null;
  default_front_media_id: string | null;
  default_back_media_id: string | null;
  theme: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export interface DoorRow {
  id: string;
  calendar_id: string;
  seq: number;
  label: string;
  open_date: string;
  is_bonus: number;
  front_media_id: string | null;
  back_media_id: string | null;
  style: string;
}

export interface PositionRow {
  door_id: string;
  layout: 'desktop' | 'mobile';
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface BlockRow {
  id: string;
  door_id: string;
  position: number;
  type: string;
  data: string;
}

export interface MediaRow {
  id: string;
  owner_id: string | null;
  kind: 'image' | 'audio';
  category: string;
  title: string;
  storage_name: string;
  original_name: string | null;
  mime: string;
  size: number;
  width: number | null;
  height: number | null;
  source: string | null;
  author: string | null;
  source_url: string | null;
  license: string | null;
  attribution: string | null;
  created_at: string;
}

export interface MediaRef {
  id: string;
  url: string;
  width: number | null;
  height: number | null;
}

export const mediaUrl = (id: string) => `/api/media/${id}/file`;

export function loadMediaRefs(db: DB, ids: (string | null | undefined)[]): Map<string, MediaRef> {
  const unique = [...new Set(ids.filter((v): v is string => typeof v === 'string'))];
  const map = new Map<string, MediaRef>();
  if (!unique.length) return map;
  const rows = all<{ id: string; width: number | null; height: number | null }>(
    db,
    `SELECT id, width, height FROM media WHERE id IN (${unique.map(() => '?').join(',')})`,
    ...unique,
  );
  for (const r of rows) map.set(r.id, { id: r.id, url: mediaUrl(r.id), width: r.width, height: r.height });
  return map;
}

export function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function positionsByDoor(db: DB, calendarId: string) {
  const rows = all<PositionRow>(
    db,
    'SELECT p.* FROM door_positions p JOIN doors d ON d.id = p.door_id WHERE d.calendar_id = ?',
    calendarId,
  );
  const map = new Map<string, { desktop: PositionRow | null; mobile: PositionRow | null }>();
  for (const r of rows) {
    const entry = map.get(r.door_id) ?? { desktop: null, mobile: null };
    entry[r.layout] = r;
    map.set(r.door_id, entry);
  }
  return map;
}

export const rect = (p: PositionRow | null | undefined) => (p ? { x: p.x, y: p.y, w: p.w, h: p.h } : null);
