import crypto from 'crypto';

const UPSTREAM_BASE = (
  process.env.GO_GREEN_API_BASE || 'https://go-green-api-pb5r.onrender.com'
).replace(/\/+$/, '');

export interface DjangoAdminSession {
  token: string;
  username: string;
  cookies: Map<string, string>;
  expiresAt: number;
}

export interface DjangoContactItem {
  id: number;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: 'new' | 'contacted' | 'done';
  internal_notes: string;
  created_at: string;
}

export interface DjangoRegistrationItem {
  id: number;
  program_id: string;
  program_title: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
  status: 'new' | 'contacted' | 'done';
  internal_notes: string;
  created_at: string;
}

export interface DjangoProgramAdminItem {
  id: number;
  field_id: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  trainer_ar: string;
  trainer_en: string;
  start_date: string;
  duration_ar: string;
  duration_en: string;
  mode: 'online' | 'in_person' | 'hybrid';
  location_ar: string;
  location_en: string;
  price: string;
  image_url: string;
  registration_open: boolean;
  is_published: boolean;
}

export interface DjangoFieldAdminItem {
  id: number;
  slug: string;
  title_ar: string;
  title_en: string;
  summary_ar: string;
  summary_en: string;
  order: number;
  is_published: boolean;
}

export interface DjangoSiteSettingsAdmin {
  id: number;
  whatsapp: string;
  email: string;
  address_ar: string;
  address_en: string;
  linkedin: string;
  instagram: string;
  facebook: string;
  footer_text_ar: string;
  footer_text_en: string;
}

export interface DjangoSectionAdmin {
  id: number;
  key: 'hero' | 'about' | 'vision' | 'mission';
  title_ar: string;
  title_en: string;
  body_ar: string;
  body_en: string;
  is_published: boolean;
}

// Ephemeral server-side session map (no credentials persisted on disk)
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const sessions = new Map<string, DjangoAdminSession>();

function pruneExpiredSessions(): void {
  const now = Date.now();
  for (const [token, session] of sessions.entries()) {
    if (session.expiresAt <= now) {
      sessions.delete(token);
    }
  }
}

export function getDjangoSession(token: string): DjangoAdminSession | null {
  pruneExpiredSessions();
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  return session;
}

export function destroyDjangoSession(token: string): void {
  sessions.delete(token);
}

function mergeCookies(target: Map<string, string>, setCookieHeaders: string[]): void {
  for (const header of setCookieHeaders) {
    const firstPart = header.split(';')[0];
    const eqIndex = firstPart.indexOf('=');
    if (eqIndex > 0) {
      const name = firstPart.slice(0, eqIndex).trim();
      const val = firstPart.slice(eqIndex + 1).trim();
      if (val === '""' || val === '') {
        target.delete(name);
      } else {
        target.set(name, val);
      }
    }
  }
}

function cookieHeader(cookies: Map<string, string>): string {
  return [...cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

function stripTags(input: string): string {
  return decodeHtmlEntities(input.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}

function extractCsrfToken(html: string): string | null {
  const match = html.match(/name="csrfmiddlewaretoken"\s+value="([^"]+)"/);
  return match ? match[1] : null;
}

function extractInputVal(html: string, name: string): string {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tagMatch = html.match(new RegExp(`<input[^>]*\\bname="${escaped}"[^>]*>`, 'i'));
  if (!tagMatch) return '';
  const valMatch = tagMatch[0].match(/\bvalue="([^"]*)"/i);
  return valMatch ? decodeHtmlEntities(valMatch[1]) : '';
}

function extractCheckboxVal(html: string, name: string): boolean {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tagMatch = html.match(new RegExp(`<input[^>]*\\bname="${escaped}"[^>]*>`, 'i'));
  if (!tagMatch) return false;
  return /\bchecked\b/i.test(tagMatch[0]);
}

function extractTextareaVal(html: string, name: string): string {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = html.match(
    new RegExp(`<textarea[^>]*\\bname="${escaped}"[^>]*>([\\s\\S]*?)<\\/textarea>`, 'i')
  );
  return match ? decodeHtmlEntities(match[1]) : '';
}

function extractSelectVal(html: string, name: string): { value: string; label: string } {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const selectMatch = html.match(
    new RegExp(`<select[^>]*\\bname="${escaped}"[^>]*>([\\s\\S]*?)<\\/select>`, 'i')
  );
  if (!selectMatch) return { value: '', label: '' };
  const selectedOpt = selectMatch[1].match(
    /<option[^>]*\bvalue="([^"]*)"[^>]*\bselected[^>]*>([\s\S]*?)<\/option>/i
  );
  if (selectedOpt) {
    return {
      value: decodeHtmlEntities(selectedOpt[1]),
      label: stripTags(selectedOpt[2]),
    };
  }
  const firstOpt = selectMatch[1].match(/<option[^>]*\bvalue="([^"]*)"[^>]*>([\s\S]*?)<\/option>/i);
  return firstOpt
    ? { value: decodeHtmlEntities(firstOpt[1]), label: stripTags(firstOpt[2]) }
    : { value: '', label: '' };
}

function extractDjangoErrors(html: string): string | null {
  const errors = [...html.matchAll(/<ul class="errorlist[^"]*">([\s\S]*?)<\/ul>/gi)]
    .map((m) => stripTags(m[1]))
    .filter(Boolean);
  return errors.length > 0 ? errors.join(' | ') : null;
}

export function sanitizeOptionalUrl(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  const trimmed = String(raw).trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch {
    // invalid url
  }
  throw new Error('URL must start with https:// or http://');
}

async function adminGetHtml(
  session: DjangoAdminSession,
  adminPath: string,
  acceptLang: 'ar' | 'en' = 'en'
): Promise<string> {
  const res = await fetch(`${UPSTREAM_BASE}${adminPath}`, {
    headers: {
      Cookie: cookieHeader(session.cookies),
      'Accept-Language': acceptLang,
    },
    redirect: 'manual',
  });

  mergeCookies(session.cookies, res.headers.getSetCookie?.() || []);

  if (res.status >= 300 && res.status < 400) {
    const loc = res.headers.get('location') || '';
    if (loc.includes('/admin/login')) {
      sessions.delete(session.token);
      throw new Error('SESSION_EXPIRED');
    }
  }

  if (res.status === 404) {
    throw new Error('Record not found');
  }
  if (!res.ok) {
    throw new Error(`Upstream admin request failed (${res.status})`);
  }

  const html = await res.text();
  if (html.includes('id="login-form"') || html.includes('action="/admin/login/"')) {
    sessions.delete(session.token);
    throw new Error('SESSION_EXPIRED');
  }
  return html;
}

function extractDeleteFormCsrfToken(html: string): string | null {
  const forms = html.match(/<form\b[\s\S]*?<\/form>/gi) || [];
  for (const form of forms) {
    if (/\bname="post"/i.test(form)) {
      const token = extractCsrfToken(form);
      if (token) return token;
    }
  }
  return extractCsrfToken(html);
}

async function adminPostForm(
  session: DjangoAdminSession,
  adminPath: string,
  buildBody: (formHtml: string) => URLSearchParams | FormData
): Promise<void> {
  const formHtml = await adminGetHtml(session, adminPath);
  const csrf = adminPath.endsWith('/delete/')
    ? extractDeleteFormCsrfToken(formHtml)
    : extractCsrfToken(formHtml);
  if (!csrf) {
    throw new Error('Unable to read CSRF token from Admin');
  }

  const bodyPayload = buildBody(formHtml);
  const headers: Record<string, string> = {
    Cookie: cookieHeader(session.cookies),
    Referer: `${UPSTREAM_BASE}${adminPath}`,
    Origin: UPSTREAM_BASE,
    'Accept-Language': 'en',
  };

  let fetchBody: string | FormData;
  if (bodyPayload instanceof FormData) {
    bodyPayload.set('csrfmiddlewaretoken', csrf);
    fetchBody = bodyPayload;
  } else {
    bodyPayload.set('csrfmiddlewaretoken', csrf);
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    fetchBody = bodyPayload.toString();
  }

  const res = await fetch(`${UPSTREAM_BASE}${adminPath}`, {
    method: 'POST',
    headers,
    body: fetchBody,
    redirect: 'manual',
  });

  mergeCookies(session.cookies, res.headers.getSetCookie?.() || []);

  if (res.status >= 300 && res.status < 400) {
    const loc = res.headers.get('location') || '';
    if (loc.includes('/admin/login')) {
      sessions.delete(session.token);
      throw new Error('SESSION_EXPIRED');
    }
    return;
  }

  const resHtml = await res.text();
  const errorMsg = extractDjangoErrors(resHtml);
  if (errorMsg) {
    throw new Error(errorMsg);
  }
  if (adminPath.endsWith('/delete/')) {
    throw new Error('Delete confirmation was not accepted by the server.');
  }
  if (!res.ok) {
    throw new Error(`Admin rejected update (${res.status})`);
  }
}

export async function loginWithDjangoAdmin(
  username: string,
  password: string
): Promise<DjangoAdminSession> {
  const cleanUser = username.trim();
  if (!cleanUser || !password) {
    throw new Error('Username and password are required');
  }

  const cookies = new Map<string, string>();
  const loginGet = await fetch(`${UPSTREAM_BASE}/admin/login/`, {
    headers: { 'Accept-Language': 'en' },
  });
  mergeCookies(cookies, loginGet.headers.getSetCookie?.() || []);
  const loginHtml = await loginGet.text();
  const csrf = extractCsrfToken(loginHtml);
  if (!csrf) {
    throw new Error('Failed to initialize Django Admin login');
  }

  const body = new URLSearchParams({
    csrfmiddlewaretoken: csrf,
    username: cleanUser,
    password,
    next: '/admin/',
  });

  const loginPost = await fetch(`${UPSTREAM_BASE}/admin/login/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Cookie: cookieHeader(cookies),
      Referer: `${UPSTREAM_BASE}/admin/login/`,
      Origin: UPSTREAM_BASE,
      'Accept-Language': 'en',
    },
    body: body.toString(),
    redirect: 'manual',
  });

  mergeCookies(cookies, loginPost.headers.getSetCookie?.() || []);

  if (loginPost.status !== 302) {
    throw new Error('Invalid Django Admin username or password');
  }
  const loc = loginPost.headers.get('location') || '';
  if (loc.includes('/admin/login')) {
    throw new Error('Invalid Django Admin username or password');
  }

  const token = crypto.randomBytes(32).toString('hex');
  const session: DjangoAdminSession = {
    token,
    username: cleanUser,
    cookies,
    expiresAt: Date.now() + SESSION_TTL_MS,
  };
  sessions.set(token, session);
  return session;
}

function extractListRowsWithIds(
  html: string,
  modelPathPrefix: string
): Array<{ id: number; rowText: string; cells: string[]; createdAt: string }> {
  const results: Array<{ id: number; rowText: string; cells: string[]; createdAt: string }> = [];
  const seen = new Set<number>();
  const rowMatches = html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi);
  const idRegex = new RegExp(`${modelPathPrefix.replace(/\//g, '\\/')}(\\d+)\\/change\\/`);

  for (const rowMatch of rowMatches) {
    const rowHtml = rowMatch[1];
    const idMatch = rowHtml.match(idRegex);
    if (!idMatch) continue;
    const id = Number(idMatch[1]);
    if (!Number.isInteger(id) || seen.has(id)) continue;
    seen.add(id);

    const cells = [...rowHtml.matchAll(/<(?:td|th)[^>]*>([\s\S]*?)<\/(?:td|th)>/gi)].map((c) =>
      stripTags(c[1])
    );
    const createdCellMatch = rowHtml.match(
      /<td[^>]*class="[^"]*field-created_at[^"]*"[^>]*>([\s\S]*?)<\/td>/i
    );
    const createdAt = createdCellMatch
      ? stripTags(createdCellMatch[1])
      : cells[cells.length - 1] || '';

    results.push({
      id,
      rowText: stripTags(rowHtml),
      cells,
      createdAt,
    });
  }
  return results;
}

export async function fetchDjangoContacts(
  session: DjangoAdminSession,
  lang: 'ar' | 'en' = 'ar'
): Promise<DjangoContactItem[]> {
  const listHtml = await adminGetHtml(session, '/admin/inquiries/contactmessage/', lang);
  const rows = extractListRowsWithIds(listHtml, '/admin/inquiries/contactmessage/');

  const items = await Promise.all(
    rows.map(async (row) => {
      const detailHtml = await adminGetHtml(
        session,
        `/admin/inquiries/contactmessage/${row.id}/change/`
      );
      const statusSel = extractSelectVal(detailHtml, 'status');
      const status = (['new', 'contacted', 'done'].includes(statusSel.value)
        ? statusSel.value
        : 'new') as DjangoContactItem['status'];
      return {
        id: row.id,
        name: extractInputVal(detailHtml, 'name'),
        email: extractInputVal(detailHtml, 'email'),
        phone: extractInputVal(detailHtml, 'phone'),
        message: extractTextareaVal(detailHtml, 'message'),
        status,
        internal_notes: extractTextareaVal(detailHtml, 'internal_notes'),
        created_at: row.createdAt,
      };
    })
  );

  return items;
}

export async function fetchDjangoRegistrations(
  session: DjangoAdminSession,
  lang: 'ar' | 'en' = 'ar'
): Promise<DjangoRegistrationItem[]> {
  const listHtml = await adminGetHtml(session, '/admin/inquiries/registration/', lang);
  const rows = extractListRowsWithIds(listHtml, '/admin/inquiries/registration/');

  const items = await Promise.all(
    rows.map(async (row) => {
      const detailHtml = await adminGetHtml(
        session,
        `/admin/inquiries/registration/${row.id}/change/`
      );
      const progSel = extractSelectVal(detailHtml, 'program');
      const statusSel = extractSelectVal(detailHtml, 'status');
      const status = (['new', 'contacted', 'done'].includes(statusSel.value)
        ? statusSel.value
        : 'new') as DjangoRegistrationItem['status'];
      return {
        id: row.id,
        program_id: progSel.value,
        program_title: progSel.label || (progSel.value ? `#${progSel.value}` : ''),
        name: extractInputVal(detailHtml, 'name'),
        email: extractInputVal(detailHtml, 'email'),
        phone: extractInputVal(detailHtml, 'phone'),
        notes: extractTextareaVal(detailHtml, 'notes'),
        status,
        internal_notes: extractTextareaVal(detailHtml, 'internal_notes'),
        created_at: row.createdAt,
      };
    })
  );

  return items;
}

export async function updateDjangoInquiry(
  session: DjangoAdminSession,
  kind: 'contact' | 'registration',
  id: number,
  updates: { status?: 'new' | 'contacted' | 'done'; internal_notes?: string }
): Promise<void> {
  const model = kind === 'contact' ? 'contactmessage' : 'registration';
  const path = `/admin/inquiries/${model}/${id}/change/`;

  await adminPostForm(session, path, (html) => {
    const params = new URLSearchParams();
    if (kind === 'registration') {
      params.set('program', extractSelectVal(html, 'program').value);
    }
    params.set('name', extractInputVal(html, 'name'));
    params.set('email', extractInputVal(html, 'email'));
    params.set('phone', extractInputVal(html, 'phone'));
    if (kind === 'contact') {
      params.set('message', extractTextareaVal(html, 'message'));
    } else {
      params.set('notes', extractTextareaVal(html, 'notes'));
    }
    params.set('status', updates.status || extractSelectVal(html, 'status').value || 'new');
    params.set(
      'internal_notes',
      updates.internal_notes !== undefined
        ? updates.internal_notes
        : extractTextareaVal(html, 'internal_notes')
    );
    return params;
  });
}

export async function deleteDjangoObject(
  session: DjangoAdminSession,
  appModelPath: string,
  id: number,
  lang: 'ar' | 'en' = 'en'
): Promise<void> {
  await adminPostForm(session, `${appModelPath}${id}/delete/`, (formHtml) => {
    const postInputs = formHtml.match(/<input\b[^>]*\bname="post"[^>]*>/gi) || [];
    const hasPostConfirm = postInputs.some((tag) => /\bvalue="yes"/i.test(tag));
    if (!hasPostConfirm) {
      throw new Error(
        lang === 'ar'
          ? 'تعذّر حذف هذا السجل لوجود بيانات أو تسجيلات مرتبطة به أو لعدم توفر صلاحية الحذف.'
          : 'Cannot delete this record because related items depend on it or deletion is not permitted.'
      );
    }
    const params = new URLSearchParams();
    params.set('post', 'yes');
    return params;
  });
}

function extractProgramImageUrl(html: string): string {
  const blockMatch = html.match(/class="[^"]*field-image[^"]*"[\s\S]{0,2000}/i);
  if (!blockMatch) return '';
  const block = blockMatch[0].split(/class="[^"]*field-registration_open/i)[0] || blockMatch[0];
  const linkMatch = block.match(/<a[^>]*\bhref="([^"]+)"[^>]*>/i);
  if (!linkMatch) return '';
  const rawHref = decodeHtmlEntities(linkMatch[1]).trim();
  if (!rawHref || rawHref === '#' || rawHref.toLowerCase().startsWith('javascript:')) {
    return '';
  }
  const resolved = rawHref.startsWith('/') ? `${UPSTREAM_BASE}${rawHref}` : rawHref;
  try {
    const parsed = new URL(resolved);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? resolved : '';
  } catch {
    return '';
  }
}

export async function fetchDjangoProgramsAdmin(
  session: DjangoAdminSession
): Promise<DjangoProgramAdminItem[]> {
  const listHtml = await adminGetHtml(session, '/admin/programs/program/');
  const rows = extractListRowsWithIds(listHtml, '/admin/programs/program/');

  return Promise.all(
    rows.map(async (row) => {
      const html = await adminGetHtml(session, `/admin/programs/program/${row.id}/change/`);
      const modeVal = extractSelectVal(html, 'mode').value;
      const mode = (['online', 'in_person', 'hybrid'].includes(modeVal)
        ? modeVal
        : 'in_person') as DjangoProgramAdminItem['mode'];
      return {
        id: row.id,
        field_id: extractSelectVal(html, 'field').value,
        title_ar: extractInputVal(html, 'title_ar'),
        title_en: extractInputVal(html, 'title_en'),
        description_ar: extractTextareaVal(html, 'description_ar'),
        description_en: extractTextareaVal(html, 'description_en'),
        trainer_ar: extractInputVal(html, 'trainer_ar'),
        trainer_en: extractInputVal(html, 'trainer_en'),
        start_date: extractInputVal(html, 'start_date'),
        duration_ar: extractInputVal(html, 'duration_ar'),
        duration_en: extractInputVal(html, 'duration_en'),
        mode,
        location_ar: extractInputVal(html, 'location_ar'),
        location_en: extractInputVal(html, 'location_en'),
        price: extractInputVal(html, 'price'),
        image_url: extractProgramImageUrl(html),
        registration_open: extractCheckboxVal(html, 'registration_open'),
        is_published: extractCheckboxVal(html, 'is_published'),
      };
    })
  );
}

export interface DjangoProgramSaveInput extends Omit<DjangoProgramAdminItem, 'id' | 'image_url'> {
  image_file?: {
    buffer: Buffer;
    mime: string;
    filename: string;
  } | null;
  clear_image?: boolean;
}

export async function saveDjangoProgram(
  session: DjangoAdminSession,
  id: number | null,
  input: DjangoProgramSaveInput
): Promise<void> {
  const path = id ? `/admin/programs/program/${id}/change/` : '/admin/programs/program/add/';
  await adminPostForm(session, path, () => {
    const useMultipart = Boolean(input.image_file) || Boolean(input.clear_image);
    if (useMultipart) {
      const form = new FormData();
      form.set('field', String(input.field_id));
      form.set('title_ar', input.title_ar.trim());
      form.set('title_en', input.title_en.trim());
      form.set('description_ar', input.description_ar.trim());
      form.set('description_en', input.description_en.trim());
      form.set('trainer_ar', input.trainer_ar.trim());
      form.set('trainer_en', input.trainer_en.trim());
      form.set('start_date', input.start_date.trim());
      form.set('duration_ar', input.duration_ar.trim());
      form.set('duration_en', input.duration_en.trim());
      form.set('mode', input.mode);
      form.set('location_ar', input.location_ar.trim());
      form.set('location_en', input.location_en.trim());
      form.set('price', input.price.trim());
      if (input.registration_open) form.set('registration_open', 'on');
      if (input.is_published) form.set('is_published', 'on');
      if (input.image_file) {
        const bytes = new Uint8Array(input.image_file.buffer);
        form.set(
          'image',
          new Blob([bytes], { type: input.image_file.mime }),
          input.image_file.filename
        );
      } else if (input.clear_image) {
        form.set('image-clear', 'on');
      }
      return form;
    }

    const params = new URLSearchParams();
    params.set('field', String(input.field_id));
    params.set('title_ar', input.title_ar.trim());
    params.set('title_en', input.title_en.trim());
    params.set('description_ar', input.description_ar.trim());
    params.set('description_en', input.description_en.trim());
    params.set('trainer_ar', input.trainer_ar.trim());
    params.set('trainer_en', input.trainer_en.trim());
    params.set('start_date', input.start_date.trim());
    params.set('duration_ar', input.duration_ar.trim());
    params.set('duration_en', input.duration_en.trim());
    params.set('mode', input.mode);
    params.set('location_ar', input.location_ar.trim());
    params.set('location_en', input.location_en.trim());
    params.set('price', input.price.trim());
    if (input.registration_open) params.set('registration_open', 'on');
    if (input.is_published) params.set('is_published', 'on');
    return params;
  });
}

export async function fetchDjangoFieldsAdmin(
  session: DjangoAdminSession
): Promise<DjangoFieldAdminItem[]> {
  const listHtml = await adminGetHtml(session, '/admin/programs/trainingfield/');
  const rows = extractListRowsWithIds(listHtml, '/admin/programs/trainingfield/');

  return Promise.all(
    rows.map(async (row) => {
      const html = await adminGetHtml(session, `/admin/programs/trainingfield/${row.id}/change/`);
      return {
        id: row.id,
        slug: extractInputVal(html, 'slug'),
        title_ar: extractInputVal(html, 'title_ar'),
        title_en: extractInputVal(html, 'title_en'),
        summary_ar: extractTextareaVal(html, 'summary_ar'),
        summary_en: extractTextareaVal(html, 'summary_en'),
        order: Number(extractInputVal(html, 'order')) || 0,
        is_published: extractCheckboxVal(html, 'is_published'),
      };
    })
  );
}

export async function saveDjangoField(
  session: DjangoAdminSession,
  id: number | null,
  input: Omit<DjangoFieldAdminItem, 'id'>
): Promise<void> {
  const path = id
    ? `/admin/programs/trainingfield/${id}/change/`
    : '/admin/programs/trainingfield/add/';
  await adminPostForm(session, path, () => {
    const params = new URLSearchParams();
    params.set('title_ar', input.title_ar.trim());
    params.set('title_en', input.title_en.trim());
    params.set('slug', input.slug.trim());
    params.set('summary_ar', input.summary_ar.trim());
    params.set('summary_en', input.summary_en.trim());
    params.set('order', String(Number(input.order) || 0));
    if (input.is_published) params.set('is_published', 'on');
    return params;
  });
}

export async function fetchDjangoSiteContentAdmin(session: DjangoAdminSession): Promise<{
  settings: DjangoSiteSettingsAdmin;
  sections: DjangoSectionAdmin[];
}> {
  const settingsListHtml = await adminGetHtml(session, '/admin/content/sitesettings/');
  const settingsRows = extractListRowsWithIds(settingsListHtml, '/admin/content/sitesettings/');
  const settingsId = settingsRows[0]?.id || 1;
  const sHtml = await adminGetHtml(session, `/admin/content/sitesettings/${settingsId}/change/`);

  const settings: DjangoSiteSettingsAdmin = {
    id: settingsId,
    whatsapp: extractInputVal(sHtml, 'whatsapp'),
    email: extractInputVal(sHtml, 'email'),
    address_ar: extractInputVal(sHtml, 'address_ar'),
    address_en: extractInputVal(sHtml, 'address_en'),
    linkedin: extractInputVal(sHtml, 'linkedin'),
    instagram: extractInputVal(sHtml, 'instagram'),
    facebook: extractInputVal(sHtml, 'facebook'),
    footer_text_ar: extractInputVal(sHtml, 'footer_text_ar'),
    footer_text_en: extractInputVal(sHtml, 'footer_text_en'),
  };

  const secListHtml = await adminGetHtml(session, '/admin/content/section/');
  const secRows = extractListRowsWithIds(secListHtml, '/admin/content/section/');

  const sections: DjangoSectionAdmin[] = await Promise.all(
    secRows.map(async (row) => {
      const html = await adminGetHtml(session, `/admin/content/section/${row.id}/change/`);
      const key = (extractSelectVal(html, 'key').value || 'hero') as DjangoSectionAdmin['key'];
      return {
        id: row.id,
        key,
        title_ar: extractInputVal(html, 'title_ar'),
        title_en: extractInputVal(html, 'title_en'),
        body_ar: extractTextareaVal(html, 'body_ar'),
        body_en: extractTextareaVal(html, 'body_en'),
        is_published: extractCheckboxVal(html, 'is_published'),
      };
    })
  );

  return { settings, sections };
}

export async function saveDjangoSiteSettings(
  session: DjangoAdminSession,
  input: DjangoSiteSettingsAdmin
): Promise<void> {
  const linkedin = sanitizeOptionalUrl(input.linkedin);
  const instagram = sanitizeOptionalUrl(input.instagram);
  const facebook = sanitizeOptionalUrl(input.facebook);

  await adminPostForm(session, `/admin/content/sitesettings/${input.id}/change/`, () => {
    const params = new URLSearchParams();
    params.set('whatsapp', input.whatsapp.trim());
    params.set('email', input.email.trim());
    params.set('address_ar', input.address_ar.trim());
    params.set('address_en', input.address_en.trim());
    params.set('linkedin', linkedin);
    params.set('instagram', instagram);
    params.set('facebook', facebook);
    params.set('footer_text_ar', input.footer_text_ar.trim());
    params.set('footer_text_en', input.footer_text_en.trim());
    return params;
  });
}

export async function saveDjangoSection(
  session: DjangoAdminSession,
  input: DjangoSectionAdmin
): Promise<void> {
  await adminPostForm(session, `/admin/content/section/${input.id}/change/`, () => {
    const params = new URLSearchParams();
    params.set('key', input.key);
    params.set('title_ar', input.title_ar.trim());
    params.set('title_en', input.title_en.trim());
    params.set('body_ar', input.body_ar.trim());
    params.set('body_en', input.body_en.trim());
    if (input.is_published) params.set('is_published', 'on');
    return params;
  });
}
