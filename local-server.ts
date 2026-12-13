import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  deleteDjangoObject,
  destroyDjangoSession,
  DjangoAdminSession,
  fetchDjangoContacts,
  fetchDjangoFieldsAdmin,
  fetchDjangoProgramsAdmin,
  fetchDjangoRegistrations,
  fetchDjangoSiteContentAdmin,
  getDjangoSession,
  loginWithDjangoAdmin,
  saveDjangoField,
  saveDjangoProgram,
  saveDjangoSection,
  saveDjangoSiteSettings,
  updateDjangoInquiry,
} from './server/djangoAdmin.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPSTREAM_BASE = (
  process.env.GO_GREEN_API_BASE || 'https://go-green-api-pb5r.onrender.com'
).replace(/\/+$/, '');

const PORT = Number(process.env.PORT || 3000);

function normalizeAdminRoutePath(rawValue: string | undefined): string {
  const raw = (rawValue || '/gg-control').trim();
  const normalized = '/' + raw.replace(/^\/+|\/+$/g, '');
  return normalized === '/' ? '/gg-control' : normalized;
}

const ADMIN_ROUTE_PATH = normalizeAdminRoutePath(process.env.VITE_ADMIN_PATH);

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const failedLoginAttempts = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function pruneExpiredLoginLimits(now: number): void {
  if (failedLoginAttempts.size < 500) return;
  for (const [key, entry] of failedLoginAttempts) {
    if (now >= entry.resetAt) {
      failedLoginAttempts.delete(key);
    }
  }
}

function getRemainingBlockSeconds(keys: string[], now: number): number {
  let maxWaitMs = 0;
  for (const key of keys) {
    const entry = failedLoginAttempts.get(key);
    if (!entry) continue;
    if (now >= entry.resetAt) {
      failedLoginAttempts.delete(key);
      continue;
    }
    if (entry.count >= MAX_FAILED_LOGIN_ATTEMPTS) {
      maxWaitMs = Math.max(maxWaitMs, entry.resetAt - now);
    }
  }
  return Math.ceil(maxWaitMs / 1000);
}

function recordFailedLogin(keys: string[], now: number): void {
  pruneExpiredLoginLimits(now);
  for (const key of keys) {
    const existing = failedLoginAttempts.get(key);
    if (!existing || now >= existing.resetAt) {
      failedLoginAttempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    } else {
      existing.count += 1;
    }
  }
}

function clearFailedLogins(keys: string[]): void {
  for (const key of keys) {
    failedLoginAttempts.delete(key);
  }
}

interface AuthenticatedRequest extends Request {
  djangoSession?: DjangoAdminSession;
}

function getLang(req: Request): 'ar' | 'en' {
  const header = (req.get('accept-language') || 'ar').toLowerCase();
  return header.startsWith('en') ? 'en' : 'ar';
}

function requireAdminAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.get('authorization') || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  if (!match) {
    res.status(401).json({ detail: 'Admin authentication required' });
    return;
  }
  const session = getDjangoSession(match[1]);
  if (!session) {
    res.status(401).json({ detail: 'Admin session expired or invalid' });
    return;
  }
  req.djangoSession = session;
  next();
}

function handleAdminError(res: Response, err: unknown, fallback: string): void {
  const msg = err instanceof Error ? err.message : fallback;
  if (msg === 'SESSION_EXPIRED') {
    res.status(401).json({ detail: 'Django Admin session expired. Please sign in again.' });
    return;
  }
  res.status(400).json({ detail: msg });
}

async function fetchPublicUpstream<T>(apiPath: string, lang: 'ar' | 'en'): Promise<T | null> {
  const r = await fetch(`${UPSTREAM_BASE}${apiPath}`, {
    headers: { Accept: 'application/json', 'Accept-Language': lang },
  });
  if (!r.ok) return null;
  return (await r.json()) as T;
}

interface CachedPublicResponse {
  status: number;
  contentType: string;
  body: string;
  freshUntil: number;
  staleUntil: number;
}

const PUBLIC_CACHE_FRESH_MS = 30 * 1000;
const PUBLIC_CACHE_STALE_MS = 5 * 60 * 1000;
const publicGetCache = new Map<string, CachedPublicResponse>();
const inflightPublicFetches = new Map<string, Promise<CachedPublicResponse>>();

function clearPublicCache(): void {
  publicGetCache.clear();
}

async function fetchAndCachePublic(
  cacheKey: string,
  targetUrl: string,
  lang: string
): Promise<CachedPublicResponse> {
  const existingInflight = inflightPublicFetches.get(cacheKey);
  if (existingInflight) return existingInflight;

  const task = (async () => {
    const upstreamRes = await fetch(targetUrl, {
      headers: {
        Accept: 'application/json',
        'Accept-Language': lang,
      },
    });
    const body = await upstreamRes.text();
    const contentType = upstreamRes.headers.get('content-type') || 'application/json';
    const entry: CachedPublicResponse = {
      status: upstreamRes.status,
      contentType,
      body,
      freshUntil: Date.now() + PUBLIC_CACHE_FRESH_MS,
      staleUntil: Date.now() + PUBLIC_CACHE_STALE_MS,
    };
    if (upstreamRes.ok) {
      publicGetCache.set(cacheKey, entry);
    }
    return entry;
  })().finally(() => {
    inflightPublicFetches.delete(cacheKey);
  });

  inflightPublicFetches.set(cacheKey, task);
  return task;
}

function parseProgramImagePayload(
  rawDataUrl: unknown,
  rawFilename: unknown
): { buffer: Buffer; mime: string; filename: string } | null {
  if (!rawDataUrl) return null;
  if (typeof rawDataUrl !== 'string') {
    throw new Error('Invalid image payload');
  }
  const match = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(
    rawDataUrl.trim()
  );
  if (!match) {
    throw new Error('Unsupported image format. Use JPG, PNG, WebP, or GIF.');
  }
  const mime = match[1];
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
    throw new Error('Image file must be between 1 byte and 5 MB.');
  }

  const isJpeg =
    mime === 'image/jpeg' && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    mime === 'image/png' &&
    buffer.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  const isGif = mime === 'image/gif' && buffer.subarray(0, 4).toString('ascii') === 'GIF8';
  const isWebp =
    mime === 'image/webp' &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  if (!isJpeg && !isPng && !isGif && !isWebp) {
    throw new Error('Uploaded file content does not match an allowed image format.');
  }

  const extByMime: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
  };
  const safeBase =
    typeof rawFilename === 'string'
      ? rawFilename
          .replace(/\.[^.]+$/, '')
          .replace(/[^a-zA-Z0-9_-]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(0, 48) || 'program-image'
      : 'program-image';

  return {
    buffer,
    mime,
    filename: `${safeBase}.${extByMime[mime]}`,
  };
}

export async function createApp(options: { serverless?: boolean } = {}) {
  const serverless = options.serverless === true;
  const app = express();
  app.set('trust proxy', 1);
  app.use('/api/admin/programs', express.json({ limit: '8mb' }));
  app.use(express.json({ limit: '1mb' }));

  app.use((req, res, next) => {
    const cleanPath = req.path.replace(/\/+$/, '') || '/';
    if (cleanPath === ADMIN_ROUTE_PATH || cleanPath.startsWith('/api/admin')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
      res.setHeader('Cache-Control', 'no-store');
    }
    next();
  });

  app.get('/robots.txt', (_req, res) => {
    res
      .type('text/plain')
      .send(`User-agent: *\nDisallow: /api/\nDisallow: ${ADMIN_ROUTE_PATH}\nDisallow: /admin\n`);
  });

  // ==========================================================
  // DJANGO ADMIN AUTHENTICATION ROUTES
  // ==========================================================
  app.post('/api/admin/auth/login', async (req, res) => {
    const lang = getLang(req);
    const username = typeof req.body?.username === 'string' ? req.body.username : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!username.trim() || !password || username.length > 150 || password.length > 256) {
      res.status(400).json({
        detail:
          lang === 'ar'
            ? 'يرجى إدخال اسم المستخدم وكلمة المرور بشكل صحيح.'
            : 'Please enter a valid username and password.',
      });
      return;
    }

    const configuredUsername = process.env.GO_GREEN_ADMIN_USERNAME;
    const configuredPassword = process.env.GO_GREEN_ADMIN_PASSWORD;
    if (process.env.VERCEL && (!configuredUsername || !configuredPassword)) {
      res.status(503).json({ detail: 'Admin login is not configured on the server.' });
      return;
    }

    const rateKeys = [`ip:${getClientIp(req)}`, `user:${username.trim().toLowerCase()}`];
    const now = Date.now();
    const blockedSeconds = getRemainingBlockSeconds(rateKeys, now);
    if (blockedSeconds > 0) {
      const waitMinutes = Math.max(1, Math.ceil(blockedSeconds / 60));
      res.setHeader('Retry-After', String(blockedSeconds));
      res.status(429).json({
        detail:
          lang === 'ar'
            ? `تم تجاوز الحد المسموح لمحاولات الدخول الفاشلة. يرجى المحاولة بعد ${waitMinutes} دقيقة.`
            : `Too many failed login attempts. Please try again in ${waitMinutes} minute(s).`,
      });
      return;
    }

    try {
      if (
        (configuredUsername && username !== configuredUsername) ||
        (configuredPassword && password !== configuredPassword)
      ) {
        throw new Error('Invalid username or password');
      }
      const session = await loginWithDjangoAdmin(username, password);
      clearFailedLogins(rateKeys);
      res.json({ token: session.token, username: session.username });
    } catch (err) {
      recordFailedLogin(rateKeys, Date.now());
      res.status(401).json({
        detail: err instanceof Error ? err.message : 'Invalid username or password',
      });
    }
  });

  app.post('/api/admin/auth/logout', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    if (req.djangoSession) {
      destroyDjangoSession(req.djangoSession.token);
    }
    res.json({ ok: true });
  });

  // ==========================================================
  // DJANGO-BACKED ADMIN CRUD ROUTES
  // ==========================================================
  app.get('/api/admin/bootstrap', requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    const lang = getLang(req);
    const session = req.djangoSession!;
    try {
      const [contacts, registrations, programs, fields, siteContent, objList, valList, prinList] =
        await Promise.all([
          fetchDjangoContacts(session, lang),
          fetchDjangoRegistrations(session, lang),
          fetchDjangoProgramsAdmin(session),
          fetchDjangoFieldsAdmin(session),
          fetchDjangoSiteContentAdmin(session),
          fetchPublicUpstream<unknown[]>('/api/objectives/', lang),
          fetchPublicUpstream<unknown[]>('/api/values/', lang),
          fetchPublicUpstream<unknown[]>('/api/principles/', lang),
        ]);

      res.json({
        overview: {
          backendOnline: true,
          backendUrl: UPSTREAM_BASE,
          username: session.username,
          counts: {
            fields: fields.length,
            programs: programs.length,
            openPrograms: programs.filter((p) => p.registration_open && p.is_published).length,
            objectives: Array.isArray(objList) ? objList.length : 0,
            values: Array.isArray(valList) ? valList.length : 0,
            principles: Array.isArray(prinList) ? prinList.length : 0,
            contacts: contacts.length,
            newContacts: contacts.filter((c) => c.status === 'new').length,
            registrations: registrations.length,
            newRegistrations: registrations.filter((r) => r.status === 'new').length,
          },
        },
        contacts,
        registrations,
        fields,
        programs,
        settings: siteContent.settings,
        sections: siteContent.sections,
      });
    } catch (err) {
      handleAdminError(res, err, 'Failed to load Django dashboard');
    }
  });

  app.get('/api/admin/overview', requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    const lang = getLang(req);
    const session = req.djangoSession!;
    try {
      const [contacts, registrations, programs, fields, objList, valList, prinList] =
        await Promise.all([
          fetchDjangoContacts(session),
          fetchDjangoRegistrations(session),
          fetchDjangoProgramsAdmin(session),
          fetchDjangoFieldsAdmin(session),
          fetchPublicUpstream<unknown[]>('/api/objectives/', lang),
          fetchPublicUpstream<unknown[]>('/api/values/', lang),
          fetchPublicUpstream<unknown[]>('/api/principles/', lang),
        ]);

      res.json({
        backendOnline: true,
        backendUrl: UPSTREAM_BASE,
        username: session.username,
        counts: {
          fields: fields.length,
          programs: programs.length,
          openPrograms: programs.filter((p) => p.registration_open && p.is_published).length,
          objectives: Array.isArray(objList) ? objList.length : 0,
          values: Array.isArray(valList) ? valList.length : 0,
          principles: Array.isArray(prinList) ? prinList.length : 0,
          contacts: contacts.length,
          newContacts: contacts.filter((c) => c.status === 'new').length,
          registrations: registrations.length,
          newRegistrations: registrations.filter((r) => r.status === 'new').length,
        },
      });
    } catch (err) {
      handleAdminError(res, err, 'Failed to load Django overview');
    }
  });

  app.get('/api/admin/inbox', requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    const lang = getLang(req);
    const session = req.djangoSession!;
    try {
      const [contacts, registrations] = await Promise.all([
        fetchDjangoContacts(session, lang),
        fetchDjangoRegistrations(session, lang),
      ]);
      res.json({ contacts, registrations });
    } catch (err) {
      handleAdminError(res, err, 'Failed to load Django inbox');
    }
  });

  app.patch(
    '/api/admin/inbox/:kind/:id',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res) => {
      const kind = req.params.kind;
      const id = Number(req.params.id);
      if ((kind !== 'contact' && kind !== 'registration') || !Number.isInteger(id)) {
        res.status(400).json({ detail: 'Invalid inquiry type or id' });
        return;
      }
      const status = req.body?.status;
      if (status !== undefined && !['new', 'contacted', 'done'].includes(status)) {
        res.status(400).json({ detail: 'Invalid status' });
        return;
      }
      try {
        await updateDjangoInquiry(req.djangoSession!, kind, id, {
          status,
          internal_notes:
            req.body?.internal_notes !== undefined ? String(req.body.internal_notes) : undefined,
        });
        res.json({ ok: true });
      } catch (err) {
        handleAdminError(res, err, 'Failed to update inquiry');
      }
    }
  );

  app.delete(
    '/api/admin/inbox/:kind/:id',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res) => {
      const kind = req.params.kind;
      const id = Number(req.params.id);
      if ((kind !== 'contact' && kind !== 'registration') || !Number.isInteger(id)) {
        res.status(400).json({ detail: 'Invalid inquiry type or id' });
        return;
      }
      try {
        const modelPath =
          kind === 'contact' ? '/admin/inquiries/contactmessage/' : '/admin/inquiries/registration/';
        await deleteDjangoObject(req.djangoSession!, modelPath, id, getLang(req));
        res.json({ ok: true });
      } catch (err) {
        handleAdminError(res, err, 'Failed to delete inquiry');
      }
    }
  );

  app.get('/api/admin/programs', requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const list = await fetchDjangoProgramsAdmin(req.djangoSession!);
      res.json(list);
    } catch (err) {
      handleAdminError(res, err, 'Failed to load Django programs');
    }
  });

  app.post('/api/admin/programs', requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const b = req.body || {};
      if (!b.field_id || !b.title_ar || !b.title_en || !b.description_ar || !b.description_en) {
        res
          .status(400)
          .json({ detail: 'Training field, Arabic/English titles, and descriptions are required' });
        return;
      }
      const imageFile = parseProgramImagePayload(b.image_data_url, b.image_filename);
      await saveDjangoProgram(req.djangoSession!, null, {
        field_id: String(b.field_id),
        title_ar: String(b.title_ar),
        title_en: String(b.title_en),
        description_ar: String(b.description_ar),
        description_en: String(b.description_en),
        trainer_ar: String(b.trainer_ar || ''),
        trainer_en: String(b.trainer_en || ''),
        start_date: String(b.start_date || ''),
        duration_ar: String(b.duration_ar || ''),
        duration_en: String(b.duration_en || ''),
        mode: ['online', 'in_person', 'hybrid'].includes(b.mode) ? b.mode : 'in_person',
        location_ar: String(b.location_ar || ''),
        location_en: String(b.location_en || ''),
        price: String(b.price || ''),
        registration_open: b.registration_open !== false,
        is_published: b.is_published !== false,
        image_file: imageFile,
      });
      clearPublicCache();
      res.status(201).json({ ok: true });
    } catch (err) {
      handleAdminError(res, err, 'Failed to create Django program');
    }
  });

  app.patch('/api/admin/programs/:id', requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ detail: 'Invalid program id' });
      return;
    }
    try {
      const b = req.body || {};
      const imageFile = parseProgramImagePayload(b.image_data_url, b.image_filename);
      await saveDjangoProgram(req.djangoSession!, id, {
        field_id: String(b.field_id),
        title_ar: String(b.title_ar),
        title_en: String(b.title_en),
        description_ar: String(b.description_ar),
        description_en: String(b.description_en),
        trainer_ar: String(b.trainer_ar || ''),
        trainer_en: String(b.trainer_en || ''),
        start_date: String(b.start_date || ''),
        duration_ar: String(b.duration_ar || ''),
        duration_en: String(b.duration_en || ''),
        mode: ['online', 'in_person', 'hybrid'].includes(b.mode) ? b.mode : 'in_person',
        location_ar: String(b.location_ar || ''),
        location_en: String(b.location_en || ''),
        price: String(b.price || ''),
        registration_open: Boolean(b.registration_open),
        is_published: Boolean(b.is_published),
        image_file: imageFile,
        clear_image: Boolean(b.clear_image),
      });
      clearPublicCache();
      res.json({ ok: true });
    } catch (err) {
      handleAdminError(res, err, 'Failed to update Django program');
    }
  });

  app.delete(
    '/api/admin/programs/:id',
    requireAdminAuth,
    async (req: AuthenticatedRequest, res) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id)) {
        res.status(400).json({ detail: 'Invalid program id' });
        return;
      }
      try {
        await deleteDjangoObject(req.djangoSession!, '/admin/programs/program/', id, getLang(req));
        clearPublicCache();
        res.json({ ok: true });
      } catch (err) {
        handleAdminError(res, err, 'Failed to delete Django program');
      }
    }
  );

  app.get('/api/admin/fields', requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const list = await fetchDjangoFieldsAdmin(req.djangoSession!);
      res.json(list);
    } catch (err) {
      handleAdminError(res, err, 'Failed to load Django fields');
    }
  });

  app.post('/api/admin/fields', requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const b = req.body || {};
      if (!b.slug || !b.title_ar || !b.title_en) {
        res.status(400).json({ detail: 'Slug and Arabic/English titles are required' });
        return;
      }
      await saveDjangoField(req.djangoSession!, null, {
        slug: String(b.slug),
        title_ar: String(b.title_ar),
        title_en: String(b.title_en),
        summary_ar: String(b.summary_ar || ''),
        summary_en: String(b.summary_en || ''),
        order: Number(b.order) || 0,
        is_published: b.is_published !== false,
      });
      clearPublicCache();
      res.status(201).json({ ok: true });
    } catch (err) {
      handleAdminError(res, err, 'Failed to create Django field');
    }
  });

  app.patch('/api/admin/fields/:id', requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ detail: 'Invalid field id' });
      return;
    }
    try {
      const b = req.body || {};
      await saveDjangoField(req.djangoSession!, id, {
        slug: String(b.slug),
        title_ar: String(b.title_ar),
        title_en: String(b.title_en),
        summary_ar: String(b.summary_ar || ''),
        summary_en: String(b.summary_en || ''),
        order: Number(b.order) || 0,
        is_published: b.is_published !== false,
      });
      clearPublicCache();
      res.json({ ok: true });
    } catch (err) {
      handleAdminError(res, err, 'Failed to update Django field');
    }
  });

  app.get('/api/admin/site-content', requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const data = await fetchDjangoSiteContentAdmin(req.djangoSession!);
      res.json(data);
    } catch (err) {
      handleAdminError(res, err, 'Failed to load Django site settings and sections');
    }
  });

  app.put('/api/admin/site-settings', requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const b = req.body || {};
      await saveDjangoSiteSettings(req.djangoSession!, {
        id: Number(b.id) || 1,
        whatsapp: String(b.whatsapp || ''),
        email: String(b.email || ''),
        address_ar: String(b.address_ar || ''),
        address_en: String(b.address_en || ''),
        linkedin: String(b.linkedin || ''),
        instagram: String(b.instagram || ''),
        facebook: String(b.facebook || ''),
        footer_text_ar: String(b.footer_text_ar || ''),
        footer_text_en: String(b.footer_text_en || ''),
      });
      clearPublicCache();
      res.json({ ok: true });
    } catch (err) {
      handleAdminError(res, err, 'Failed to save Django site settings');
    }
  });

  app.put('/api/admin/sections/:id', requireAdminAuth, async (req: AuthenticatedRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ detail: 'Invalid section id' });
      return;
    }
    try {
      const b = req.body || {};
      await saveDjangoSection(req.djangoSession!, {
        id,
        key: b.key,
        title_ar: String(b.title_ar || ''),
        title_en: String(b.title_en || ''),
        body_ar: String(b.body_ar || ''),
        body_en: String(b.body_en || ''),
        is_published: b.is_published !== false,
      });
      clearPublicCache();
      res.json({ ok: true });
    } catch (err) {
      handleAdminError(res, err, 'Failed to save Django section');
    }
  });

  // ==========================================================
  // PUBLIC API PROXY -> DJANGO REST API (with SWR cache)
  // ==========================================================
  app.use('/api', async (req, res) => {
    try {
      const lang = req.get('accept-language') || 'ar';
      const targetUrl = `${UPSTREAM_BASE}${req.originalUrl}`;

      if (req.method === 'GET') {
        const cacheKey = `${lang}:${req.originalUrl}`;
        const cached = publicGetCache.get(cacheKey);
        const now = Date.now();

        if (cached && now < cached.freshUntil) {
          res.status(cached.status).type(cached.contentType).send(cached.body);
          return;
        }

        if (cached && now < cached.staleUntil) {
          void fetchAndCachePublic(cacheKey, targetUrl, lang).catch(() => undefined);
          res.status(cached.status).type(cached.contentType).send(cached.body);
          return;
        }

        const fresh = await fetchAndCachePublic(cacheKey, targetUrl, lang);
        res.status(fresh.status).type(fresh.contentType).send(fresh.body);
        return;
      }

      const headers: Record<string, string> = {
        Accept: 'application/json',
        'Accept-Language': lang,
      };

      const fetchOptions: RequestInit = {
        method: req.method,
        headers,
      };

      if (req.method !== 'HEAD') {
        headers['Content-Type'] = 'application/json';
        fetchOptions.body = JSON.stringify(req.body ?? {});
      }

      const upstreamRes = await fetch(targetUrl, fetchOptions);
      const rawText = await upstreamRes.text();
      const contentType = upstreamRes.headers.get('content-type') || 'application/json';

      res.status(upstreamRes.status).type(contentType).send(rawText);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upstream API request failed';
      res.status(502).json({ detail: 'Failed to reach backend API', error: message });
    }
  });

  if (!serverless && process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (!serverless) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  if (!serverless) {
    app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
    // Pre-warm public GET cache in background so initial visitor page loads are instant
    const warmEndpoints = [
      '/api/site/',
      '/api/fields/',
      '/api/programs/',
      '/api/objectives/',
      '/api/values/',
      '/api/principles/',
    ];
    for (const lang of ['ar', 'en'] as const) {
      for (const ep of warmEndpoints) {
        void fetchAndCachePublic(`${lang}:${ep}`, `${UPSTREAM_BASE}${ep}`, lang).catch(
          () => undefined
        );
      }
    }
    });
  }

  return app;
}

if (!process.env.VERCEL) {
  void createApp();
}
