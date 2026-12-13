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

async function createApp() {
  const app = express();
  app.use(express.json());

  // ==========================================================
  // DJANGO ADMIN AUTHENTICATION ROUTES
  // ==========================================================
  app.post('/api/admin/auth/login', async (req, res) => {
    try {
      const username = String(req.body?.username || '');
      const password = String(req.body?.password || '');
      const session = await loginWithDjangoAdmin(username, password);
      res.json({ token: session.token, username: session.username });
    } catch (err) {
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
    const session = req.djangoSession!;
    try {
      const [contacts, registrations] = await Promise.all([
        fetchDjangoContacts(session),
        fetchDjangoRegistrations(session),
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
        await deleteDjangoObject(req.djangoSession!, modelPath, id);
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
      });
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
      });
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
        await deleteDjangoObject(req.djangoSession!, '/admin/programs/program/', id);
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
      res.json({ ok: true });
    } catch (err) {
      handleAdminError(res, err, 'Failed to save Django section');
    }
  });

  // ==========================================================
  // PUBLIC API PROXY -> DJANGO REST API
  // ==========================================================
  app.use('/api', async (req, res) => {
    try {
      const targetUrl = `${UPSTREAM_BASE}${req.originalUrl}`;
      const headers: Record<string, string> = {
        Accept: 'application/json',
        'Accept-Language': req.get('accept-language') || 'ar',
      };

      const fetchOptions: RequestInit = {
        method: req.method,
        headers,
      };

      if (req.method !== 'GET' && req.method !== 'HEAD') {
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

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp();
