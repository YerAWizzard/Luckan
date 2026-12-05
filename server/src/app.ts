import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import type { Ctx } from './context.js';
import { sessionMiddleware } from './auth/session.js';
import { authRoutes } from './auth/routes.js';
import { calendarRoutes } from './routes/calendars.js';
import { adminCalendarRoutes } from './routes/adminCalendars.js';
import { adminGroupRoutes, adminUserRoutes } from './routes/adminUsers.js';
import { adminMediaRoutes, mediaFileRoutes, sendPrivateFile } from './routes/media.js';
import { requireUser } from './auth/session.js';
import { settingsRoutes } from './routes/settings.js';
import { legacyProtectedUrl, resolveProtected } from './services/protectedAssets.js';
import { HttpError, errorHandler } from './lib/http.js';

export const CSRF_HEADER = 'x-requested-with';
export const CSRF_VALUE = 'adventskalendern';

export function createApp(ctx: Ctx) {
  const app = express();
  app.disable('x-powered-by');
  if (ctx.config.trustProxy) app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'default-src': ["'self'"],
          'script-src': ["'self'"],
          'style-src': ["'self'", "'unsafe-inline'"],
          'img-src': ["'self'", 'data:', 'blob:', 'https://i.ytimg.com'],
          'media-src': ["'self'", 'blob:'],
          'frame-src': ['https://www.youtube-nocookie.com', 'https://www.youtube.com', 'https://www.dailymotion.com', 'https://geo.dailymotion.com'],
          'connect-src': ["'self'"],
          'worker-src': ["'self'"],
          'manifest-src': ["'self'"],
          'upgrade-insecure-requests': ctx.config.cookieSecure ? [] : null,
        },
      },
      crossOriginEmbedderPolicy: false,
      // YouTube-inbäddning kräver att ursprunget skickas som referer.
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      strictTransportSecurity: ctx.config.cookieSecure,
    }),
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));

  // CSRF-skydd: alla ändrande API-anrop måste ha en egen header (kan inte skickas från andra webbplatser
  // utan CORS, som inte är aktiverat). Kombineras med SameSite=Lax-cookies.
  app.use('/api', (req, _res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    if (req.get(CSRF_HEADER) !== CSRF_VALUE) return next(new HttpError(403, 'Ogiltig begäran'));
    next();
  });
  app.use(sessionMiddleware(ctx));

  app.get('/api/health', (_req, res) => {
    res.set('Cache-Control', 'no-store').json({ ok: true, app: 'adventskalendern', version: ctx.config.version, env: ctx.config.env });
  });
  app.use('/api/auth', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  }, authRoutes(ctx));
  app.use('/api/calendars', calendarRoutes(ctx));
  app.use('/api/media', mediaFileRoutes(ctx));
  app.use('/api/settings', settingsRoutes(ctx));
  // Upphovsrättsskyddad musik och bild (privat bruk): bara för inloggade, aldrig publikt i web/public.
  app.get(/^\/api\/protected\/(.+)$/, requireUser, (req, res) => {
    const hit = resolveProtected(ctx.config, decodeURIComponent(req.path.slice('/api/protected/'.length)));
    if (!hit) throw new HttpError(404, 'Filen hittades inte');
    sendPrivateFile(res, hit.file, hit.mime);
  });
  app.use('/api/admin', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use('/api/admin/calendars', adminCalendarRoutes(ctx));
  app.use('/api/admin/users', adminUserRoutes(ctx));
  app.use('/api/admin/groups', adminGroupRoutes(ctx));
  app.use('/api/admin/media', adminMediaRoutes(ctx));
  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Okänd API-adress')));

  // Byggd frontend (TEST/PROD). I LOCAL serverar Vite frontend.
  const dist = ctx.config.webDist;
  // Gamla publika adresser till skyddat material leder om till den skyddade adressen (kräver inloggning där).
  app.get(/^\/(julljud\/hp|hogwarts)\/[^/]+$/, (req, res, next) => {
    const to = legacyProtectedUrl(req.path);
    if (to) res.set('Cache-Control', 'no-store').redirect(307, to);
    else next();
  });
  if (dist) {
    app.use(
      express.static(dist, {
        index: false,
        setHeaders(res, file) {
          const name = path.basename(file);
          if (name === 'sw.js' || name === 'manifest.webmanifest') res.setHeader('Cache-Control', 'no-cache');
          else if (file.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          else res.setHeader('Cache-Control', 'public, max-age=3600');
        },
      }),
    );
    const indexHtml = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
    app.get(/^\/(?!api\/).*/, (_req, res) => {
      res.set('Cache-Control', 'no-cache').type('html').send(indexHtml);
    });
  }

  app.use(errorHandler);
  return app;
}
