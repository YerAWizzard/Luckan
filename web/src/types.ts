export interface Me {
  id: string;
  displayName: string;
  username: string | null;
  role: 'admin' | 'member';
  isAdmin: boolean;
  authMethod: 'password' | 'code';
}

export interface MediaRef {
  id: string;
  url: string;
  width: number | null;
  height: number | null;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Layout = 'desktop' | 'mobile';

export interface DoorStyle {
  shape?: 'rect' | 'rounded' | 'arch' | 'circle';
  color?: string;
  labelColor?: string;
  labelSize?: 's' | 'm' | 'l';
}

export interface Theme {
  doorStyle?: DoorStyle;
  backdrop?: 'night' | 'snow' | 'forest' | 'warm';
}

export type DoorState = 'opened' | 'openable' | 'locked';

export interface ViewDoor {
  id: string;
  seq: number;
  label: string;
  openDate: string;
  isBonus: boolean;
  style: DoorStyle;
  front: MediaRef | null;
  back: MediaRef | null;
  positions: { desktop: Rect | null; mobile: Rect | null };
  state: DoorState;
  lockReason: 'date' | 'sequence' | null;
  openedAt: string | null;
}

export interface CalendarView {
  calendar: {
    id: string;
    name: string;
    description: string;
    year: number;
    timezone: string;
    theme: Theme;
    background: { desktop: MediaRef | null; mobile: MediaRef | null };
  };
  today: string;
  doors: ViewDoor[];
}

export type BlockType = 'greeting' | 'youtube' | 'rebus' | 'giftcard' | 'gallery' | 'audio' | 'quiz' | 'coupon' | 'link';

export interface Block {
  id?: string;
  type: BlockType;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
}

export interface DoorContent {
  door: { id: string; label: string; openDate: string; isBonus: boolean; back: MediaRef | null };
  blocks: Block[];
  preview?: boolean;
}

export interface MediaItem {
  id: string;
  url: string;
  kind: 'image' | 'audio';
  category: string;
  title: string;
  originalName: string | null;
  mime: string;
  size: number;
  width: number | null;
  height: number | null;
  source: string | null;
  author: string | null;
  sourceUrl: string | null;
  license: string | null;
  attribution: string | null;
  builtIn: boolean;
  createdAt: string;
}

export type CalendarStatus = 'draft' | 'published' | 'unpublished' | 'archived';

export const STATUS_LABEL: Record<CalendarStatus, string> = {
  draft: 'Utkast',
  published: 'Publicerad',
  unpublished: 'Avpublicerad',
  archived: 'Arkiverad',
};

export interface AdminDoor {
  id: string;
  seq: number;
  label: string;
  openDate: string;
  isBonus: boolean;
  frontMediaId: string | null;
  backMediaId: string | null;
  style: DoorStyle;
  positions: { desktop: Rect | null; mobile: Rect | null };
  blocks: Block[];
}

export interface AdminCalendar {
  calendar: {
    id: string;
    name: string;
    description: string;
    year: number;
    startDate: string;
    endDate: string;
    timezone: string;
    status: CalendarStatus;
    bgDesktopMediaId: string | null;
    bgMobileMediaId: string | null;
    defaultFrontMediaId: string | null;
    defaultBackMediaId: string | null;
    theme: Theme;
    publishedAt: string | null;
    updatedAt: string;
  };
  doors: AdminDoor[];
  media: Record<string, MediaRef>;
  assignments: { userIds: string[]; groupIds: string[] };
}

export interface AdminUser {
  id: string;
  displayName: string;
  username: string | null;
  role: 'admin' | 'member';
  active: boolean;
  hasPassword: boolean;
  activeCodes: number;
  lastCodeUse: string | null;
  groupIds: string[];
  isSelf: boolean;
}

export interface AdminGroup {
  id: string;
  name: string;
  memberIds: string[];
}
