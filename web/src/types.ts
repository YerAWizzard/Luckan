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

export type ParadeActId = 'train' | 'sleigh';
export interface ParadeSettings {
  mode?: 'mixed' | 'off' | ParadeActId;
  enabled?: Partial<Record<ParadeActId, boolean>>;
  frequency?: 'rare' | 'normal' | 'often';
}

export interface Theme {
  doorStyle?: DoorStyle;
  backdrop?: 'night' | 'snow' | 'forest' | 'warm' | 'drawn';
  parade?: ParadeSettings;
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
  lockReason: 'date' | null;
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

export type BlockType = 'greeting' | 'youtube' | 'rebus' | 'giftcard' | 'gallery' | 'audio' | 'quiz' | 'coupon' | 'link' | 'adventure';

export type AdventureScene = 'workshop' | 'night' | 'cave' | 'celebration' | 'castle' | 'corridor' | 'cellar' | 'haga' | 'studio';
export type AdventureMusic = 'none' | 'magic' | 'sneaky' | 'triumph' | 'circus' | 'castle' | 'accordion' | 'tension';
export type AdventureTheme = 'standard' | 'greveholm' | 'albert';
export type Lifeline = 'fifty' | 'phone' | 'albert';

export interface PhoneLine {
  text: string;
  pause: number;
  sound: 'compute' | 'glitch' | 'beep' | null;
}

/** En quizfråga. Facit och kommentar kommer först med svaret. */
export interface QuizQuestionView {
  id: string;
  question: string;
  /** null = borttaget av 50/50. */
  options: (string | null)[];
  removed: number[];
  picked: number | null;
  correct: number | null;
  comment: string | null;
  albert: string | null;
  phone: PhoneLine[] | null;
}

export interface QuizSummary {
  score: number;
  answered: number;
  total: number;
  pass: number | null;
  attempt: number;
  lifelines: Record<Lifeline, { left: number; total: number }>;
  /** Luckans egna kommentarer, om några. */
  comments: QuizComments | null;
}

export type QuizCommentKind = 'suspense' | 'right' | 'wrong';
export type QuizComments = Partial<Record<QuizCommentKind, string[]>>;

/** Ett steg så som mottagaren får det. Fälten beror på kind. */
export interface AdventureStepView {
  id: string;
  kind: 'story' | 'rebus' | 'puzzle' | 'video' | 'chest' | 'reward' | 'quiz' | 'score' | 'gift';
  provider?: 'youtube' | 'dailymotion';
  questions?: QuizQuestionView[];
  count?: number;
  offset?: number;
  round?: number;
  score?: number;
  total?: number;
  pass?: number;
  passed?: boolean;
  resultText?: string;
  retryButton?: string;
  title: string;
  text: string;
  scene: AdventureScene;
  music: AdventureMusic;
  mediaId: string | null;
  audioId: string | null;
  figureMediaId?: string | null;
  done: boolean;
  speaker?: string;
  button?: string;
  parts?: { picture: string; caption: string; pick: number; answer: string | null; letter: string | null }[];
  hints?: string[];
  hintCount?: number;
  digit?: number | null;
  clues?: string[];
  slots?: string[];
  items?: string[];
  order?: string[] | null;
  videoId?: string | null;
  solution?: string | null;
  kicker?: string;
  value?: string;
  code?: string;
  footer?: string;
  validUntil?: string | null;
  giftMediaId?: string | null;
  redeemed?: boolean;
  redeemable?: boolean;
}

export interface AdventureView {
  title: string;
  theme: AdventureTheme;
  digits: (number | null)[];
  total: number;
  current: number;
  steps: AdventureStepView[];
  quiz?: QuizSummary | null;
}

export type AdventureAction =
  | { type: 'next' | 'hint' | 'retry'; stepId: string }
  | { type: 'pick'; stepId: string; questionId: string; option: number }
  | { type: 'lifeline'; stepId: string; questionId: string; lifeline: Lifeline }
  | { type: 'part'; stepId: string; index: number; answer: string }
  | { type: 'arrange'; stepId: string; order: string[] }
  | { type: 'answer'; stepId: string; answer: string };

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
