import { z } from 'zod';
import { badRequest } from '../lib/http.js';
import { adventureMedia, adventureSchema, type AdventureData } from './adventure.js';

/**
 * Innehållsblock bakom luckorna. Alla typer delar samma grundform: { id, type, data }.
 * data valideras per typ. För mottagare tas hemliga fält (t.ex. rebusens svar) bort.
 */
export const BLOCK_TYPES = ['greeting', 'youtube', 'rebus', 'giftcard', 'gallery', 'audio', 'quiz', 'coupon', 'link', 'adventure'] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];

const str = (max: number) => z.string().trim().max(max).default('');
const optDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .nullable()
  .optional()
  .transform((v) => v ?? null);
const mediaRef = z.string().min(1).max(64).nullable().optional().transform((v) => v ?? null);
const httpUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => /^https?:\/\//i.test(v), 'Länken måste börja med http:// eller https://');

export function youtubeId(url: string): string | null {
  const m =
    /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i.exec(url) ??
    /^([A-Za-z0-9_-]{11})$/.exec(url.trim());
  return m ? m[1] : null;
}

export const blockDataSchemas = {
  greeting: z.object({ title: str(200), text: str(10000), mediaId: mediaRef }),
  youtube: z.object({
    title: str(200),
    url: z.string().trim().max(500).refine((v) => youtubeId(v) !== null, 'Ogiltig YouTube-länk'),
  }),
  rebus: z.object({ title: str(200), puzzle: z.string().trim().min(1).max(2000), hint: str(500), answer: str(200) }),
  giftcard: z.object({
    title: str(200),
    description: str(2000),
    mediaId: mediaRef,
    value: str(100),
    code: str(200),
    validUntil: optDate,
  }),
  gallery: z.object({
    title: str(200),
    items: z.array(z.object({ mediaId: z.string().min(1).max(64), caption: str(300) })).max(50).default([]),
  }),
  audio: z.object({ title: str(200), description: str(2000), mediaId: mediaRef }),
  quiz: z.object({
    title: str(200),
    questions: z
      .array(
        z
          .object({
            question: z.string().trim().min(1).max(500),
            options: z.array(z.string().trim().min(1).max(200)).min(2).max(8),
            correctIndex: z.number().int().min(0),
            feedback: str(500),
          })
          .refine((q) => q.correctIndex < q.options.length, 'Rätt svar måste vara ett av alternativen'),
      )
      .min(1)
      .max(30),
  }),
  coupon: z.object({ title: str(200), description: str(2000), validUntil: optDate }),
  link: z.object({ title: str(200), description: str(1000), url: httpUrl }),
  adventure: adventureSchema,
} satisfies Record<BlockType, z.ZodType>;

export type BlockData = { [K in BlockType]: z.output<(typeof blockDataSchemas)[K]> };

export const blockInputSchema = z.object({
  id: z.string().max(64).optional(),
  type: z.enum(BLOCK_TYPES),
  data: z.unknown(),
});

export interface ParsedBlock {
  id?: string;
  type: BlockType;
  data: Record<string, unknown>;
}

export function parseBlock(input: z.infer<typeof blockInputSchema>, index: number): ParsedBlock {
  const result = blockDataSchemas[input.type].safeParse(input.data ?? {});
  if (!result.success) {
    throw badRequest(
      `Block ${index + 1} (${input.type}) är ogiltigt`,
      result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    );
  }
  return { id: input.id, type: input.type, data: result.data as Record<string, unknown> };
}

/** Alla media-id som ett block refererar till (för behörighetskontroll och "används av"). */
export function blockMediaIds(type: string, data: Record<string, unknown>): string[] {
  const ids: string[] = [];
  if (typeof data.mediaId === 'string') ids.push(data.mediaId);
  if (type === 'gallery' && Array.isArray(data.items)) {
    for (const item of data.items as { mediaId?: unknown }[]) if (typeof item.mediaId === 'string') ids.push(item.mediaId);
  }
  if (type === 'adventure') ids.push(...adventureMedia(data as unknown as AdventureData).map((m) => m.id));
  return [...new Set(ids)];
}

/** Media med förväntad typ, för behörighetskontrollen när block sparas. */
export function blockMedia(type: string, data: Record<string, unknown>): { id: string; kind: 'image' | 'audio' }[] {
  if (type === 'adventure') return adventureMedia(data as unknown as AdventureData);
  return blockMediaIds(type, data).map((id) => ({ id, kind: type === 'audio' ? 'audio' : 'image' }));
}

/** Version av blocket som får skickas till en mottagare som öppnat luckan. */
export function blockForRecipient(type: string, data: Record<string, unknown>, redeemed: boolean): Record<string, unknown> {
  switch (type) {
    case 'rebus': {
      const { answer, ...rest } = data;
      return { ...rest, hasAnswer: typeof answer === 'string' && answer.length > 0 };
    }
    case 'quiz': {
      const questions = (data.questions as { question: string; options: string[] }[]).map((q) => ({ question: q.question, options: q.options }));
      return { title: data.title, questions };
    }
    case 'youtube':
      return { ...data, videoId: youtubeId(String(data.url)) };
    case 'giftcard':
    case 'coupon':
      return { ...data, redeemed };
    case 'adventure':
      // Innehållet beror på hur långt mottagaren kommit och byggs av adventureView i doorContent.
      throw new Error('Äventyr ska skickas med adventureView');
    default:
      return data;
  }
}

export function blockForAdmin(type: string, data: Record<string, unknown>): Record<string, unknown> {
  return type === 'youtube' ? { ...data, videoId: youtubeId(String(data.url)) } : data;
}

export function normalizeAnswer(value: string): string {
  return value
    .toLocaleLowerCase('sv-SE')
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}
