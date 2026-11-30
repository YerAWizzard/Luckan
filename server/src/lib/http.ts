import type { ErrorRequestHandler, Request } from 'express';
import { ZodError, type ZodType } from 'zod';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export const notFound = (what = 'Hittades inte') => new HttpError(404, what);
export const forbidden = (what = 'Behörighet saknas') => new HttpError(403, what);
export const badRequest = (what: string, details?: unknown) => new HttpError(400, what, details);

export function parseBody<T>(schema: ZodType<T>, req: Request): T {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) throw badRequest('Ogiltiga uppgifter', result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })));
  return result.data;
}

export function param(req: Request, name: string): string {
  const value = req.params[name];
  if (typeof value !== 'string' || value.length === 0 || value.length > 64) throw notFound();
  return value;
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message, details: err.details });
    return;
  }
  if (err instanceof ZodError) {
    res.status(400).json({ error: 'Ogiltiga uppgifter' });
    return;
  }
  if (err?.type === 'entity.too.large' || err?.code === 'LIMIT_FILE_SIZE') {
    res.status(413).json({ error: 'Filen eller förfrågan är för stor' });
    return;
  }
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Ogiltig JSON' });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Internt fel' });
};
